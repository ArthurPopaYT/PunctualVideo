import Lenis from 'lenis';

let instance: Lenis | null = null;

export function initSmoothScroll() {
  if (instance || typeof window === 'undefined') return instance;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null;

  instance = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    anchors: { offset: -24 },
    autoRaf: true,
  });
  return instance;
}

export function destroySmoothScroll() {
  instance?.destroy();
  instance = null;
}

/** Smoothly scrolls to a selector / element, falling back to native scrolling. */
export function scrollToTarget(target: string | HTMLElement) {
  if (instance) {
    instance.scrollTo(target, { offset: -24 });
    return;
  }
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/** Freeze page scroll while overlays (modals, menus) are open. */
export function lockScroll(locked: boolean) {
  if (instance) {
    if (locked) instance.stop();
    else instance.start();
  }
  document.documentElement.style.overflow = locked ? 'hidden' : '';
}
