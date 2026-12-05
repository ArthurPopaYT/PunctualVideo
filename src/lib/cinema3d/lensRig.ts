import * as THREE from 'three';
import { LENS_DIR } from './camera';
import { createLens } from './lens';
import { LENS_ORIGIN, smoothstep } from './world';

/**
 * Lens rig: floats above the Mureș with its optical axis (local −Z) aimed at the star fortress.
 * Carries its own studio lights so the machined metal is lit the same wherever the rig points.
 */
export function createLensRig(maxAniso: number) {
  const rig = new THREE.Group();
  rig.position.set(LENS_ORIGIN.x, LENS_ORIGIN.y, LENS_ORIGIN.z);
  rig.quaternion.setFromRotationMatrix(
    new THREE.Matrix4().lookAt(rig.position, rig.position.clone().add(LENS_DIR), new THREE.Vector3(0, 1, 0)),
  );
  const lens = createLens(maxAniso);
  const aim = new THREE.Object3D();
  const light = (color: number, intensity: number, x: number, y: number, z: number) => {
    const l = new THREE.DirectionalLight(color, intensity);
    l.position.set(x, y, z);
    l.target = aim;
    return l;
  };
  // warm gold key from upper-left, cool white rim from the right, soft studio fill from below
  const lights = [light(0xffca78, 3.6, -6, 5, 7), light(0xe8eefc, 2.4, 7, 2, 3), light(0xffffff, 0.75, 0, -4, 6)];
  const base = lights.map((l) => l.intensity);
  rig.add(lens.group, aim, ...lights);

  let lastIris = -1;
  /**
   * Pointer parallax (±3°, fading as we enter the barrel) + iris angle.
   * Returns the studio-light level: it dims as the camera enters the barrel, because a real
   * lens interior is flocked matte black — no bright reflections on the throat walls.
   */
  const update = (visible: boolean, iris: number, progress: number, px: number, py: number) => {
    rig.visible = visible;
    if (!visible) return 0;
    const dim = 1 - 0.35 * smoothstep(0.08, 0.2, progress);
    lights.forEach((l, i) => (l.intensity = base[i] * dim));
    lens.setGlass(1 - smoothstep(0.07, 0.15, progress));
    const tilt = THREE.MathUtils.degToRad(3) * Math.max(0, 1 - progress / 0.16);
    lens.group.rotation.set(-py * tilt, px * tilt, 0);
    if (Math.abs(iris - lastIris) > 1e-4) {
      lens.setIris(iris);
      lastIris = iris;
    }
    return dim;
  };
  return { rig, update, dispose: lens.dispose };
}
