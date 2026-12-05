import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ARAD, PALAT, type Ring } from './arad';
import { FOG_FN, GOLD, ISO_FN, SCAN_FN, WORLD_UNIFORMS } from './glsl';
import { bridgeSpans, createLandmarks, PALACE_H } from './landmarks';
import { extrude, MARK } from './massing';

/** Roof / corner wire segments: [x1,y1,z1, x2,y2,z2, mark] per segment (mark 0 fabric, 1 landmark). */
export interface CityBuild {
  mesh: THREE.Mesh;
  edges: number[];
  count: number;
}

const BLVD_COUNT = ARAD.landmarks.revolutiei.length;
const SPAN_COUNT = Math.max(1, bridgeSpans().length);

const vertex = /* glsl */ `
  attribute vec3 aInfo; // top height, mark (see massing.ts), per-building seed
  varying vec3 vWorld;
  varying vec3 vN;
  varying vec3 vInfo;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorld = wp.xyz;
    vN = normal;
    vInfo = aInfo;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const fragment = /* glsl */ `
  ${WORLD_UNIFORMS}
  ${GOLD}
  ${SCAN_FN}
  ${FOG_FN}
  ${ISO_FN}
  varying vec3 vWorld;
  varying vec3 vN;
  varying vec3 vInfo;
  const vec3 AMBER = vec3(1.0, 0.741, 0.349);      // #FFBD59
  const vec3 TUNGSTEN = vec3(1.0, 0.89, 0.702);    // #FFE3B3
  const vec3 MOON_TOP = vec3(0.18, 0.21, 0.28);    // cool moonlit slate-graphite roofs
  const vec3 KEY_COL = vec3(0.92, 0.68, 0.36);     // warm-gold grazing key
  const vec3 SHADOW = vec3(0.085, 0.098, 0.132);   // lifted twilight shadow faces
  // low key from the river / boulevard side (east–south-east of the old town)
  const vec3 KEY_DIR = vec3(0.7, 0.32, 0.64) / 1.0012;
  #define BLVD ${BLVD_COUNT}
  #define SPANS ${SPAN_COUNT}
  uniform vec2 uBlvd[BLVD];   // Bulevardul Revoluției axis
  uniform vec4 uSpan[SPANS];  // bridge decks: ax, az, bx, bz
  float segDist(vec2 p, vec2 a, vec2 b) {
    vec2 ab = b - a;
    float t = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-4), 0.0, 1.0);
    return length(p - a - ab * t);
  }
  /** 1 right beside the boulevard / bridgeheads → 0 a block away. */
  float streetGlow(vec2 p) {
    float d = 1e4;
    for (int i = 0; i < BLVD - 1; i++) d = min(d, segDist(p, uBlvd[i], uBlvd[i + 1]));
    for (int i = 0; i < SPANS; i++) d = min(d, segDist(p, uSpan[i].xy, uSpan[i].zw));
    return 1.0 - smoothstep(0.6, 4.5, d);
  }
  void main() {
    vec3 n = normalize(vN);
    vec3 V = normalize(cameraPosition - vWorld);
    float mark = vInfo.y;
    float seed = vInfo.z;
    float roof = step(0.7, n.y);
    float hm = vWorld.y * 10.0;                    // metres above the street
    float scan = lidarScan(vWorld.xz);
    float key = max(dot(n, normalize(vec3(-0.5, 0.55, -0.67))), 0.0);
    float fill = max(dot(n, normalize(vec3(0.62, 0.2, 0.76))), 0.0);
    float lightK = 0.55 + key * 1.25 + fill * 0.45;
    // street-canyon AO: bases sink into shadow, cornices catch the sky
    float ao = 0.22 + 0.48 * smoothstep(0.0, 2.5, hm) + 0.3 * smoothstep(0.0, 14.0, hm);
    float fres = pow(1.0 - max(dot(n, V), 0.0), 4.0);
    vec3 col;

    if (mark > 3.5) {
      // earthworks / bridge structure: matte obsidian with fine elevation contours on the slopes
      col = vec3(0.098, 0.1, 0.108) * lightK * (0.5 + 0.5 * ao) * (1.0 + roof * 0.2);
      col += GOLD * isoLine(vWorld.y, 0.15, 1.0) * 0.05 * (1.0 - roof);
    } else if (mark > 2.5) {
      col = TUNGSTEN * 1.35;                       // clock face: the one small HDR accent
    } else if (roof > 0.5) {
      vec3 top = MOON_TOP * (0.9 + 0.2 * fract(seed * 7.31));
      if (mark < 0.5) {
        if (seed < 0.55 && vInfo.x < 2.0) {
          // pitched tile roofs: alternating lit / shaded slopes along a per-building ridge axis
          float a = seed * 11.4;
          float q = dot(vWorld.xz, vec2(cos(a), sin(a))) / 0.8;
          float keep = 1.0 - smoothstep(0.25, 0.6, fwidth(q));
          top *= 1.0 + (abs(fract(q) - 0.5) * 2.0 - 0.5) * 0.1 * keep;
        }
        // flat roofs stay clean matte slate: no procedural plant, dots or specks
      } else {
        top += AMBER * 0.035;                      // hero roofs catch a little of their own uplighting
      }
      col = top * (0.96 + 0.08 * fres);            // flat cool top face, a faint moon sheen at grazing angles
    } else {
      // three-face read: cool roof · warm key-lit faces · deep obsidian shadow faces.
      // Shadow faces sit at #0B0D12 (a touch deeper at the pavement); faces turned toward the
      // river / boulevard catch a ~0.28 warm-gold grazing key that fades into the street canyon.
      float rise = pow(clamp(vWorld.y / max(vInfo.x, 0.01), 0.0, 1.0), 1.2);
      float kd = max(dot(n, KEY_DIR), 0.0);
      vec3 wall = SHADOW * (0.76 + 0.42 * rise);
      wall += KEY_COL * 0.46 * kd * (0.45 + 0.55 * rise);
      wall += vec3(0.55, 0.4, 0.18) * fres * 0.045 * rise;
      // ground bounce: the boulevard / bridge lamps wash the lower façades with soft amber
      float street = streetGlow(vWorld.xz);
      wall += AMBER * 0.28 * street * exp(-vWorld.y * 1.45) * (0.6 + 0.4 * kd);
      col = wall;
      if (mark < 1.5 && abs(n.y) < 0.5) {
        // world-space façade grid: 3.4 m floors, ~3.1 m window bays along the wall
        vec2 tg = normalize(vec2(-n.z, n.x) + vec2(1e-4, 0.0));
        float u = dot(vWorld.xz, tg) / 0.31 + seed * 17.0;
        float v = vWorld.y / 0.34;
        float wu = fwidth(u);
        float wv = fwidth(v);
        float lod = 1.0 - smoothstep(0.3, 0.75, max(wu, wv));       // dissolves before it can alias
        float fu = fract(u);
        float fv = fract(v);
        float bx = smoothstep(0.2, 0.2 + wu, fu) * (1.0 - smoothstep(0.8 - wu, 0.8, fu));
        float fits = step((floor(v) + 0.95) * 0.34, vInfo.x);
        float slab = (1.0 - smoothstep(0.07, 0.07 + wv, fv)) * lod;
        wall *= 1.0 + slab * 0.12;                                   // floor-slab line: a whisper, never a stripe
        wall *= 1.0 - 0.04 * bx * fits * lod;                        // barely-there bay relief
        col = wall;
      }
      if (mark > 0.5) col += AMBER * (0.08 + 0.34 * exp(-vWorld.y * 0.85)) * (0.6 + key * 0.4); // architectural uplight
    }

    col += GOLD_LIGHT * scan * (0.08 + roof * 0.18);               // LiDAR wave sweeping the roofs
    gl_FragColor = vec4(toLinear(applyFog(col, vWorld)), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/** Every real OSM footprint (L-shapes, courtyards) + the fortress ramparts → ONE merged mesh. */
export function createBuildings(uniforms: Record<string, THREE.IUniform>): CityBuild {
  const edges: number[] = [];
  const parts: THREE.BufferGeometry[] = [];
  ARAD.b.forEach((b, i) => {
    const [h, ...rings] = b;
    const palace = i === PALAT.i;
    const seed = (i * 0.6180339887) % 1;
    parts.push(extrude(rings as Ring[], palace ? PALACE_H : h, palace ? MARK.hero : MARK.fabric, seed, edges));
  });
  parts.push(...createLandmarks(edges));
  const geo = mergeGeometries(parts);
  parts.forEach((g) => g.dispose());

  const spans = bridgeSpans();
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      ...uniforms, // shared IUniform objects → uTime / scan stay live
      uBlvd: { value: ARAD.landmarks.revolutiei.map(([x, z]) => new THREE.Vector2(x, z)) },
      uSpan: { value: spans.map((s) => new THREE.Vector4(s.ax, s.az, s.bx, s.bz)) },
    },
    vertexShader: vertex,
    fragmentShader: fragment,
    polygonOffset: true, // roof wirelines sit exactly on these edges
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  return { mesh, edges, count: ARAD.b.length };
}
