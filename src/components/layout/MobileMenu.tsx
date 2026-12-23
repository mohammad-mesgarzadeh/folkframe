import { useRef } from "react";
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
  useBodyScrollLock(true);
  useFocusTrap(panel, true, onClose);

  const go = (id: string) => {
    onClose();
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        scrollToSection(id);
        document.getElementById(id)?.focus({ preventScroll: true });
      });
    });
  };

  const choose = (next: Locale) => {
    if (next !== locale) change(next);
    onClose();
  };

  return createPortal(
    <div
      id="mobile-navigation"
      ref={panel}
      role="dialog"
      aria-modal="true"
      aria-label={copy.navigation}
      className="mobile-menu"
    >
      <div className="mobile-menu__head">
        <Brand />
        <button type="button" onClick={onClose} aria-label={copy.close} className="icon-button">
          <Icon name="close" />
        </button>
      </div>

      <div className="mobile-menu__body">
        <nav aria-label={copy.navigation} className="grid">
          {NAV_ITEMS.map((item) => {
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
                className={joinClasses("mobile-menu__link", current && "text-accent")}
              >
                <span className="meta numeric text-[0.65rem] opacity-60">{chapter?.number}</span>
                <span className="text-[1.35rem] font-semibold tracking-[-0.03em]">
                  {copy[item.copyKey]}
                </span>
                <Icon name="arrow" className="ms-auto !size-4 rtl:scale-x-[-1]" />
              </a>
            );
          })}
        </nav>

        <section aria-label={copy.language}>
          <p className="eyebrow mb-3 text-muted">{copy.language}</p>
          <div className="mobile-menu__languages">
            {localeCodes.map((code) => (
              <button
                key={code}
                type="button"
                lang={code}
                dir={direction(code)}
                aria-pressed={code === locale}
                onClick={() => choose(code)}
              >
                <bdi className="truncate text-sm">{languages[code]}</bdi>
                <bdi className="meta numeric !text-[0.6rem] opacity-50">{code.toUpperCase()}</bdi>
              </button>
            ))}
          </div>
        </section>

        <div className="mobile-menu__foot grid gap-2">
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
