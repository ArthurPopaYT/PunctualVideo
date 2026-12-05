import * as THREE from 'three';

/**
 * Iris geometry tuned numerically (scripts/iris_tune.py, coverage sampled over the throat):
 *   blade = crescent (length 2.8, bulges 1.2 / 0.6), pivot radius 1.2, throat radius 1.06
 *   +24° → ~0.10 peephole · −28° → throat 100% clear; blade tips stay ≤ r 1.88
 *   (always hidden inside the barrel wall at r ≥ 1.98).
 */
export const IRIS_CLOSED = THREE.MathUtils.degToRad(24);
export const IRIS_OPEN = THREE.MathUtils.degToRad(-30);
export const BLADES = 9;
export const PIVOT_R = 1.2;
export const THROAT_R = 1.06;
/** Front rim plane (local z) and the plate that masks everything outside the barrel. */
export const LENS_FRONT_Z = 0.6;
export const MASK_Z = -1.5;
/** Uniform lens scale; the barrel's rear (local z -6.05) ends at world z ≈ -4.84. */
export const LENS_SCALE = 0.8;

/** Revolve a (radius, z) profile around the optical (Z) axis. */
export function lathe(profile: [number, number][], segments = 128) {
  const g = new THREE.LatheGeometry(
    profile.map(([r, z]) => new THREE.Vector2(r, z)),
    segments,
  );
  g.rotateX(Math.PI / 2); // lathe axis Y → Z
  return g;
}

/** One crescent blade with a hairline bevel, pivot at the local origin (0,0). */
export function bladeGeometry() {
  const L = 2.8;
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.quadraticCurveTo(-L / 2, 2 * 1.2, -L, 0);
  s.quadraticCurveTo(-L / 2, 2 * 0.6, 0, 0);
  return new THREE.ExtrudeGeometry(s, {
    depth: 0.018,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.008,
    bevelSegments: 2,
    curveSegments: 40,
  });
}

/** Writes the 9 blade transforms for a rotation angle theta (pivot ring at PIVOT_R). */
export function poseBlades(mesh: THREE.InstancedMesh, theta: number) {
  const m = new THREE.Matrix4();
  const tmp = new THREE.Matrix4();
  for (let k = 0; k < BLADES; k++) {
    const phi = (k / BLADES) * Math.PI * 2;
    // R(phi) · T(PIVOT_R,0) · R(theta), plus a tiny z stagger so overlapping blades never z-fight
    m.makeRotationZ(phi);
    m.multiply(tmp.makeTranslation(PIVOT_R, 0, k * 0.0024));
    m.multiply(tmp.makeRotationZ(theta));
    mesh.setMatrixAt(k, m);
  }
  mesh.instanceMatrix.needsUpdate = true;
}

/** Sharp engraved bezel markings, drawn once to a canvas. */
export function engravingTexture(maxAniso: number) {
  const c = document.createElement('canvas');
  c.width = 4096;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.font = '500 40px ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace';
  ctx.textBaseline = 'middle';
  // spread the markings around ~3/4 of the bezel with generous letter spacing
  (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = '10px';
  const items: [string, string][] = [
    ['24MM', '#c9c9ce'],
    ['T1.4', '#f5a623'],
    ['ARAD 46.17°N', '#c9c9ce'],
    ['4K CINE', '#c9c9ce'],
    ['PUNCTUALVIDEO', '#8e8e93'],
  ];
  // Two arcs, each centred on its half of the bezel: the top arc reads clockwise, the bottom arc
  // is drawn rotated 180° so, wrapped under the glass, it reads left-to-right and right-side-up.
  const arc = (group: [string, string][], centre: number, flip: boolean) => {
    const gap = 116;
    const widths = group.map(([t]) => ctx.measureText(t).width);
    const total = widths.reduce((a, b) => a + b, 0) + gap * (group.length - 1);
    ctx.save();
    ctx.translate(centre, 64);
    if (flip) ctx.rotate(Math.PI);
    let x = -total / 2;
    group.forEach(([txt, color], i) => {
      ctx.fillStyle = color;
      ctx.fillText(txt, x, 2);
      x += widths[i];
      if (i < group.length - 1) {
        ctx.fillStyle = '#5a5a60';
        ctx.fillText('·', x + gap / 2 - 12, 2);
        x += gap;
      }
    });
    ctx.restore();
  };
  arc(items.slice(3), c.width * 0.25, false); // top: 4K CINE · PUNCTUALVIDEO
  arc(items.slice(0, 3), c.width * 0.75, true); // bottom: 24MM · T1.4 · ARAD 46.17°N
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

/** Ring (annulus) whose UVs wrap around the circle so a text strip reads along the bezel. */
export function bezelRing(inner: number, outer: number) {
  const g = new THREE.RingGeometry(inner, outer, 256, 1);
  const uv = g.attributes.uv as THREE.BufferAttribute;
  const pos = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) {
    const a = Math.atan2(pos.getY(i), pos.getX(i));
    const r = Math.hypot(pos.getX(i), pos.getY(i));
    uv.setXY(i, 1 - (a / (Math.PI * 2) + 0.5), (r - inner) / (outer - inner));
  }
  return g;
}
