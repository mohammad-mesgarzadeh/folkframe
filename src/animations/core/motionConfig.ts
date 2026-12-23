export const MEDIA = {
  /** Full cinematic staging: wide, tall enough, motion allowed. */
  desktopPin:
    "(min-width: 1024px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)",
  /** The opening frame holds on tablets too, with a shorter travel. */
  heroPin: "(min-width: 768px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)",
  desktop: "(min-width: 1024px)",
  tablet: "(min-width: 768px)",
  tabletMotion: "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
  motion: "(prefers-reduced-motion: no-preference)",
  reduced: "(prefers-reduced-motion: reduce)",
} as const;

export const EASE = {
  cinema: "power3.out",
  editorial: "power2.out",
  scrub: "none",
  inOut: "power2.inOut",
} as const;

export const DURATION = {
  fast: 0.3,
  base: 0.7,
  slow: 1.1,
  cinema: 1.6,
} as const;

/** Point in the viewport where a chapter becomes current. */
export const CHAPTER_THRESHOLD = 0.46;

export const SCROLL = {
  start: "top bottom",
  end: "bottom top",
} as const;
