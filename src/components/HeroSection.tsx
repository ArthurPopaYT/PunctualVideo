import type { CSSProperties } from 'react';
import { Play } from 'lucide-react';
import { SHOWREEL } from '../config/siteData';
import { scrollToTarget } from '../lib/smoothScroll';

interface HeroSectionProps {
  onOpenVideo: (videoId: string) => void;
}

const d = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties;

/**
 * Restrained hero: obsidian canvas + static grain + faint warm top vignette.
 * Sized (not min-h-screen) so the showreel peeks into the lower viewport.
 */
export function HeroSection({ onOpenVideo }: HeroSectionProps) {
  return (
    <section
      id="acasa"
      className="relative isolate overflow-hidden bg-black px-5 pt-36 pb-16 text-center sm:pt-44 sm:pb-20"
    >
      {/* Asymmetric studio key light: source top-right, beam tapering diagonally down-left */}
      <div aria-hidden="true" className="hero-key -z-10" />
      <div aria-hidden="true" className="hero-key-source -z-10" />
      <div aria-hidden="true" className="hero-sheen -z-10" />
      <div aria-hidden="true" className="film-grain -z-10" />
      {/* Warm rim light connecting the hero to the showreel below */}
      <div aria-hidden="true" className="hero-rim-glow -z-10" />
      <div aria-hidden="true" className="hero-rim" />

      <h1
        className="fade-up mx-auto mt-4 whitespace-nowrap font-display font-extrabold leading-[1.02] tracking-[-0.045em] text-[clamp(2.75rem,11vw,9.5rem)]"
        style={d(80)}
      >
        <span className="title-metal inline-block pb-[0.06em]">Punctual</span>
        <span className="title-gold inline-block pb-[0.06em]">Video</span>
      </h1>

      <p
        className="fade-up mx-auto mt-7 max-w-xl text-lg leading-relaxed text-mute sm:text-xl"
        style={d(160)}
      >
        Surprindem momentele punctuale — din aer și de la sol, livrate exact la termen.
      </p>

      <div
        className="fade-up mt-10 flex flex-wrap items-center justify-center gap-3"
        style={d(240)}
      >
        <button
          type="button"
          onClick={() => onOpenVideo(SHOWREEL.videoId)}
          className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-full bg-ink px-6 text-[15px] font-semibold text-black transition-colors duration-200 hover:bg-white/85"
        >
          <Play className="h-4 w-4 fill-current" />
          Vezi showreel-ul
        </button>
        <button
          type="button"
          onClick={() => scrollToTarget('#contact')}
          className="inline-flex h-12 cursor-pointer items-center rounded-full border border-white/20 px-6 text-[15px] font-semibold text-ink transition-colors duration-200 hover:border-white/50 hover:bg-white/[0.04]"
        >
          Cere o ofertă
        </button>
      </div>
    </section>
  );
}
