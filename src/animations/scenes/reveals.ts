import { gsap } from "../core/gsap";
import { MEDIA } from "../core/motionConfig";

/** Sections whose motion is owned by a pinned timeline in usePageMotion. */
export const PINNED = "#community, #about, #collaborations, #contact";

const owned = (node: Element) =>
  window.matchMedia(MEDIA.desktopPin).matches && Boolean(node.closest(PINNED));

/**
 * Elements the chapter scene timelines animate directly. On non-pinned
 * layouts those timelines run too, so the generic reveal must not tween
 * the same opacity/transform. Pinned desktop already skips all of PINNED.
 */
const SCENE_OWNED_REVEALS =
  ".community__body, .about__body, .contact__grid > :last-child";

const ownedByScene = (node: Element) =>
  Boolean(node.closest(PINNED)) &&
  (window.matchMedia(MEDIA.desktopPin).matches ||
    Boolean(node.closest(SCENE_OWNED_REVEALS)));

/**
 * On compact screens the service rows and trailing note sit near the bottom
 * of the tall Collaborations snap area, so the default range cannot finish by
 * the time that bottom edge snaps into view. Their entrance plays earlier,
 * as each item reaches the bottom of the viewport; the offset past 100%
 * leaves room for the initial 60px reveal offset ScrollTrigger includes when
 * measuring the trigger.
 */
const compactCollabReveal = (node: Element) =>
  window.matchMedia("(max-width: 767px)").matches &&
  node.matches("#collaborations li[data-reveal], #collaborations p[data-reveal]");

/** Entrances tied to scroll position: they play forward and backward. */
export function revealBatch(elements: Element[] | NodeListOf<HTMLElement>): void {
  Array.from(elements)
    .filter((item) => !ownedByScene(item))
    .forEach((item) => {
      gsap.fromTo(
        item,
        { opacity: 0, y: 60 },
        {
          opacity: 1,
          y: 0,
          ease: "none",
          scrollTrigger: compactCollabReveal(item)
            ? { trigger: item, start: "top 109%", end: "top 103%", scrub: 0.6 }
            : { trigger: item, start: "top 96%", end: "top 70%", scrub: 0.6 },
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
