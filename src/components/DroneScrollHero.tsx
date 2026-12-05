import { useDroneOverlay, useReducedMotion } from '../hooks/useDroneOverlay';
import { useCinemaEngine } from '../hooks/useCinemaEngine';
import {
  Hairline,
  HUD_MONO,
  OpenShowreelButton,
  STATIC_FRAME,
  StaticDroneHero,
} from './droneHeroParts';

export interface DroneScrollHeroProps {
  /** Opens the full film with audio (wired to the site's VideoModal). */
  onOpenShowreel: () => void;
  /** Scroll-track height as a Tailwind class (tunable). */
  trackClassName?: string;
  title?: string;
  lowerThirdTitle?: string;
  lowerThirdMeta?: string;
}

/**
 * One continuous WebGL sequence: dive through a fully masked cine lens + 9-blade iris (0–30 %),
 * fly the real OpenStreetMap Arad — fortress, Mureș, boulevard (30–80 %), hover at the Palace.
 */
export function DroneScrollHero({
  onOpenShowreel,
  trackClassName = 'h-[340vh]',
  title = 'Arad, văzut de sus',
  lowerThirdTitle = 'Aradul din Dronă',
  lowerThirdMeta = 'Hyperlapse 4K · Film complet cu sunet',
}: DroneScrollHeroProps) {
  const reduced = useReducedMotion();
  const o = useDroneOverlay();
  const { sectionRef, canvasRef, status } = useCinemaEngine({
    enabled: !reduced,
    damping: 0.07,
    onFrame: o.onFrame,
  });

  if (reduced || status === 'failed') {
    return <StaticDroneHero title={lowerThirdTitle} meta={lowerThirdMeta} onOpen={onOpenShowreel} />;
  }

  return (
    <section
      ref={sectionRef}
      id="showreel"
      aria-label={lowerThirdTitle}
      className={`relative bg-black ${trackClassName}`}
    >
      {/* 100svh: mobile address bars collapsing/expanding never resize the pinned canvas */}
      <div className="sticky top-0 h-svh w-full overflow-hidden bg-black">
        {/* While the 3D chunk loads the stage is plain obsidian (same height, title + HUD already
            on it). If the GPU context is lost, the rendered frame stands in until it comes back. */}
        {status === 'lost' && (
          <img
            src={STATIC_FRAME}
            alt=""
            aria-hidden="true"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={`absolute inset-0 block h-full w-full transition-opacity duration-700 ${
            status === 'running' ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* No card edge: the stage melts into the page's black above and below */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/90 via-black/30 to-transparent" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/90 via-black/35 to-transparent" />

        {/* HUD — top corners, below the floating navbar */}
        <div className="pointer-events-none absolute inset-x-0 top-24 flex items-start justify-between px-5 sm:top-28 sm:px-10">
          <div className={`${HUD_MONO} grid`}>
            <div ref={o.opticRef} className="[grid-area:1/1]">
              <div>
                <span className="text-white/45">IRIS</span> <span ref={o.irisRef}>T16.0</span>
              </div>
              <div className="mt-1">
                <span className="text-white/45">FOCAL</span> 24MM
              </div>
            </div>
            <div ref={o.flightRef} className="opacity-0 [grid-area:1/1]">
              <div>
                <span className="text-white/45">ALT</span> <span ref={o.altRef}>160m</span>
              </div>
              <div className="mt-1 whitespace-nowrap text-white/45">CETATE · MUREȘ</div>
            </div>
            <Hairline className="mt-2 w-16" />
          </div>
          <div className={`${HUD_MONO} text-right`}>
            <div className="whitespace-pre">
              <span ref={o.coordRef}>46.1626° N  21.3435° E</span> · ARAD
            </div>
            <div className="mt-1 inline-flex items-center gap-1.5 text-white/55">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400 shadow-[0_0_8px_2px_rgba(245,166,35,0.7)]" />
              LIDAR · 4K CINE
            </div>
            <Hairline className="mt-2 ml-auto w-16" />
          </div>
        </div>

        {/* 0–22 %: title above the lens */}
        <div
          ref={o.titleRef}
          className="pointer-events-none absolute inset-x-0 top-[23%] flex flex-col items-center px-6 text-center will-change-transform sm:top-[15%]"
        >
          <h2 className="font-display text-[clamp(2rem,6vw,5rem)] font-bold leading-none tracking-[-0.045em] text-white [text-shadow:0_2px_30px_rgba(0,0,0,0.6)]">
            {title}
          </h2>
        </div>

        {/* 0–4 %: scroll cue */}
        <div
          ref={o.cueRef}
          className="pointer-events-none absolute inset-x-0 bottom-8 flex flex-col items-center gap-2 font-mono text-[11px] tracking-[0.2em] text-white/55 uppercase"
        >
          Derulează pentru a intra
          <span className="h-6 w-px bg-gradient-to-b from-white/50 to-transparent" />
        </div>

        {/* 84–100 %: lower third */}
        <div
          ref={o.lowerRef}
          className="pointer-events-none invisible absolute bottom-10 left-5 max-w-md opacity-0 sm:bottom-14 sm:left-10"
        >
          <Hairline className="mb-4 w-24 bg-amber-300/50" />
          <p className="font-mono text-[11px] tracking-[0.22em] text-amber-300/85">PALATUL ADMINISTRATIV · TURN 54M</p>
          <p className="mt-2 font-display text-3xl font-bold tracking-[-0.035em] text-white sm:text-5xl">
            {lowerThirdTitle}
          </p>
          <p className="mt-2 text-sm text-white/70">{lowerThirdMeta}</p>
          <div className="mt-6">
            <OpenShowreelButton onClick={onOpenShowreel} />
          </div>
        </div>

        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-white/10">
          <span ref={o.barRef} className="block h-full origin-left scale-x-0 bg-amber-300/60" />
        </span>
      </div>
    </section>
  );
}
