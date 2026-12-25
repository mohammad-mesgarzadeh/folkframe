
export const MEDIA = {
  // Full pinned experience for desktop.
  desktopPin:
    '(min-width: 1024px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)',

  // Sticky-stage chapters for phones and tablets (matching scroll.css).
  stickyPin:
    '(max-width: 1023px) and (min-height: 520px) and (prefers-reduced-motion: no-preference)',

  // Optional tablet-sized pinned opening.
  heroPin:
    '(min-width: 768px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)',

  // Viewport categories.
  desktop: '(min-width: 1024px)',
  tablet: '(min-width: 768px)',

  // Motion preference.
  tabletMotion:
    '(min-width: 768px) and (prefers-reduced-motion: no-preference)',

  motion:
    '(prefers-reduced-motion: no-preference)',

  reduced:
    '(prefers-reduced-motion: reduce)',
} as const;

export const EASE = {
  cinema: 'power3.out',
  editorial: 'power2.out',
  scrub: 'none',
  inOut: 'power2.inOut',
} as const;

export const DURATION = {
  fast: 0.3,
  base: 0.7,
  slow: 1.1,
  cinema: 1.6,
} as const;

/**
 * Viewport point where a chapter becomes active.
 */
export const CHAPTER_THRESHOLD = 0.46;

export const SCROLL = {
  start: 'top bottom',
  end: 'bottom top',
} as const;
