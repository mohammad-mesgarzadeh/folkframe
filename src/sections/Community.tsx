import { useRef } from "react";
import { useScene } from "@/animations/hooks/useScene";
import {
  PARALLAX_MEDIA,
  REVEAL_MEDIA,
  parallaxPlates,
  revealBatch,
  unpinnedParallax,
  unpinnedReveal,
} from "@/animations/scenes/reveals";
import { images } from "@/data/images";
import { site } from "@/data/site";
import { useLocale } from "@/app/providers/LocaleProvider";
import { ButtonLink } from "@/components/ui/Button";
import { Photo } from "@/components/ui/Photo";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function Community() {
  const root = useRef<HTMLElement>(null);
  const { copy } = useLocale();

  useScene(
    root,
    ({ root: scene, mm }) => {
      mm.add(REVEAL_MEDIA, ({ conditions }) => {
        if (!unpinnedReveal(conditions as Parameters<typeof unpinnedReveal>[0])) return;
        revealBatch(scene.querySelectorAll("[data-reveal]"));
      });
      mm.add(PARALLAX_MEDIA, ({ conditions }) => {
        if (!unpinnedParallax(conditions as Parameters<typeof unpinnedParallax>[0])) return;
        parallaxPlates(scene);
      });
    },
    [],
  );

  return (
    <section id="community" ref={root} tabIndex={-1} className="community" data-scene>
      <div className="community__glow" aria-hidden="true" />

        <div className="chapter-stage">
          <div className="shell relative py-[clamp(3rem,7vw,6rem)]">
            <SectionHeading
              number="04"
              eyebrow={copy.community}
              eyebrowTone="accent"
              title={copy.communityTitle}
              size="lg"
              align="center"
              className="relative z-10"
            />

            <div className="collage">
              <figure className="collage__item collage__item--street" data-depth="20">
                <Photo image={images.street} alt={copy.titles[1]} />
              </figure>
              <figure className="collage__item collage__item--portrait" data-depth="-34">
                <Photo image={images.portrait} alt={copy.titles[2]} />
              </figure>
              <figure className="collage__item collage__item--documentary" data-depth="26">
                <Photo image={images.documentary} alt={copy.titles[5]} />
              </figure>
              <figure className="collage__item collage__item--conceptual" data-depth="-18">
                <Photo image={images.conceptual} alt={copy.titles[7]} />
              </figure>
            </div>

            <div className="community__body" data-reveal>
              <p className="body-copy max-w-md text-muted">{copy.communityBody}</p>

              <ButtonLink href={site.channelUrl} variant="solid" icon="plane">
                {copy.joinShort}
              </ButtonLink>

              <div className="stat-placeholder">
                <span className="stat-placeholder__value" aria-hidden="true">
                  —
                </span>
                <p className="meta">{copy.stats}</p>
                <p className="meta text-muted">{copy.placeholder}</p>
              </div>
            </div>
          </div>
        </div>
    </section>
  );
}
