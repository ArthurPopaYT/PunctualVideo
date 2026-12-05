import * as THREE from 'three';
import { GOLD } from './glsl';

/**
 * Delicate horizontal anamorphic streak (camera-space additive quad). It blooms as the iris
 * cracks open on the glowing city and dissolves as the camera pushes through the barrel.
 */
const vertex = /* glsl */ `
  varying vec2 vP;
  void main() {
    vP = position.xy;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;
const fragment = /* glsl */ `
  ${GOLD}
  uniform float uFlare;
  uniform float uAspect;
  uniform float uThroat; // on-screen radius of the lens throat (NDC, vertical units)
  varying vec2 vP;
  void main() {
    // razor-thin streak grazing the upper edge of the optical glass: it sits on a chord of the
    // throat (never over the centre of the view) and slides out of frame as the camera enters
    float y = vP.y - 0.8 * uThroat;
    float x = vP.x * uAspect / max(0.5 * uThroat, 1e-3);
    float core = exp(-pow(y / 0.0022, 2.0)) * exp(-x * x);
    float halo = exp(-pow(y / 0.011, 2.0)) * exp(-x * x * 1.8) * 0.06;
    vec3 col = mix(GOLD, GOLD_LIGHT, core) * (core * 1.5 + halo);
    gl_FragColor = vec4(col * uFlare, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function createFlare() {
  const uniforms = { uFlare: { value: 0 }, uAspect: { value: 1.6 }, uThroat: { value: 0.35 } };
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: vertex,
      fragmentShader: fragment,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  mesh.frustumCulled = false;
  mesh.renderOrder = 50;
  return {
    mesh,
    set: (strength: number, aspect: number, throat: number) => {
      uniforms.uFlare.value = strength;
      uniforms.uAspect.value = aspect;
      uniforms.uThroat.value = throat;
      mesh.visible = strength > 0.002;
    },
  };
}
