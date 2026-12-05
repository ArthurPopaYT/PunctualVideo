import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, X } from 'lucide-react';
import { VIDEO_PRODUCTIONS } from '../config/siteData';

interface VideoModalProps {
  videoId: string | null;
  onClose: () => void;
  onSelectVideo: (videoId: string) => void;
}

export function VideoModal({ videoId, onClose, onSelectVideo }: VideoModalProps) {
  const currentIndex = videoId
    ? VIDEO_PRODUCTIONS.findIndex((item) => item.id === videoId)
    : -1;
  const video = currentIndex >= 0 ? VIDEO_PRODUCTIONS[currentIndex] : null;

  useEffect(() => {
    if (!video) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowRight') {
        const next = VIDEO_PRODUCTIONS[(currentIndex + 1) % VIDEO_PRODUCTIONS.length];
        onSelectVideo(next.id);
      } else if (event.key === 'ArrowLeft') {
        const prev =
          VIDEO_PRODUCTIONS[
            (currentIndex - 1 + VIDEO_PRODUCTIONS.length) % VIDEO_PRODUCTIONS.length
          ];
        onSelectVideo(prev.id);
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [video, currentIndex, onClose, onSelectVideo]);

  if (!video) return null;

  const prevVideo =
    VIDEO_PRODUCTIONS[(currentIndex - 1 + VIDEO_PRODUCTIONS.length) % VIDEO_PRODUCTIONS.length];
  const nextVideo = VIDEO_PRODUCTIONS[(currentIndex + 1) % VIDEO_PRODUCTIONS.length];

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 p-4 backdrop-blur-2xl"
      role="dialog"
      aria-modal="true"
      aria-label={video.title}
      onClick={onClose}
    >
      <div
        className="fade-up w-[94vw] max-w-[1100px] max-h-[92dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-end justify-between gap-4">
          <div className="min-w-0">
            <div className="truncate whitespace-nowrap text-xs font-medium uppercase tracking-[0.2em] text-gold">
              {video.meta}
            </div>
            <h3 className="mt-2 font-display text-2xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">
              {video.title}
            </h3>
          </div>

          <button
            type="button"
            aria-label="Închide player video"
            onClick={onClose}
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition-all hover:rotate-90 hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 aspect-video w-full overflow-hidden rounded-[24px] bg-black ring-1 ring-white/10">
          <iframe
            key={video.id}
            src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0`}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            className="h-full w-full border-0"
          />
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[#98989F]">{video.summary}</p>

        <div className="mt-5 pt-4 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSelectVideo(prevVideo.id)}
              className="pointer-coarse:min-h-11 inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-4 py-2 text-xs font-medium text-[#F5F5F7] hover:bg-white/[0.1] cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
              Anteriorul
            </button>
            <button
              type="button"
              onClick={() => onSelectVideo(nextVideo.id)}
              className="pointer-coarse:min-h-11 inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-4 py-2 text-xs font-medium text-[#F5F5F7] hover:bg-white/[0.1] cursor-pointer"
            >
              Următorul
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <a
            href={`https://www.youtube.com/watch?v=${video.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="pointer-coarse:min-h-11 inline-flex items-center gap-1.5 text-xs font-medium text-[#98989F] hover:text-[#E5C158] transition-colors"
          >
            Deschide pe YouTube
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
