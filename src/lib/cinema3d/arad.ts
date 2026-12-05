import raw from '../../data/arad-osm.json';

/**
 * Real central Arad, baked from OpenStreetMap by scripts/fetch-arad-osm.mjs.
 * Local frame: 1 unit = 10 m, +x east, +z south (north is −z), origin 46.1725° N 21.3240° E.
 * Rings are flat [x0, z0, x1, z1, …] and un-closed.
 */
export type Ring = number[];
export interface AradData {
  meta: { origin: { lat: number; lon: number }; bounds: [number, number, number, number] };
  landmarks: {
    palat: { x: number; z: number; i: number; name: string };
    fort: { x: number; z: number };
    revolutiei: [number, number][];
  };
  /** buildings: [height, outer ring, ...courtyard rings] */
  b: [number, ...Ring[]][];
  /** roads: [class 0 primary … 3 residential, bridge 0|1, polyline] */
  r: [number, number, Ring][];
  /** water polygons: [outer ring, ...island rings] */
  w: Ring[][];
  /** Cetatea Aradului rampart polylines */
  f: Ring[];
}

export const ARAD = raw as unknown as AradData;
export const PALAT = ARAD.landmarks.palat;
export const FORT = ARAD.landmarks.fort;
/** Baked map extent (centre + half sizes) — drives the soft edge fade in the shaders. */
const [bx0, bz0, bx1, bz1] = ARAD.meta.bounds;
export const MAP = { x: (bx0 + bx1) / 2, z: (bz0 + bz1) / 2, hx: (bx1 - bx0) / 2, hz: (bz1 - bz0) / 2 };

const KZ = 111194.93 / 10;
const KX = Math.cos((ARAD.meta.origin.lat * Math.PI) / 180) * KZ;

/** Scene position → real WGS84 coordinates (inverse of the bake projection). */
export function toLatLon(x: number, z: number) {
  return { lat: ARAD.meta.origin.lat - z / KZ, lon: ARAD.meta.origin.lon + x / KX };
}

/** Visit every edge of a closed ring. */
export function eachEdge(ring: Ring, fn: (x1: number, z1: number, x2: number, z2: number) => void) {
  const n = ring.length;
  for (let i = 0; i < n; i += 2) fn(ring[i], ring[i + 1], ring[(i + 2) % n], ring[(i + 3) % n]);
}

/** Thin rectangular footprints along a polyline (used to raise the fortress ramparts). */
export function wallFootprints(line: Ring, width: number): Ring[] {
  const out: Ring[] = [];
  for (let i = 0; i + 3 < line.length; i += 2) {
    const [x1, z1, x2, z2] = [line[i], line[i + 1], line[i + 2], line[i + 3]];
    const len = Math.hypot(x2 - x1, z2 - z1);
    if (len < 0.05) continue;
    const nx = (-(z2 - z1) / len) * width * 0.5;
    const nz = ((x2 - x1) / len) * width * 0.5;
    out.push([x1 + nx, z1 + nz, x2 + nx, z2 + nz, x2 - nx, z2 - nz, x1 - nx, z1 - nz]);
  }
  return out;
}
export const RAMPART_H = 0.95;

/** Even–odd point-in-ring test. */
export function inRing(r: Ring, x: number, z: number) {
  let c = false;
  for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
    if (r[i + 1] > z !== r[j + 1] > z && x < ((r[j] - r[i]) * (z - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i]) c = !c;
  }
  return c;
}
/** True over the Mureș (islands excluded). */
export function isWater(x: number, z: number) {
  return ARAD.w.some((p) => inRing(p[0], x, z) && !p.slice(1).some((h) => inRing(h, x, z)));
}
export const RAMPART_W = 0.7;
