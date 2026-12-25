import { useRef } from "react";
import { useScene } from "@/animations/hooks/useScene";
import {
  PARALLAX_MEDIA,
  REVEAL_MEDIA,
  loopMarquee,
  parallaxPlates,
  revealBatch,
  unpinnedParallax,
  unpinnedReveal,
} from "@/animations/scenes/reveals";
import { images } from "@/data/images";
import { splitTitle } from "@/i18n/utils/copy";
import { useLocale } from "@/app/providers/LocaleProvider";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Photo } from "@/components/ui/Photo";

const marqueeItems = [0, 1, 2];

export function About() {
  const root = useRef<HTMLElement>(null);
  const { copy } = useLocale();
  const [first, second] = splitTitle(copy.aboutTitle);

  useScene(
    root,
    ({ root: scene, mm }) => {
      mm.add(REVEAL_MEDIA, ({ conditions }) => {
        if (!unpinnedReveal(conditions as Parameters<typeof unpinnedReveal>[0])) return;
        revealBatch(scene.querySelectorAll("[data-reveal]"));
        const track = scene.querySelector<HTMLElement>("[data-marquee]");
        if (track) loopMarquee(track);
      });
      mm.add(PARALLAX_MEDIA, ({ conditions }) => {
        if (!unpinnedParallax(conditions as Parameters<typeof unpinnedParallax>[0])) return;
        parallaxPlates(scene);
      });
    },
    [],
  );

  return (
    <section id="about" ref={root} tabIndex={-1} className="about on-paper" data-scene>
      <div className="chapter-stage">
        <div className="shell">
          <div className="about__rule flex flex-wrap items-center justify-between gap-2 py-4">
            <Eyebrow number="05" tone="ink">
              {copy.about}
            </Eyebrow>
            <p className="meta text-[#5c5143]">{copy.edition}</p>
          </div>

          <div className="about__grid py-[clamp(2.5rem,6vw,5rem)]">
            <div className="about__copy">
              <h2
                className="display-title [--title-size:clamp(2.4rem,5.1vw,6rem)] [&>em]:text-[#6a4c32]"
                data-reveal
              >
                <span className="block">{first}</span>
                {second && <em className="block">{second}</em>}
              </h2>

              <p className="about__body body-copy" data-reveal>
                {copy.aboutBody}
              </p>
            </div>

            <figure className="about__plate" data-depth="-24">
              <div className="about__plate-main">
                <Photo image={images.fineArt} alt={copy.titles[6]} />
              </div>
              <div className="about__plate-inset">
                <Photo image={images.architecture} alt={copy.titles[3]} />
              </div>
              <figcaption>{copy.placeholder}</figcaption>
            </figure>
          </div>
        </div>

        <div className="about__marquee" aria-hidden="true">
          <div className="about__marquee-track" data-marquee>
            {[0, 1].map((group) => (
              <div key={group} className="flex items-baseline gap-[2.5rem] pe-[2.5rem]">
                {marqueeItems.map((item) => (
                  <span key={item} className="about__marquee-text">
                    FolkFrame <span className="about__marquee-dot">·</span> {copy.edition}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
