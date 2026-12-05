import { useRef, type PointerEvent } from 'react';

/**
 * Full-bleed etched wordmark. Two stacked copies: a dim metallic base, and a bright copy
 * revealed through a radial mask that follows the pointer (CSS vars, rAF-throttled → 60fps,
 * no React re-renders). Purely decorative.
 */
export function FooterWordmark() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const raf = useRef(0);
  const pos = useRef({ x: 0, y: 0 });

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const host = hostRef.current;
    if (!host) return;
    const r = host.getBoundingClientRect();
    pos.current = { x: e.clientX - r.left, y: e.clientY - r.top };
    if (raf.current) return;
    raf.current = requestAnimationFrame(() => {
      raf.current = 0;
      host.style.setProperty('--mx', `${pos.current.x}px`);
      host.style.setProperty('--my', `${pos.current.y}px`);
    });
  };

  const text = (
    <>
      <span className="wm-text wm-punctual">Punctual</span>
      <span className="wm-text wm-video">Video</span>
    </>
  );

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      onPointerMove={onMove}
      className="wm-host relative isolate select-none overflow-hidden px-[3vw] pt-16 pb-12 sm:pb-16"
    >
      <div className="wm-horizon -z-10" />
      <p className="whitespace-nowrap text-center font-display text-[clamp(2.5rem,13.6vw,17rem)] font-extrabold leading-[0.88] tracking-[-0.04em]">
        {text}
      </p>
      {/* Light sweep layer (same geometry, absolutely stacked) */}
      <p className="wm-light pointer-events-none absolute inset-x-[3vw] top-16 whitespace-nowrap text-center font-display text-[clamp(2.5rem,13.6vw,17rem)] font-extrabold leading-[0.88] tracking-[-0.04em]">
        {text}
      </p>
    </div>
  );
}
