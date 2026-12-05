import { useState } from 'react';
import { GEAR_ITEMS } from '../config/siteData';
import { Reveal } from './Reveal';

/**
 * Optical size normalisation per product (cut-outs have very different aspect ratios),
 * so each item carries similar visual weight on the stage.
 */
const STAGE_SIZE: Record<string, string> = {
  mavic3: 'w-[80%] max-h-[60%]',
  'sony-ronin': 'h-[86%] max-w-[70%]',
  insta360: 'h-[72%] max-w-[50%]',
  gopro: 'w-[56%] max-h-[66%]',
};

/**
 * Zero-CLS gear selector:
 *  - stage has a fixed height; all images are absolutely stacked and crossfade.
 *  - all 4 info blocks are rendered in the SAME grid cell, so the cell is always as tall
 *    as the tallest one → the selector list below never moves, at any viewport width.
 *  - selection is click-only (hover only tints), so scrolling past never swaps the stage.
 */
export function GearSection() {
  const [active, setActive] = useState(0);

  return (
    <section id="echipament" className="bg-obsidian py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <h2 className="font-display text-4xl font-semibold tracking-[-0.04em] text-ink sm:text-6xl">
            Echipament
          </h2>
          <p className="mt-4 max-w-md text-base text-mute">
            Cu ce filmăm: aer, sol, 360° și acțiune.
          </p>
        </Reveal>

        <div className="mt-12 grid items-center gap-10 lg:mt-16 lg:grid-cols-2 lg:gap-16">
          {/* Fixed-height, borderless stage: hardware floats in black, lit by an off-center rim spot */}
          <div className="relative flex h-[300px] w-full items-center justify-center sm:h-[420px]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-[6%] left-[30%] h-[78%] w-[62%] rounded-full bg-[radial-gradient(closest-side,rgba(255,244,222,0.13),rgba(245,166,35,0.05)_55%,transparent)] blur-2xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-[9%] left-1/2 h-6 w-[46%] -translate-x-1/2 rounded-[50%] bg-black/80 blur-xl"
            />
            {GEAR_ITEMS.map((g, i) => {
              const on = i === active;
              return (
                <img
                  key={g.id}
                  src={g.image}
                  alt={on ? g.name : ''} loading="lazy" decoding="async"
                  aria-hidden={!on || undefined}
                  className={`absolute object-contain drop-shadow-[0_30px_40px_rgba(0,0,0,0.85)] transition-[opacity,transform] duration-[220ms] ease-out ${
                    STAGE_SIZE[g.id] ?? 'h-[70%] max-w-[70%]'
                  } ${on ? 'scale-100 opacity-100' : 'pointer-events-none scale-[0.98] opacity-0'}`}
                />
              );
            })}
          </div>

          <div>
            {/* All info blocks share one grid cell → constant height */}
            <div className="grid">
              {GEAR_ITEMS.map((g, i) => {
                const on = i === active;
                return (
                  <div
                    key={g.id}
                    aria-hidden={!on || undefined}
                    className={`[grid-area:1/1] transition-opacity duration-[220ms] ease-out ${
                      on ? 'opacity-100' : 'invisible opacity-0'
                    }`}
                  >
                    <p className="text-sm font-medium text-gold">{g.role}</p>
                    <h3 className="mt-2 font-display text-3xl font-semibold tracking-[-0.035em] text-ink sm:text-5xl">
                      {g.name}
                    </h3>
                    <p className="mt-4 max-w-md text-base leading-relaxed text-mute">{g.specs}</p>
                  </div>
                );
              })}
            </div>

            <div
              role="tablist"
              aria-label="Alege echipamentul"
              className="mt-10 border-t border-white/10"
            >
              {GEAR_ITEMS.map((g, i) => {
                const on = i === active;
                return (
                  <button
                    key={g.id}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    onClick={() => setActive(i)}
                    className="flex h-14 w-full cursor-pointer items-center justify-between border-b border-white/10 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                  >
                    <span
                      className={`truncate font-display text-lg font-medium tracking-[-0.02em] transition-colors duration-200 ${
                        on ? 'text-ink' : 'text-dim hover:text-white/75'
                      }`}
                    >
                      {g.name}
                    </span>
                    <span
                      className={`h-1.5 w-1.5 shrink-0 rounded-full transition-colors duration-200 ${
                        on ? 'bg-gold' : 'bg-white/15'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
