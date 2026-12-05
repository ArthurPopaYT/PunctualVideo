import * as THREE from 'three';
import { ARAD, FORT, inRing, isWater, PALAT } from './arad';
import { FOG_FN, SCAN_FN, WORLD_UNIFORMS } from './glsl';
import { FORT_INNER, fortStar, scaleRing } from './landmarks';
import { streetLamps } from './lights';
import { rng } from './world';

const vertex = /* glsl */ `
  ${WORLD_UNIFORMS}
  ${SCAN_FN}
  ${FOG_FN}
  uniform float uPixelRatio;
  attribute float aSize;
  attribute float aKind;
  varying float vScan;
  varying float vA;
  varying float vH;
  varying float vLamp;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vec4 mv = viewMatrix * wp;
    vScan = lidarScan(wp.xz);
    vA = 1.0 - haze(wp.xyz);
    vH = clamp(wp.y / 1.4, 0.0, 1.0);
    // aKind 1 = streetlamp (aSize < 0: its dim reflection on the water)
    vLamp = aKind * (aSize < 0.0 ? 0.32 : 1.0);
    float s = abs(aSize);
    float canopy = clamp(s * uPixelRatio * (26.0 / -mv.z), 1.0, 2.6 * uPixelRatio) * (1.0 + vScan * 0.5);
    float lamp = clamp(s * uPixelRatio * (42.0 / -mv.z), 2.4 * uPixelRatio, 6.5 * uPixelRatio);
    gl_PointSize = mix(canopy, lamp, aKind);
    gl_Position = projectionMatrix * mv;
  }
`;
const fragment = /* glsl */ `
  varying float vScan;
  varying float vA;
  varying float vH;
  varying float vLamp;
  void main() {
    float r = length(gl_PointCoord - 0.5);
    if (vLamp > 0.0) {
      // warm sodium-amber lamp (#FFBD59): tiny hot core, soft falloff
      float g = exp(-r * r * 20.0) * (1.0 - smoothstep(0.38, 0.5, r));
      if (g < 0.01) discard;
      gl_FragColor = vec4(vec3(1.0, 0.741, 0.349) * g * vA * vLamp * 1.5, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      return;
    }
    float a = 1.0 - smoothstep(0.3, 0.5, r);
    if (a < 0.01) discard;
    // deep muted slate-gold, brighter toward the crown; shimmers when the scan wave passes
    vec3 col = mix(vec3(0.15, 0.145, 0.13), vec3(0.47, 0.37, 0.19), vH) * (0.42 + 0.5 * vH);
    col = mix(col, vec3(1.0, 0.82, 0.4) * 1.25, vScan * (0.35 + 0.65 * vH));
    gl_FragColor = vec4(col * a * vA, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/** Coarse occupancy grid of building bounding boxes so trees never grow through roofs. */
function builtTest() {
  const cell = 4;
  const grid = new Map<number, number[][]>();
  const key = (cx: number, cz: number) => (cx + 512) * 2048 + (cz + 512);
  for (const b of ARAD.b) {
    const r = b[1] as number[];
    const q = [Infinity, Infinity, -Infinity, -Infinity];
    for (let i = 0; i < r.length; i += 2) {
      q[0] = Math.min(q[0], r[i]);
      q[1] = Math.min(q[1], r[i + 1]);
      q[2] = Math.max(q[2], r[i]);
      q[3] = Math.max(q[3], r[i + 1]);
    }
    for (let cx = Math.floor(q[0] / cell); cx <= Math.floor(q[2] / cell); cx++) {
      for (let cz = Math.floor(q[1] / cell); cz <= Math.floor(q[3] / cell); cz++) {
        const k = key(cx, cz);
        if (!grid.has(k)) grid.set(k, []);
        grid.get(k)!.push(q);
      }
    }
  }
  return (x: number, z: number, pad: number) =>
    (grid.get(key(Math.floor(x / cell), Math.floor(z / cell))) ?? []).some((q) => x > q[0] - pad && x < q[2] + pad && z > q[1] - pad && z < q[3] + pad);
}

/**
 * Organic LiDAR canopy — ONE THREE.Points (~30k): tree crowns along both Mureș embankments,
 * Parcul Eminescu (behind the Palace), Parcul Reconcilierii, the fortress glacis and interior,
 * plus low stippled terrain returns across the parade ground.
 */
export function createFoliage(uniforms: Record<string, THREE.IUniform>, pixelRatio: number, target = 30000) {
  const rand = rng(9001);
  const built = builtTest();
  const pts: number[] = [];
  const sizes: number[] = [];
  const star = fortStar();
  const inner = scaleRing(star, FORT_INNER - 0.05);
  const glacisIn = scaleRing(star, 1.04);
  const glacisOut = scaleRing(star, 1.3);
  const free = (x: number, z: number) => !isWater(x, z) && !built(x, z, 0.35);

  /** One crown: a flattened blob of returns on top of a short trunk. */
  const tree = (x: number, z: number, n: number) => {
    const h = 0.55 + rand() * 0.75;
    const r = 0.32 + rand() * 0.38;
    for (let k = 0; k < n; k++) {
      const a = rand() * Math.PI * 2;
      const u = Math.sqrt(rand());
      const lift = Math.sqrt(1 - u * u) * (0.45 + rand() * 0.55);
      pts.push(x + Math.cos(a) * u * r, h * (0.45 + 0.55 * lift), z + Math.sin(a) * u * r);
      sizes.push(0.85 + rand() * 0.6);
    }
  };
  const grove = (budget: number, sample: () => [number, number] | null, per = 12) => {
    for (let made = 0, guard = 0; made < budget && guard < budget * 4; guard++) {
      const p = sample();
      if (!p || !free(p[0], p[1])) continue;
      tree(p[0], p[1], per);
      made += per;
    }
  };
  const disc = (cx: number, cz: number, rx: number, rz: number) => (): [number, number] => {
    const a = rand() * Math.PI * 2;
    const u = Math.sqrt(rand());
    return [cx + Math.cos(a) * u * rx, cz + Math.sin(a) * u * rz];
  };

  // 1) both Mureș embankments: tree belts hugging the shoreline (land side only)
  const shore = ARAD.w.reduce((a, b) => (b[0].length > a[0].length ? b : a))[0];
  const n = shore.length;
  const segs: number[] = [0];
  for (let i = 0; i < n; i += 2) segs.push(segs[segs.length - 1] + Math.hypot(shore[(i + 2) % n] - shore[i], shore[(i + 3) % n] - shore[i + 1]));
  const shoreLen = segs[segs.length - 1];
  grove(target * 0.46, () => {
    const d = rand() * shoreLen;
    let k = 1;
    while (k < segs.length - 1 && segs[k] < d) k++;
    const i = (k - 1) * 2;
    const [x1, z1, x2, z2] = [shore[i], shore[i + 1], shore[(i + 2) % n], shore[(i + 3) % n]];
    const len = Math.hypot(x2 - x1, z2 - z1) || 1;
    const t = (d - segs[k - 1]) / len;
    const off = (0.5 + rand() * rand() * 4.5) * (rand() < 0.5 ? 1 : -1);
    return [x1 + (x2 - x1) * t + (-(z2 - z1) / len) * off, z1 + (z2 - z1) * t + ((x2 - x1) / len) * off];
  });
  // 2) Parcul Eminescu — between the Palace and the river
  grove(target * 0.1, disc(PALAT.x + 11, PALAT.z - 1, 7.5, 9));
  // 3) Parcul Reconcilierii
  grove(target * 0.08, disc(-80, 38, 7, 6));
  // 4) Cetatea Aradului: wooded glacis around the bastions + groves inside the star
  const around = (): [number, number] => [FORT.x + (rand() - 0.5) * 130, FORT.z + (rand() - 0.5) * 130];
  grove(target * 0.14, () => {
    const p = around();
    return inRing(glacisOut, p[0], p[1]) && !inRing(glacisIn, p[0], p[1]) ? p : null;
  });
  grove(target * 0.1, () => {
    const p = around();
    return inRing(inner, p[0], p[1]) && rand() < 0.5 + 0.5 * Math.sin(p[0] * 0.35) * Math.cos(p[1] * 0.31) ? p : null;
  });
  // 5) low stippled terrain returns across the fortress interior (never an empty black void)
  for (let made = 0, guard = 0; made < target * 0.12 && guard < target; guard++) {
    const p = around();
    if (!inRing(inner, p[0], p[1]) || built(p[0], p[1], 0.1)) continue;
    pts.push(p[0], 0.03 + rand() * 0.1, p[1]);
    sizes.push(0.7 + rand() * 0.4);
    made++;
  }

  // streetlamps ride in the same draw call (aKind = 1)
  const canopy = sizes.length;
  const lamps = streetLamps();
  for (const v of lamps.pts) pts.push(v);
  for (const v of lamps.sizes) sizes.push(v);
  const kind = new Float32Array(sizes.length);
  kind.fill(1, canopy);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  geo.setAttribute('aSize', new THREE.Float32BufferAttribute(sizes, 1));
  geo.setAttribute('aKind', new THREE.BufferAttribute(kind, 1));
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
  return { points, count: canopy, lamps: lamps.sizes.length };
}
