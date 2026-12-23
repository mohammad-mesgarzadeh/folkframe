
import { useRef } from 'react';

import { useScene } from '@/animations/hooks/useScene';
import { MEDIA } from '@/animations/core/motionConfig';
import { gsap, ScrollTrigger } from '@/animations/core/gsap';
import { revealBatch } from '@/animations/scenes/reveals';

import { images } from '@/data/images';
import { splitTitle } from '@/i18n/utils/copy';

import { useLocale } from '@/app/providers/LocaleProvider';

import { Eyebrow } from '@/components/ui/Eyebrow';
import { Photo } from '@/components/ui/Photo';

export function Lens() {
  const root = useRef<HTMLElement>(null);

  const { copy } = useLocale();

  const [first, second] = splitTitle(copy.lens);

  useScene(
    root,
    ({ root: scene, mm }) => {
      mm.add(MEDIA.motion, () => {
        // Elements
        const frame = scene.querySelector<HTMLElement>(
          '[data-lens-frame]'
        );

        const media = scene.querySelector<HTMLElement>(
          '[data-lens-media]'
        );

        const grade = scene.querySelector<HTMLElement>(
          '[data-lens-grade]'
        );

        const veil = scene.querySelector<HTMLElement>(
          '[data-lens-veil]'
        );

        const titleLines = scene.querySelectorAll<HTMLElement>(
          '[data-lens-line]'
        );

        const body = scene.querySelector<HTMLElement>(
          '[data-lens-body]'
        );

        const top = scene.querySelector<HTMLElement>(
          '[data-lens-top]'
        );

        if (!frame || !media) return;

        // Standard reveal animations
        if (top) {
          revealBatch(
            scene.querySelectorAll('[data-reveal]')
          );
        }

        // Initial visual states
        gsap.set(frame, {
          clipPath: 'inset(9% 6% 10% 6% round 22px)',
          willChange: 'clip-path',
        });

        gsap.set(media, {
          scale: 1.24,
          xPercent: -1.5,
          transformOrigin: '50% 50%',
          willChange: 'transform',
        });

        if (titleLines.length) {
          gsap.set(titleLines, {
            yPercent: 115,
            autoAlpha: 0,
            willChange: 'transform, opacity',
          });
        }

        if (body) {
          gsap.set(body, {
            y: 35,
            autoAlpha: 0,
            willChange: 'transform, opacity',
          });
        }

        if (veil) {
          gsap.set(veil, {
            opacity: 0,
          });
        }

        if (grade) {
          gsap.set(grade, {
            opacity: 0.2,
          });
        }

        // Main cinematic scroll timeline
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: scene,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 1.2,
            invalidateOnRefresh: true,
          },
        });

        // Scene 01: Photograph expands to full viewport
        timeline.to(
          frame,
          {
            clipPath: 'inset(0% 0% 0% 0% round 0px)',
            ease: 'none',
          },
          0
        );

        // Scene 02: Camera pushes into the photograph
        timeline.to(
          media,
          {
            scale: 1.04,
            xPercent: 0,
            ease: 'none',
          },
          0
        );

        // Scene 03: Cinematic color grading
        if (grade) {
          timeline.to(
            grade,
            {
              opacity: 0.8,
              ease: 'none',
            },
            0.15
          );
        }

        // Scene 04: Main title enters
        if (titleLines.length) {
          timeline.to(
            titleLines,
            {
              yPercent: 0,
              autoAlpha: 1,
              stagger: 0.12,
              ease: 'power3.out',
            },
            0.25
          );
        }

        // Scene 05: Description appears
        if (body) {
          timeline.to(
            body,
            {
              y: 0,
              autoAlpha: 1,
              ease: 'power2.out',
            },
            0.43
          );
        }

        // Scene 06: Cinematic darkness
        if (veil) {
          timeline.to(
            veil,
            {
              opacity: 0.32,
              ease: 'none',
            },
            0.48
          );
        }

        // Scene 07: Final camera movement
        timeline.to(
          media,
          {
            scale: 1.12,
            xPercent: 1.2,
            ease: 'none',
          },
          0.72
        );

        if (veil) {
          timeline.to(
            veil,
            {
              opacity: 0.46,
              ease: 'none',
            },
            0.78
          );
        }

        // Recalculate scroll positions after scene initialization.
        ScrollTrigger.refresh();

        return () => {
          timeline.scrollTrigger?.kill();
          timeline.kill();
        };
      });
    },
    []
  );

  return (
    <section
      id="lens"
      ref={root}
      tabIndex={-1}
      className="lens"
      data-scene
    >
      <div className="lens__stage" data-stage>

        {/* Full-screen cinematic image */}
        <div
          className="lens__frame"
          data-lens-frame
        >
          <div
            className="lens__media"
            data-lens-media
          >
            <Photo
              image={images.coast}
              alt={copy.altCoast}
            />
          </div>
        </div>

        {/* Cinematic color grading */}
        <div
          className="lens__grade"
          data-lens-grade
          aria-hidden="true"
        />

        {/* Animated dark overlay */}
        <div
          className="lens__veil"
          data-lens-veil
          aria-hidden="true"
        />

        {/* Main content */}
        <div className="shell lens__content">

          {/* Top information */}
          <div
            className="lens__top"
            data-lens-top
          >
            <div data-reveal>
              <Eyebrow
                number="01"
                className="text-accent"
              >
                {copy.perspectives}
              </Eyebrow>
            </div>

            <div
              className="lens__metadata"
              data-reveal
            >
              <span className="meta">
                <bdi className="numeric">002</bdi>
                <span className="lens__metadata-divider">/</span>
                {copy.frame}
              </span>
            </div>
          </div>

          {/* Main cinematic typography */}
          <div className="lens__bottom">

            <div className="lens__title-wrap">

              <p className="lens__chapter">
                <span className="lens__chapter-line" />
                <span>01 — 02</span>
              </p>

              <h2 className="display-title lens__title">

                <span
                  className="lens__title-line"
                  data-lens-line
                >
                  {first}
                </span>

                {second && (
                  <em
                    className="lens__title-line lens__title-accent"
                    data-lens-line
                  >
                    {second}
                  </em>
                )}

              </h2>

            </div>

            {/* Description */}
            <div
              className="lens__body"
              data-lens-body
            >
              <span className="lens__body-label">
                THE ART OF SEEING
              </span>

              <p className="body-copy text-paper/85">
                {copy.lensBody}
              </p>

              <div className="lens__body-divider" />

              <p className="meta text-muted">
                {copy.placeholder}
              </p>
            </div>

          </div>

          {/* Bottom scroll indicator */}
          <div
            className="lens__scroll-indicator"
            aria-hidden="true"
          >
            <span className="lens__scroll-text">
              SCROLL TO EXPLORE
            </span>

            <span className="lens__scroll-track">
              <span className="lens__scroll-progress" />
            </span>
          </div>

        </div>
      </div>
    </section>
  );
}
