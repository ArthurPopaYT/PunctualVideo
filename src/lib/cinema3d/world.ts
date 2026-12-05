/** Shared maths for the lens → Arad flyover (no three.js imports: usable anywhere). */

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Mulberry32 — tiny deterministic PRNG so the scene is identical on every load. */
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * The lens floats south-east of the fortress, high above the Mureș, aimed down at the star
 * bastions — so the real city is framed through the iris from the very first frame.
 */
export const LENS_ORIGIN = { x: 150, y: 62, z: 110 } as const;
export const LENS_AIM = { x: 61, y: 0, z: 17 } as const;
