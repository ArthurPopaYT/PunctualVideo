import { useEffect, useRef, useState } from 'react';
import type { CameraState } from '../lib/cinema3d/camera';

interface Options {
  enabled: boolean;
  /** lerp factor per 60fps frame */
  damping: number;
  onFrame: (progress: number, state: CameraState) => void;
}

/**
 * idle: scene chunk not loaded yet (obsidian stage + title show) · running: WebGL frame on canvas
 * lost: GPU context dropped (poster shows until it is restored) · failed: no WebGL → static hero
 */
export type EngineStatus = 'idle' | 'running' | 'lost' | 'failed';

declare global {
  interface Window {
    /** Debug/verification hook (dev + headless audits): set damped progress & read stats. */
    __cinema?: {
      info: () => import('../lib/cinema3d/engine').EngineInfo;
      progress: () => number;
      /** skip the scroll damping (headless audits render on the CPU, far below 60fps) */
      snap: () => void;
      /** freeze / resume the render loop on the current frame (for screenshots) */
      hold: (on: boolean) => void;
      /** show / hide the city (mask-leak audit: diff a frame against the lens alone) */
      world: (on: boolean) => void;
      /** frames rendered by the loop so far (audit: must not grow while off-screen) */
      frames: () => number;
    };
  }
}

function hasWebGL2() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext(); // free the probe context immediately
    return Boolean(gl);
  } catch {
    return false;
  }
}

/**
 * Owns the Three.js engine lifecycle for a pinned scroll section:
 * lazy-imports three.js, damps scroll progress, renders only while on screen and while
 * something changes (or the LiDAR pulse is animating), and disposes everything on unmount.
 */
export function useCinemaEngine({ enabled, damping, onFrame }: Options) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onFrameRef = useRef(onFrame);
  const [status, setStatus] = useState<EngineStatus>('idle');

  useEffect(() => {
    onFrameRef.current = onFrame;
  }, [onFrame]);

  useEffect(() => {
    if (!enabled) return;
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;
    // three.js needs WebGL2: devices without it get the static hero straight away
    // (no chunk download, no late swap of the pinned section)
    if (!hasWebGL2()) {
      setStatus('failed');
      return;
    }

    let disposed = false;
    let raf = 0;
    let visible = false;
    let held = false;
    let lost = false;
    let frames = 0;
    let target = 0;
    let current = 0;
    let last = performance.now();
    const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
    let engine: import('../lib/cinema3d/engine').CinemaEngine | null = null;
    let ro: ResizeObserver | null = null;
    let io: IntersectionObserver | null = null;

    const measure = () => {
      const r = section.getBoundingClientRect();
      // the pinned stage is 100svh, so measure against it (not innerHeight, which changes
      // while mobile address bars collapse/expand)
      const range = Math.max(1, r.height - (canvas.clientHeight || window.innerHeight));
      target = Math.min(1, Math.max(0, -r.top / range));
    };

    const tick = (now: number) => {
      raf = 0;
      if (!engine || !visible || disposed || lost) return;
      const dt = Math.min(64, now - last);
      last = now;
      const k = 1 - Math.pow(1 - damping, dt / 16.667);
      current += (target - current) * k;
      if (Math.abs(target - current) < 1e-4) current = target;
      pointer.sx += (pointer.x - pointer.sx) * k;
      pointer.sy += (pointer.y - pointer.sy) * k;
      frames++;
      const state = engine.render(current, pointer.sx, pointer.sy, now / 1000);
      onFrameRef.current(current, state);
      // The LiDAR pulse animates continuously while visible; outside the viewport we fully stop.
      if (!held) raf = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!raf && visible && engine && !disposed && !held && !lost) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    const onScroll = () => {
      measure();
      wake();
    };
    // GPU context lost (driver reset, tab backgrounded on mobile…) → show the poster, never black
    const onLost = (e: Event) => {
      e.preventDefault();
      lost = true; // stop rendering into a dead context until it is restored
      if (!disposed) setStatus('lost');
    };
    const onRestored = () => {
      // three.js re-initialises its GL state in its own listener; rebuild ours one frame later
      requestAnimationFrame(() => {
        if (disposed) return;
        lost = false;
        engine?.restore();
        setStatus('running');
        wake();
      });
    };
    canvas.addEventListener('webglcontextlost', onLost);
    canvas.addEventListener('webglcontextrestored', onRestored);

    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };

    const start = async () => {
      try {
        const { createCinemaEngine } = await import('../lib/cinema3d/engine');
        if (disposed) return;
        const isMobile = window.matchMedia('(max-width: 768px), (pointer: coarse)').matches;
        engine = createCinemaEngine(canvas, isMobile);
        const audit = {
          info: engine.info,
          progress: () => current,
          snap: () => {
            measure();
            current = target;
          },
          hold: (on: boolean) => {
            held = on;
            if (!on) wake();
          },
          world: (on: boolean) => engine?.setWorldVisible(on),
          frames: () => frames,
        };
        // audit handle only: dev builds, or the production build opened with ?qa
        if (import.meta.env.DEV || new URLSearchParams(window.location.search).has('qa')) {
          window.__cinema = audit;
        }

        const size = () => {
          const r = canvas.getBoundingClientRect();
          engine?.resize(Math.max(1, Math.round(r.width)), Math.max(1, Math.round(r.height)));
        };
        ro = new ResizeObserver(() => {
          size();
          wake();
        });
        ro.observe(canvas);
        size();

        io = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          if (visible) {
            measure();
            wake();
          } else if (raf) {
            cancelAnimationFrame(raf);
            raf = 0;
          }
        });
        io.observe(section);

        measure();
        current = target;
        const first = engine.render(current, 0, 0, performance.now() / 1000);
        onFrameRef.current(current, first);
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('pointermove', onPointer, { passive: true });
        setStatus('running');
      } catch (err) {
        console.warn('[DroneScrollHero] WebGL unavailable, using static fallback.', err);
        if (!disposed) setStatus('failed');
      }
    };

    // Never compete with the hero's first paint: fetch + build the scene once the page has
    // loaded and the main thread is idle (three.js + the Arad data live in their own chunk).
    let idle = 0;
    let timer = 0;
    const schedule = () => {
      if (typeof window.requestIdleCallback === 'function') {
        idle = window.requestIdleCallback(() => void start(), { timeout: 1500 });
      } else {
        timer = window.setTimeout(() => void start(), 300);
      }
    };
    if (document.readyState === 'complete') schedule();
    else window.addEventListener('load', schedule, { once: true });

    return () => {
      disposed = true;
      window.removeEventListener('load', schedule);
      if (idle && typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idle);
      window.clearTimeout(timer);
      if (raf) cancelAnimationFrame(raf);
      io?.disconnect();
      ro?.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointer);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      engine?.dispose();
      engine = null;
      delete window.__cinema;
    };
  }, [enabled, damping]);

  return { sectionRef, canvasRef, status };
}
