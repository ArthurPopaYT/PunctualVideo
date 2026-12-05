import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ARAD, MAP, PALAT } from './arad';
import { createBuildings } from './buildings';
import { cameraAt, minFlightHeight, newCameraState, type CameraState } from './camera';
import { createFlare } from './flare';
import { createLensRig } from './lensRig';
import { createFoliage } from './foliage';
import { createLidar } from './lidar';
import { createCityLines } from './lines';
import { createPost } from './post';
import { createSky } from './sky';
import { createTerrain } from './terrain';
import { createTraffic } from './traffic';

export const OBSIDIAN = 0x050506;

export interface EngineInfo {
  /** geometry draw calls of the 3D scene (lens + city) in the last frame */
  sceneCalls: number;
  /** scene + full-screen post-processing passes (bloom blur chain, tone-map) */
  totalCalls: number;
  triangles: number;
  buildings: number;
  roads: number;
  lidarPoints: number;
  foliagePoints: number;
  lamps: number;
  trails: number;
  bloom: boolean;
  minFlightHeight: number;
}

export interface CinemaEngine {
  /** Render one frame for a (damped) scroll progress 0..1 and pointer (-1..1). */
  render: (progress: number, pointerX: number, pointerY: number, timeSec: number) => CameraState;
  resize: (width: number, height: number) => void;
  info: () => EngineInfo;
  /** Audit helper: hide the city so a frame can be diffed against the lens alone (mask-leak test). */
  setWorldVisible: (on: boolean) => void;
  /** Call one frame after `webglcontextrestored` (backgrounded mobile tabs, driver resets). */
  restore: () => void;
  dispose: () => void;
}

/** Throws if WebGL is unavailable (caller falls back to the static hero). */
export function createCinemaEngine(canvas: HTMLCanvasElement, isMobile: boolean): CinemaEngine {
  // Desktop: MSAA lives in the HDR composer target. Small/touch screens: no bloom, direct render.
  const useBloom = !isMobile;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !useBloom, alpha: false, powerPreference: 'high-performance' });
  const pixelRatio = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.75);
  renderer.setPixelRatio(pixelRatio);
  renderer.setClearColor(OBSIDIAN, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.28;
  renderer.info.autoReset = false;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.08, 1400);

  // Studio reflections for the machined metal: procedural room → PMREM, kept low
  const buildEnv = () => {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const rt = pmrem.fromScene(room, 0.03);
    room.dispose();
    pmrem.dispose();
    return rt;
  };
  let envRT = buildEnv();
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.78;

  const uniforms: Record<string, THREE.IUniform> = {
    uTime: { value: 0 },
    uScanCenter: { value: new THREE.Vector2(PALAT.x, PALAT.z) },
    uMap: { value: new THREE.Vector4(MAP.x, MAP.z, MAP.hx + 20, MAP.hz + 20) },
    uFogColor: { value: new THREE.Color(OBSIDIAN) },
    uFogDensity: { value: 0.0028 },
  };

  // World (7 draw calls): sky, ground+river, city+landmarks, hairlines+roads, traffic,
  // LiDAR survey points, foliage canopy + streetlamps
  const city = createBuildings(uniforms);
  const traffic = createTraffic(uniforms, 220);
  const lidar = createLidar(uniforms, pixelRatio);
  const foliage = createFoliage(uniforms, pixelRatio);
  const world = [
    createSky(uniforms),
    createTerrain(uniforms),
    city.mesh,
    createCityLines(city.edges, uniforms),
    traffic.mesh,
    lidar.points,
    foliage.points,
  ];
  const lens = createLensRig(renderer.capabilities.getMaxAnisotropy());
  const flare = createFlare();
  scene.add(...world, lens.rig, flare.mesh);

  const post = createPost(renderer, scene, camera, useBloom);
  const state = newCameraState();
  const up = new THREE.Vector3();
  const fwd = new THREE.Vector3();

  const render = (progress: number, px: number, py: number, time: number) => {
    cameraAt(progress, state, camera.aspect);
    uniforms.uTime.value = time;
    traffic.update(time);
    scene.environmentIntensity = 0.78 * lens.update(state.lensVisible, state.iris, progress, px, py);
    flare.set(state.flare * 0.65, camera.aspect, state.throat);

    camera.position.copy(state.position);
    if (camera.fov !== state.fov || camera.near !== state.near) {
      camera.fov = state.fov;
      camera.near = state.near;
      camera.updateProjectionMatrix();
    }
    fwd.subVectors(state.target, state.position).normalize();
    up.set(0, 1, 0).applyAxisAngle(fwd, state.roll); // roll around the view axis
    camera.up.copy(up);
    camera.lookAt(state.target);

    renderer.info.reset();
    post.render();
    return state;
  };

  const resize = (w: number, h: number) => {
    renderer.setSize(w, h, false);
    post.setSize(w, h, pixelRatio);
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
  };

  const dispose = () => {
    lens.dispose();
    for (const obj of [...world, flare.mesh]) {
      obj.geometry.dispose();
      (obj.material as THREE.Material).dispose();
    }
    post.dispose();
    envRT.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  };

  const setWorldVisible = (on: boolean) => world.forEach((o) => (o.visible = on));

  /** After a GPU context restore: the baked studio environment only lived on the GPU → rebuild it. */
  const restore = () => {
    envRT.dispose();
    envRT = buildEnv();
    scene.environment = envRT.texture;
  };

  const info = (): EngineInfo => ({
    sceneCalls: post.sceneCalls(),
    totalCalls: renderer.info.render.calls,
    triangles: renderer.info.render.triangles,
    buildings: city.count,
    roads: ARAD.r.length,
    lidarPoints: lidar.count,
    foliagePoints: foliage.count,
    lamps: foliage.lamps,
    trails: traffic.count,
    bloom: useBloom,
    minFlightHeight: Number(minFlightHeight().toFixed(2)),
  });

  return { render, resize, info, setWorldVisible, restore, dispose };
}
