import type { CSSProperties } from 'react';
import { PHOTOS, type PhotoItem } from '../config/siteData';
import { Reveal } from './Reveal';

interface PhotoReelProps {
  onOpenPhoto: (photo: PhotoItem, collection: PhotoItem[]) => void;
}

const ROW_A = PHOTOS.filter((_, i) => i % 2 === 0);
const ROW_B = PHOTOS.filter((_, i) => i % 2 === 1);

function Row({
  photos,
  reverse,
  duration,
  onOpen,
}: {
  photos: PhotoItem[];
  reverse?: boolean;
  duration: number;
  onOpen: (p: PhotoItem) => void;
}) {
  // duplicated once for a seamless -50% loop
  const loop = [...photos, ...photos];
  return (
    <div className="marquee-host mask-x overflow-hidden">
      <div
        className={`marquee gap-4 sm:gap-5 ${reverse ? 'marquee-reverse' : ''}`}
        style={{ '--marquee-duration': `${duration}s` } as CSSProperties}
      >
        {loop.map((photo, i) => {
          const isClone = i >= photos.length;
          return (
            <button
              key={`${photo.id}-${i}`}
              type="button"
              onClick={() => onOpen(photo)}
              tabIndex={isClone ? -1 : 0}
              aria-hidden={isClone || undefined}
              aria-label={isClone ? undefined : `Deschide fotografia: ${photo.title}`}
              className="group relative h-[230px] shrink-0 cursor-zoom-in overflow-hidden rounded-[22px] bg-zinc-950 sm:h-[340px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              style={{ aspectRatio: `${photo.width} / ${photo.height}` }}
            >
              <img
                src={photo.src}
                alt={isClone ? '' : photo.title}
                width={photo.width}
                height={photo.height}
                loading="lazy" decoding="async"
                draggable={false}
                className="h-full w-full object-cover transition-all duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.07]"
              />
              <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
              <span className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-2 p-4 text-left opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                <span className="block text-[10px] font-medium uppercase tracking-[0.2em] text-gold">
                  {photo.categoryLabel}
                </span>
                <span className="mt-1 block truncate text-sm font-medium text-white">{photo.title}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Endless two-row photography strip (pauses on hover, opens lightbox on click). */
export function PhotoReel({ onOpenPhoto }: PhotoReelProps) {
  const open = (p: PhotoItem) => onOpenPhoto(p, PHOTOS);

  return (
    <section id="fotografie" className="relative overflow-hidden bg-obsidian py-24 sm:py-32">
      <Reveal className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <h2 className="font-display text-4xl font-semibold tracking-[-0.04em] text-ink sm:text-6xl">
            Fotografie
          </h2>
          <p className="max-w-sm text-base text-mute">
            Concerte, scenă, portrete, evenimente și arhitectură. Apasă pe o imagine pentru
            vizualizare completă.
          </p>
        </div>
      </Reveal>

      <div className="relative mt-14 flex flex-col gap-4 sm:mt-20 sm:gap-5">
        <Row photos={ROW_A} duration={70} onOpen={open} />
        <Row photos={ROW_B} duration={80} reverse onOpen={open} />
      </div>
    </section>
  );
}
