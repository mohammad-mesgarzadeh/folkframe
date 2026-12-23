import { gsap } from "../core/gsap";
import { MEDIA } from "../core/motionConfig";

/** Sections whose motion is owned by a pinned timeline in usePageMotion. */
export const PINNED = "#community, #about, #collaborations, #contact";

const owned = (node: Element) =>
  window.matchMedia(MEDIA.desktopPin).matches && Boolean(node.closest(PINNED));

/** Entrances tied to scroll position: they play forward and backward. */
export function revealBatch(elements: Element[] | NodeListOf<HTMLElement>): void {
  Array.from(elements)
    .filter((item) => !owned(item))
    .forEach((item) => {
      gsap.fromTo(
        item,
        { opacity: 0, y: 60 },
        {
          opacity: 1,
          y: 0,
          ease: "none",
          scrollTrigger: { trigger: item, start: "top 96%", end: "top 70%", scrub: 0.6 },
        },
      );
    });
}

/** Shallow, section-scoped depth movement for photography plates. */
export function parallaxPlates(root: HTMLElement, selector = "[data-depth]"): void {
  if (owned(root)) return;
  root.querySelectorAll<HTMLElement>(selector).forEach((element) => {
    const depth = Number(element.dataset.depth) || 24;
    gsap.fromTo(
      element,
      { y: depth },
      { y: -depth, ease: "none", scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: true } },
    );
  });
}

/** The ticker moves only when the visitor scrolls. */
export function loopMarquee(track: HTMLElement): void {
  if (owned(track)) return;
  gsap.to(track, {
    xPercent: -50,
    ease: "none",
    scrollTrigger: { trigger: track.parentElement, start: "top bottom", end: "bottom top", scrub: true },
  });
}
