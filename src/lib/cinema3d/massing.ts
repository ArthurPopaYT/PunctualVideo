import * as THREE from 'three';
import type { Ring } from './arad';

/**
 * Shared solid-massing helpers. Every solid in the city (OSM footprints, hero landmarks,
 * ramparts, bridge decks) carries `aInfo` = (top height, mark, seed) and is merged into ONE mesh.
 * Marks: 0 city fabric · 1 hero façade (windows + warm uplight) · 2 hero stone (no windows)
 *        3 emissive accent (clock face) · 4 earthwork / bridge structure.
 * Wire segments are collected as [x1,y1,z1, x2,y2,z2, mark].
 */
export const MARK = { fabric: 0, hero: 1, stone: 2, glow: 3, earth: 4 } as const;

export const toVec = (ring: Ring) => {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i < ring.length; i += 2) pts.push(new THREE.Vector2(ring[i], -ring[i + 1]));
  return pts;
};

/** Tag any geometry for the merged city mesh; optionally collect its crisp edges. */
export function tag(src: THREE.BufferGeometry, top: number, mark: number, seed: number, edges?: number[], minY = 0.01) {
  const g = src.index ? src.toNonIndexed() : src;
  if (g !== src) src.dispose();
  g.deleteAttribute('uv');
  const n = g.attributes.position.count;
  const info = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) info.set([top, mark, seed], i * 3);
  g.setAttribute('aInfo', new THREE.BufferAttribute(info, 3));
  if (edges) {
    const e = new THREE.EdgesGeometry(g, 30);
    const p = e.attributes.position.array;
    for (let i = 0; i < p.length; i += 6) {
      if (p[i + 1] < minY && p[i + 4] < minY) continue; // outline at the base is dropped
      edges.push(p[i], p[i + 1], p[i + 2], p[i + 3], p[i + 4], p[i + 5], mark);
    }
    e.dispose();
  }
  return g;
}

/** Extrude a footprint (outer ring + courtyards) from y0 up by h. */
export function extrude(rings: Ring[], h: number, mark: number, seed: number, edges?: number[], y0 = 0) {
  const shape = new THREE.Shape(toVec(rings[0]));
  for (const hole of rings.slice(1)) shape.holes.push(new THREE.Path(toVec(hole)));
  const g = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, steps: 1, curveSegments: 1 });
  g.rotateX(-Math.PI / 2); // shape (x, −z) + depth → world (x, y up, z)
  if (y0) g.translate(0, y0, 0);
  return tag(g, y0 + h, mark, seed, edges, y0 + 0.01);
}

/** Axis-aligned-in-local-frame box centred on (x, z), rotated by `rot` around Y, sitting on y0. */
export function box(x: number, z: number, w: number, d: number, y0: number, h: number, rot: number, mark: number, seed: number, edges?: number[]) {
  const g = new THREE.BoxGeometry(w, h, d);
  g.rotateY(rot);
  g.translate(x, y0 + h / 2, z);
  return tag(g, y0 + h, mark, seed, edges, y0 + 0.01);
}

/** Pyramid / cone (4 sides = pyramidal spire) centred on (x, z), base radius r, sitting on y0. */
export function spire(x: number, z: number, r: number, y0: number, h: number, sides: number, rot: number, mark: number, seed: number, edges?: number[]) {
  const g = new THREE.ConeGeometry(r, h, sides, 1);
  g.rotateY(rot + Math.PI / sides);
  g.translate(x, y0 + h / 2, z);
  return tag(g, y0 + h, mark, seed, edges, y0 + 0.01);
}
