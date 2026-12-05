import { useCallback, useEffect, useRef, useState } from 'react';
import type { CameraState } from '../lib/cinema3d/camera';

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (t: number) => t * t * (3 - 2 * t);
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));

export function useReducedMotion() {
  const query = '(prefers-reduced-motion: reduce)';
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia(query).matches,
  );
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

/**
 * HUD + typography choreography (direct DOM writes every frame, no React re-renders).
 *  0–4 %    scroll cue fades out ("disappears once scrolling starts")
 *  0–22 %   title lifts + blurs away
 *  0–30 %   optical telemetry (IRIS T16 → T1.4 → OPEN, FOCAL 24MM)
 *  30–100 % flight telemetry (ALT 160m → 28m) + live lat/lon of the drone over Arad
 *  84–100 % lower third + CTA become visible & interactive
 */
export function useDroneOverlay() {
  const titleRef = useRef<HTMLDivElement | null>(null);
  const lowerRef = useRef<HTMLDivElement | null>(null);
  const cueRef = useRef<HTMLDivElement | null>(null);
  const opticRef = useRef<HTMLDivElement | null>(null);
  const flightRef = useRef<HTMLDivElement | null>(null);
  const irisRef = useRef<HTMLSpanElement | null>(null);
  const altRef = useRef<HTMLSpanElement | null>(null);
  const coordRef = useRef<HTMLSpanElement | null>(null);
  const barRef = useRef<HTMLSpanElement | null>(null);
  const lowerShown = useRef<boolean | null>(null);

  const onFrame = useCallback((p: number, s: CameraState) => {
    const t = smooth(seg(p, 0, 0.22));
    const title = titleRef.current;
    if (title) {
      title.style.opacity = String(1 - t);
      title.style.transform = `translate3d(0, ${-60 * t}px, 0)`;
      title.style.filter = t > 0.001 ? `blur(${7 * t}px)` : 'none';
      title.style.visibility = t >= 1 ? 'hidden' : 'visible';
    }
    if (cueRef.current) cueRef.current.style.opacity = String(1 - smooth(seg(p, 0, 0.04)));

    // Act 1 → Act 2 telemetry crossfade (stacked in one grid cell → no layout shift)
    const a2 = smooth(seg(p, 0.27, 0.34));
    if (opticRef.current) opticRef.current.style.opacity = String(1 - a2);
    if (flightRef.current) flightRef.current.style.opacity = String(a2);
    if (irisRef.current) {
      irisRef.current.textContent =
        s.iris > 0.98 ? 'T1.4 → OPEN' : `T${(1.4 + (1 - s.iris) * 14.6).toFixed(1)}`;
    }
    if (altRef.current) altRef.current.textContent = `${s.altitude}m`;
    // live position of the drone over the real map (fixed-width → no layout shift)
    if (coordRef.current) coordRef.current.textContent = `${s.lat.toFixed(4)}° N  ${s.lon.toFixed(4)}° E`;

    const l = smooth(seg(p, 0.84, 0.97));
    const lower = lowerRef.current;
    if (lower) {
      lower.style.opacity = String(l);
      lower.style.transform = `translate3d(0, ${18 * (1 - l)}px, 0)`;
      const show = l > 0.05;
      if (show !== lowerShown.current) {
        lowerShown.current = show;
        lower.style.visibility = show ? 'visible' : 'hidden';
        lower.style.pointerEvents = show ? 'auto' : 'none';
        lower.toggleAttribute('inert', !show);
      }
    }
    if (barRef.current) barRef.current.style.transform = `scaleX(${p})`;
  }, []);

  return { titleRef, lowerRef, cueRef, opticRef, flightRef, irisRef, altRef, coordRef, barRef, onFrame };
}
