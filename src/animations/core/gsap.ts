
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Ignore minor vertical-only mobile browser chrome resizes (default on touch
// devices) so pinned chapters are not re-measured when an address bar hides.
// Width/orientation changes, large height changes and layout-driven resizes
// still refresh the triggers.
ScrollTrigger.config({
  ignoreMobileResize: true,
});

let refreshFrame = 0;

/**
 * Coalesces layout-driven refreshes into one frame.
 * Used after filters, locale changes, dialogs and font loading.
 */
export function refreshScroll(): void {
  if (typeof window === 'undefined') return;

  window.cancelAnimationFrame(refreshFrame);

  refreshFrame = window.requestAnimationFrame(() => {
    ScrollTrigger.refresh();
  });
}

export function getDirection(
  root: Element
): 'ltr' | 'rtl' {
  return getComputedStyle(root).direction === 'rtl'
    ? 'rtl'
    : 'ltr';
}

export function directionSign(
  root: Element
): 1 | -1 {
  return getDirection(root) === 'rtl' ? -1 : 1;
}

export { gsap, ScrollTrigger };
