import type { CSSProperties } from "react";
import { images } from "@/data/images";
import { site } from "@/data/site";
import { splitTitle } from "@/i18n/utils/copy";
import { useLocale } from "@/app/providers/LocaleProvider";
import { ButtonLink } from "@/components/ui/Button";
import { Photo } from "@/components/ui/Photo";
import { PrintRing } from "@/components/three/PrintRing";

const delay = (index: number) => ({ "--i": index }) as CSSProperties;

export function Hero() {
  const { copy } = useLocale();
  const [first, second] = splitTitle(copy.hero);

  return (
    <section id="top" tabIndex={-1} className="hero" data-scene>
      <div className="hero__stage" data-stage>
        <PrintRing
          fallback={<Photo image={images.opening} alt={copy.altOpening} eager priority />}
        />

        <div className="hero__content shell">
          <p className="hero__kicker hero__enter">{copy.edition}</p>
          <h1 className="hero__title">
            <span className="hero__enter block" style={delay(1)}>
              {first}
            </span>
            {second && (
              <em className="hero__enter block" style={delay(2)}>
                {second}
              </em>
            )}
          </h1>
          <p className="hero__intro hero__enter" style={delay(3)}>
            {copy.intro}
          </p>
          <div className="hero__enter hero__actions" style={delay(4)}>
            <ButtonLink href="#lens" variant="solid" icon="down">
              {copy.explore}
            </ButtonLink>
            <ButtonLink href={site.channelUrl} variant="outline" icon="plane">
              {copy.join}
            </ButtonLink>
          </div>
        </div>

        <div className="hero__footer">
          <div className="shell hero__footer-inner">
            <a href="#lens" className="hero__scroll">
              <span className="scroll-cue__line" aria-hidden="true" />
              <span>{copy.scroll}</span>
            </a>
            <p className="meta text-muted">{copy.placeholder}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
