
import { useLayoutEffect, type RefObject } from 'react';

import {
  gsap,
  ScrollTrigger,
  directionSign,
  refreshScroll,
} from '../core/gsap';

import { MEDIA } from '../core/motionConfig';
import { PINNED } from '../scenes/reveals';

export function usePageMotion(
  root: RefObject<HTMLElement | null>,
  locale: string
): void {
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;

    const mm = gsap.matchMedia(el);

    mm.add(
      {
        motion: MEDIA.motion,
        pin: MEDIA.desktopPin,
        sticky: MEDIA.stickyPin,
        compact: '(max-width: 767px)',
      },
      (context) => {
        const { motion, pin, sticky, compact } = context.conditions as {
          motion: boolean;
          pin: boolean;
          sticky: boolean;
          compact: boolean;
        };

        if (!motion) return;

        // Both desktop GSAP pins and mobile/tablet CSS sticky stages are
        // scroll-driven chapter holds owned by the scene timelines below.
        const scenePinned = pin || sticky;

        const sign = directionSign(el);

        const strength = pin
          ? 1
          : compact
            ? 0.55
            : 0.75;

        const all = (selector: string) =>
          gsap.utils.toArray<HTMLElement>(selector, el);

        const free = (selector: string) =>
          all(selector).filter(
            (node) => !scenePinned || !node.closest(PINNED)
          );

        // -------------------------------------------------
        // Shared scroll trigger configuration
        // -------------------------------------------------

        const scrub = (
          trigger: Element,
          start = 'top 92%',
          end = 'top 45%'
        ) => ({
          trigger,
          start,
          end,
          scrub: 0.6,
          invalidateOnRefresh: true,
        });

        // -------------------------------------------------
        // 01. Editorial heading reveals
        // Active on desktop, tablet and mobile.
        // -------------------------------------------------

        // Contact title lines belong to its scene timeline below.
        free(
          'section:not(#lens):not(#top):not(#stories):not(#contact) .display-title > *'
        ).forEach((line) => {
          gsap.fromTo(
            line,
            {
              clipPath: 'inset(-20% -10% 100% -10%)',
              y: compact ? 28 : 50,
            },
            {
              clipPath: 'inset(-20% -10% -30% -10%)',
              y: 0,
              ease: 'none',
              scrollTrigger: scrub(
                line,
                'top 95%',
                'top 65%'
              ),
            }
          );
        });

        // -------------------------------------------------
        // 02. Community image reveals
        // -------------------------------------------------

        free('.collage__item img').forEach((img) => {
          const container = img.closest('figure');

          if (!container) return;

          gsap.fromTo(
            img,
            {
              clipPath: 'inset(18% 14% 18% 14%)',
              scale: compact ? 1.18 : 1.3,
            },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              scale: 1,
              ease: 'none',
              scrollTrigger: scrub(container),
            }
          );
        });

        // -------------------------------------------------
        // 03. Story flow image reveals
        // Used by the natural-flow accessibility version.
        // -------------------------------------------------

        free('.story-article__media img').forEach((img) => {
          const container = img.closest('.story-article__media');

          if (!container) return;

          gsap.fromTo(
            img,
            {
              scale: 1.2,
              clipPath: 'inset(12% 8% 12% 8%)',
            },
            {
              scale: 1,
              clipPath: 'inset(0% 0% 0% 0%)',
              ease: 'none',
              scrollTrigger: scrub(container),
            }
          );
        });

        // -------------------------------------------------
        // 04. Footer wordmark
        // -------------------------------------------------

        all('.footer-wordmark').forEach((word) => {
          const parent = word.parentElement;

          if (!parent) return;

          gsap.fromTo(
            word,
            {
              yPercent: 90,
            },
            {
              yPercent: 0,
              ease: 'none',
              scrollTrigger: scrub(
                parent,
                'top bottom',
                'bottom 85%'
              ),
            }
          );
        });

        // -------------------------------------------------
        // 05. Gallery velocity effect
        // -------------------------------------------------

        const galleryCards = all('.gallery__media');
        const cardsTrigger = el.querySelector('#gallery-cards');

        if (cardsTrigger && galleryCards.length > 0) {
          const settle = gsap.delayedCall(0.15, () => {
            gsap.to(galleryCards, {
              skewX: 0,
              duration: 0.5,
              overwrite: true,
            });
          });

          ScrollTrigger.create({
            trigger: cardsTrigger,

            onUpdate: (self) => {
              const velocity = gsap.utils.clamp(
                -7 * strength,
                7 * strength,
                self.getVelocity() / -260
              );

              gsap.to(galleryCards, {
                skewX: velocity * sign,
                duration: 0.3,
                overwrite: true,
              });

              settle.restart(true);
            },
          });
        }

        // -------------------------------------------------
        // 06. Desktop-only hero exit
        // -------------------------------------------------

        if (pin) {
          const heroContent = el.querySelector('.hero__content');
          const heroSection = el.querySelector('#top');

          if (heroContent && heroSection) {
            gsap.to(heroContent, {
              yPercent: -18,
              opacity: 0,
              ease: 'none',

              scrollTrigger: {
                trigger: heroSection,
                start: '35% top',
                end: 'bottom bottom',
                scrub: true,
              },
            });
          }
        }

        // -------------------------------------------------
        // 07. Reusable cinematic section timeline
        // -------------------------------------------------

        const buildScene = (
          id: string,
          length: number,
          build: (
            timeline: gsap.core.Timeline,
            q: (selector: string) => HTMLElement[]
          ) => void,
          onProgress?: (progress: number) => void
        ) => {
          const section = el.querySelector<HTMLElement>(id);

          if (!section) return;

          const q = gsap.utils.selector(
            section
          ) as (selector: string) => HTMLElement[];

          const scrollTrigger = pin
            ? {
                trigger: section,
                start: 'top top',

                end: () =>
                  `+=${Math.round(window.innerHeight * length)}`,

                pin: section,
                pinSpacing: true,
                scrub: 0.65,
                invalidateOnRefresh: true,

                onUpdate: (self: ScrollTrigger) => {
                  onProgress?.(self.progress);
                },
              }
            : sticky
              ? {
                  // CSS sticky stage: the section itself is the scroll runway.
                  trigger: section,
                  start: 'top top',
                  end: 'bottom bottom',
                  scrub: 0.65,
                  invalidateOnRefresh: true,

                  onUpdate: (self: ScrollTrigger) => {
                    onProgress?.(self.progress);
                  },
                }
              : compact
                ? {
                    trigger: section,
                    start: 'top 92%',
                    end: 'top 15%',
                    scrub: 0.65,
                    invalidateOnRefresh: true,

                    onUpdate: (self: ScrollTrigger) => {
                      onProgress?.(self.progress);
                    },
                  }
                : {
                    trigger: section,
                    start: 'top 84%',
                    end: 'bottom 16%',
                    scrub: 0.65,
                    invalidateOnRefresh: true,

                    onUpdate: (self: ScrollTrigger) => {
                      onProgress?.(self.progress);
                    },
                  };

          const timeline = gsap.timeline({
            defaults: {
              ease: 'none',
            },
            scrollTrigger,
          });

          build(timeline, q);

          // Hold a little longer on pinned layouts.
          if (scenePinned) {
            timeline.to({}, { duration: 0.3 });
          }
        };

        // -------------------------------------------------
        // 08. Community — photographic collage
        // -------------------------------------------------

        buildScene('#community', 1.6, (tl, q) => {
          tl.from(
            q('.collage__item--street'),
            {
              xPercent: -70 * strength * sign,
              rotation: -12 * strength,
              scale: 0.7,
            },
            0
          )
            .from(
              q('.collage__item--documentary'),
              {
                xPercent: 70 * strength * sign,
                rotation: 12 * strength,
                scale: 0.7,
              },
              0
            )
            .from(
              q('.collage__item--portrait'),
              {
                scale: 1 - 0.45 * strength,
                yPercent: 30 * strength,
              },
              0
            )
            .from(
              q('.collage__item--conceptual'),
              {
                yPercent: 160 * strength,
                rotation: -25 * strength * sign,
              },
              0.2
            )
            .from(
              q('.community__body'),
              {
                y: 60 * strength,
                opacity: 0,
              },
              0.45
            );
        });

        // -------------------------------------------------
        // 09. About — photographic plates
        // -------------------------------------------------

        buildScene('#about', 1.8, (tl, q) => {
          tl.from(
            q('.about__plate-main'),
            {
              clipPath:
                'inset(45% 30% 45% 30% round 20px)',
              duration: 0.6,
            },
            0
          )
            .from(
              q('.about__plate-main img'),
              {
                scale: compact ? 1.25 : 1.5,
                duration: 0.6,
              },
              0
            )
            .from(
              q('.about__body'),
              {
                y: 80 * strength,
                opacity: 0,
                duration: 0.3,
              },
              0.25
            )
            .from(
              q('.about__plate-inset'),
              {
                xPercent: 90 * strength * sign,
                yPercent: 40 * strength,
                opacity: 0,
                duration: 0.4,
              },
              0.45
            );
        });

        // -------------------------------------------------
        // 10. Collaborations — active image and rows
        // -------------------------------------------------

        const rows = all('#collaborations .collab__row');

        let currentRow = -1;

        buildScene(
          '#collaborations',
          2.6,

          (tl, q) => {
            tl.from(
              q('.collab__media'),
              {
                clipPath:
                  'inset(30% 30% 30% 30% round 40px)',
                duration: 0.3,
              },
              0
            )
              .from(
                q('.collab__row'),
                {
                  x: 120 * strength * sign,
                  opacity: 0,
                  stagger: 0.04,
                  duration: 0.2,
                },
                0
              )
              .to({}, {
                duration: 0.7,
              });
          },

          (progress) => {
            if (!rows.length) return;

            const index = Math.min(
              rows.length - 1,
              Math.floor(progress * rows.length)
            );

            if (index === currentRow) return;

            currentRow = index;

            rows[index]?.dispatchEvent(
              new FocusEvent('focusin', {
                bubbles: true,
              })
            );
          }
        );

        // -------------------------------------------------
        // 11. Contact — final interaction scene
        // -------------------------------------------------

        buildScene('#contact', 1, (tl, q) => {
          tl.from(
            q('h2 > :first-child'),
            {
              xPercent: -40 * strength * sign,
            },
            0
          )
            .from(
              q('h2 > em'),
              {
                xPercent: 40 * strength * sign,
              },
              0
            )
            .from(
              q('.body-copy, h2 ~ div'),
              {
                y: 60 * strength,
                opacity: 0,
                stagger: 0.1,
              },
              0.2
            )
            .from(
              q('.contact__grid > :last-child'),
              {
                rotationY: -60 * strength * sign,
                opacity: 0,
                transformPerspective: 900,
              },
              0.3
            );
        });
      }
    );

    ScrollTrigger.sort();
    refreshScroll();

    // Touch browsers can ignore small height-only viewport resizes (address
    // bar chrome). Watch actual layout dimensions so real reflows still
    // refresh the triggers while chrome-only resize events stay ignored.
    let rootSize = `${el.clientWidth}x${el.clientHeight}`;
    const layoutObserver =
      typeof ResizeObserver === 'undefined'
        ? null
        : new ResizeObserver(() => {
            const nextSize = `${el.clientWidth}x${el.clientHeight}`;

            if (nextSize === rootSize) return;

            rootSize = nextSize;
            refreshScroll();
          });

    layoutObserver?.observe(el);

    // Re-measure once webfonts (including on-demand script faces) settle and
    // after full page load.
    const onFontsDone = () => refreshScroll();
    const onLoad = () => refreshScroll();
    document.fonts?.addEventListener?.('loadingdone', onFontsDone);
    if (document.readyState === 'complete') {
      refreshScroll();
    } else {
      window.addEventListener('load', onLoad, { once: true });
    }

    return () => {
      layoutObserver?.disconnect();
      document.fonts?.removeEventListener?.('loadingdone', onFontsDone);
      window.removeEventListener('load', onLoad);
      mm.revert();
    };
  }, [root, locale]);
}
