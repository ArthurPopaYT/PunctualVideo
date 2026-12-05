import * as THREE from 'three';
import { ARAD, eachEdge } from './arad';
import { FOG_FN, GOLD, SCAN_FN, WORLD_UNIFORMS } from './glsl';

/** Per-vertex style: x brightness (>1.3 blooms), y LiDAR-scan gain, z fade-out distance. */
type Style = [number, number, number];

const vertex = /* glsl */ `
  ${WORLD_UNIFORMS}
  ${SCAN_FN}
  ${FOG_FN}
  attribute vec3 aStyle;
  varying float vB;
  varying float vA;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    float d = length(cameraPosition - wp.xyz);
    // distance-based alpha: far wirelines dissolve instead of aliasing into noise
    vA = (1.0 - smoothstep(aStyle.z * 0.4, aStyle.z, d)) * (1.0 - haze(wp.xyz));
    vB = aStyle.x + lidarScan(wp.xz) * aStyle.y;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;
const fragment = /* glsl */ `
  ${GOLD}
  varying float vB;
  varying float vA;
  vec3 toLinear(vec3 c) { return pow(max(c, vec3(0.0)), vec3(2.2)); }
  void main() {
    // muted amber-slate when dim → pure gold → warm white-gold when hot
    vec3 tint = mix(vec3(0.42, 0.36, 0.29), GOLD, smoothstep(0.15, 0.7, vB));
    tint = mix(tint, GOLD_LIGHT, smoothstep(1.2, 2.6, vB));
    gl_FragColor = vec4(toLinear(tint * vB) * vA, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

class Batch {
  pos: number[] = [];
  style: number[] = [];
  seg(x1: number, y1: number, z1: number, x2: number, y2: number, z2: number, s: Style) {
    this.pos.push(x1, y1, z1, x2, y2, z2);
    this.style.push(...s, ...s);
  }
  build(uniforms: Record<string, THREE.IUniform>) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    geo.setAttribute('aStyle', new THREE.Float32BufferAttribute(this.style, 3));
    const mat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: vertex,
      fragmentShader: fragment,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const lines = new THREE.LineSegments(geo, mat);
    lines.frustumCulled = false;
    return lines;
  }
}

/** Roof hairlines + road network + shorelines for the whole city — ONE LineSegments. */
export function createCityLines(edges: number[], uniforms: Record<string, THREE.IUniform>) {
  const b = new Batch();
  addRoofEdges(b, edges);
  addRoads(b);
  return b.build(uniforms);
}

/** Roof-edge wirelines. `edges` = 7 floats / segment. */
function addRoofEdges(b: Batch, edges: number[]) {
  // resting roof outlines: ~0.32 muted champagne-gold, legible between pulses, faded with distance
  const fabric: Style = [0.32, 0.5, 260];
  const hero: Style = [0.6, 0.35, 620]; // Palace, clock tower, church: tasteful warm edge light (below bloom)
  const earth: Style = [0.3, 0.6, 520]; // ramparts, terraces, bridge decks
  for (let i = 0; i < edges.length; i += 7) {
    const mark = edges[i + 6];
    b.seg(edges[i], edges[i + 1], edges[i + 2], edges[i + 3], edges[i + 4], edges[i + 5], mark === 0 ? fabric : mark >= 4 ? earth : hero);
  }
}

const ROAD: Style[] = [
  [0.9, 0.35, 620], // primary arteries: Bulevardul Revoluției, Podul Traian, Podul Decebal
  [0.55, 0.35, 480],
  [0.34, 0.35, 340],
  [0.22, 0.3, 250],
];
const ROAD_Y = 0.02;

/** Real road network (hairline veins) + both Mureș shorelines. */
function addRoads(b: Batch) {
  for (const [cls, , line] of ARAD.r) {
    const off = cls === 0 ? 0.3 : cls === 1 ? 0.18 : 0; // arteries drawn as twin kerb lines
    for (let i = 0; i + 3 < line.length; i += 2) {
      const [x1, z1, x2, z2] = [line[i], line[i + 1], line[i + 2], line[i + 3]];
      if (!off) {
        b.seg(x1, ROAD_Y, z1, x2, ROAD_Y, z2, ROAD[cls]);
        continue;
      }
      const len = Math.hypot(x2 - x1, z2 - z1) || 1;
      const nx = (-(z2 - z1) / len) * off;
      const nz = ((x2 - x1) / len) * off;
      b.seg(x1 + nx, ROAD_Y, z1 + nz, x2 + nx, ROAD_Y, z2 + nz, ROAD[cls]);
      b.seg(x1 - nx, ROAD_Y, z1 - nz, x2 - nx, ROAD_Y, z2 - nz, ROAD[cls]);
    }
  }
  const shore: Style = [0.6, 0.5, 620];
  for (const poly of ARAD.w) {
    for (const ring of poly) eachEdge(ring, (x1, z1, x2, z2) => b.seg(x1, 0.012, z1, x2, 0.012, z2, shore));
  }
}
