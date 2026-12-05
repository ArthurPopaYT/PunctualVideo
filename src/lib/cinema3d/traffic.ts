import * as THREE from 'three';
import { ARAD } from './arad';
import { FOG_FN, GOLD, WORLD_UNIFORMS } from './glsl';
import { rng } from './world';

interface Path {
  pts: number[]; // x, z pairs
  cum: number[]; // cumulative length at each point
  len: number;
}

/** Stitch primary + secondary OSM ways that share end nodes into long drivable chains. */
function arteries(): Path[] {
  const ways = ARAD.r.filter(([cls]) => cls <= 1).map(([, , line]) => line.slice());
  const used: boolean[] = ways.map(() => false);
  const heading = (l: number[], atEnd: boolean) => {
    const i = atEnd ? l.length - 4 : 0;
    return Math.atan2(l[i + 3] - l[i + 1], l[i + 2] - l[i]);
  };
  const grow = (chain: number[]) => {
    for (let found = true; found; ) {
      found = false;
      const tx = chain[chain.length - 2];
      const tz = chain[chain.length - 1];
      for (let j = 0; j < ways.length; j++) {
        if (used[j]) continue;
        let w = ways[j];
        if (w[w.length - 2] === tx && w[w.length - 1] === tz) {
          w = [];
          for (let k = ways[j].length - 2; k >= 0; k -= 2) w.push(ways[j][k], ways[j][k + 1]);
        } else if (w[0] !== tx || w[1] !== tz) continue;
        const turn = Math.abs(Math.atan2(Math.sin(heading(w, false) - heading(chain, true)), Math.cos(heading(w, false) - heading(chain, true))));
        if (turn > 1.0) continue; // no hairpins: keep following the same street
        chain.push(...w.slice(2));
        used[j] = found = true;
        break;
      }
    }
  };
  const out: Path[] = [];
  ways.forEach((w, i) => {
    if (used[i]) return;
    used[i] = true;
    const chain = w.slice();
    grow(chain);
    const rev: number[] = [];
    for (let k = chain.length - 2; k >= 0; k -= 2) rev.push(chain[k], chain[k + 1]);
    grow(rev);
    const cum = [0];
    for (let k = 2; k < rev.length; k += 2) cum.push(cum[cum.length - 1] + Math.hypot(rev[k] - rev[k - 2], rev[k + 1] - rev[k - 1]));
    const len = cum[cum.length - 1];
    if (len > 14) out.push({ pts: rev, cum, len });
  });
  return out;
}

const vertex = /* glsl */ `
  ${WORLD_UNIFORMS}
  ${FOG_FN}
  attribute vec3 aT; // x: 0 tail → 1 head, y: tone (0 headlight, 1 taillight), z: −1 / +1 across the streak
  varying vec2 vT;
  varying float vA;
  varying float vS;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vT = aT.xy;
    vS = aT.z;
    vA = 1.0 - haze(wp.xyz);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;
const fragment = /* glsl */ `
  ${GOLD}
  varying vec2 vT;
  varying float vA;
  varying float vS;
  void main() {
    // headlights: warm ivory-gold · opposite lane: restrained crimson-amber taillights (#FF5A36)
    vec3 head = mix(vec3(1.0, 0.92, 0.76), vec3(1.0, 0.353, 0.212), vT.y);
    vec3 tail = mix(GOLD * 0.45, vec3(0.5, 0.1, 0.05), vT.y);
    float gain = mix(3.0, 1.7, vT.y);
    vec3 col = mix(tail, head, vT.x * vT.x) * (0.18 + gain * pow(vT.x, 4.0)); // HDR head → soft bloom
    float across = 1.0 - abs(vS);                                              // soft streak edges
    gl_FragColor = vec4(col * vA * vT.x * across, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export interface Traffic {
  mesh: THREE.Mesh;
  update: (time: number) => void;
  count: number;
}

/** Luminous light-trails gliding along the real primary/secondary roads — one draw call. */
export function createTraffic(uniforms: Record<string, THREE.IUniform>, count = 220): Traffic {
  const paths = arteries();
  const total = paths.reduce((s, p) => s + p.len, 0);
  const rand = rng(77);
  const cars = Array.from({ length: count }, () => {
    let pick = rand() * total;
    const path = paths.find((p) => (pick -= p.len) <= 0) ?? paths[0];
    return { path, s0: rand() * path.len, speed: 4 + rand() * 4, len: 3.6 + rand() * 3.2, dir: rand() < 0.5 ? 1 : -1 };
  });

  const pos = new Float32Array(count * 12);
  const aT = new Float32Array(count * 12);
  const index: number[] = [];
  cars.forEach((c, i) => {
    const tone = c.dir > 0 ? 0 : 1;
    aT.set([0, tone, -1, 0, tone, 1, 1, tone, -1, 1, tone, 1], i * 12);
    index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2);
  });
  const geo = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('position', posAttr);
  geo.setAttribute('aT', new THREE.BufferAttribute(aT, 3));
  geo.setIndex(index);
  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: vertex,
    fragmentShader: fragment,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;

  const at = (p: Path, s: number, out: [number, number]) => {
    const d = Math.min(p.len, Math.max(0, s));
    let k = 1;
    while (k < p.cum.length - 1 && p.cum[k] < d) k++;
    const f = (d - p.cum[k - 1]) / (p.cum[k] - p.cum[k - 1] || 1);
    out[0] = p.pts[k * 2 - 2] + (p.pts[k * 2] - p.pts[k * 2 - 2]) * f;
    out[1] = p.pts[k * 2 - 1] + (p.pts[k * 2 + 1] - p.pts[k * 2 - 1]) * f;
  };
  const head: [number, number] = [0, 0];
  const tail: [number, number] = [0, 0];
  const W = 0.11;
  const Y = 0.07;

  const update = (time: number) => {
    cars.forEach((c, i) => {
      const s = (c.s0 + c.speed * time) % (c.path.len + c.len);
      at(c.path, c.dir > 0 ? s : c.path.len - s, head);
      at(c.path, c.dir > 0 ? s - c.len : c.path.len - s + c.len, tail);
      const dx = head[0] - tail[0];
      const dz = head[1] - tail[1];
      const l = Math.hypot(dx, dz) || 1;
      const nx = -dz / l;
      const nz = dx / l;
      const lx = nx * 0.2; // keep to the right-hand lane
      const lz = nz * 0.2;
      pos.set(
        [
          tail[0] + lx - nx * W, Y, tail[1] + lz - nz * W,
          tail[0] + lx + nx * W, Y, tail[1] + lz + nz * W,
          head[0] + lx - nx * W, Y, head[1] + lz - nz * W,
          head[0] + lx + nx * W, Y, head[1] + lz + nz * W,
        ],
        i * 12,
      );
    });
    posAttr.needsUpdate = true;
  };
  update(0);
  return { mesh, update, count };
}
