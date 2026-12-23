
import {
  useRef,
  useState,
  type CSSProperties,
} from 'react';

import { useScene } from '@/animations/hooks/useScene';
import { useCinematicStage } from '@/animations/hooks/useReducedMotion';

import { MEDIA } from '@/animations/core/motionConfig';
import {
  ScrollTrigger,
  refreshScroll,
} from '@/animations/core/gsap';

import { galleryFrames } from '@/data/gallery';
import { storyChapters } from '@/data/stories';

import { splitTitle } from '@/i18n/utils/copy';
import { pad } from '@/utils/format';

import { useLocale } from '@/app/providers/LocaleProvider';

import { Eyebrow } from '@/components/ui/Eyebrow';
import { Photo } from '@/components/ui/Photo';
import { SectionHeading } from '@/components/ui/SectionHeading';

export function Stories() {
  const root = useRef<HTMLElement>(null);

  const goRef = useRef<((index: number) => void) | null>(null);

  const [current, setCurrent] = useState(0);

  const { copy } = useLocale();

  const cinematic = useCinematicStage();

  const [first, second] = splitTitle(copy.storyTitle);

  const total = storyChapters.length;

  const activeIndex = Math.min(
    current,
    Math.max(0, total - 1)
  );

  const activeChapter = storyChapters[activeIndex];

  const storyStyle = {
    '--story-scroll': `${Math.max(1, total) * 75}svh`,
  } as CSSProperties & Record<'--story-scroll', string>;

  // -------------------------------------------------
  // Scroll-driven chapter navigation
  // -------------------------------------------------

  useScene(
    root,

    ({ root: scene, mm }) => {
      if (!cinematic || total === 0) return;

      mm.add(MEDIA.motion, () => {
        const paint = (trigger: ScrollTrigger) => {
          const progress = gsapProgress(trigger.progress);

          const index = Math.min(
            total - 1,
            Math.floor(progress * total)
          );

          setCurrent((previous) =>
            previous === index ? previous : index
          );

          scene.style.setProperty(
            '--story-progress',
            String(progress)
          );

          scene.style.setProperty(
            '--story-scale',
            String(1 + progress * 0.06)
          );
        };

        const trigger = ScrollTrigger.create({
          trigger: scene,

          start: 'top top',
          end: 'bottom bottom',

          onUpdate: paint,
          onRefresh: paint,

          invalidateOnRefresh: true,
        });

        // Direct chapter navigation.
        goRef.current = (index) => {
          if (index < 0 || index >= total) return;

          const progress = (index + 0.5) / total;

          const target =
            trigger.start +
            (trigger.end - trigger.start) * progress;

          window.scrollTo({
            top: target,
            behavior: 'smooth',
          });
        };

        paint(trigger);

        refreshScroll();

        return () => {
          goRef.current = null;

          scene.style.removeProperty('--story-progress');
          scene.style.removeProperty('--story-scale');
        };
      });
    },

    [cinematic, total]
  );

  // -------------------------------------------------
  // Natural-flow version for reduced-motion users
  // -------------------------------------------------

  if (!cinematic || total === 0) {
    return (
      <section
        id="stories"
        ref={root}
        tabIndex={-1}
        className="stories"
        data-scene
      >
        <StoriesFlow copy={copy} />
      </section>
    );
  }

  return (
    <section
      id="stories"
      ref={root}
      tabIndex={-1}
      className="stories stories--pinned"
      data-scene
      style={storyStyle}
    >
      <div
        className="stories__glow"
        aria-hidden="true"
      />

      <div
        className="stories__stage shell"
        data-stage
      >

        {/* -------------------------------------------
            IMAGE STAGE
           ------------------------------------------- */}

        <div className="stories__media">

          {storyChapters.map((chapter, index) => {
            const frame = galleryFrames[chapter.frameIndex];

            return (
              <div
                key={chapter.id}
                className="story-layer"
                data-active={index === activeIndex}
                aria-hidden={index !== activeIndex}
              >
                <div className="story-layer__media">
                  <Photo
                    image={frame.image}
                    alt={
                      index === activeIndex
                        ? `${copy.titles[chapter.frameIndex]} — ${copy.categories[chapter.frameIndex]}`
                        : ''
                    }
                    style={{
                      objectPosition: chapter.position,
                    }}
                  />
                </div>
              </div>
            );
          })}

          {/* Image metadata */}
          <span className="stories__frame-tag">
            <bdi className="numeric">
              {pad(activeChapter.frameIndex + 1)}
            </bdi>
            {' / '}
            {pad(galleryFrames.length)}
            {' · '}
            {copy.placeholder}
          </span>

          {/* Subtle cinematic image grading */}
          <div
            className="stories__image-grade"
            aria-hidden="true"
          />
        </div>

        {/* -------------------------------------------
            STORY INFORMATION
           ------------------------------------------- */}

        <div className="min-w-0 stories__information">

          <div className="stories__intro">

            <Eyebrow number="03" tone="accent">
              {copy.stories}
            </Eyebrow>

            <h2 className="display-title mt-4 [--title-size:clamp(2.7rem,5vw,6.5rem)] [&>em]:text-accent">
              <span className="block">
                {first}
              </span>

              {second && (
                <em className="block">
                  {second}
                </em>
              )}
            </h2>

            <p className="body-copy mt-4 max-w-md text-muted">
              {copy.storyBody}
            </p>

          </div>

          {/* Chapter content */}
          <div className="stories__copy mt-5 border-t border-line pt-4">

            {storyChapters.map((chapter, index) => (
              <article
                key={chapter.id}
                className="story-copy"
                data-active={index === activeIndex}
                aria-hidden={index !== activeIndex}
              >
                <p className="story-article__index">
                  {pad(index + 1)}
                  {' / '}
                  {pad(total)}
                  {' — '}
                  {copy.stories}
                </p>

                <h3 className="display-title [--title-size:clamp(1.7rem,2.6vw,2.8rem)]">
                  {copy.titles[chapter.frameIndex]}
                </h3>

                <p className="body-copy mt-2 max-w-md text-muted">
                  {copy.storyTexts[index]}
                </p>
              </article>
            ))}

          </div>

          {/* -----------------------------------------
              CHAPTER NAVIGATION
             ----------------------------------------- */}

          <div className="stories__controls mt-4 flex items-center gap-2">

            {storyChapters.map((chapter, index) => (
              <button
                key={chapter.id}
                type="button"
                aria-pressed={index === activeIndex}
                aria-label={`${copy.stories}: ${copy.titles[chapter.frameIndex]}`}
                onClick={() => goRef.current?.(index)}
                className="stories__chapter"
              >
                {pad(index + 1)}
              </button>
            ))}

            <div
              className="stories__progress ms-2 flex-1"
              aria-hidden="true"
            >
              <div className="stories__progress-fill" />
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}

// Normalize ScrollTrigger progress.
function gsapProgress(value: number): number {
  return Math.max(0, Math.min(1, value));
}

// -------------------------------------------------
// Accessibility / Reduced motion layout
// -------------------------------------------------

function StoriesFlow({
  copy,
}: {
  copy: ReturnType<typeof useLocale>['copy'];
}) {

  return (
    <div className="shell py-[clamp(3rem,8vw,6rem)]">

      <SectionHeading
        number="03"
        eyebrow={copy.stories}
        eyebrowTone="accent"
        title={copy.storyTitle}
        size="lg"
        titleClassName="[&>em]:text-accent"
      />

      <p className="body-copy mt-5 max-w-2xl text-muted">
        {copy.storyBody}
      </p>

      <div className="mt-6 grid">

        {storyChapters.map((chapter, index) => {
          const frame = galleryFrames[chapter.frameIndex];

          return (
            <article
              key={chapter.id}
              className="story-article md:grid-cols-[1.1fr_0.9fr] md:items-center md:gap-8"
            >
              <div className="story-article__media">
                <Photo
                  image={frame.image}
                  alt={`${copy.titles[chapter.frameIndex]} — ${copy.categories[chapter.frameIndex]}`}
                  style={{
                    objectPosition: chapter.position,
                  }}
                />
              </div>

              <div className="min-w-0">

                <p className="story-article__index">
                  {pad(index + 1)}
                  {' / '}
                  {pad(storyChapters.length)}
                  {' — '}
                  {copy.stories}
                </p>

                <h3 className="mt-2">
                  {copy.titles[chapter.frameIndex]}
                </h3>

                <p className="body-copy mt-3 max-w-md text-muted">
                  {copy.storyTexts[index]}
                </p>

                <p className="meta mt-4 text-muted">
                  {copy.placeholder}
                </p>

              </div>
            </article>
          );
        })}

      </div>
    </div>
  );
}
