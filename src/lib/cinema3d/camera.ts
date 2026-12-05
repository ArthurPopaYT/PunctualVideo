import * as THREE from 'three';
import { PALAT, toLatLon } from './arad';
import { TOWER } from './landmarks';
import { clamp01, lerp, LENS_AIM, LENS_ORIGIN, smoothstep } from './world';

/**
 * Scroll → camera choreography (one continuous path, no cuts).
 *  0.00–0.30  Inside the fully masked lens: iris opens, push through the throat, FOV 36 → 48
 *  0.30–0.80  Drone spline: dive over Cetatea Aradului, across Podul Decebal, onto the boulevard
 *  0.80–1.00  Climb into an unobstructed elevated hover: boulevard below, clock tower right, Mureș behind
 */
export const ACT1_END = 0.3;
// The camera stays inside the barrel (rear at z ≈ −4.84) until ≈ 29.5 % scroll, so the city is
// only ever seen through the throat for the whole of 0–28 %. It hands over to the spline at 30 %.
const EXIT_Z = -5.2;
export const LENS_HIDE_Z = -5.0; // just past the barrel's rear → cull the lens group
export const ALT_START = 160;
export const ALT_END = 28;

const O = new THREE.Vector3(LENS_ORIGIN.x, LENS_ORIGIN.y, LENS_ORIGIN.z);
/** Optical axis in world space (lens-local −Z). */
export const LENS_DIR = new THREE.Vector3(LENS_AIM.x, LENS_AIM.y, LENS_AIM.z).sub(O).normalize();
const onAxis = (z: number) => O.clone().addScaledVector(LENS_DIR, -z);

// Positions and look targets are index-aligned (sampled with the same parameter).
const FLIGHT = new THREE.CatmullRomCurve3(
  [
    onAxis(EXIT_Z),
    onAxis(EXIT_Z - 40),
    new THREE.Vector3(92, 25, 50), // over the south-east bastions
    new THREE.Vector3(58, 14.5, 22), // heart of the star fortress
    new THREE.Vector3(22, 10, 20), // Mureș, west bank of the fortress
    new THREE.Vector3(-8, 9, 17), // Podul Decebal
    new THREE.Vector3(-40, 12.5, 19), // climb out over the roofs toward the boulevard's south end
    new THREE.Vector3(-66, 18, 18), // elevated hero hover: clear of every roof, looking up Bulevardul Revoluției
  ],
  false,
  'centripetal',
);
const LOOK = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(LENS_AIM.x, 0, LENS_AIM.z),
    new THREE.Vector3(LENS_AIM.x - 1, 0, LENS_AIM.z + 0.2),
    new THREE.Vector3(52, 0, 18),
    new THREE.Vector3(10, 0, 20),
    new THREE.Vector3(-14, 0, 16),
    new THREE.Vector3(-40, 0, 0),
    new THREE.Vector3(PALAT.x - 8, 0.8, PALAT.z + 12),
    new THREE.Vector3(TOWER.x - 5, 1.5, TOWER.z - 1),
  ],
  false,
  'centripetal',
);
/** Wide screens pan left at the end so the clock tower sits off-centre right, river behind it. */
const FINAL_PAN = 8.5;
const Y_START = FLIGHT.points[0].y;
const Y_END = Math.min(...FLIGHT.points.map((p) => p.y));
/** Throat opening in lens-rig space (radius, z) — drives where the flare grazes the glass. */
const THROAT = { r: 1.06 * 0.8, z: 0.1 * 0.8 };

export interface CameraState {
  position: THREE.Vector3;
  target: THREE.Vector3;
  fov: number;
  roll: number;
  near: number;
  iris: number; // 0..1
  flare: number; // anamorphic streak strength 0..1
  throat: number; // on-screen radius of the lens throat (NDC, vertical units)
  lensVisible: boolean;
  act: 1 | 2;
  altitude: number; // HUD metres (160 → 28, scaled from the real camera height)
  lat: number; // real WGS84 position under the camera
  lon: number;
}

export function newCameraState(): CameraState {
  return {
    position: new THREE.Vector3(),
    target: new THREE.Vector3(),
    fov: 36,
    roll: 0,
    near: 0.08,
    iris: 0,
    flare: 0,
    throat: 0.35,
    lensVisible: true,
    act: 1,
    altitude: ALT_START,
    lat: 0,
    lon: 0,
  };
}

/**
 * Start distance on the optical axis: the front rim plus part of the knurled ring fill the
 * frame at FOV 36°. Portrait phones back off so the rim is never cropped sideways.
 */
export function startZ(aspect: number) {
  const halfV = Math.tan(THREE.MathUtils.degToRad(18));
  return 0.48 + (aspect >= 1 ? 2.15 : 1.85) / (halfV * Math.min(1, aspect));
}

export function cameraAt(progress: number, out: CameraState, aspect = 16 / 9) {
  const s = clamp01(progress);
  const p = out.position;
  const t = out.target;

  if (s <= ACT1_END) {
    const k = s / ACT1_END;
    // accelerate into the lens (ease-in); exit speed matches the start of the spline
    const z = lerp(startZ(aspect), EXIT_Z, k * k * (1.6 - 0.6 * k));
    p.copy(O).addScaledVector(LENS_DIR, -z);
    t.copy(p).addScaledVector(LENS_DIR, 60);
    out.fov = lerp(36, 48, smoothstep(0.15, 1, k));
    out.roll = 0;
    out.near = 0.08;
    out.iris = smoothstep(0, 0.88, k);
    // the streak rides the upper edge of the glass and is gone before the camera reaches the throat
    out.flare = (0.3 + 0.7 * smoothstep(0, 0.45, out.iris)) * smoothstep(0.15, 1.3, z);
    out.throat = THROAT.r / (Math.max(z - THROAT.z, 0.05) * Math.tan(THREE.MathUtils.degToRad(out.fov / 2)));
    out.lensVisible = z > LENS_HIDE_Z;
    out.act = 1;
    out.altitude = ALT_START;
  } else {
    const f = (s - ACT1_END) / (1 - ACT1_END);
    // small initial speed (continuity with the dive) → cruise → long ease-out into the hover
    const u = clamp01(0.125 * f * (1 - f) * (1 - f) + f * f * (3 - 2 * f));
    FLIGHT.getPoint(u, p);
    LOOK.getPoint(u, t);
    t.x -= FINAL_PAN * clamp01((aspect - 0.7) / 0.9) * smoothstep(0.62, 1, u);
    out.throat = 9;
    out.fov = lerp(48, 42, smoothstep(0, 1, f));
    out.roll = THREE.MathUtils.degToRad(4) * Math.sin(f * Math.PI * 2) * (1 - smoothstep(0.68, 1, f));
    out.near = 0.6;
    out.iris = 1;
    out.flare = 0;
    out.lensVisible = false;
    out.act = 2;
    out.altitude = Math.round(lerp(ALT_END, ALT_START, clamp01((p.y - Y_END) / (Y_START - Y_END))));
  }

  const ll = toLatLon(p.x, p.z);
  out.lat = ll.lat;
  out.lon = ll.lon;
  return out;
}

/** Lowest camera height along the flyover (roofs top out at ≈3.8 units, ramparts at 0.9). */
export function minFlightHeight(samples = 300) {
  const st = newCameraState();
  let min = Infinity;
  for (let i = 0; i <= samples; i++) min = Math.min(min, cameraAt(ACT1_END + ((1 - ACT1_END) * i) / samples, st).position.y);
  return min;
}
