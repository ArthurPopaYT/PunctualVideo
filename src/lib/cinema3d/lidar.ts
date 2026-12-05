import * as THREE from 'three';
import { ARAD, eachEdge, RAMPART_H } from './arad';
import { FOG_FN, GOLD, SCAN_FN, WORLD_UNIFORMS } from './glsl';
import { rng } from './world';

const vertex = /* glsl */ `
  ${WORLD_UNIFORMS}
  ${SCAN_FN}
  ${FOG_FN}
  uniform float uPixelRatio;
  attribute float aSize;
  varying float vScan;
  varying float vA;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vec4 mv = viewMatrix * wp;
    vScan = lidarScan(wp.xz);
    // near-camera fade: points dissolve as the drone gets close, so none ever pops up oversized
    float cameraDist = length(cameraPosition - wp.xyz);
    vA = (1.0 - haze(wp.xyz)) * smoothstep(4.0, 18.0, cameraDist);
    // distance attenuation (≈45 % smaller than before), clamped so points stay fine sparks, never blobs
    gl_PointSize = clamp(aSize * uPixelRatio * (16.5 / -mv.z), 1.0, 1.65 * uPixelRatio) * (1.0 + vScan * 0.35);
    gl_Position = projectionMatrix * mv;
  }
`;
const fragment = /* glsl */ `
  ${GOLD}
  varying float vScan;
  varying float vA;
  void main() {
    float a = 1.0 - smoothstep(0.3, 0.5, length(gl_PointCoord - 0.5)); // soft anti-aliased disc
    if (a < 0.01) discard;
    // muted warm gold at low opacity; the scan wave lifts it gently, never to white
    vec3 col = mix(vec3(0.65, 0.5, 0.25) * 0.95, GOLD_LIGHT * 1.05, vScan);
    a *= 0.85;
    gl_FragColor = vec4(col * a * vA * (0.5 + vScan * 0.5), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/**
 * Subtle survey cloud on the fortress bastions and both Mureș banks (rooftops stay clean).
 * One THREE.Points (one draw call); parks and canopies live in foliage.ts.
 */
export function createLidar(uniforms: Record<string, THREE.IUniform>, pixelRatio: number, target = 31000) {
  const rand = rng(4242);
  const pts: number[] = [];
  const sizes: number[] = [];
  const along = (x1: number, z1: number, x2: number, z2: number, y: number, step: number, size: number, jitter = 0) => {
    const len = Math.hypot(x2 - x1, z2 - z1);
    // stochastic rounding keeps density uniform even on edges shorter than one step
    const n = Math.floor(len / step + rand());
    for (let k = 0; k < n; k++) {
      const t = rand();
      pts.push(x1 + (x2 - x1) * t + (rand() - 0.5) * jitter, y, z1 + (z2 - z1) * t + (rand() - 0.5) * jitter);
      sizes.push(size * (0.8 + rand() * 0.5));
    }
  };

  let fortLen = 0;
  for (const l of ARAD.f) for (let i = 0; i + 3 < l.length; i += 2) fortLen += Math.hypot(l[i + 2] - l[i], l[i + 3] - l[i + 1]);
  let shoreLen = 0;
  for (const poly of ARAD.w) for (const ring of poly) eachEdge(ring, (a, c, d, e) => (shoreLen += Math.hypot(d - a, e - c)));

  // fortress terrain + riverbanks only: no points are placed on building rooftops
  const fortStep = fortLen / (target * 0.1);
  const shoreStep = shoreLen / (target * 0.16);

  for (const l of ARAD.f) {
    for (let i = 0; i + 3 < l.length; i += 2) along(l[i], l[i + 1], l[i + 2], l[i + 3], RAMPART_H + 0.04, fortStep, 1.6, 0.5);
  }
  for (const poly of ARAD.w) {
    for (const ring of poly) eachEdge(ring, (x1, z1, x2, z2) => along(x1, z1, x2, z2, 0.03, shoreStep, 1.1, 1.2));
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  geo.setAttribute('aSize', new THREE.Float32BufferAttribute(sizes, 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: { ...uniforms, uPixelRatio: { value: pixelRatio } },
    vertexShader: vertex,
    fragmentShader: fragment,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  return { points, count: sizes.length };
}
