import { useLayoutEffect, type RefObject } from 'react';
import { gsap, ScrollTrigger, refreshScroll } from '../core/gsap';
import { MEDIA } from '../core/motionConfig';
import '@/styles/cinema.css';

/** Film-style cuts between chapters. Call after usePageMotion so pins exist. */
export function useCinema(
  root: RefObject<HTMLElement | null>,
  locale: string,
  stage: boolean,
): void {
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia(el);

    mm.add(MEDIA.motion, () => {
      const bars = el.querySelector<HTMLElement>('.letterbox');

      gsap.utils
        .toArray<HTMLElement>('main section:not(#top):not(#gallery)', el)
        .forEach(section => {
          gsap.fromTo(
            section,
            { clipPath: 'inset(10svh 7vw 0svh 7vw round 40px)' },
            {
              clipPath: 'inset(0svh 0vw 0svh 0vw round 0px)',
              ease: 'none',
              scrollTrigger: {
                trigger: section,
                start: 'top bottom',
                end: 'top top',
                scrub: true,
                onUpdate: self =>
                  bars?.style.setProperty('--bars', String(Math.sin(self.progress * Math.PI))),
              },
            },
          );
        });

      const finale = el.querySelector('[data-closing-media]');
      if (finale) {
        gsap.fromTo(
          finale,
          { clipPath: 'circle(12% at 50% 50%)' },
          {
            clipPath: 'circle(75% at 50% 50%)',
            ease: 'none',
            scrollTrigger: {
              trigger: el.querySelector('#final'),
              start: 'top 60%',
              end: 'top -40%',
              scrub: true,
            },
          },
        );
      }
    });

    ScrollTrigger.sort();
    refreshScroll();
    return () => mm.revert();
  }, [root, locale, stage]);
}