/** Geometry helpers for scripts/fetch-arad-osm.mjs (projection, cleanup, ring stitching, clipping). */

const M_PER_DEG = 111194.93; // mean metres per degree of latitude

/** Equirectangular projection → local units. x = east, z = south (north is −z). */
export function makeProjector(origin, metresPerUnit = 10) {
  const kx = (Math.cos((origin.lat * Math.PI) / 180) * M_PER_DEG) / metresPerUnit;
  const kz = M_PER_DEG / metresPerUnit;
  return (lat, lon) => [(lon - origin.lon) * kx, -(lat - origin.lat) * kz];
}

export const r2 = (v) => Math.round(v * 100) / 100;
const same = (a, b) => a[0] === b[0] && a[1] === b[1];

/** Round to 2 decimals, drop duplicate + collinear vertices. Rings are returned un-closed. */
export function clean(points, closed, eps = 0.02) {
  let p = points.map(([x, z]) => [r2(x), r2(z)]);
  if (closed && p.length > 1 && same(p[0], p[p.length - 1])) p.pop();
  p = p.filter((q, i) => i === 0 || !same(q, p[i - 1]));
  const out = [];
  const n = p.length;
  for (let i = 0; i < n; i++) {
    if (!closed && (i === 0 || i === n - 1)) {
      out.push(p[i]);
      continue;
    }
    const a = out.length ? out[out.length - 1] : p[(i - 1 + n) % n];
    const b = p[i];
    const c = p[(i + 1) % n];
    const len = Math.hypot(c[0] - a[0], c[1] - a[1]);
    const cross = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
    if (len < 1e-9 || cross / len >= eps) out.push(b);
  }
  return out;
}

/** Ramer–Douglas–Peucker for open polylines. */
export function rdp(pts, tol) {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [s, e] = stack.pop();
    const [ax, az] = pts[s];
    const [bx, bz] = pts[e];
    const len = Math.hypot(bx - ax, bz - az) || 1e-9;
    let worst = -1;
    let max = tol;
    for (let i = s + 1; i < e; i++) {
      const d = Math.abs((pts[i][0] - ax) * (bz - az) - (pts[i][1] - az) * (bx - ax)) / len;
      if (d > max) {
        max = d;
        worst = i;
      }
    }
    if (worst > 0) {
      keep[worst] = 1;
      stack.push([s, worst], [worst, e]);
    }
  }
  return pts.filter((_, i) => keep[i]);
}

export function area(ring) {
  let a = 0;
  for (let i = 0; i < ring.length; i++) {
    const [x1, z1] = ring[i];
    const [x2, z2] = ring[(i + 1) % ring.length];
    a += x1 * z2 - x2 * z1;
  }
  return Math.abs(a) / 2;
}

export function centroid(ring) {
  let x = 0;
  let z = 0;
  for (const p of ring) {
    x += p[0];
    z += p[1];
  }
  return [x / ring.length, z / ring.length];
}

export function inside(pt, ring) {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i];
    const [xj, zj] = ring[j];
    if (zi > pt[1] !== zj > pt[1] && pt[0] < ((xj - xi) * (pt[1] - zi)) / (zj - zi) + xi) c = !c;
  }
  return c;
}

/** Join member ways (arrays of [lat, lon]) end-to-end into closed rings. */
export function stitch(ways) {
  const pool = ways.filter((w) => w.length > 1).map((w) => w.slice());
  const rings = [];
  while (pool.length) {
    let cur = pool.pop();
    let grew = true;
    while (grew && !same(cur[0], cur[cur.length - 1])) {
      grew = false;
      for (let i = 0; i < pool.length; i++) {
        const w = pool[i];
        const head = cur[0];
        const tail = cur[cur.length - 1];
        if (same(tail, w[0])) cur = cur.concat(w.slice(1));
        else if (same(tail, w[w.length - 1])) cur = cur.concat(w.slice(0, -1).reverse());
        else if (same(head, w[w.length - 1])) cur = w.slice(0, -1).concat(cur);
        else if (same(head, w[0])) cur = w.slice(1).reverse().concat(cur);
        else continue;
        pool.splice(i, 1);
        grew = true;
        break;
      }
    }
    if (cur.length >= 4 && same(cur[0], cur[cur.length - 1])) rings.push(cur);
  }
  return rings;
}

/** Sutherland–Hodgman clip of a ring against an axis-aligned box [minX, minZ, maxX, maxZ]. */
export function clipRing(ring, [minX, minZ, maxX, maxZ]) {
  const edges = [
    [0, minX, 1],
    [0, maxX, -1],
    [1, minZ, 1],
    [1, maxZ, -1],
  ];
  let out = ring;
  for (const [axis, lim, sign] of edges) {
    const src = out;
    out = [];
    const isIn = (p) => (p[axis] - lim) * sign >= 0;
    for (let i = 0; i < src.length; i++) {
      const a = src[i];
      const b = src[(i + 1) % src.length];
      const ain = isIn(a);
      const bin = isIn(b);
      if (ain) out.push(a);
      if (ain !== bin) {
        const t = (lim - a[axis]) / (b[axis] - a[axis]);
        out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      }
    }
    if (out.length < 3) return [];
  }
  return out;
}

export const flat = (ring) => ring.flatMap(([x, z]) => [r2(x), r2(z)]);
