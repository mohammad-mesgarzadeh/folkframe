import { useRef } from "react";
import { images } from "@/data/images";
import { site } from "@/data/site";
import { splitTitle } from "@/i18n/utils/copy";
import { useLocale } from "@/app/providers/LocaleProvider";
import { ButtonLink } from "@/components/ui/Button";
import { Photo } from "@/components/ui/Photo";
import { PhotoTunnel } from "@/components/three/PhotoTunnel";
import "./hero.css";

export function Hero() {
  const { copy } = useLocale();
  const [first, second] = splitTitle(copy.hero);
  const meter = useRef<HTMLElement>(null);

  return (
    <section id="top" tabIndex={-1} className="hz" data-scene>
      <div className="hz__stage" data-stage>
        <PhotoTunnel
          meter={meter}
          fallback={<Photo image={images.opening} alt="" eager priority />}
        />
        <div className="hz__shade" aria-hidden="true" />

        <div className="hz__content shell">
          <p className="hz__rise text-sm text-accent">{copy.edition}</p>
          <h1 className="hz__title">
            <span className="hz__line">{first}</span>
            {second && <em className="hz__line">{second}</em>}
          </h1>
          <p className="hz__intro hz__rise">{copy.intro}</p>
          <div className="hz__rise flex flex-wrap justify-center gap-3">
            <ButtonLink href="#lens" variant="solid" icon="down">
              {copy.explore}
            </ButtonLink>
            <ButtonLink href={site.channelUrl} variant="outline" icon="plane">
              {copy.join}
            </ButtonLink>
          </div>
        </div>

        <div className="hz__bar shell">
          <a href="#lens" className="text-sm">
            {copy.scroll}
          </a>
          <button type="button" className="hz__warp" data-warp aria-label="Hold to speed up">
            ▶▶
          </button>
          <bdi ref={meter} className="numeric text-sm" aria-hidden="true">
            1/30
          </bdi>
        </div>
      </div>
    </section>
  );
}