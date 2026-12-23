import { useRef, useState } from "react";
import { useScene } from "@/animations/hooks/useScene";
import { useCinematicStage } from "@/animations/hooks/useReducedMotion";
import { MEDIA } from "@/animations/core/motionConfig";
import { ScrollTrigger, refreshScroll } from "@/animations/core/gsap";
import { revealBatch } from "@/animations/scenes/reveals";
import { galleryFrames } from "@/data/gallery";
import { storyChapters } from "@/data/stories";
import { splitTitle } from "@/i18n/utils/copy";
import { pad } from "@/utils/format";
import { useLocale } from "@/app/providers/LocaleProvider";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Photo } from "@/components/ui/Photo";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function Stories() {
  const root = useRef<HTMLElement>(null);
  const goRef = useRef<((index: number) => void) | null>(null);
  const [current, setCurrent] = useState(0);
  const { copy } = useLocale();
  const cinematic = useCinematicStage();
  const [first, second] = splitTitle(copy.storyTitle);

  useScene(
    root,
    ({ root: scene, mm }) => {
      if (!cinematic) {
        mm.add(MEDIA.motion, () => {
          revealBatch(scene.querySelectorAll("[data-reveal]"));
        });
        return;
      }

      mm.add(MEDIA.desktopPin, () => {
        const paint = (trigger: ScrollTrigger) => {
          const progress = trigger.progress;
          const index = Math.min(
            storyChapters.length - 1,
            Math.floor(progress * storyChapters.length),
          );
          setCurrent((previous) => (previous === index ? previous : index));
          scene.style.setProperty("--story-progress", String(progress));
          scene.style.setProperty("--story-scale", String(1 + progress * 0.06));
        };

        const trigger = ScrollTrigger.create({
          trigger: scene,
          start: "top top",
          end: "bottom bottom",
          onUpdate: paint,
          onRefresh: paint,
        });

        goRef.current = (index) => {
          const target =
            trigger.start + (trigger.end - trigger.start) * (index / storyChapters.length + 0.001);
          window.scrollTo({ top: target, behavior: "instant" });
          ScrollTrigger.update();
        };

        paint(trigger);
        refreshScroll();

        return () => {
          goRef.current = null;
          scene.style.removeProperty("--story-progress");
          scene.style.removeProperty("--story-scale");
        };
      });
    },
    [cinematic],
  );

  return (
    <section
      id="stories"
      ref={root}
      tabIndex={-1}
      className={`stories${cinematic ? " stories--pinned" : ""}`}
      data-scene
    >
      <div className="stories__glow" aria-hidden="true" />

      {cinematic ? (
        <div className="stories__stage shell" data-stage>
          <div className="stories__media">
            {storyChapters.map((chapter, index) => {
              const frame = galleryFrames[chapter.frameIndex];
              return (
                <div
                  key={chapter.id}
                  className="story-layer"
                  data-active={index === current}
                  aria-hidden={index !== current}
                >
                  <div className="story-layer__media">
                    <Photo
                      image={frame.image}
                      alt={
                        index === current
                          ? `${copy.titles[chapter.frameIndex]} — ${copy.categories[chapter.frameIndex]}`
                          : ""
                      }
                      style={{ objectPosition: chapter.position }}
                    />
                  </div>
                </div>
              );
            })}
            <span className="stories__frame-tag">
              <bdi className="numeric">{pad(storyChapters[current].frameIndex + 1)}</bdi> /{" "}
              {pad(galleryFrames.length)} · {copy.placeholder}
            </span>
          </div>

          <div className="min-w-0">
            <Eyebrow number="03" tone="accent">
              {copy.stories}
            </Eyebrow>

            <h2 className="display-title mt-4 [--title-size:clamp(2.7rem,5vw,6.5rem)] [&>em]:text-accent">
              <span className="block">{first}</span>
              {second && <em className="block">{second}</em>}
            </h2>

            <p className="body-copy mt-4 max-w-md text-muted">{copy.storyBody}</p>

            <div className="stories__copy mt-5 border-t border-line pt-4">
              {storyChapters.map((chapter, index) => (
                <article
                  key={chapter.id}
                  className="story-copy"
                  data-active={index === current}
                  aria-hidden={index !== current}
                >
                  <h3 className="display-title [--title-size:clamp(1.7rem,2.6vw,2.8rem)]">
                    {copy.titles[chapter.frameIndex]}
                  </h3>
                  <p className="body-copy mt-2 max-w-md text-muted">{copy.storyTexts[index]}</p>
                </article>
              ))}
            </div>

            <div className="mt-4 flex items-center gap-2">
              {storyChapters.map((chapter, index) => (
                <button
                  key={chapter.id}
                  type="button"
                  aria-pressed={index === current}
                  aria-label={`${copy.stories}: ${copy.titles[chapter.frameIndex]}`}
                  onClick={() => goRef.current?.(index)}
                  className="stories__chapter"
                >
                  {pad(index + 1)}
                </button>
              ))}
              <div className="stories__progress ms-2 flex-1" aria-hidden="true">
                <div className="stories__progress-fill" />
              </div>
            </div>
          </div>
        </div>
      ) : (
        <StoriesFlow copy={copy} />
      )}
    </section>
  );
}

function StoriesFlow({ copy }: { copy: ReturnType<typeof useLocale>["copy"] }) {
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
      <p className="body-copy mt-5 max-w-2xl text-muted">{copy.storyBody}</p>

      <div className="mt-6 grid">
        {storyChapters.map((chapter, index) => {
          const frame = galleryFrames[chapter.frameIndex];
          return (
            <article
              key={chapter.id}
              className="story-article md:grid-cols-[1.1fr_0.9fr] md:items-center md:gap-8"
              data-reveal
            >
              <div className="story-article__media">
                <Photo
                  image={frame.image}
                  alt={`${copy.titles[chapter.frameIndex]} — ${copy.categories[chapter.frameIndex]}`}
                  style={{ objectPosition: chapter.position }}
                />
              </div>
              <div className="min-w-0">
                <p className="story-article__index numeric">
                  {pad(index + 1)} / {pad(storyChapters.length)} — {copy.stories}
                </p>
                <h3 className="mt-2">{copy.titles[chapter.frameIndex]}</h3>
                <p className="body-copy mt-3 max-w-md text-muted">{copy.storyTexts[index]}</p>
                <p className="meta mt-4 text-muted">{copy.placeholder}</p>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
