import { useState } from 'react';
import { SERVICES } from '../config/siteData';
import { Reveal } from './Reveal';

const SERVICE_IMAGES: Record<string, { src: string; alt: string }> = {
  drone: { src: '/photos/photo-04.webp', alt: 'Cadru aerian cu lac și munți' },
  commercial: { src: '/photos/photo-24.webp', alt: 'Speaker pe scena TEDx Arad' },
  photo: { src: '/photos/photo-06.webp', alt: 'Concert cu lumini și lasere' },
  post: { src: '/photos/photo-01.webp', alt: 'Roma la apus, cadru colorizat' },
};

/**
 * Text list (left) + dedicated sticky preview column (right, desktop).
 * Every row keeps its full height at all times (no hover-driven height change),
 * so the list never shifts and the image never covers text.
 */
export function ServicesSection() {
  const [active, setActive] = useState(0);

  return (
    <section id="servicii" className="bg-obsidian py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <p className="text-xs font-medium uppercase tracking-[0.24em] text-mute">Ce facem</p>
          <h2 className="mt-4 max-w-3xl font-display text-4xl font-bold tracking-[-0.04em] text-ink sm:text-6xl">
            Din aer, de la sol, până la montajul final
          </h2>
        </Reveal>

        <div className="mt-14 grid gap-12 lg:mt-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] lg:gap-16">
          <ol className="border-t border-white/10">
            {SERVICES.map((service, i) => {
              const on = active === i;
              const img = SERVICE_IMAGES[service.id];
              return (
                <li
                  key={service.id}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => setActive(i)}
                  className="relative cursor-pointer border-b border-white/10"
                >
                  {/* Active surface + glowing accent bar: absolutely positioned → zero layout impact */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 bg-gradient-to-r from-amber-500/[0.08] to-transparent transition-opacity duration-300 ${
                      on ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute top-5 bottom-5 left-0 w-[2px] rounded-full bg-gradient-to-b from-amber-300 to-amber-500 shadow-[0_0_14px_2px_rgba(245,166,35,0.55)] transition-[opacity,transform] duration-300 ${
                      on ? 'scale-y-100 opacity-100' : 'scale-y-50 opacity-0'
                    }`}
                  />
                  <div
                    className={`relative grid grid-cols-[2.75rem_1fr] gap-x-3 py-7 pl-4 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] sm:py-9 sm:pl-6 ${
                      on ? 'translate-x-2' : ''
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`pt-1.5 font-mono text-sm font-semibold tabular-nums transition-all duration-300 sm:pt-3 ${
                        on
                          ? 'text-amber-400 [text-shadow:0_0_14px_rgba(245,166,35,0.6)]'
                          : 'text-white/30'
                      }`}
                    >
                      0{i + 1}
                    </span>
                    <div>
                      <button
                        type="button"
                        aria-expanded={on}
                        onFocus={() => setActive(i)}
                        onClick={(e) => {
                          e.stopPropagation();
                          setActive(i);
                        }}
                        className={`block w-full cursor-pointer text-left font-display text-2xl font-bold tracking-tight transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70 rounded-sm md:text-4xl ${
                          on
                            ? 'text-white [text-shadow:0_0_28px_rgba(255,255,255,0.18)]'
                            : 'text-white/35'
                        }`}
                      >
                        {service.title}
                      </button>
                      <p
                        className={`mt-3 max-w-xl text-[15px] leading-relaxed transition-colors duration-300 ${
                          on ? 'text-white/75' : 'text-mute/70'
                        }`}
                      >
                        {service.description}
                      </p>
                      {/* Mobile: inline image inside the selected row, smooth height via grid rows */}
                      <div
                        className={`grid transition-[grid-template-rows] duration-300 ease-out lg:hidden ${
                          on ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                        }`}
                      >
                        <div className="overflow-hidden">
                          <img
                            src={img.src}
                            alt={img.alt}
                            loading="lazy" decoding="async"
                            className="mt-5 aspect-[4/3] w-full rounded-[16px] object-cover"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>

          {/* Desktop: dedicated full-height cinematic stage (own column → never overlaps text) */}
          <div className="relative hidden lg:block">
            <div className="sticky top-24">
              <div aria-hidden="true" className="stage-glow" />
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[28px] border border-white/10 bg-zinc-950 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_40px_80px_-30px_rgba(0,0,0,0.95)]">
                {SERVICES.map((s, i) => (
                  <img
                    key={s.id}
                    src={SERVICE_IMAGES[s.id].src}
                    alt={active === i ? SERVICE_IMAGES[s.id].alt : ''}
                    aria-hidden={active !== i || undefined}
                    loading="lazy" decoding="async"
                    className={`stage-img absolute inset-0 h-full w-full object-cover ${
                      active === i ? 'scale-100 opacity-100' : 'scale-[1.06] opacity-0'
                    }`}
                  />
                ))}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/85 to-transparent"
                />
                {/* Fixed-height caption (2 lines reserved) → switching titles never resizes it */}
                <div className="absolute inset-x-0 bottom-0 p-7">
                  <p className="font-mono text-[11px] tracking-[0.2em] text-amber-300/90">
                    0{active + 1} / 0{SERVICES.length}
                  </p>
                  <p className="mt-2 flex h-[2.75rem] max-w-xs items-end overflow-hidden font-display text-xl leading-[1.375rem] font-bold tracking-tight text-white">
                    {SERVICES[active].title}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
