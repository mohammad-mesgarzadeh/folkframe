import { useRef, useState } from "react";
import { useScene } from "@/animations/hooks/useScene";
import {
  REVEAL_MEDIA,
  revealBatch,
  unpinnedReveal,
} from "@/animations/scenes/reveals";
import { collaborationMedia } from "@/data/collaborations";
import { site } from "@/data/site";
import { pad } from "@/utils/format";
import { useLocale } from "@/app/providers/LocaleProvider";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Photo } from "@/components/ui/Photo";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function Collaborations() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const { copy } = useLocale();

  useScene(
    root,
    ({ root: scene, mm }) => {
      mm.add(REVEAL_MEDIA, ({ conditions }) => {
        if (!unpinnedReveal(conditions as Parameters<typeof unpinnedReveal>[0])) return;
        revealBatch(scene.querySelectorAll("[data-reveal]"));
      });
    },
    [],
  );

  return (
    <section id="collaborations" ref={root} tabIndex={-1} className="collab" data-scene>
      <div className="collab__glow" aria-hidden="true" />

      <div className="chapter-stage">
        <div className="shell py-[clamp(3rem,7vw,6rem)]">
          <div data-reveal>
            <SectionHeading
              number="06"
              eyebrow={copy.collaborations}
              eyebrowTone="accent"
              title={copy.businessTitle}
              size="md"
            />
          </div>

          <div className="collab__grid mt-[clamp(2rem,5vw,4rem)]">
            <div className="collab__media">
              {collaborationMedia.map((item, index) => (
                <div
                  key={item.frameIndex}
                  className="collab__media-layer"
                  data-active={index === active}
                  aria-hidden={index !== active}
                >
                  <Photo
                    image={item.image}
                    alt={index === active ? copy.titles[item.frameIndex] : ""}
                    style={{ objectPosition: item.position }}
                  />
                </div>
              ))}
              <div className="collab__media-grade" aria-hidden="true" />
              <div className="collab__media-copy">
                <p className="meta text-accent">
                  <bdi className="numeric">{pad(active + 1)}</bdi> / {pad(collaborationMedia.length)}
                </p>
                <p className="collab__media-title">{copy.services[active]}</p>
                <ButtonLink href={site.contactUrl} variant="solid" icon="diagonal">
                  {copy.start}
                </ButtonLink>
              </div>
            </div>

            <div className="grid content-center">
              <ol className="border-t border-line">
                {copy.services.map((service, index) => (
                  <li key={service} data-reveal>
                    <a
                      href={site.contactUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="collab__row"
                      data-active={index === active}
                      onMouseEnter={() => setActive(index)}
                      onFocus={() => setActive(index)}
                    >
                      <span className="collab__row-label">
                        <bdi className="meta numeric text-accent">{pad(index + 1)}</bdi>
                        <span className="collab__row-title">{service}</span>
                      </span>
                      <span className="collab__row-thumb" aria-hidden="true">
                        <Photo image={collaborationMedia[index].image} alt="" />
                      </span>
                      <Icon name="diagonal" className="!size-4 shrink-0 text-muted" />
                    </a>
                  </li>
                ))}
              </ol>
              <p className="meta mt-3 text-muted" data-reveal>
                {copy.placeholder}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
