import * as THREE from 'three';
import { MAP } from './arad';
import { GOLD } from './glsl';

/**
 * Backdrop dome: obsidian with a low warm horizon band, so the flyover has atmospheric depth
 * behind the fog instead of a dead void. Drawn first, never writes depth.
 */
const vertex = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;
const fragment = /* glsl */ `
  ${GOLD}
  uniform vec3 uFogColor;
  varying vec3 vDir;
  vec3 toLinear(vec3 c) { return pow(max(c, vec3(0.0)), vec3(2.2)); }
  void main() {
    float e = normalize(vDir).y;                       // sine of elevation
    float band = exp(-e * e * 38.0);                   // wide soft horizon glow
    float core = exp(-e * e * 650.0);                  // thin brighter line
    // warmest toward the north-west (behind the city as seen from the lens)
    float az = 0.55 + 0.45 * dot(normalize(vDir.xz + 1e-5), normalize(vec2(-0.7, -0.7)));
    vec3 col = uFogColor + GOLD * (band * 0.16 + core * 0.18) * az;
    col += vec3(0.024, 0.028, 0.042) * smoothstep(0.0, 0.65, e); // soft twilight zenith haze
    gl_FragColor = vec4(toLinear(col), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function createSky(uniforms: Record<string, THREE.IUniform>) {
  const geo = new THREE.SphereGeometry(900, 48, 24);
  const mat = new THREE.ShaderMaterial({
    uniforms: { uFogColor: uniforms.uFogColor },
    vertexShader: vertex,
    fragmentShader: fragment,
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(MAP.x, 0, MAP.z);
  mesh.renderOrder = -10;
  mesh.frustumCulled = false;
  return mesh;
}
