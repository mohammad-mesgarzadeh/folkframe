import { useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { MEDIA } from "@/animations/core/motionConfig";
import { gsap, ScrollTrigger, refreshScroll } from "@/animations/core/gsap";
import { galleryFrames } from "@/data/gallery";
import type { GalleryFrame } from "@/types";
import { useLocale } from "@/app/providers/LocaleProvider";
import { direction } from "@/i18n/config";
import { pad } from "@/utils/format";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import { Photo } from "@/components/ui/Photo";
import { SectionHeading } from "@/components/ui/SectionHeading";

type GoBehavior = "auto" | "instant" | "smooth";

interface RailDriver {
  go: (index: number, behavior?: GoBehavior) => void;
  isPinned: boolean;
}

export function Gallery() {
  const root = useRef<HTMLElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const driver = useRef<RailDriver | null>(null);
  const [filter, setFilter] = useState(-1);
  const [opened, setOpened] = useState<number | null>(null);
  const [railPosition, setRailPosition] = useState(0);
  const { copy, locale } = useLocale();
  const dir = direction(locale);
  const sign = dir === "rtl" ? -1 : 1;

  const position = filter >= 0 ? filter : railPosition;
  const available = filter < 0 ? galleryFrames.map((_, index) => index) : [filter];
  const spotlight = filter >= 0 ? galleryFrames[filter] : null;

  useLayoutEffect(() => {
    const scene = root.current;
    const lane = rail.current;
    if (!scene || !lane) return;

    const cards = Array.from(lane.querySelectorAll<HTMLElement>("[data-card]"));
    const travel = () => Math.max(0, lane.scrollWidth - lane.clientWidth);
    let offsets: number[] = [];

    const measure = () => {
      const first = cards[0]?.getBoundingClientRect();
      if (!first) return;
      const max = travel();
      offsets = cards.map((card) => {
        const rect = card.getBoundingClientRect();
        return Math.min(
          max,
          Math.abs(dir === "rtl" ? first.right - rect.right : rect.left - first.left),
        );
      });
    };

    const offset = (index: number) => offsets[index] ?? 0;

    const update = () => {
      const x = Math.abs(lane.scrollLeft);
      let closest = 0;
      for (let index = 1; index < cards.length; index += 1) {
        if (Math.abs(offset(index) - x) <= Math.abs(offset(closest) - x)) closest = index;
      }
      setRailPosition((current) => (current === closest ? current : closest));
    };

    const fallback = () => {
      driver.current = {
        isPinned: false,
        go: (index, behavior = "smooth") => lane.scrollTo({ left: sign * offset(index), behavior }),
      };
    };

    measure();
    const geometry = new ResizeObserver(measure);
    geometry.observe(lane);
    cards.forEach((card) => geometry.observe(card));

    lane.scrollLeft = 0;
    setRailPosition(0);
    lane.addEventListener("scroll", update, { passive: true });
    fallback();

    const mm = gsap.matchMedia(scene);
    mm.add(MEDIA.desktopPin, () => {
      const setTravel = () => {
        scene.style.setProperty(
          "--gallery-travel",
          `${Math.max(window.innerHeight * 0.84, travel() * 0.66)}px`,
        );
      };
      setTravel();

      const updateRail = (self: ScrollTrigger) => {
        lane.scrollLeft = sign * travel() * self.progress;
        scene.style.setProperty("--rail-progress", String(self.progress));
      };

      const trigger = ScrollTrigger.create({
        trigger: scene,
        start: "top top",
        end: "bottom bottom",
        onUpdate: updateRail,
        onRefresh: updateRail,
      });

      driver.current = {
        isPinned: true,
        go: (index, behavior = "smooth") => {
          const target =
            trigger.start + (trigger.end - trigger.start) * (offset(index) / Math.max(1, travel()));
          window.scrollTo({ top: target, behavior });
          if (behavior !== "smooth") ScrollTrigger.update();
        },
      };

      const resize = new ResizeObserver(() => {
        setTravel();
        refreshScroll();
      });
      resize.observe(lane);

      return () => {
        resize.disconnect();
        scene.style.removeProperty("--gallery-travel");
        scene.style.removeProperty("--rail-progress");
        trigger.kill();
        fallback();
      };
    });

    return () => {
      lane.removeEventListener("scroll", update);
      geometry.disconnect();
      mm.revert();
      driver.current = null;
    };
  }, [dir, filter, sign]);

  useLayoutEffect(() => {
    refreshScroll();
  }, [filter]);

  const selectFilter = (next: number) => {
    if (next === filter) return;
    const scene = root.current;
    if (scene && scene.getBoundingClientRect().top < 0) {
      window.scrollTo({
        top: window.scrollY + scene.getBoundingClientRect().top,
        behavior: "instant",
      });
    }
    setFilter(next);
  };

  const go = (index: number, behavior: GoBehavior = "smooth") => {
    if (filter >= 0) {
      if (index >= 0 && index < galleryFrames.length) setFilter(index);
      return;
    }
    driver.current?.go(index, behavior);
  };

  const ensureVisible = (index: number) => {
    if (!driver.current) return;
    if (driver.current.isPinned) {
      driver.current.go(index, "instant");
      return;
    }
    const card = rail.current?.querySelectorAll<HTMLElement>("[data-card]")[index];
    card?.scrollIntoView({ inline: "nearest", block: "nearest" });
  };

  const railKeys = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    const buttons = Array.from(
      rail.current?.querySelectorAll<HTMLButtonElement>("[data-card]") ?? [],
    );
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (index < 0) return;
    event.preventDefault();
    const step = (event.key === "ArrowRight" ? 1 : -1) * sign;
    const to =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? buttons.length - 1
          : Math.max(0, Math.min(buttons.length - 1, index + step));
    go(to, "instant");
    buttons[to]?.focus({ preventScroll: true });
  };

  return (
    <section
      id="gallery-cards"
      ref={root}
      tabIndex={-1}
      className="gallery"
      data-unfiltered={filter < 0 ? "true" : undefined}
    >
      <div className="gallery__stage" data-stage={filter < 0 ? "" : undefined}>
        <div className="gallery__head">
          <SectionHeading
            number="02"
            eyebrow={copy.exhibition}
            eyebrowTone="accent"
            title={copy.galleryTitle}
            size="sm"
            titleClassName="gallery__title"
          />

          <div className="flex items-center gap-2 pb-1">
            <span className="meta numeric me-1 text-muted">
              {pad(position + 1)} / {pad(galleryFrames.length)}
            </span>
            <button
              type="button"
              className="icon-button"
              aria-label={copy.prev}
              disabled={position <= 0}
              onClick={() => go(position - 1)}
            >
              <Icon name="arrow" className="rotate-180 rtl:rotate-0" />
            </button>
            <button
              type="button"
              className="icon-button"
              aria-label={copy.next}
              disabled={position >= galleryFrames.length - 1}
              onClick={() => go(position + 1)}
            >
              <Icon name="arrow" className="rtl:rotate-180" />
            </button>
          </div>
        </div>

        <div className="gallery__filters" role="group" aria-label={copy.exhibition}>
          {[copy.all, ...copy.categories].map((name, index) => (
            <button
              key={name}
              type="button"
              aria-pressed={filter === index - 1}
              onClick={() => selectFilter(index - 1)}
              className="gallery__filter"
            >
              {name}
            </button>
          ))}
        </div>

        {spotlight ? (
          <Spotlight
            frame={spotlight}
            index={filter}
            copy={copy}
            onPrevious={() => selectFilter(filter - 1)}
            onNext={() => selectFilter(filter + 1)}
            onOpen={() => setOpened(filter)}
          />
        ) : (
          <div className="gallery__rail-wrap">
            <div
              ref={rail}
              className="gallery__rail"
              role="group"
              aria-label={copy.gallery}
              onKeyDown={railKeys}
            >
              {galleryFrames.map((frame, index) => (
                <button
                  key={frame.id}
                  type="button"
                  data-card
                  data-layout={frame.layout}
                  className="gallery__card"
                  style={{ "--offset": frame.offset } as CSSProperties}
                  aria-label={`${copy.titles[index]}, ${copy.categories[index]}. ${copy.viewFrame}`}
                  onClick={() => setOpened(index)}
                  onFocus={(event) => {
                    if (event.currentTarget.matches(":focus-visible")) ensureVisible(index);
                  }}
                >
                  <span className="gallery__media">
                    <span
                      className="gallery__drift"
                      style={{ "--drift": `${frame.drift}px` } as CSSProperties}
                    >
                      <Photo
                        image={frame.image}
                        alt=""
                        style={{ objectPosition: frame.position }}
                      />
                    </span>
                    <span className="gallery__index numeric" aria-hidden="true">
                      {pad(index + 1)}
                    </span>
                    <span className="gallery__badge" aria-hidden="true">
                      <Icon name="plus" className="!size-4" />
                    </span>
                  </span>
                  <span className="gallery__caption">
                    <span className="gallery__caption-title">{copy.titles[index]}</span>
                    <span className="meta text-accent">{copy.categories[index]}</span>
                  </span>
                </button>
              ))}
            </div>

            <div className="gallery__rail-foot">
              <span className="meta numeric text-muted">
                {pad(railPosition + 1)} / {pad(galleryFrames.length)}
              </span>
              <div className="rail-progress" aria-hidden="true">
                <div className="rail-progress__fill" />
              </div>
              <span className="meta hidden text-muted md:block">{copy.scroll}</span>
            </div>
          </div>
        )}
      </div>

      {opened !== null && (
        <Lightbox
          frame={opened}
          available={available}
          change={setOpened}
          close={() => setOpened(null)}
          dir={dir}
        />
      )}
    </section>
  );
}

function Spotlight({
  frame,
  index,
  copy,
  onPrevious,
  onNext,
  onOpen,
}: {
  frame: GalleryFrame;
  index: number;
  copy: ReturnType<typeof useLocale>["copy"];
  onPrevious: () => void;
  onNext: () => void;
  onOpen: () => void;
}) {
  return (
    <div className="gallery__spotlight">
      <div className="gallery__spotlight-media">
        <Photo
          key={frame.id}
          image={frame.image}
          alt={`${copy.titles[index]} — ${copy.categories[index]}`}
          eager
          className="motion-safe:animate-[soft-in_.55s_ease-out_both]"
          style={{ objectPosition: frame.position }}
        />
        <span className="gallery__index numeric" aria-hidden="true">
          {pad(index + 1)}
        </span>
      </div>

      <div className="gallery__spotlight-copy">
        <Eyebrow number={pad(index + 1)} tone="accent">
          {copy.categories[index]}
        </Eyebrow>
        <h3 className="gallery__spotlight-title">{copy.titles[index]}</h3>
        <p className="body-copy text-muted">{copy.placeholder}</p>

        <div className="gallery__spotlight-actions">
          <span className="meta numeric text-muted">
            {pad(index + 1)} / {pad(galleryFrames.length)}
          </span>
          <button
            type="button"
            className="icon-button"
            aria-label={copy.prev}
            disabled={index <= 0}
            onClick={onPrevious}
          >
            <Icon name="arrow" className="rotate-180 rtl:rotate-0" />
          </button>
          <button
            type="button"
            className="icon-button"
            aria-label={copy.next}
            disabled={index >= galleryFrames.length - 1}
            onClick={onNext}
          >
            <Icon name="arrow" className="rtl:rotate-180" />
          </button>
          <button
            type="button"
            onClick={onOpen}
            className="inline-flex min-h-11 items-center gap-2.5 border border-accent bg-accent px-4 text-sm font-semibold text-ink transition-colors hover:bg-accent-strong"
          >
            {copy.viewFrame}
            <Icon name="plus" className="!size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

function Lightbox({
  frame,
  available,
  change,
  close,
  dir,
}: {
  frame: number;
  available: number[];
  change: (frame: number) => void;
  close: () => void;
  dir: "ltr" | "rtl";
}) {
  const { copy } = useLocale();
  const index = available.indexOf(frame);

  const move = (step: number) => {
    if (available.length < 2) return;
    change(available[(index + step + available.length) % available.length]);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const forward = event.key === "ArrowRight" ? 1 : -1;
    move(dir === "rtl" ? -forward : forward);
  };

  return (
    <Modal id="lightbox-title" close={close} className="lightbox">
      <div onKeyDown={onKeyDown}>
        <div className="lightbox__bar">
          <div className="min-w-0">
            <p className="meta text-accent">
              {copy.exhibition} · <bdi className="numeric">{pad(frame + 1)}</bdi>
            </p>
            <h2
              id="lightbox-title"
              className="display-title mt-1 [--title-size:clamp(1.6rem,3vw,2.6rem)]"
            >
              {copy.titles[frame]}
            </h2>
          </div>
          <button
            type="button"
            data-dialog-focus
            aria-label={copy.close}
            onClick={close}
            className="icon-button"
          >
            <Icon name="close" />
          </button>
        </div>

        <div className="lightbox__media">
          <Photo
            key={frame}
            image={galleryFrames[frame].image}
            alt={`${copy.titles[frame]} — ${copy.categories[frame]}`}
            eager
          />
        </div>

        <div className="lightbox__caption">
          <div className="min-w-0">
            <p className="meta">
              {copy.categories[frame]} · {copy.placeholder}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted">{copy.keyboardHint}</p>
          </div>

          <div className="lightbox__nav">
            <span className="meta numeric text-muted">
              {pad(frame + 1)} / {pad(galleryFrames.length)}
            </span>
            {available.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label={copy.prev}
                  onClick={() => move(-1)}
                  className="icon-button"
                >
                  <Icon name="arrow" className="rotate-180 rtl:rotate-0" />
                </button>
                <button
                  type="button"
                  aria-label={copy.next}
                  onClick={() => move(1)}
                  className="icon-button"
                >
                  <Icon name="arrow" className="rtl:rotate-180" />
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
