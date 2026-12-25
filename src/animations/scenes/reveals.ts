import { gsap } from "../core/gsap";
import { MEDIA } from "../core/motionConfig";

/** Sections whose motion is owned by a pinned timeline in usePageMotion. */
export const PINNED = "#community, #about, #collaborations, #contact";

/**
 * Media conditions for chapter reveals. The pinned medias (desktop GSAP pins
 * and mobile/tablet sticky stages) own all motion inside PINNED, so reveals
 * only run when the media matches and neither pin is active. Including both
 * pins here makes GSAP matchMedia tear down and rebuild reveals when the
 * viewport crosses a pin breakpoint (resize, rotation).
 */
export const REVEAL_MEDIA = {
  motion: MEDIA.motion,
  desktopPin: MEDIA.desktopPin,
  stickyPin: MEDIA.stickyPin,
} as const;

export const PARALLAX_MEDIA = {
  tabletMotion: MEDIA.tabletMotion,
  desktopPin: MEDIA.desktopPin,
  stickyPin: MEDIA.stickyPin,
} as const;

export function unpinnedReveal(conditions: {
  motion: boolean;
  desktopPin: boolean;
  stickyPin: boolean;
}): boolean {
  return conditions.motion && !conditions.desktopPin && !conditions.stickyPin;
}

export function unpinnedParallax(conditions: {
  tabletMotion: boolean;
  desktopPin: boolean;
  stickyPin: boolean;
}): boolean {
  return conditions.tabletMotion && !conditions.desktopPin && !conditions.stickyPin;
}

const chapterPinned = () =>
  window.matchMedia(MEDIA.desktopPin).matches ||
  window.matchMedia(MEDIA.stickyPin).matches;

const owned = (node: Element) =>
  chapterPinned() && Boolean(node.closest(PINNED));

/**
 * Elements the chapter scene timelines animate directly. On short, unpinned
 * layouts those timelines run too, so the generic reveal must not tween the
 * same opacity/transform. Pinned layouts skip all of PINNED.
 */
const SCENE_OWNED_REVEALS =
  ".community__body, .about__body, .contact__grid > :last-child";

const ownedByScene = (node: Element) =>
  Boolean(node.closest(PINNED)) &&
  (chapterPinned() || Boolean(node.closest(SCENE_OWNED_REVEALS)));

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
