import { useState } from 'react';
import { Play } from 'lucide-react';
import type { VideoProduction } from '../config/siteData';

/**
 * Strict 16:9 frame. YouTube sd/hq thumbs are 4:3 files with the 16:9 picture letterboxed
 * inside; object-cover in a 16:9 box trims exactly those bars and no picture content.
 */
function Thumb({ video }: { video: VideoProduction }) {
  const [src, setSrc] = useState(video.thumb);
  return (
    <img
      src={src}
      alt={video.title}
      width={1280}
      height={720}
      loading="lazy"
      decoding="async"
      onError={() =>
        setSrc((cur) => (cur === video.thumb ? video.fallbackThumb : video.fallbackPoster))
      }
      className="cine-thumb absolute inset-0 h-full w-full object-cover object-center"
    />
  );
}

/** Dark bezel + specular top edge, moody vignette that lifts on hover, warm backlight bleed. */
export function CinemaFrame({ video, featured }: { video: VideoProduction; featured?: boolean }) {
  return (
    <div className="cine-card relative aspect-video w-full overflow-hidden rounded-[18px] border border-white/10 bg-zinc-950 transition-colors duration-500 group-hover:border-amber-400/40 group-focus-visible:border-amber-400/60 sm:rounded-[24px]">
      <Thumb video={video} />
      <div aria-hidden="true" className="cine-vignette absolute inset-0" />

      {featured ? (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-black/90 via-black/45 to-transparent"
          />
          <div className="absolute inset-x-0 bottom-0 flex flex-col gap-4 p-5 sm:flex-row sm:items-end sm:justify-between sm:p-10">
            <div className="max-w-3xl">
              <p className="font-mono text-[11px] tracking-[0.18em] text-amber-300/90">
                PROIECT PRINCIPAL · {video.categoryLabel.toUpperCase()}
              </p>
              <h3 className="mt-2 font-display text-2xl font-bold tracking-[-0.035em] text-white sm:text-5xl">
                {video.title}
              </h3>
            </div>
            <span className="inline-flex h-11 shrink-0 items-center gap-2 self-start rounded-full bg-white px-5 text-sm font-semibold text-black transition-colors duration-300 group-hover:bg-amber-300 sm:self-auto">
              <Play className="h-3.5 w-3.5 fill-current" />
              Vezi proiectul
            </span>
          </div>
        </>
      ) : (
        <span className="cine-play absolute inset-0 m-auto flex h-14 w-14 items-center justify-center rounded-full border border-white/25 bg-white/15 text-white shadow-[0_10px_30px_rgba(0,0,0,0.5)] backdrop-blur-xl">
          <Play className="h-5 w-5 translate-x-[1px] fill-current" />
        </span>
      )}
    </div>
  );
}
