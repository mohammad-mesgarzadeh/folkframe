import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

let refreshFrame = 0;

/**
 * Coalesces layout-driven refreshes into one frame. Called after filters,
 * locale changes, dialogs and font loading — never on a scroll event.
 */
export function refreshScroll(): void {
  if (typeof window === "undefined") return;
  window.cancelAnimationFrame(refreshFrame);
  refreshFrame = window.requestAnimationFrame(() => {
    ScrollTrigger.refresh();
  });
}

export function getDirection(root: Element): "ltr" | "rtl" {
  return getComputedStyle(root).direction === "rtl" ? "rtl" : "ltr";
}

export function directionSign(root: Element): 1 | -1 {
  return getDirection(root) === "rtl" ? -1 : 1;
}

export { gsap, ScrollTrigger };
