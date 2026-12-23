import { useRef } from "react";
import { useScene } from "@/animations/hooks/useScene";
import { MEDIA } from "@/animations/core/motionConfig";
import { gsap } from "@/animations/core/gsap";
import { revealBatch } from "@/animations/scenes/reveals";
import { images } from "@/data/images";
import { splitTitle } from "@/i18n/utils/copy";
import { useLocale } from "@/app/providers/LocaleProvider";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Photo } from "@/components/ui/Photo";

export function Lens() {
  const root = useRef<HTMLElement>(null);
  const { copy } = useLocale();
  const [first, second] = splitTitle(copy.lens);

  useScene(
    root,
    ({ root: scene, mm }) => {
      mm.add(MEDIA.motion, () => {
        revealBatch(scene.querySelectorAll("[data-reveal]"));
      });

      mm.add(MEDIA.desktopPin, () => {
        const frame = scene.querySelector<HTMLElement>("[data-lens-frame]");
        const media = scene.querySelector<HTMLElement>("[data-lens-media]");
        const veil = scene.querySelector<HTMLElement>("[data-lens-veil]");
        const lines = scene.querySelectorAll<HTMLElement>("[data-lens-line]");
        if (!frame) return;

        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: scene,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
          },
        });

        timeline.fromTo(
          frame,
          { clipPath: "inset(8% 5.5% 11% 5.5% round 20px)" },
          { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none" },
          0,
        );
        if (media) timeline.fromTo(media, { scale: 1.13 }, { scale: 1.02, ease: "none" }, 0);
        if (lines.length > 0) {
          timeline.fromTo(lines, { yPercent: 55 }, { yPercent: 0, ease: "none", stagger: 0.06 }, 0);
        }
        if (veil) {
          timeline.fromTo(veil, { opacity: 0 }, { opacity: 0.82, ease: "none" }, 0.7);
        }
      });
    },
    [],
  );

  return (
    <section id="lens" ref={root} tabIndex={-1} className="lens" data-scene>
      <div className="lens__stage" data-stage>
        <div className="lens__frame" data-lens-frame>
          <div className="lens__media" data-lens-media>
            <Photo image={images.coast} alt={copy.altCoast} />
          </div>
        </div>
        <div className="lens__grade" aria-hidden="true" />
        <div className="lens__veil" data-lens-veil aria-hidden="true" />

        <div className="shell lens__content">
          <div className="lens__top" data-reveal>
            <Eyebrow number="01" className="text-accent">
              {copy.perspectives}
            </Eyebrow>
            <p className="meta text-muted">
              <bdi className="numeric">002</bdi> / {copy.frame}
            </p>
          </div>

          <div className="lens__bottom">
            <h2 className="display-title lens__title">
              <span className="lens__title-line" data-lens-line>
                {first}
              </span>
              {second && (
                <em className="lens__title-line" data-lens-line>
                  {second}
                </em>
              )}
            </h2>

            <div className="lens__body" data-reveal>
              <p className="body-copy text-paper/85">{copy.lensBody}</p>
              <p className="meta mt-4 text-muted">{copy.placeholder}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
