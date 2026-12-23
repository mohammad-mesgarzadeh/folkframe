import { gsap, ScrollTrigger } from "../core/gsap";

interface RevealOptions {
  y?: number;
  stagger?: number;
  duration?: number;
  start?: string;
}

/**
 * Editorial entrance for static content. Elements already in (or above) the
 * viewport are left alone, so a restored scroll position never reveals a blank
 * page; only content that is genuinely below the fold is staged.
 */
export function revealBatch(
  elements: Element[] | NodeListOf<HTMLElement>,
  { y = 26, stagger = 0.07, duration = 0.85, start = "top 92%" }: RevealOptions = {},
): void {
  const items = Array.from(elements);
  if (items.length === 0) return;

  const pending = items.filter(
    (item) => item.getBoundingClientRect().top > window.innerHeight * 0.94,
  );
  if (pending.length === 0) return;

  gsap.set(pending, { opacity: 0, y });
  ScrollTrigger.batch(pending, {
    start,
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, {
        opacity: 1,
        y: 0,
        duration,
        stagger,
        ease: "power3.out",
        overwrite: true,
      }),
  });
}

/** Shallow, section-scoped depth movement for photography plates. */
export function parallaxPlates(root: HTMLElement, selector = "[data-depth]"): void {
  root.querySelectorAll<HTMLElement>(selector).forEach((element) => {
    const depth = Number(element.dataset.depth) || 24;
    gsap.fromTo(
      element,
      { y: depth },
      {
        y: -depth,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      },
    );
  });
}

/** Decorative editorial ticker; content must be duplicated for a clean loop. */
export function loopMarquee(track: HTMLElement): void {
  gsap.to(track, {
    xPercent: -50,
    duration: 34,
    ease: "none",
    repeat: -1,
  });
}
