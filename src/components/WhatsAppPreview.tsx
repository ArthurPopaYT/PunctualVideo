import { useState } from 'react';
import { ArrowUpRight, Check, Copy, MessageCircle, Phone } from 'lucide-react';
import { SITE_CONFIG } from '../config/siteData';

/** Live chat-bubble preview of the generated brief + send / call / email actions. */
export function WhatsAppPreview({ message }: { message: string }) {
  const [copied, setCopied] = useState(false);
  const waHref = `${SITE_CONFIG.whatsappBase}?text=${encodeURIComponent(message)}`;

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.email);
    } catch {
      /* clipboard blocked — the address stays visible anyway */
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative">
      <div className="glass rounded-[32px] !border-white/[0.07] p-6 sm:p-8">
        <div className="flex items-center gap-3 border-b border-white/10 pb-5">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-black ring-1 ring-white/10">
            <img src="/brand/aperture-mark.png" alt="" loading="lazy" decoding="async" className="h-7 w-7" />
          </span>
          <div>
            <p className="text-sm font-semibold text-ink">PunctualVideo</p>
            <p className="flex items-center gap-1.5 text-xs text-mute">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> răspunde de obicei în aceeași zi
            </p>
          </div>
        </div>
        {/* min-height reserves room for the details line → card height stays stable while typing */}
        <div className="mt-6 flex min-h-[150px] items-start justify-end">
          <p
            aria-live="polite"
            data-testid="wa-preview"
            className="max-w-[94%] whitespace-pre-line break-words rounded-[20px] rounded-br-md bg-[#005c4b] px-4 py-3 text-[15px] leading-relaxed text-white shadow-lg"
          >
            {message}
          </p>
        </div>
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="group mt-6 flex h-12 w-full items-center justify-center gap-2.5 rounded-full bg-white text-[15px] font-semibold text-black transition-colors duration-200 hover:bg-white/85"
        >
          <MessageCircle className="h-5 w-5" />
          Trimite pe WhatsApp
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </a>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm text-mute">
        <a href={SITE_CONFIG.phoneHref} className="pointer-coarse:min-h-11 inline-flex items-center gap-2 transition-colors hover:text-ink">
          <Phone className="h-4 w-4" /> {SITE_CONFIG.phoneDisplay}
        </a>
        <button
          type="button"
          onClick={copyEmail}
          className="pointer-coarse:min-h-11 inline-flex cursor-pointer items-center gap-2 transition-colors hover:text-ink"
        >
          {copied ? <Check className="h-4 w-4 text-gold" /> : <Copy className="h-4 w-4" />}
          {copied ? 'Email copiat' : SITE_CONFIG.email}
        </button>
      </div>
    </div>
  );
}
