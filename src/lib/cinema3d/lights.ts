import { ARAD, isWater } from './arad';
import { BRIDGE_LAMP, bridgeSpans } from './landmarks';

const WATER_Y = -0.18; // keep in sync with terrain.ts

const dSeg = (x: number, z: number, a: [number, number], b: [number, number]) => {
  const ex = b[0] - a[0];
  const ez = b[1] - a[1];
  const t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez)));
  return Math.hypot(x - a[0] - ex * t, z - a[1] - ez * t);
};

/**
 * Streetlamp arteries (drawn inside the foliage THREE.Points, see foliage.ts): twin kerb rows along Bulevardul Revoluției, twin rows
 * on every bridge (each with a faint mirrored point on the water), single row on the promenade.
 */
export function streetLamps() {
  const pts: number[] = [];
  const sizes: number[] = [];
  const lamp = (x: number, z: number, y: number, size: number) => {
    pts.push(x, y, z);
    sizes.push(size);
  };
  const row = (line: number[], spacing: number, off: number, y: number, size: number) => {
    let carry = spacing / 2;
    for (let i = 0; i + 3 < line.length; i += 2) {
      const [x1, z1, x2, z2] = [line[i], line[i + 1], line[i + 2], line[i + 3]];
      const len = Math.hypot(x2 - x1, z2 - z1);
      if (len < 1e-3) continue;
      const nx = (-(z2 - z1) / len) * off;
      const nz = ((x2 - x1) / len) * off;
      for (; carry < len; carry += spacing) lamp(x1 + ((x2 - x1) * carry) / len + nx, z1 + ((z2 - z1) * carry) / len + nz, y, size);
      carry -= len;
    }
  };

  // Bulevardul Revoluției: every primary / secondary way hugging the boulevard axis
  const axis = ARAD.landmarks.revolutiei;
  const nearAxis = (x: number, z: number) => axis.some((p, i) => i + 1 < axis.length && dSeg(x, z, p, axis[i + 1]) < 6);
  for (const [cls, bridge, line] of ARAD.r) {
    if (cls > 1 || bridge) continue;
    let on = true;
    for (let k = 0; k < line.length && on; k += 2) on = nearAxis(line[k], line[k + 1]);
    if (on) for (const side of [-1, 1]) row(line, 1.5, side * 0.42, 0.34, 1.5);
    else if (cls === 0) row(line, 3.2, 0.4, 0.3, 1.05); // other arteries: sparser, dimmer
  }
  // bridges: twin rows + vertical reflections
  for (const s of bridgeSpans()) {
    const dx = (s.bx - s.ax) / s.len;
    const dz = (s.bz - s.az) / s.len;
    for (let t = BRIDGE_LAMP / 2; t < s.len; t += BRIDGE_LAMP) {
      for (const side of [-1, 1]) {
        const x = s.ax + dx * t - dz * side * (s.w / 2);
        const z = s.az + dz * t + dx * side * (s.w / 2);
        lamp(x, z, 0.36, 1.6);
        const rx = x - dz * side * 0.5;
        const rz = z + dx * side * 0.5;
        if (isWater(rx, rz)) lamp(rx, rz, WATER_Y + 0.01, -1.3);
      }
    }
  }
  // riverside promenade: lamps set back from the main river's shoreline
  // (land side picked per lamp; each casts a faint reflection onto the water)
  const shore = ARAD.w.reduce((a, b) => (b[0].length > a[0].length ? b : a))[0];
  const sn = shore.length;
  let carry = 1.3;
  for (let i = 0; i < sn; i += 2) {
    const [x1, z1, x2, z2] = [shore[i], shore[i + 1], shore[(i + 2) % sn], shore[(i + 3) % sn]];
    const len = Math.hypot(x2 - x1, z2 - z1);
    if (len < 1e-3) continue;
    const nx = -(z2 - z1) / len;
    const nz = (x2 - x1) / len;
    for (; carry < len; carry += 2.6) {
      const px = x1 + ((x2 - x1) * carry) / len;
      const pz = z1 + ((z2 - z1) * carry) / len;
      const side = isWater(px + nx * 0.5, pz + nz * 0.5) ? -1 : 1;
      if (isWater(px + nx * 0.5 * side, pz + nz * 0.5 * side)) continue;
      lamp(px + nx * 0.5 * side, pz + nz * 0.5 * side, 0.28, 1.15);
      if (isWater(px - nx * 0.45 * side, pz - nz * 0.45 * side)) lamp(px - nx * 0.45 * side, pz - nz * 0.45 * side, WATER_Y + 0.01, -1.0);
    }
    carry -= len;
  }

  return { pts, sizes };
}
