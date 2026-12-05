/**
 * Shared GLSL chunks. Custom shaders author colour in display space and finish with toLinear():
 * the frame is rendered into an HDR buffer, bloomed, then ACES tone-mapped by OutputPass.
 * Only values pushed well above 1.0 (LiDAR pulse, traffic, landmark rims, flare) reach the
 * bloom threshold — façades and metal stay razor-sharp.
 */

export const WORLD_UNIFORMS = /* glsl */ `
  uniform float uTime;
  uniform vec2 uScanCenter;   // Palatul Administrativ (x, z)
  uniform vec4 uMap;          // baked map: centre x, centre z, half-width, half-depth
  uniform vec3 uFogColor;
  uniform float uFogDensity;
`;

/** Calm concentric LiDAR wave from the Palace: one ring every 6 s, crisp edge + soft trail. */
export const SCAN_FN = /* glsl */ `
  float lidarScan(vec2 xz) {
    float t = mod(uTime, 6.0) / 6.0;
    float radius = t * 230.0;
    float behind = radius - length(xz - uScanCenter);
    float edge = smoothstep(2.6, 0.0, abs(behind));
    float trail = behind > 0.0 ? exp(-behind * 0.06) * 0.3 : 0.0;
    return min(edge + trail, 1.0) * (1.0 - smoothstep(0.7, 1.0, t));
  }
`;

/** Exponential distance fog + soft super-ellipse fade where the baked map ends. */
export const FOG_FN = /* glsl */ `
  float mapEdge(vec2 xz) {
    vec2 q = abs(xz - uMap.xy) / uMap.zw;
    return smoothstep(0.74, 1.0, pow(pow(q.x, 4.0) + pow(q.y, 4.0), 0.25));
  }
  float haze(vec3 wp) {
    float d = length(cameraPosition - wp);
    float f = 1.0 - exp(-pow(d * uFogDensity, 2.0));
    return clamp(max(f, mapEdge(wp.xz)), 0.0, 1.0);
  }
  // distance fog + a low golden-obsidian layer that pools near the ground toward the horizon
  vec3 applyFog(vec3 col, vec3 wp) {
    float h = haze(wp);
    float d = length(cameraPosition - wp);
    float low = (1.0 - exp(-d * 0.0055)) * exp(-max(wp.y, 0.0) * 0.5) * (1.0 - mapEdge(wp.xz));
    vec3 fc = uFogColor + vec3(0.085, 0.056, 0.024) * low;
    return mix(col, fc, clamp(h + low * 0.3 * (1.0 - h), 0.0, 1.0));
  }
  vec3 toLinear(vec3 c) { return pow(max(c, vec3(0.0)), vec3(2.2)); }
`;

export const GOLD = /* glsl */ `const vec3 GOLD = vec3(0.961, 0.651, 0.137);
const vec3 GOLD_LIGHT = vec3(1.0, 0.82, 0.4);`;

/** Cheap deterministic hashes (no textures) for windows, roof plant and ground micro-detail. */
export const HASH_FN = /* glsl */ `
  float hash3(vec3 p) {
    p = fract(p * vec3(0.1031, 0.1030, 0.0973));
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }
  float hash2(vec2 p) { return hash3(vec3(p, 7.13)); }
`;

/** Screen-space anti-aliased iso-line (≈ px pixels wide at any distance, no moiré). */
export const ISO_FN = /* glsl */ `
  float isoLine(float v, float spacing, float px) {
    float f = v / spacing;
    float w = max(fwidth(f), 1e-4);
    float d = abs(fract(f - 0.5) - 0.5);
    float line = 1.0 - smoothstep(w * px * 0.5, w * px, d);
    return line * (1.0 - smoothstep(0.25, 0.5, w));
  }
`;
