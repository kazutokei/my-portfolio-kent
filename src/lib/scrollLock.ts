import type Lenis from 'lenis';

let activeLenis: Lenis | null = null;
let lockCount = 0;
let prevHtmlOverflow = '';
let prevBodyOverflow = '';

const SCROLL_KEYS = new Set([
  ' ',
  'PageUp',
  'PageDown',
  'Home',
  'End',
  'ArrowUp',
  'ArrowDown',
]);

const preventScrollEvent = (e: Event) => {
  e.preventDefault();
};

const preventScrollKeys = (e: KeyboardEvent) => {
  if (!SCROLL_KEYS.has(e.key)) return;
  const target = e.target as HTMLElement | null;
  if (
    target &&
    (target.tagName === 'INPUT' ||
      target.tagName === 'TEXTAREA' ||
      target.isContentEditable)
  ) {
    return;
  }
  e.preventDefault();
};

const applyLock = () => {
  if (typeof window === 'undefined') return;
  prevHtmlOverflow = document.documentElement.style.overflow;
  prevBodyOverflow = document.body.style.overflow;
  document.documentElement.style.overflow = 'hidden';
  document.body.style.overflow = 'hidden';
  activeLenis?.stop();
  window.addEventListener('wheel', preventScrollEvent, { passive: false });
  window.addEventListener('touchmove', preventScrollEvent, { passive: false });
  window.addEventListener('keydown', preventScrollKeys);
};

const releaseLock = () => {
  if (typeof window === 'undefined') return;
  document.documentElement.style.overflow = prevHtmlOverflow;
  document.body.style.overflow = prevBodyOverflow;
  window.removeEventListener('wheel', preventScrollEvent);
  window.removeEventListener('touchmove', preventScrollEvent);
  window.removeEventListener('keydown', preventScrollKeys);
  activeLenis?.start();
};

export function resetPageScrollTop(): void {
  if (typeof window === 'undefined') return;
  window.scrollTo(0, 0);
  activeLenis?.scrollTo(0, { immediate: true });
}

export function registerLenis(instance: Lenis | null): void {
  activeLenis = instance;
  if (activeLenis && lockCount > 0) {
    activeLenis.stop();
    activeLenis.scrollTo(0, { immediate: true });
  }
}

export function lockPageScroll(): () => void {
  if (lockCount === 0) {
    applyLock();
  }
  lockCount += 1;

  let released = false;
  return () => {
    if (released) return;
    released = true;
    lockCount = Math.max(0, lockCount - 1);
    if (lockCount === 0) {
      releaseLock();
    }
  };
}
