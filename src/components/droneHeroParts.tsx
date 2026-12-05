import { Play } from 'lucide-react';

export const HUD_MONO =
  'font-mono text-[11px] tabular-nums tracking-[0.1em] text-white/85 sm:text-xs [text-shadow:0_1px_2px_rgba(0,0,0,0.7)]';

/** Static obsidian & gold frame — rendered from the real WebGL scene at 100% (see scripts). */
export const STATIC_FRAME = `${import.meta.env.BASE_URL}cinema/arad-lidar.webp`;

export function Hairline({ className = '' }: { className?: string }) {
  return <span aria-hidden="true" className={`block h-px bg-white/25 ${className}`} />;
}

export function OpenShowreelButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group inline-flex h-12 cursor-pointer items-center gap-2.5 rounded-full bg-white pl-2 pr-6 text-sm font-semibold text-black shadow-[0_0_0_1px_rgba(255,255,255,0.2),0_0_40px_-6px_rgba(245,166,35,0.65)] transition-[background-color,box-shadow] duration-300 hover:bg-amber-50 hover:shadow-[0_0_0_1px_rgba(255,209,102,0.6),0_0_60px_-4px_rgba(245,166,35,0.85)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-black text-amber-300 transition-transform duration-300 group-hover:scale-105">
        <Play className="h-3.5 w-3.5 translate-x-[1px] fill-current" />
      </span>
      Deschide Showreel
    </button>
  );
}

/** Reduced-motion / no-WebGL: one crisp static frame + immediately accessible CTA, no pinning. */
export function StaticDroneHero({
  title,
  meta,
  onOpen,
}: {
  title: string;
  meta: string;
  onOpen: () => void;
}) {
  return (
    <section id="showreel" aria-label={title} className="bg-[#050506] px-4 pb-24 sm:px-8">
      <div className="relative mx-auto aspect-video max-w-7xl overflow-hidden rounded-[20px] bg-[#050506] ring-1 ring-white/10">
        <img
          src={STATIC_FRAME}
          alt={`${title} — hartă LiDAR stilizată a Aradului`}
          width={1920}
          height={1080}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-start gap-4 p-6 sm:p-10">
          <div>
            <p className="font-display text-2xl font-bold tracking-[-0.03em] text-white sm:text-4xl">
              {title}
            </p>
            <p className="mt-1.5 text-sm text-white/70">{meta}</p>
          </div>
          <OpenShowreelButton onClick={onOpen} />
        </div>
      </div>
    </section>
  );
}
