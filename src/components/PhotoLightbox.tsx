import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { PhotoItem } from '../config/siteData';

interface PhotoLightboxProps {
  photo: PhotoItem | null;
  collection: PhotoItem[];
  onClose: () => void;
  onSelectPhoto: (photo: PhotoItem) => void;
}

export function PhotoLightbox({
  photo,
  collection,
  onClose,
  onSelectPhoto,
}: PhotoLightboxProps) {
  const currentIndex = photo ? collection.findIndex((p) => p.id === photo.id) : -1;

  useEffect(() => {
    if (!photo || currentIndex < 0) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowRight') {
        onSelectPhoto(collection[(currentIndex + 1) % collection.length]);
      } else if (event.key === 'ArrowLeft') {
        onSelectPhoto(collection[(currentIndex - 1 + collection.length) % collection.length]);
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [photo, currentIndex, collection, onClose, onSelectPhoto]);

  if (!photo || currentIndex < 0) return null;

  const prevPhoto = collection[(currentIndex - 1 + collection.length) % collection.length];
  const nextPhoto = collection[(currentIndex + 1) % collection.length];

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/92 p-4 backdrop-blur-md sm:p-10"
      role="dialog"
      aria-modal="true"
      aria-label={photo.title}
      onClick={onClose}
    >
      {/* Close: pinned to the viewport's top-right corner, outside the photo */}
      <button
        type="button"
        aria-label="Închide galeria"
        onClick={onClose}
        className="absolute top-4 right-4 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 sm:top-6 sm:right-6"
      >
        <X className="h-5 w-5" />
      </button>

      {/* Frameless: the photograph itself floats, caption sits directly beneath it */}
      <figure className="flex max-w-full flex-col items-center" onClick={(e) => e.stopPropagation()}>
        <img
          src={photo.src}
          alt={photo.title} decoding="async"
          className="block max-h-[min(78dvh,calc(100dvh_-_8.5rem))] w-auto max-w-[92vw] rounded-[6px] object-contain shadow-[0_0_0_1px_rgba(255,255,255,0.06),0_30px_90px_-20px_rgba(0,0,0,0.95)] sm:max-w-[84vw]"
        />
        <figcaption className="mt-4 flex max-w-[92vw] items-baseline gap-3 text-center sm:max-w-[84vw]">
          <span className="font-mono text-xs tabular-nums text-amber-300/80">
            {currentIndex + 1} / {collection.length}
          </span>
          <span className="truncate text-sm text-white/80">{photo.title}</span>
        </figcaption>
      </figure>

      <button
        type="button"
        aria-label="Fotografia anterioară"
        onClick={(e) => {
          e.stopPropagation();
          onSelectPhoto(prevPhoto);
        }}
        className="absolute top-1/2 left-3 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 sm:left-6"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        type="button"
        aria-label="Fotografia următoare"
        onClick={(e) => {
          e.stopPropagation();
          onSelectPhoto(nextPhoto);
        }}
        className="absolute top-1/2 right-3 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 sm:right-6"
      >
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  );
}
