import { useLayoutEffect, type RefObject } from 'react';
import { gsap, ScrollTrigger, directionSign, refreshScroll } from '../core/gsap';
import { MEDIA } from '../core/motionConfig';
import { PINNED } from '../scenes/reveals';

export function usePageMotion(root: RefObject<HTMLElement | null>, locale: string): void {
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia(el);

    mm.add({ motion: MEDIA.motion, pin: MEDIA.desktopPin }, context => {
      const { motion, pin } = context.conditions as { motion: boolean; pin: boolean };
      if (!motion) return;

      const sign = directionSign(el);
      const all = (s: string) => gsap.utils.toArray<HTMLElement>(s, el);
      const free = (s: string) => all(s).filter(n => !pin || !n.closest(PINNED));
      const scrub = (trigger: Element, start = 'top 92%', end = 'top 45%') => ({
        trigger, start, end, scrub: 0.6,
      });

      free('section:not(#lens):not(#top) .display-title > *').forEach(line => {
        gsap.fromTo(
          line,
          { clipPath: 'inset(-20% -10% 100% -10%)', y: 50 },
          { clipPath: 'inset(-20% -10% -30% -10%)', y: 0, ease: 'none', scrollTrigger: scrub(line, 'top 95%', 'top 65%') },
        );
      });
      free('.collage__item img, .about__plate img, .story-article__media img').forEach(img => {
        gsap.fromTo(
          img,
          { clipPath: 'inset(22% 18% 22% 18%)', scale: 1.35 },
          { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, ease: 'none', scrollTrigger: scrub(img.closest('figure, div')!) },
        );
      });
      all('.footer-wordmark').forEach(word => {
        gsap.fromTo(
          word,
          { yPercent: 90 },
          { yPercent: 0, ease: 'none', scrollTrigger: scrub(word.parentElement!, 'top bottom', 'bottom 85%') },
        );
      });

      // Velocity skew on the card rail
      const settle = gsap.delayedCall(0.15, () => {
        gsap.to(all('.gallery__media'), { skewX: 0, duration: 0.5, overwrite: true });
      });
      ScrollTrigger.create({
        trigger: el.querySelector('#gallery-cards'),
        onUpdate: self => {
          const skew = gsap.utils.clamp(-7, 7, self.getVelocity() / -260) * sign;
          gsap.to(all('.gallery__media'), { skewX: skew, duration: 0.3, overwrite: true });
          settle.restart(true);
        },
      });

      if (!pin) return;

      gsap.to(el.querySelector('.hero__content'), {
        yPercent: -18,
        opacity: 0,
        ease: 'none',
        scrollTrigger: { trigger: el.querySelector('#top'), start: '35% top', end: 'bottom bottom', scrub: true },
      });

      /** Heading enters on approach, then the section holds while its story plays. */
      const scene = (
        id: string,
        length: number,
        build: (tl: gsap.core.Timeline, q: (s: string) => HTMLElement[]) => void,
        onProgress?: (progress: number) => void,
      ) => {
        const section = el.querySelector<HTMLElement>(id);
        if (!section) return;
        const q = gsap.utils.selector(section) as (s: string) => HTMLElement[];
        gsap.from(q('.display-title, .eyebrow'), {
          y: 80, opacity: 0, stagger: 0.1, ease: 'none',
          scrollTrigger: { trigger: section, start: 'top 85%', end: 'top 15%', scrub: 0.6 },
        });
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: () => `+=${window.innerHeight * length}`,
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
            onUpdate: self => onProgress?.(self.progress),
          },
        });
        build(tl, q);
        tl.to({}, { duration: 0.3 }); // short hold before release
      };

      scene('#community', 1.6, (tl, q) => {
        tl.from(q('.collage__item--street'), { xPercent: -70 * sign, rotation: -12, scale: 0.7 }, 0)
          .from(q('.collage__item--documentary'), { xPercent: 70 * sign, rotation: 12, scale: 0.7 }, 0)
          .from(q('.collage__item--portrait'), { scale: 0.55, yPercent: 30 }, 0)
          .from(q('.collage__item--conceptual'), { yPercent: 160, rotation: -25 * sign }, 0.2)
          .from(q('.community__body'), { y: 60, opacity: 0 }, 0.45);
      });

      scene('#about', 1.8, (tl, q) => {
        tl.from(q('.about__plate-main'), { clipPath: 'inset(45% 30% 45% 30% round 20px)', duration: 0.6 }, 0)
          .from(q('.about__plate-main img'), { scale: 1.5, duration: 0.6 }, 0)
          .from(q('.about__body'), { y: 80, opacity: 0, duration: 0.3 }, 0.25)
          .from(q('.about__plate-inset'), { xPercent: 90 * sign, yPercent: 40, opacity: 0, duration: 0.4 }, 0.45)
          .fromTo(q('[data-marquee]'), { xPercent: 0 }, { xPercent: -50, duration: 1 }, 0);
      });

      const rows = all('#collaborations .collab__row');
      let current = -1;
      scene(
        '#collaborations',
        2.6,
        (tl, q) => {
          tl.from(q('.collab__media'), { clipPath: 'inset(30% 30% 30% 30% round 40px)', duration: 0.3 }, 0)
            .from(q('.collab__row'), { x: 120 * sign, opacity: 0, stagger: 0.04, duration: 0.2 }, 0)
            .to({}, { duration: 0.7 });
        },
        progress => {
          const index = Math.min(rows.length - 1, Math.floor(progress * rows.length));
          if (index === current) return;
          current = index;
          // React's onFocus listens to focusin: selects the row without moving real focus.
          rows[index]?.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
        },
      );

      scene('#contact', 1, (tl, q) => {
        tl.from(q('h2 > :first-child'), { xPercent: -40 * sign }, 0)
          .from(q('h2 > em'), { xPercent: 40 * sign }, 0)
          .from(q('.body-copy, h2 ~ div'), { y: 60, opacity: 0, stagger: 0.1 }, 0.2)
          .from(q('.contact__grid > :last-child'), { rotationY: -60 * sign, opacity: 0, transformPerspective: 900 }, 0.3);
      });
    });

    // Pins change the page height, so order all triggers top-to-bottom again.
    ScrollTrigger.sort();
    refreshScroll();
    return () => mm.revert();
  }, [root, locale]);
}
