import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { lockScroll, scrollToTarget } from '../lib/smoothScroll';
import { BrandLogo } from './BrandLogo';

const NAV_ITEMS = [
  { id: 'lucrari', label: 'Lucrări' },
  { id: 'fotografie', label: 'Foto' },
  { id: 'servicii', label: 'Servicii' },
  { id: 'echipament', label: 'Echipament' },
] as const;

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [active, setActive] = useState<string>('');

  // shrink + hide on scroll down, show on scroll up
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      setHidden(y > 500 && y > lastY + 4);
      if (y < lastY - 4) setHidden(false);
      lastY = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // active section highlight
  useEffect(() => {
    const sections = [...NAV_ITEMS.map((n) => n.id), 'contact']
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    lockScroll(open);
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const go = (id: string) => {
    setOpen(false);
    window.setTimeout(() => scrollToTarget(`#${id}`), open ? 60 : 0);
  };

  return (
    <>
      <header
        className={`pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-5 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          hidden && !open ? '-translate-y-[130%]' : scrolled ? '-translate-y-2' : ''
        }`}
      >
        {/* Fixed geometry: only colours/transform change on scroll → no layout shift */}
        <div
          className={`pointer-events-auto flex w-full items-center justify-between gap-6 rounded-full border px-3 py-2 transition-[background-color,border-color,box-shadow,backdrop-filter] duration-500 md:w-auto ${
            scrolled
              ? 'glass shadow-[0_20px_50px_-15px_rgba(0,0,0,0.9)]'
              : 'border-transparent'
          }`}
        >
          <button
            type="button"
            onClick={() => go('acasa')}
            aria-label="PunctualVideo — înapoi sus"
            className="pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center cursor-pointer rounded-full pl-1.5 pr-2"
          >
            <BrandLogo height={26} />
          </button>

          <nav aria-label="Navigare principală" className="hidden items-center md:flex">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => go(item.id)}
                className={`pointer-coarse:min-h-11 cursor-pointer rounded-full px-4 py-2 text-[13px] font-medium transition-colors ${
                  active === item.id ? 'bg-white/[0.08] text-ink' : 'text-mute hover:text-ink'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => go('contact')}
              className="pointer-coarse:min-h-11 hidden cursor-pointer items-center rounded-full bg-white px-5 py-2 text-[13px] font-semibold text-black transition-colors duration-200 hover:bg-white/85 sm:inline-flex"
            >
              Cere ofertă
            </button>
            <button
              type="button"
              aria-label={open ? 'Închide meniul' : 'Deschide meniul'}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-ink hover:bg-white/10 md:hidden"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile overlay */}
      <div
        className={`fixed inset-0 z-40 flex flex-col justify-center bg-black/90 px-8 backdrop-blur-2xl transition-all duration-500 md:hidden ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        aria-hidden={!open}
      >
        <nav aria-label="Meniu mobil" className="flex flex-col gap-2">
          {[...NAV_ITEMS, { id: 'contact', label: 'Contact' }].map((item, i) => (
            <button
              key={item.id}
              type="button"
              tabIndex={open ? 0 : -1}
              onClick={() => go(item.id)}
              className={`cursor-pointer text-left font-display text-5xl font-semibold tracking-[-0.04em] text-ink transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-gold ${
                open ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
              }`}
              style={{ transitionDelay: open ? `${80 + i * 60}ms` : '0ms' }}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </div>
    </>
  );
}
