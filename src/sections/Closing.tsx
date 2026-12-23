
import { useRef } from 'react';

import { useScene } from '@/animations/hooks/useScene';

import { MEDIA } from '@/animations/core/motionConfig';
import { gsap } from '@/animations/core/gsap';

import { images } from '@/data/images';
import { site } from '@/data/site';

import { splitTitle } from '@/i18n/utils/copy';
import { useLocale } from '@/app/providers/LocaleProvider';

import { ButtonLink } from '@/components/ui/Button';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { Photo } from '@/components/ui/Photo';

export function Closing() {
  const root = useRef<HTMLElement>(null);

  const { copy } = useLocale();

  const [first, second] = splitTitle(copy.finalTitle);

  useScene(
    root,

    ({ root: scene, mm }) => {
      mm.add(MEDIA.motion, () => {
        const media = scene.querySelector<HTMLElement>(
          '[data-closing-media]'
        );

        const content = scene.querySelector<HTMLElement>(
          '[data-closing-content]'
        );

        const gradeTop = scene.querySelector<HTMLElement>(
          '.closing__grade-top'
        );

        const gradeBottom = scene.querySelector<HTMLElement>(
          '.closing__grade-bottom'
        );

        if (!media) return;

        // Main closing cinematic timeline.
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: scene,

            start: 'top top',
            end: 'bottom bottom',

            scrub: 1,

            invalidateOnRefresh: true,
          },
        });

        // Slow camera push into the photograph.
        timeline.fromTo(
          media,
          {
            scale: 1.035,
          },
          {
            scale: 1.16,
            ease: 'none',
          },
          0
        );

        // Content gradually retreats.
        if (content) {
          timeline.fromTo(
            content,
            {
              y: 0,
              opacity: 1,
            },
            {
              y: -48,
              opacity: 0.42,
              ease: 'none',
            },
            0.3
          );
        }

        // Top cinematic grading.
        if (gradeTop) {
          timeline.fromTo(
            gradeTop,
            {
              opacity: 0.65,
            },
            {
              opacity: 1,
              ease: 'none',
            },
            0.15
          );
        }

        if (gradeBottom) {
          timeline.fromTo(
            gradeBottom,
            {
              opacity: 0.7,
            },
            {
              opacity: 1,
              ease: 'none',
            },
            0.35
          );
        }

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
      id="final"
      ref={root}
      tabIndex={-1}
      className="closing"
      data-scene
    >
      <div
        className="closing__stage"
        data-stage
      >

        {/* Background photograph */}
        <div
          className="closing__media"
          data-closing-media
        >
          <Photo
            image={images.closing}
            alt={copy.altClosing}
          />
        </div>

        {/* Cinematic grading */}
        <div
          className="closing__grade-top"
          aria-hidden="true"
        />

        <div
          className="closing__grade-bottom"
          aria-hidden="true"
        />

        {/* Main content */}
        <div
          className="closing__content shell"
          data-closing-content
        >
          <Eyebrow
            number="08"
            tone="accent"
            className="justify-center"
          >
            {copy.last}
          </Eyebrow>

          <h2 className="display-title mx-auto mt-4 max-w-[19ch] [--title-size:clamp(2.9rem,7.4vw,8.8rem)] [&>em]:text-accent">
            <span className="block">
              {first}
            </span>

            {second && (
              <em className="block">
                {second}
              </em>
            )}
          </h2>

          <p className="body-copy mx-auto mt-5 max-w-lg text-paper/85">
            {copy.finalBody}
          </p>

          <div className="mt-7 flex justify-center">
            <ButtonLink
              href={site.channelUrl}
              variant="solid"
              icon="plane"
            >
              {copy.joinFolk}
            </ButtonLink>
          </div>

          <p className="meta mt-6 text-muted">
            {copy.placeholder}
          </p>
        </div>

      </div>
    </section>
  );
}
