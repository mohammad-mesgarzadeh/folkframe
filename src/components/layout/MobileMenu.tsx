import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { useLocale } from "@/app/providers/LocaleProvider";
import { CHAPTERS, NAV_ITEMS, sectionHref } from "@/data/navigation";
import { site } from "@/data/site";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { direction, languages, localeCodes, type Locale } from "@/i18n/config";
import { joinClasses } from "@/utils/format";
import { scrollToSection } from "@/utils/scroll";
import { Brand } from "@/components/ui/Brand";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";

const EXIT_MS = 380;

/** تأخیر پله‌ای برای ورود هر عنصر */
const delay = (step: number) => ({ "--d": `${140 + step * 55}ms` }) as CSSProperties;

export function MobileMenu({
  open,
  onClose,
  active,
}: {
  open: boolean;
  onClose: () => void;
  active: string;
}) {
  if (!open) return null;
  return <MobileMenuPanel onClose={onClose} active={active} />;
}

function MobileMenuPanel({ onClose, active }: { onClose: () => void; active: string }) {
  const { copy, locale, change } = useLocale();
  const panel = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const onCloseRef = useRef(onClose);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // اول انیمیشن خروج، بعد بستن واقعی
  const close = useCallback((after?: () => void) => {
    if (timer.current !== undefined) return;
    setClosing(true);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    timer.current = window.setTimeout(
      () => {
        onCloseRef.current();
        after?.();
      },
      reduced ? 0 : EXIT_MS,
    );
  }, []);

  const dismiss = useCallback(() => close(), [close]);

  useBodyScrollLock(true);
  useFocusTrap(panel, true, dismiss);

  const go = (id: string) => {
    close(() => {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          scrollToSection(id);
          document.getElementById(id)?.focus({ preventScroll: true });
        });
      });
    });
  };

  const choose = (next: Locale) => {
    close(() => {
      if (next !== locale) change(next);
    });
  };

  return createPortal(
    <div
      id="mobile-navigation"
      ref={panel}
      role="dialog"
      aria-modal="true"
      aria-label={copy.navigation}
      className={joinClasses("mm", closing && "mm--closing")}
    >
      <style>{styles}</style>
      <div className="mm__glow" aria-hidden="true" />

      <div className="mm__head">
        <Brand />
        <button type="button" onClick={dismiss} aria-label={copy.close} className="mm__close">
          <Icon name="close" />
        </button>
      </div>

      <div className="mm__body">
        <nav aria-label={copy.navigation} className="mm__route">
          {NAV_ITEMS.map((item, index) => {
            const chapter = CHAPTERS.find((entry) => entry.id === item.id);
            const current = active === item.id;
            return (
              <a
                key={item.id}
                href={sectionHref(item.id)}
                aria-current={current ? "location" : undefined}
                onClick={(event) => {
                  event.preventDefault();
                  go(item.id);
                }}
                className="mm__link mm__rise"
                style={delay(index)}
              >
                <span className="mm__node numeric">{chapter?.number}</span>
                <span className="mm__label">{copy[item.copyKey]}</span>
                <Icon name="arrow" className="mm__arrow ms-auto !size-4" />
              </a>
            );
          })}
        </nav>

        <section
          aria-label={copy.language}
          className="mm__rise"
          style={delay(NAV_ITEMS.length)}
        >
          <p className="mb-3 text-sm text-muted">{copy.language}</p>
          <div className="mm__langs">
            {localeCodes.map((code) => (
              <button
                key={code}
                type="button"
                lang={code}
                dir={direction(code)}
                aria-pressed={code === locale}
                onClick={() => choose(code)}
                className="mm__lang"
              >
                <bdi className="truncate text-sm">{languages[code]}</bdi>
                <bdi className="numeric text-[0.65rem] opacity-60">{code.toUpperCase()}</bdi>
              </button>
            ))}
          </div>
        </section>

        <div className="mm__rise mt-auto grid gap-2" style={delay(NAV_ITEMS.length + 1)}>
          <ButtonLink href={site.channelUrl} variant="solid" icon="plane" className="w-full">
            {copy.telegram}
          </ButtonLink>
          <a
            href={site.contactUrl}
            target="_blank"
            rel="noreferrer noopener"
            dir="ltr"
            className="inline-flex min-h-11 items-center justify-center text-sm text-accent hover:text-paper"
          >
            {site.contactHandle}
          </a>
        </div>
      </div>
    </div>,
    document.body,
  );
}

const styles = `
.mm {
  --mm-accent: var(--color-accent, #5cc8ff);
  --mm-text: var(--color-paper, #f3f6fb);
  --mm-bg: var(--color-ink, #0b1324);
  --mm-line: color-mix(in srgb, var(--mm-text) 14%, transparent);
  --mm-x: calc(100% - 2.75rem);
  position: fixed; inset: 0; z-index: 100;
  display: flex; flex-direction: column;
  height: 100dvh; overflow: hidden; isolation: isolate;
  background: var(--mm-bg); color: var(--mm-text);
  animation: mm-open .6s cubic-bezier(.76,0,.24,1) both;
}
[dir="rtl"] .mm { --mm-x: 2.75rem; }
.mm--closing { pointer-events: none; animation: mm-close ${EXIT_MS}ms cubic-bezier(.76,0,.24,1) both; }

.mm__glow {
  position: absolute; z-index: -1; pointer-events: none;
  width: 30rem; height: 30rem; top: -14rem; inset-inline-end: -12rem;
  border-radius: 50%;
  background: radial-gradient(circle, color-mix(in srgb, var(--mm-accent) 32%, transparent), transparent 68%);
  animation: mm-drift 8s ease-in-out infinite alternate;
}

.mm__head {
  display: flex; align-items: center; justify-content: space-between;
  padding: calc(env(safe-area-inset-top, 0px) + .9rem) 1.25rem .9rem;
  border-bottom: 1px solid var(--mm-line);
}
.mm__close {
  display: grid; place-items: center; width: 2.75rem; height: 2.75rem;
  border: 1px solid var(--mm-line); border-radius: 50%;
  animation: mm-spin .6s .15s cubic-bezier(.2,.8,.2,1) both;
}
.mm__close:active { transform: scale(.9); }

.mm__body {
  flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain;
  display: flex; flex-direction: column; gap: 2rem;
  padding: 1.5rem 1.25rem calc(env(safe-area-inset-bottom, 0px) + 1.25rem);
}

.mm__route { position: relative; display: grid; gap: .35rem; flex-shrink: 0; }
.mm__route::before {
  content: ""; position: absolute; top: 1.75rem; bottom: 1.75rem;
  inset-inline-start: 1.6rem; width: 1px;
  background: linear-gradient(var(--mm-accent), var(--mm-line));
  transform-origin: top;
  animation: mm-draw .9s .2s cubic-bezier(.65,0,.35,1) both;
}
.mm__link {
  position: relative; display: flex; align-items: center; gap: 1rem;
  min-height: 3.5rem; padding-inline: .5rem 1rem; border-radius: 1rem;
  transition: background .25s, scale .2s;
}
.mm__link:hover { background: color-mix(in srgb, var(--mm-text) 6%, transparent); }
.mm__link:active { scale: .98; }
.mm__link[aria-current] {
  background: linear-gradient(90deg, color-mix(in srgb, var(--mm-accent) 18%, transparent), transparent);
}
[dir="rtl"] .mm__link[aria-current] {
  background: linear-gradient(270deg, color-mix(in srgb, var(--mm-accent) 18%, transparent), transparent);
}
.mm__node {
  position: relative; flex-shrink: 0; display: grid; place-items: center;
  width: 2.25rem; height: 2.25rem; border-radius: 50%;
  border: 1px solid var(--mm-line); background: var(--mm-bg); font-size: .7rem;
}
.mm__link[aria-current] .mm__node {
  background: var(--mm-accent); border-color: var(--mm-accent); color: var(--mm-bg); font-weight: 700;
  animation: mm-pulse 2s ease-out 3;
}
.mm__label { font-size: 1.4rem; font-weight: 650; }
.mm__arrow { opacity: .35; transition: translate .25s, opacity .25s; }
[dir="rtl"] .mm__arrow { scale: -1 1; }
.mm__link:hover .mm__arrow, .mm__link[aria-current] .mm__arrow { opacity: 1; translate: 4px 0; }
[dir="rtl"] .mm__link:hover .mm__arrow, [dir="rtl"] .mm__link[aria-current] .mm__arrow { translate: -4px 0; }

.mm__langs { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .5rem; }
.mm__lang {
  display: flex; align-items: center; justify-content: space-between; gap: .5rem;
  min-height: 2.9rem; padding-inline: 1rem;
  border: 1px solid var(--mm-line); border-radius: 999px;
  transition: border-color .25s, background .25s, scale .2s;
}
.mm__lang:active { scale: .96; }
.mm__lang[aria-pressed="true"] {
  border-color: var(--mm-accent);
  background: color-mix(in srgb, var(--mm-accent) 16%, transparent);
}

.mm :is(a, button):focus-visible { outline: 2px solid var(--mm-accent); outline-offset: 2px; }
.mm__rise { animation: mm-rise .6s var(--d) cubic-bezier(.2,.8,.2,1) backwards; }

@keyframes mm-open { from { clip-path: circle(0 at var(--mm-x) 2.5rem); } to { clip-path: circle(150% at var(--mm-x) 2.5rem); } }
@keyframes mm-close { from { clip-path: circle(150% at var(--mm-x) 2.5rem); } to { clip-path: circle(0 at var(--mm-x) 2.5rem); } }
@keyframes mm-rise { from { opacity: 0; transform: translateY(1.25rem); filter: blur(6px); } }
@keyframes mm-draw { from { transform: scaleY(0); } }
@keyframes mm-spin { from { rotate: -135deg; opacity: 0; } }
@keyframes mm-drift { to { transform: translate(-3rem, 4rem) scale(1.15); } }
@keyframes mm-pulse {
  from { box-shadow: 0 0 0 0 color-mix(in srgb, var(--mm-accent) 60%, transparent); }
  to { box-shadow: 0 0 0 .8rem transparent; }
}

@media (prefers-reduced-motion: reduce) {
  .mm, .mm * , .mm *::before { animation: none !important; transition: none !important; }
}
`;