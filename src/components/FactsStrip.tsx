import { useEffect, useState } from 'react';
import { HERO_METRICS } from '../config/siteData';
import { useInView } from '../hooks/useInView';

const DURATION = 1100;

/** 0 → value once, ease-out cubic over 1.1s. Width is reserved by a hidden final value (no CLS). */
function CountUp({ value, start }: { value: number; start: boolean }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!start) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setN(value);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / DURATION);
      setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [start, value]);

  return (
    <span className="relative inline-block">
      <span aria-hidden="true" className="invisible">
        {value}
      </span>
      <span className="absolute inset-0 text-left">{n}</span>
    </span>
  );
}

/** Sculptural numbers band: hairline frame, column dividers, warm ambient glow. */
export function FactsStrip() {
  const { ref, inView } = useInView<HTMLUListElement>('0px 0px -15% 0px');

  return (
    <section aria-label="Pe scurt" className="relative overflow-hidden bg-obsidian py-6">
      <div aria-hidden="true" className="band-glow" />
      <div className="relative border-y border-white/10">
        <ul ref={ref} className="mx-auto grid max-w-7xl grid-cols-2 lg:grid-cols-4">
          {HERO_METRICS.map((m, i) => (
            <li
              key={m.label}
              className={`px-5 py-10 sm:px-8 lg:py-14 ${i % 2 === 1 ? 'border-l border-white/10' : ''} ${
                i >= 2 ? 'border-t border-white/10 lg:border-t-0' : ''
              } ${i === 2 ? 'lg:border-l' : ''}`}
            >
              <p className="font-display text-5xl font-bold tracking-tighter text-white tabular-nums md:text-7xl">
                <span className="sr-only">
                  {m.value}
                  {m.suffix} {m.label}
                </span>
                <span aria-hidden="true">
                  <CountUp value={m.value} start={inView} />
                  {m.suffix && <span className="num-plus">{m.suffix}</span>}
                </span>
              </p>
              <p aria-hidden="true" className="mt-3 text-sm text-mute">
                {m.label}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
