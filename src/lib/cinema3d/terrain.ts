import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ARAD, eachEdge, MAP, type Ring } from './arad';
import { FOG_FN, GOLD, HASH_FN, ISO_FN, SCAN_FN, WORLD_UNIFORMS } from './glsl';
import { BRIDGE_LAMP, bridgeSpans } from './landmarks';

export const WATER_Y = -0.18;
/** Bridges whose lamps streak across the water (Decebal, Traian, Titulescu, Iuliu Maniu). */
const SPAN_COUNT = bridgeSpans().length;

const toVec = (ring: Ring) => {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i < ring.length; i += 2) pts.push(new THREE.Vector2(ring[i], -ring[i + 1]));
  return pts;
};

const vertex = /* glsl */ `
  attribute float aShore; // water only: 1 at the bank → 0 mid-river
  varying vec3 vWorld;
  varying float vShore;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorld = wp.xyz;
    vShore = aShore;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const fragment = /* glsl */ `
  ${WORLD_UNIFORMS}
  ${GOLD}
  ${SCAN_FN}
  ${FOG_FN}
  ${ISO_FN}
  ${HASH_FN}
  #define SPANS ${SPAN_COUNT}
  const float LAMP = ${BRIDGE_LAMP.toFixed(2)};
  uniform vec4 uSpanA[SPANS]; // bridge start x, z + deck width
  uniform vec4 uSpanB[SPANS]; // bridge end x, z
  varying vec3 vWorld;
  varying float vShore;
  void main() {
    vec3 V = normalize(cameraPosition - vWorld);
    float scan = lidarScan(vWorld.xz);
    vec3 col;
    if (vWorld.y < -0.09) {
      // Mureș: obsidian gloss, animated micro-ripples, warm reflections of the city glow
      // four crossing wave trains (irrational ratios → no repeating grid), faded with distance
      vec2 p = vWorld.xz;
      vec2 g = vec2(0.0);
      g += vec2(0.80, 0.60) * cos(dot(p, vec2(0.80, 0.60)) * 1.93 + uTime * 0.90);
      g += vec2(-0.50, 0.87) * cos(dot(p, vec2(-0.50, 0.87)) * 2.71 - uTime * 0.70) * 0.8;
      g += vec2(0.20, -0.98) * cos(dot(p, vec2(0.20, -0.98)) * 4.13 + uTime * 1.10) * 0.5;
      g += vec2(0.95, -0.31) * cos(dot(p, vec2(0.95, -0.31)) * 1.07 - uTime * 0.45);
      float calm = 1.0 - smoothstep(40.0, 240.0, length(cameraPosition - vWorld));
      vec3 n = normalize(vec3(g.x * 0.03 * calm, 1.0, g.y * 0.03 * calm));
      vec3 R = reflect(-V, n);
      float fres = pow(1.0 - max(dot(n, V), 0.0), 4.0);
      vec3 sky = uFogColor + GOLD * 0.3 * exp(-R.y * R.y * 14.0);
      // deep twilight navy satin, clearly cooler/lighter than the obsidian land even seen from straight above
      col = vec3(0.038, 0.052, 0.078) + sky * (0.45 + fres * 1.4);     // glossy obsidian: dark body, bright grazing sheen
      col += GOLD * 0.038 * calm * max(g.x + g.y, 0.0);                // soft ripple glints
      // shoreline: soft foam / embankment-light glow fading out from the banks, breathing with the ripples
      float bank = vShore * vShore;
      col += vec3(0.68, 0.55, 0.36) * bank * (0.2 + 0.06 * (g.x + g.y));
      col += vec3(0.75, 0.74, 0.7) * isoLine(vShore, 0.34, 1.2) * 0.05 * smoothstep(0.08, 0.5, vShore);
      col += GOLD_LIGHT * pow(max(dot(R, normalize(vec3(-0.45, 0.3, -0.84))), 0.0), 120.0) * 0.8;
      col += GOLD_LIGHT * scan * 0.06;
      // reflected golden light streaks under each bridge: one thin vertical smear per lamp,
      // stretched away from the deck and wobbling with the ripples
      float streaks = 0.0;
      float mist = 0.0;
      for (int i = 0; i < SPANS; i++) {
        vec2 a = uSpanA[i].xy;
        vec2 ab = uSpanB[i].xy - a;
        float len = length(ab);
        vec2 dir = ab / len;
        vec2 rel = p - a;
        float t = dot(rel, dir);
        float perp = dot(rel, vec2(-dir.y, dir.x));
        float off = abs(perp) - uSpanA[i].z * 0.5;                 // distance out from the parapet
        float inSpan = smoothstep(-0.5, 0.5, t) * (1.0 - smoothstep(len - 0.5, len + 0.5, t));
        float lane = t / LAMP + (g.x + g.y) * 0.035 * smoothstep(0.0, 3.0, off);
        float wl = fwidth(lane);
        float lampLine = 1.0 - smoothstep(0.07 + wl, 0.16 + wl, abs(fract(lane) - 0.5));
        lampLine *= 1.0 - smoothstep(0.35, 0.8, wl);
        streaks += lampLine * inSpan * smoothstep(0.0, 0.25, off) * exp(-max(off, 0.0) * 0.42);
        mist += inSpan * exp(-max(off, 0.0) * 0.25);
      }
      col += mix(GOLD, GOLD_LIGHT, 0.5) * streaks * 0.55;
      col += GOLD * mist * 0.022;
    } else {
      // street level: matte basalt, never an empty void — elevation contours, block micro-detail,
      // and the 250 m survey range rings around the Palace
      float rings = isoLine(length(vWorld.xz - uScanCenter), 25.0, 1.2);
      vec2 q = vWorld.xz;
      float elev = sin(q.x * 0.045 + 1.3) * cos(q.y * 0.038 - 0.6) * 1.9
                 + sin(q.x * 0.11 - q.y * 0.083) * 0.75
                 + sin(q.x * 0.021 + q.y * 0.017) * 2.6;
      float minor = isoLine(elev, 0.2, 1.0);
      float major = isoLine(elev, 1.0, 1.4);
      vec2 pv = q / 0.5;                                             // 5 m paving / parcel grid
      float fw = max(fwidth(pv.x), fwidth(pv.y));
      float near = 1.0 - smoothstep(0.12, 0.45, fw);
      vec2 gd = abs(fract(pv - 0.5) - 0.5) / max(fwidth(pv), vec2(1e-4));
      float joints = (1.0 - min(min(gd.x, gd.y), 1.0)) * near;
      float tone = hash2(floor(pv)) * near;
      col = vec3(0.105, 0.112, 0.128) * (0.86 + 0.3 * tone + 0.07 * sin(elev * 1.7));
      col += vec3(0.55, 0.46, 0.33) * (minor * 0.065 + major * 0.115);
      col += vec3(0.14, 0.15, 0.175) * joints * 0.25;
      col += GOLD * rings * (0.07 + scan * 0.48);
      col += GOLD_LIGHT * scan * (0.09 + (minor + major) * 0.14);
    }
    // faint warm mist pooling in the Mureș valley (strongest over the water, low and far)
    {
      float d = length(cameraPosition - vWorld);
      float valley = vWorld.y < -0.09 ? 1.0 : 0.0;
      col += vec3(0.15, 0.098, 0.04) * valley * (1.0 - exp(-d * 0.011)) * 0.5;
    }
    gl_FragColor = vec4(toLinear(applyFog(col, vWorld)), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/** Land (with the real river cut out) + a water sheet recessed underneath — one draw call. */
export function createTerrain(uniforms: Record<string, THREE.IUniform>) {
  const pad = 90;
  const land = new THREE.Shape([
    new THREE.Vector2(MAP.x - MAP.hx - pad, -(MAP.z - MAP.hz - pad)),
    new THREE.Vector2(MAP.x + MAP.hx + pad, -(MAP.z - MAP.hz - pad)),
    new THREE.Vector2(MAP.x + MAP.hx + pad, -(MAP.z + MAP.hz + pad)),
    new THREE.Vector2(MAP.x - MAP.hx - pad, -(MAP.z + MAP.hz + pad)),
  ]);
  const shapes: THREE.Shape[] = [land];
  for (const poly of ARAD.w) {
    land.holes.push(new THREE.Path(toVec(poly[0])));
    for (const island of poly.slice(1)) shapes.push(new THREE.Shape(toVec(island)));
  }
  const landGeo = new THREE.ShapeGeometry(shapes);
  landGeo.rotateX(-Math.PI / 2);

  landGeo.setAttribute('aShore', new THREE.BufferAttribute(new Float32Array(landGeo.attributes.position.count), 1));

  // Water sheet: a 15 m grid under the river only, carrying the distance to the nearest bank
  // per vertex (drives the shoreline foam / glow without any texture).
  const segs: number[] = [];
  let [wx0, wz0, wx1, wz1] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const poly of ARAD.w) {
    for (const ring of poly) {
      eachEdge(ring, (x1, z1, x2, z2) => {
        segs.push(x1, z1, x2, z2);
        wx0 = Math.min(wx0, x1);
        wz0 = Math.min(wz0, z1);
        wx1 = Math.max(wx1, x1);
        wz1 = Math.max(wz1, z1);
      });
    }
  }
  const CELL = 1.5;
  const nx = Math.ceil((wx1 - wx0 + 6) / CELL);
  const nz = Math.ceil((wz1 - wz0 + 6) / CELL);
  const waterGeo = new THREE.PlaneGeometry(nx * CELL, nz * CELL, nx, nz);
  waterGeo.rotateX(-Math.PI / 2);
  waterGeo.translate(wx0 - 3 + (nx * CELL) / 2, WATER_Y, wz0 - 3 + (nz * CELL) / 2);
  const wp = waterGeo.attributes.position;
  const shore = new Float32Array(wp.count);
  for (let i = 0; i < wp.count; i++) {
    const x = wp.getX(i);
    const z = wp.getZ(i);
    let best = 16; // squared distance, capped at 4 units
    for (let k = 0; k < segs.length; k += 4) {
      const ex = segs[k + 2] - segs[k];
      const ez = segs[k + 3] - segs[k + 1];
      const t = Math.max(0, Math.min(1, ((x - segs[k]) * ex + (z - segs[k + 1]) * ez) / (ex * ex + ez * ez || 1)));
      const dx = x - segs[k] - ex * t;
      const dz = z - segs[k + 1] - ez * t;
      best = Math.min(best, dx * dx + dz * dz);
    }
    shore[i] = 1 - Math.min(1, Math.sqrt(best) / 3.2);
  }
  waterGeo.setAttribute('aShore', new THREE.BufferAttribute(shore, 1));

  const geo = mergeGeometries([landGeo.toNonIndexed(), waterGeo.toNonIndexed()]);
  landGeo.dispose();
  waterGeo.dispose();
  const spans = bridgeSpans().slice(0, SPAN_COUNT);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      ...uniforms,
      uSpanA: { value: spans.map((s) => new THREE.Vector4(s.ax, s.az, s.w, 0)) },
      uSpanB: { value: spans.map((s) => new THREE.Vector4(s.bx, s.bz, 0, 0)) },
    },
    vertexShader: vertex,
    fragmentShader: fragment,
    // push the ground back a hair so road / shore lines never z-fight it
    polygonOffset: true,
    polygonOffsetFactor: 2,
    polygonOffsetUnits: 2,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  return mesh;
}
