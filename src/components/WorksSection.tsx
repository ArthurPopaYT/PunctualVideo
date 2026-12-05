import { ArrowUpRight } from 'lucide-react';
import {
  SHOWREEL,
  VIDEO_PRODUCTIONS,
  type VideoProduction,
} from '../config/siteData';
import { CinemaFrame } from './CinemaFrame';
import { Reveal } from './Reveal';

interface WorksSectionProps {
  onSelectVideo: (videoId: string) => void;
}

/** Everything except the showreel film (no duplicates). 7 → 1 featured + 6 in a 2-col grid. */
const WORKS = VIDEO_PRODUCTIONS.filter((v) => v.id !== SHOWREEL.videoId);
const [FEATURED, ...GRID] = WORKS;

function WorkCard({
  video,
  featured = false,
  onSelect,
}: {
  video: VideoProduction;
  featured?: boolean;
  onSelect: (id: string) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(video.id)}
      aria-label={`Redă: ${video.title}`}
      className="group block w-full cursor-pointer text-left focus-visible:outline-none"
    >
      <CinemaFrame video={video} featured={featured} />
      {/* Grid cards: metadata below the frame — never fights thumbnail text */}
      {!featured && (
        <div className="mt-4 flex items-baseline justify-between gap-4 px-0.5">
          <h3 className="font-display text-lg font-semibold tracking-[-0.025em] text-ink transition-colors duration-300 group-hover:text-amber-100 sm:text-xl">
            {video.title}
          </h3>
          <span className="inline-flex shrink-0 items-center gap-1 text-xs text-mute sm:text-sm">
            {video.categoryLabel}
            <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          </span>
        </div>
      )}
    </button>
  );
}

export function WorksSection({ onSelectVideo }: WorksSectionProps) {
  return (
    <section id="lucrari" className="relative bg-obsidian py-24 sm:py-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-40 h-[600px] w-[min(1200px,100vw)] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(245,166,35,0.08),transparent)] blur-2xl"
      />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <h2 className="font-display text-4xl font-bold tracking-[-0.04em] text-ink sm:text-6xl">
            Lucrări selectate
          </h2>
          <p className="max-w-sm text-base text-mute">
            Filmări aeriene, spoturi comerciale, evenimente și documentare.
          </p>
        </Reveal>

        <Reveal blur className="mt-12 sm:mt-16">
          <WorkCard video={FEATURED} featured onSelect={onSelectVideo} />
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-x-6 gap-y-12 md:grid-cols-2 sm:mt-16">
          {GRID.map((video, i) => (
            <Reveal key={video.id} blur delay={(i % 2) * 120}>
              <WorkCard video={video} onSelect={onSelectVideo} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
