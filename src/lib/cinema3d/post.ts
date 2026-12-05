import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { Pass } from 'three/examples/jsm/postprocessing/Pass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

/** Zero-cost probe: records how many draw calls the scene itself used this frame. */
class CallProbe extends Pass {
  calls = 0;
  constructor() {
    super();
    this.needsSwap = false;
  }
  render(renderer: THREE.WebGLRenderer) {
    this.calls = renderer.info.render.calls;
  }
}

export interface Post {
  render: () => void;
  setSize: (w: number, h: number, pixelRatio: number) => void;
  sceneCalls: () => number;
  dispose: () => void;
}

/**
 * Restrained cinema grade: HDR scene (4× MSAA) → UnrealBloom (threshold 0.82, strength 0.38,
 * radius 0.55) → ACES filmic output. Only HDR sources — LiDAR pulse, traffic heads, landmark
 * rims, the anamorphic flare — cross the threshold. Without bloom it renders straight to the
 * canvas (materials tone-map themselves).
 */
export function createPost(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
  useBloom: boolean,
): Post {
  if (!useBloom) {
    return {
      render: () => renderer.render(scene, camera),
      setSize: () => {},
      sceneCalls: () => renderer.info.render.calls,
      dispose: () => {},
    };
  }
  const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
  const composer = new EffectComposer(renderer, target);
  const probe = new CallProbe();
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.48, 0.55, 0.72);
  const output = new OutputPass();
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(probe);
  composer.addPass(bloom);
  composer.addPass(output);

  return {
    render: () => composer.render(),
    setSize: (w, h, pixelRatio) => {
      composer.setPixelRatio(pixelRatio);
      composer.setSize(w, h);
    },
    sceneCalls: () => probe.calls,
    dispose: () => {
      bloom.dispose();
      output.dispose();
      composer.dispose();
      target.dispose();
    },
  };
}
