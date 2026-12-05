import { useState } from 'react';
import { COVERAGE_HUBS, PROJECT_TYPES } from '../config/siteData';
import { Reveal } from './Reveal';
import { WhatsAppPreview } from './WhatsAppPreview';

const OTHER = 'Altundeva';
const CITIES = [...COVERAGE_HUBS.map((h) => h.city), OTHER];

function Chip({ on, children, onClick }: { on: boolean; children: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`pointer-coarse:min-h-11 cursor-pointer rounded-full px-4 py-2 text-sm font-medium transition-all duration-300 ${
        on
          ? 'border border-white bg-white text-black'
          : 'border border-white/12 text-mute hover:border-white/30 hover:text-ink'
      }`}
    >
      {children}
    </button>
  );
}

/** One-screen brief builder → live WhatsApp preview. Coverage is merged in as city chips. */
export function ContactSection() {
  const [type, setType] = useState<string>(PROJECT_TYPES[0]);
  const [city, setCity] = useState<string>('Arad');
  const [details, setDetails] = useState('');

  const hub = COVERAGE_HUBS.find((h) => h.city === city);
  const message = [
    'Bună ziua! Aș dori o ofertă PunctualVideo:',
    `• Proiect: ${type}`,
    `• Locație: ${city === OTHER ? 'altă locație în România' : city}`,
    details.trim() ? `• Detalii: ${details.trim()}` : null,
  ]
    .filter(Boolean)
    .join('\n');

  return (
    <section id="contact" className="border-t border-white/10 bg-obsidian py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <h2 className="font-display text-4xl font-semibold tracking-[-0.04em] text-ink sm:text-6xl">
            Cere o ofertă
          </h2>
          <p className="mt-4 max-w-lg text-base text-mute">
            Alege tipul proiectului și locația — mesajul pentru WhatsApp se completează automat.
            Facturare pe firmă, livrare la termen.
          </p>
        </Reveal>

        <Reveal delay={100}>
          <div className="mt-12 grid gap-12 lg:mt-16 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
            <div className="space-y-10">
              <fieldset>
                <legend className="text-xs font-medium uppercase tracking-[0.2em] text-dim">01 · Proiect</legend>
                <div className="mt-4 flex flex-wrap gap-2">
                  {PROJECT_TYPES.map((t) => (
                    <Chip key={t} on={type === t} onClick={() => setType(t)}>
                      {t}
                    </Chip>
                  ))}
                </div>
              </fieldset>

              <fieldset>
                <legend className="text-xs font-medium uppercase tracking-[0.2em] text-dim">02 · Unde</legend>
                <div className="mt-4 flex flex-wrap gap-2">
                  {CITIES.map((c) => (
                    <Chip key={c} on={city === c} onClick={() => setCity(c)}>
                      {c}
                    </Chip>
                  ))}
                </div>
                {/* Borderless note, fixed 2-line height → switching cities never shifts layout */}
                <p className="mt-4 flex min-h-[3rem] items-start gap-2.5 text-sm leading-relaxed text-mute">
                  <span
                    aria-hidden="true"
                    className="mt-[0.5em] h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(245,166,35,0.7)]"
                  />
                  <span>
                    {hub ? (
                      <>
                        <span className="text-white/80">{hub.driveTime}</span> · {hub.focus}
                      </>
                    ) : (
                      'Ne deplasăm oriunde în România pentru proiecte dedicate.'
                    )}
                  </span>
                </p>
              </fieldset>

              <div>
                <label
                  htmlFor="brief-details"
                  className="text-xs font-medium uppercase tracking-[0.2em] text-dim"
                >
                  03 · Detalii (opțional)
                </label>
                <input
                  id="brief-details"
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  placeholder="Ex: eveniment pe 14 mai, ~3 ore"
                  className="mt-4 w-full border-b border-white/15 bg-transparent py-3 text-lg text-ink placeholder:text-white/30 focus:border-gold focus:outline-none"
                />
              </div>
            </div>

            <WhatsAppPreview message={message} />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
