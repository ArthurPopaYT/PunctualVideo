import * as THREE from 'three';
import { rng } from './world';

/**
 * Procedural machined micro-textures, drawn once to high-DPI canvases.
 * Each returns a greyscale map used as BOTH bumpMap and roughnessMap
 * (three.js reads roughness from the green channel).
 */
function finish(c: HTMLCanvasElement, aniso: number, repeatX: number, repeatY: number) {
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = aniso;
  return tex;
}

/** Radial brushed titanium: thousands of fine streaks, values ≈ 0.28–0.42 (the roughness range). */
export function brushedTexture(aniso: number) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const rand = rng(31);
  ctx.fillStyle = 'rgb(89,89,89)'; // 0.35
  ctx.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 5200; i++) {
    const v = Math.round(71 + rand() * 36); // 0.28 … 0.42
    ctx.strokeStyle = `rgba(${v},${v},${v},${0.35 + rand() * 0.5})`;
    ctx.lineWidth = 0.5 + rand() * 1.1;
    const y = rand() * c.height;
    const x = rand() * c.width;
    const len = 90 + rand() * 520;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y + (rand() - 0.5) * 3);
    ctx.stroke();
    if (x + len > c.width) {
      ctx.beginPath();
      ctx.moveTo(x - c.width, y);
      ctx.lineTo(x + len - c.width, y);
      ctx.stroke();
    }
  }
  return finish(c, aniso, 0.45, 1.6);
}

/** Straight machined knurling: crisp vertical ridges with flat lands and dark valleys. */
export function knurlTexture(aniso: number, ridges: number) {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, c.width, 0);
  g.addColorStop(0, '#2c2c2c');
  g.addColorStop(0.16, '#d8d8d8');
  g.addColorStop(0.62, '#c4c4c4');
  g.addColorStop(0.8, '#3a3a3a');
  g.addColorStop(1, '#2c2c2c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; // hairline grooves closing each ridge → reads as turned metal
  ctx.fillRect(0, 0, c.width, 2);
  return finish(c, aniso, ridges, 14);
}

/** Fine concentric lathe turning marks for barrel faces and baffles. */
export function turnedTexture(aniso: number) {
  const c = document.createElement('canvas');
  c.width = 8;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const rand = rng(9);
  for (let y = 0; y < c.height; y++) {
    const v = Math.round(96 + rand() * 46 + (y % 7 === 0 ? 30 : 0));
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, c.width, 1);
  }
  return finish(c, aniso, 1, 3);
}
