import { useRef } from "react";
import { useScene } from "@/animations/hooks/useScene";
import {
  REVEAL_MEDIA,
  revealBatch,
  unpinnedReveal,
} from "@/animations/scenes/reveals";
import { site } from "@/data/site";
import { splitTitle } from "@/i18n/utils/copy";
import { useLocale } from "@/app/providers/LocaleProvider";
import { ButtonLink } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Icon } from "@/components/ui/Icon";

export function Contact() {
  const root = useRef<HTMLElement>(null);
  const { copy } = useLocale();
  const [first, second] = splitTitle(copy.contactTitle);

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
    <section id="contact" ref={root} tabIndex={-1} className="contact" data-scene>
      <div className="chapter-stage">
        <div className="shell py-[clamp(3.5rem,8vw,7rem)]">
          <div className="contact__grid">
            <div data-reveal>
              <Eyebrow number="07" tone="accent">
                {copy.contact}
              </Eyebrow>

              <h2 className="display-title mt-4 [--title-size:clamp(2.8rem,6.6vw,7.6rem)] [&>em]:text-accent">
                <span className="block">{first}</span>
                {second && <em className="block">{second}</em>}
              </h2>

              <p className="body-copy mt-5 max-w-md text-muted">{copy.contactBody}</p>

              <div className="mt-7 flex flex-wrap gap-2.5">
                <ButtonLink href={site.contactUrl} variant="solid" icon="plane">
                  {copy.contact}
                </ButtonLink>
                <ButtonLink href={site.channelUrl} variant="outline" icon="diagonal">
                  {copy.telegram}
                </ButtonLink>
              </div>
            </div>

            <div className="border-line border-s ps-5 sm:ps-8" data-reveal>
              <p className="meta text-muted">{copy.officialChannel}</p>
              <a
                href={site.contactUrl}
                target="_blank"
                rel="noreferrer noopener"
                dir="ltr"
                className="contact__handle mt-2"
              >
                {site.contactHandle}
              </a>

              <div className="mt-6 grid gap-1">
                <a
                  href={site.channelUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  dir="ltr"
                  className="contact__channel"
                >
                  <Icon name="plane" className="!size-4" />
                  t.me/photography
                </a>
                <p className="meta max-w-xs text-muted">{copy.telegram}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
