import type { CSSProperties } from 'react';

/** Aspect ratio + aperture pivot measured from the original logo-galben.png (scripts/build_brand.py). */
const LOGO_RATIO = 1.4775;
const APERTURE_ORIGIN = '26.43% 60.96%';

interface BrandMarkProps {
  height?: number;
  /** Plays the aperture "iris opening" spin-in on mount. */
  intro?: boolean;
  introDelay?: number;
  /** Extra aperture rotation in degrees (e.g. scroll-driven). */
  rotation?: number;
  className?: string;
}

/** The original PunctualVideo logo (yellow aperture + white serif V), with an independently animatable aperture. */
export function BrandMark({
  height = 28,
  intro = false,
  introDelay = 0,
  rotation,
  className = '',
}: BrandMarkProps) {
  return (
    <span
      className={`relative inline-block shrink-0 ${className}`}
      style={{ height, width: Math.round(height * LOGO_RATIO) }}
      aria-hidden="true"
    >
      <img
        src="/brand/logo-v.png"
        alt=""
        draggable={false}
        className="absolute inset-0 h-full w-full select-none"
      />
      <span
        className={`absolute inset-0 ${intro ? 'aperture-intro' : ''}`}
        style={
          {
            transformOrigin: APERTURE_ORIGIN,
            '--d': `${introDelay}ms`,
          } as CSSProperties
        }
      >
        <img
          src="/brand/logo-aperture.png"
          alt=""
          draggable={false}
          className="aperture-layer absolute inset-0 h-full w-full select-none"
          style={{
            transformOrigin: APERTURE_ORIGIN,
            ...(rotation !== undefined ? { transform: `rotate(${rotation}deg)` } : null),
          }}
        />
      </span>
    </span>
  );
}

interface BrandLogoProps {
  height?: number;
  className?: string;
}

/** Mark + "PunctualVideo" wordmark, matching the original site lock-up. */
export function BrandLogo({ height = 26, className = '' }: BrandLogoProps) {
  return (
    <span className={`brand-hover inline-flex items-center gap-2 select-none ${className}`}>
      <BrandMark height={height} />
      <span
        className="font-display font-semibold tracking-[-0.02em] leading-none"
        style={{ fontSize: Math.round(height * 0.62) }}
      >
        <span className="text-ink">Punctual</span>
        <span className="text-gold">Video</span>
      </span>
    </span>
  );
}
