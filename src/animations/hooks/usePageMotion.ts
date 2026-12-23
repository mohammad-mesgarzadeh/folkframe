import { useLayoutEffect, type RefObject } from 'react';
import { gsap, ScrollTrigger, directionSign } from '../core/gsap';
import { MEDIA } from '../core/motionConfig';
import { useCinematicStage } from './useReducedMotion';

export function usePageMotion(root: RefObject<HTMLElement | null>, locale: string): void {
  const cinematic = useCinematicStage();

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia(el);

    mm.add(MEDIA.motion, () => {
      const all = (selector: string) => gsap.utils.toArray<HTMLElement>(selector, el);
      const scrub = (trigger: Element, start = 'top 92%', end = 'top 45%') => ({
        trigger,
        start,
        end,
        scrub: 0.6,
      });

      all('section:not(#lens):not(#top) .display-title > *').forEach(line => {
        gsap.fromTo(
          line,
          { clipPath: 'inset(-20% -10% 100% -10%)', y: 50 },
          { clipPath: 'inset(-20% -10% -30% -10%)', y: 0, ease: 'none', scrollTrigger: scrub(line, 'top 95%', 'top 65%') },
        );
      });

      all('.collage__item img, .about__plate img, .story-article__media img').forEach(img => {
        gsap.fromTo(
          img,
          { clipPath: 'inset(22% 18% 22% 18%)', scale: 1.35, filter: 'grayscale(1)' },
          { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, filter: 'grayscale(0)', ease: 'none', scrollTrigger: scrub(img.closest('figure, div')!) },
        );
      });

      all('.collage__item').forEach((item, index) => {
        gsap.fromTo(
          item,
          { rotationY: index % 2 ? -28 : 28, transformPerspective: 900 },
          { rotationY: 0, ease: 'none', scrollTrigger: scrub(item.parentElement!) },
        );
      });

      const sign = directionSign(el);
      all('.collab__row').forEach(row => {
        gsap.fromTo(
          row,
          { x: 90 * sign },
          { x: 0, ease: 'none', scrollTrigger: scrub(row.parentElement!, 'top bottom', 'top 70%') },
        );
      });

      all('.about').forEach(section => {
        gsap.fromTo(
          section,
          { clipPath: 'inset(0% 9% 0% 9% round 48px)' },
          { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: scrub(section, 'top bottom', 'top 15%') },
        );
      });

      all('.contact__grid').forEach(grid => {
        gsap.fromTo(
          grid,
          { rotationX: 35, scale: 0.86, transformPerspective: 1000, transformOrigin: '50% 100%' },
          { rotationX: 0, scale: 1, ease: 'none', scrollTrigger: scrub(grid.parentElement!) },
        );
      });

      all('.footer-wordmark').forEach(word => {
        gsap.fromTo(
          word,
          { yPercent: 90 },
          { yPercent: 0, ease: 'none', scrollTrigger: scrub(word.parentElement!, 'top bottom', 'bottom 85%') },
        );
      });

      const settle = gsap.delayedCall(0.15, () => {
        gsap.to(all('.gallery__media'), { skewX: 0, duration: 0.5, overwrite: true });
      });
      ScrollTrigger.create({
        trigger: el.querySelector('#gallery'),
        onUpdate: self => {
          const skew = gsap.utils.clamp(-7, 7, self.getVelocity() / -260) * sign;
          gsap.to(all('.gallery__media'), { skewX: skew, duration: 0.3, overwrite: true });
          settle.restart(true);
        },
      });
    });

    mm.add(MEDIA.desktopPin, () => {
      const hero = el.querySelector('#top');
      gsap.to(el.querySelector('.hero__content'), {
        yPercent: -18,
        opacity: 0,
        ease: 'none',
        scrollTrigger: { trigger: hero, start: '35% top', end: 'bottom bottom', scrub: true },
      });
    });

    return () => mm.revert();
  }, [root, locale, cinematic]);
}