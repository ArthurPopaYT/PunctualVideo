import { SITE_CONFIG } from '../config/siteData';
import { BrandMark } from './BrandLogo';
import { FooterWordmark } from './FooterWordmark';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-obsidian">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 pt-16 sm:px-8 md:flex-row md:items-start md:justify-between">
        <div className="brand-hover flex items-center gap-3">
          <BrandMark height={32} />
          <p className="max-w-xs text-sm text-mute">
            Filmare aeriană, video și fotografie din {SITE_CONFIG.baseCity}.
          </p>
        </div>
        <div className="flex flex-wrap gap-x-8 gap-y-3 text-sm text-mute">
          <a href={SITE_CONFIG.whatsappBase} target="_blank" rel="noopener noreferrer" className="pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center transition-colors hover:text-ink">
            WhatsApp
          </a>
          <a href={SITE_CONFIG.phoneHref} className="pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center transition-colors hover:text-ink">
            {SITE_CONFIG.phoneDisplay}
          </a>
          <a href={SITE_CONFIG.instagramUrl} target="_blank" rel="noopener noreferrer" className="pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center transition-colors hover:text-ink">
            Instagram
          </a>
        </div>
      </div>

      {/* Wordmark lives in its own padded block — it can never overlap the legal bar */}
      <FooterWordmark />

      <div className="relative border-t border-white/10 bg-obsidian">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-6 text-xs text-dim sm:flex-row sm:justify-between sm:px-8">
          <span>
            © {year} {SITE_CONFIG.brandName} · {SITE_CONFIG.baseCity}, România
          </span>
          <span>
            {SITE_CONFIG.legalEntity} · Date hartă{' '}
            <a
              href="https://www.openstreetmap.org/copyright"
              target="_blank"
              rel="noopener noreferrer"
              className="pointer-coarse:py-[15px] underline decoration-white/25 underline-offset-2 transition-colors hover:text-ink"
            >
              © OpenStreetMap
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
