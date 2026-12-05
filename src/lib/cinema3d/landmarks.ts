import * as THREE from 'three';
import { ARAD, FORT, PALAT, RAMPART_H, type Ring } from './arad';
import { box, extrude, MARK, spire } from './massing';

export const PALACE_H = 2.4;
/** Clock tower of Palatul Administrativ: 54 m, behind the central risalit of the boulevard façade. */
export const TOWER = { x: -36.9, z: -33.15, top: 5.4 } as const;
/** Palace axis (its long wing runs along (0.902, 0.431) in x/z) as a rotation around Y. */
const PALACE_ROT = -Math.atan2(0.431, 0.902);
export const BRIDGE_LAMP = 1.6; // lamp spacing along the bridges (shared with the water reflections)

export interface Span { ax: number; az: number; bx: number; bz: number; len: number; w: number }

/** Bridge spans (Decebal, Traian, Titulescu, Iuliu Maniu); twin carriageways share one deck. */
export function bridgeSpans(): Span[] {
  const out: Span[] = [];
  for (const [cls, bridge, l] of ARAD.r) {
    if (!bridge || cls > 1) continue;
    let s = { ax: l[0], az: l[1], bx: l[l.length - 2], bz: l[l.length - 1] };
    const twin = out.find((o) => Math.hypot((o.ax + o.bx - s.ax - s.bx) / 2, (o.az + o.bz - s.az - s.bz) / 2) < 2.5);
    if (!twin) {
      out.push({ ...s, len: Math.hypot(s.bx - s.ax, s.bz - s.az), w: 1.1 });
      continue;
    }
    if ((twin.bx - twin.ax) * (s.bx - s.ax) + (twin.bz - twin.az) * (s.bz - s.az) < 0) s = { ax: s.bx, az: s.bz, bx: s.ax, bz: s.az };
    twin.ax = (twin.ax + s.ax) / 2;
    twin.az = (twin.az + s.az) / 2;
    twin.bx = (twin.bx + s.bx) / 2;
    twin.bz = (twin.bz + s.bz) / 2;
    twin.len = Math.hypot(twin.bx - twin.ax, twin.bz - twin.az);
    twin.w = 1.8;
  }
  return out;
}

/** The star trace of Cetatea Aradului (longest rampart way), un-closed. */
export function fortStar(): Ring {
  const star = ARAD.f.reduce((a, b) => (b.length > a.length ? b : a)).slice();
  const n = star.length;
  if (n > 4 && star[0] === star[n - 2] && star[1] === star[n - 1]) star.length = n - 2;
  return star;
}
export const scaleRing = (ring: Ring, s: number): Ring => ring.map((v, i) => (i % 2 ? FORT.z : FORT.x) + (v - (i % 2 ? FORT.z : FORT.x)) * s);
/** Stepped earthen terraces: [outer scale, inner scale, height]. The parade ground starts at FORT_INNER. */
export const FORT_INNER = 0.76;
const TERRACES: [number, number, number][] = [
  [1, 0.93, 0.32],
  [0.93, 0.86, 0.62],
  [0.86, FORT_INNER, RAMPART_H],
];

function palace(edges: number[]) {
  const g: THREE.BufferGeometry[] = [];
  const { x, z } = TOWER;
  const r = PALACE_ROT;
  const ex = [0.902, 0.431];
  const ez = [-0.431, 0.902];
  // stepped tiers: shaft → clock stage → belfry → pyramidal spire
  g.push(box(x, z, 1.0, 1.0, 0, 3.3, r, MARK.hero, 0.91, edges));
  g.push(box(x, z, 1.12, 1.12, 3.3, 0.07, r, MARK.stone, 0.2, edges));
  g.push(box(x, z, 0.78, 0.78, 3.37, 0.83, r, MARK.stone, 0.2, edges));
  g.push(box(x, z, 0.9, 0.9, 4.2, 0.06, r, MARK.stone, 0.2, edges));
  g.push(box(x, z, 0.56, 0.56, 4.26, 0.44, r, MARK.stone, 0.2, edges));
  g.push(spire(x, z, 0.46, 4.7, TOWER.top - 4.7, 4, r, MARK.stone, 0.2, edges));
  // tiny glowing clock faces on the four sides of the clock stage
  for (const [ux, uz, w, d] of [[ex[0], ex[1], 0.02, 0.3], [-ex[0], -ex[1], 0.02, 0.3], [ez[0], ez[1], 0.3, 0.02], [-ez[0], -ez[1], 0.3, 0.02]]) {
    g.push(box(x + ux * 0.395, z + uz * 0.395, w, d, 3.64, 0.3, r, MARK.glow, 0));
  }
  // corner roof cupolas
  for (const [cx, cz] of [[-35.7, -36.43], [-30.06, -33.71], [-33.09, -27.34], [-38.71, -30.07]]) {
    const l = Math.hypot(PALAT.x - cx, PALAT.z - cz);
    const px = cx + ((PALAT.x - cx) / l) * 0.8;
    const pz = cz + ((PALAT.z - cz) / l) * 0.8;
    g.push(box(px, pz, 0.62, 0.62, PALACE_H, 0.34, r, MARK.stone, 0.2, edges));
    g.push(spire(px, pz, 0.46, PALACE_H + 0.34, 0.6, 4, r, MARK.stone, 0.2, edges));
  }
  return g;
}

/** Garrison church at the heart of the fortress (nave centre). */
export const CHURCH = { x: FORT.x + 1.6, z: FORT.z + 0.4 } as const;

function fortress(edges: number[]) {
  const g: THREE.BufferGeometry[] = [];
  const star = fortStar();
  for (const [outer, inner, h] of TERRACES) g.push(extrude([scaleRing(star, outer), scaleRing(star, inner)], h, MARK.earth, 0.5, edges));
  // recessed star-moat: fine contours tracing the counterscarp outside the bastions + the inner ditch
  for (const s of [1.07, 1.13, FORT_INNER - 0.035]) {
    const m = scaleRing(star, s);
    for (let i = 0; i < m.length; i += 2) edges.push(m[i], 0.02, m[i + 1], m[(i + 2) % m.length], 0.02, m[(i + 3) % m.length], MARK.earth);
  }
  // garrison barracks ringing the parade ground (clear of the real OSM footprints inside the star)
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + 0.52;
    g.push(box(FORT.x + Math.cos(a) * 23, FORT.z + Math.sin(a) * 23, 7, 1.5, 0, 0.85, Math.PI / 2 - a, MARK.fabric, 0.13 + k * 0.05, edges));
  }
  // fortress church: nave + west tower + spire
  g.push(box(CHURCH.x, CHURCH.z, 3.2, 1.3, 0, 1.3, 0, MARK.hero, 0.37, edges));
  g.push(box(CHURCH.x - 2.05, CHURCH.z, 0.95, 0.95, 0, 2.5, 0, MARK.stone, 0.2, edges));
  g.push(spire(CHURCH.x - 2.05, CHURCH.z, 0.6, 2.5, 1.3, 4, 0, MARK.stone, 0.2, edges));
  return g;
}

function bridges(edges: number[]) {
  const g: THREE.BufferGeometry[] = [];
  for (const s of bridgeSpans()) {
    const dx = (s.bx - s.ax) / s.len;
    const dz = (s.bz - s.az) / s.len;
    const rot = Math.atan2(-dz, dx);
    const mx = (s.ax + s.bx) / 2;
    const mz = (s.az + s.bz) / 2;
    g.push(box(mx, mz, s.len, s.w, -0.09, 0.09, rot, MARK.earth, 0.5)); // deck flush with the road
    for (const side of [-1, 1]) {
      const o = (side * s.w) / 2;
      g.push(box(mx - dz * o, mz + dx * o, s.len, 0.06, 0, 0.08, rot, MARK.earth, 0.5, edges)); // parapets
    }
    const piers = Math.max(2, Math.round(s.len / 5));
    for (let k = 0; k < piers; k++) {
      const t = ((k + 0.5) / piers) * s.len;
      g.push(box(s.ax + dx * t, s.az + dz * t, 0.5, s.w + 0.7, -0.6, 0.57, rot, MARK.earth, 0.5)); // dark piers into the water
    }
  }
  return g;
}

/** Hero silhouettes, all tagged for the single merged city mesh. */
export function createLandmarks(edges: number[]): THREE.BufferGeometry[] {
  return [...palace(edges), ...fortress(edges), ...bridges(edges)];
}
