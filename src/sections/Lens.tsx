import { useRef } from "react";
import { useScene } from "@/animations/hooks/useScene";
import { MEDIA } from "@/animations/core/motionConfig";
import { gsap } from "@/animations/core/gsap";
import { images } from "@/data/images";
import { splitTitle } from "@/i18n/utils/copy";
import { useLocale } from "@/app/providers/LocaleProvider";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Photo } from "@/components/ui/Photo";
import { LensScene } from "@/components/three/LensScene";
import "./lens.css";

export function Lens() {
  const root = useRef<HTMLElement>(null);
  const stop = useRef<HTMLElement>(null);
  const progress = useRef({ p: 1 });
  const { copy, locale } = useLocale();
  const [first, second] = splitTitle(copy.lens);

  useScene(
    root,
    ({ root: scene, mm }) => {
      mm.add(MEDIA.motion, () => {
        const show = () => {
          const { p } = progress.current;
          if (stop.current) stop.current.textContent = `f/${(16 * (1.4 / 16) ** p).toFixed(1)}`;
          scene.style.setProperty("--p", String(p));
        };

        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: scene,
            start: "top top",
            end: "bottom bottom",
            scrub: 1,
          },
        });

        timeline
          .fromTo(progress.current, { p: 0 }, { p: 1, duration: 1, ease: "none", onUpdate: show }, 0)
          .fromTo(
            scene.querySelectorAll("[data-lens-line]"),
            { yPercent: 110 },
            { yPercent: 0, duration: 0.2, stagger: 0.08, ease: "power3.out" },
            0.45,
          )
          .fromTo(
            scene.querySelector("[data-lens-body]"),
            { autoAlpha: 0, y: 40 },
            { autoAlpha: 1, y: 0, duration: 0.2 },
            0.65,
          )
          .to({}, { duration: 0.2 });

        progress.current.p = 0;
        show();

        return () => {
          progress.current.p = 1;
        };
      });
    },
    [locale],
  );

  return (
    <section id="lens" ref={root} tabIndex={-1} className="lx" data-scene>
      <div className="lx__stage" data-stage>
        <LensScene
          image={images.coast}
          progress={progress}
          fallback={<Photo image={images.coast} alt="" />}
        />
        <span className="sr-only">{copy.altCoast}</span>
        <div className="lx__shade" aria-hidden="true" />

        <div className="shell lx__content">
          <div className="flex items-center justify-between gap-4">
            <Eyebrow number="01" tone="accent">
              {copy.perspectives}
            </Eyebrow>
            <span className="meta">
              <bdi className="numeric">002</bdi> / {copy.frame}
            </span>
          </div>

          <div className="lx__bottom">
            <h2 className="lx__title">
              <span className="lx__mask">
                <span className="block" data-lens-line>
                  {first}
                </span>
              </span>
              {second && (
                <span className="lx__mask">
                  <em className="block" data-lens-line>
                    {second}
                  </em>
                </span>
              )}
            </h2>

            <div className="lx__body" data-lens-body>
              <p className="body-copy text-paper/85">{copy.lensBody}</p>
              <p className="meta mt-4 text-muted">{copy.placeholder}</p>
            </div>
          </div>

          <div className="lx__meter" aria-hidden="true">
            <bdi ref={stop} className="numeric">
              f/1.4
            </bdi>
            <span className="lx__track">
              <span />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}