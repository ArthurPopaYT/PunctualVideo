import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {
  bezelRing,
  bladeGeometry,
  BLADES,
  engravingTexture,
  IRIS_CLOSED,
  IRIS_OPEN,
  lathe,
  LENS_FRONT_Z,
  LENS_SCALE,
  MASK_Z,
  poseBlades,
  THROAT_R,
} from './lensParts';
import { brushedTexture, knurlTexture, turnedTexture } from './lensTextures';

export interface Lens {
  group: THREE.Group;
  /** 0 = nearly closed peephole → 1 = throat fully open */
  setIris: (t: number) => void;
  /** 1 = coated glass fully present → 0 = gone (camera about to pass through it) */
  setGlass: (level: number) => void;
  dispose: () => void;
}

/**
 * Full-mask cine lens. Seen from the front: matte camera-body plate (hides the whole world
 * outside the barrel) → flared knurled focus ring → chamfered front rim with a razor-thin gold
 * ring → stepped baffle recess with engraved markings → coated meniscus → 9-blade iris →
 * sawtooth-baffled throat opening onto the city.
 */
export function createLens(maxAniso: number): Lens {
  const group = new THREE.Group();
  const owned: { dispose: () => void }[] = [];
  const own = <T extends { dispose: () => void }>(x: T) => (owned.push(x), x);
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material) => {
    const m = new THREE.Mesh(own(geo), mat);
    group.add(m);
    return m;
  };

  const turned = own(turnedTexture(maxAniso));
  const knurl = own(knurlTexture(maxAniso, 120));
  const brushed = own(brushedTexture(maxAniso));

  const anodized = own(
    new THREE.MeshPhysicalMaterial({
      color: 0x272930,
      metalness: 0.9,
      roughness: 0.65, // × turned map (0.38–0.67) → 0.25–0.44
      roughnessMap: turned,
      bumpMap: turned,
      bumpScale: 0.35,
      clearcoat: 0.45,
      clearcoatRoughness: 0.22,
      side: THREE.DoubleSide,
    }),
  );
  const knurled = own(
    new THREE.MeshStandardMaterial({
      color: 0x22242a,
      metalness: 0.88,
      roughness: 0.58,
      roughnessMap: knurl,
      bumpMap: knurl,
      bumpScale: 2.2,
      side: THREE.DoubleSide,
    }),
  );
  const gold = own(new THREE.MeshStandardMaterial({ color: 0xfbb829, metalness: 1, roughness: 0.2 }));
  const titanium = own(
    new THREE.MeshStandardMaterial({
      color: 0x4a4e58,
      metalness: 0.9,
      roughness: 0.92, // × brushed map → 0.26–0.39
      roughnessMap: brushed,
      bumpMap: brushed,
      bumpScale: 0.6,
      side: THREE.DoubleSide,
    }),
  );

  // Barrel: chamfered rim → stepped front recess → throat → iris chamber → long inner tube
  const T = THROAT_R;
  const F = LENS_FRONT_Z;
  const barrel = lathe([
    [2.06, 0.34], [2.06, -6.0], [1.5, -6.05], [1.42, -6.0], [1.42, -0.42], [1.98, -0.42],
    [1.98, 0.1], [T, 0.1], [T, 0.16], [1.1, 0.18], [1.2, 0.18], [1.2, 0.26], [1.32, 0.26],
    [1.32, 0.34], [1.46, 0.34], [1.46, 0.44], [1.86, 0.44], [1.86, F], [1.94, F], [2.02, 0.5], [2.06, 0.34],
  ]);
  // Sawtooth optical baffles down the throat (kill stray reflections, read as real lens interior)
  const saw: [number, number][] = [];
  for (let z = -1.0; z > -5.6; z -= 0.66) saw.push([1.42, z + 0.14], [1.3, z], [1.42, z - 0.02]);
  const baffles = lathe(saw);
  add(mergeGeometries([barrel, baffles]), anodized);
  barrel.dispose();
  baffles.dispose();

  // Flared knurled focus ring (its sloped face is what the camera sees) + thin gold ring
  add(lathe([[2.07, 0.2], [3.05, -1.1], [3.05, -1.5], [2.95, -1.6], [2.0, -1.6]], 256), knurled);
  add(lathe([[1.893, F], [1.893, F + 0.012], [1.925, F + 0.012], [1.925, F]]), gold);

  // Camera-body plate: opaque matte obsidian far past the barrel → nothing leaks around the lens
  const mask = add(
    new THREE.RingGeometry(1.9, 400, 96, 1),
    own(new THREE.MeshBasicMaterial({ color: 0x040405, side: THREE.DoubleSide })),
  );
  mask.position.z = MASK_Z;

  // Engraved markings on the widest step of the recess
  const engr = add(
    bezelRing(1.52, 1.8),
    own(new THREE.MeshBasicMaterial({ map: own(engravingTexture(maxAniso)), transparent: true, opacity: 0.95, depthWrite: false })),
  );
  engr.position.z = 0.443;
  // bezelRing maps u = 0.25 to the top of the ring and u = 0.75 to the bottom (see engravingTexture)
  engr.rotation.z = 0;

  // 9-blade iris (one draw call) in the chamber between the front stop (z 0.1) and rear wall (z −0.42)
  const blades = new THREE.InstancedMesh(own(bladeGeometry()), titanium, BLADES);
  blades.position.z = -0.16;
  group.add(blades);
  const setIris = (t: number) => poseBlades(blades, THREE.MathUtils.lerp(IRIS_CLOSED, IRIS_OPEN, t));
  setIris(0);

  // Coated meniscus seated on the last step: physical specular + iridescent coating (no transmission pass)
  const R = 5.2;
  const glassGeo = new THREE.SphereGeometry(R, 96, 16, 0, Math.PI * 2, 0, Math.asin(1.12 / R));
  glassGeo.rotateX(Math.PI / 2);
  glassGeo.translate(0, 0, 0.3 - R);
  const glass = add(
    glassGeo,
    own(
      new THREE.MeshPhysicalMaterial({
        color: 0x0b0c0e,
        metalness: 0,
        roughness: 0.05,
        transparent: true,
        opacity: 0.14,
        clearcoat: 1,
        clearcoatRoughness: 0.03,
        iridescence: 0.85,
        iridescenceIOR: 1.6,
        depthWrite: false,
      }),
    ),
  );
  glass.renderOrder = 2;

  // The coating's studio reflections fade before the camera reaches the glass (no smeared blobs)
  const glassMat = glass.material as THREE.MeshPhysicalMaterial;
  const setGlass = (level: number) => {
    glassMat.opacity = 0.14 * level;
    glass.visible = level > 0.01;
  };

  group.scale.setScalar(LENS_SCALE);
  return { group, setIris, setGlass, dispose: () => owned.forEach((d) => d.dispose()) };
}
