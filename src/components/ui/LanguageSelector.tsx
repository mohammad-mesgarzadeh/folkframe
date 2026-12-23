import { useEffect, useRef, useState } from "react";
import { useLocale } from "@/app/providers/LocaleProvider";
import { direction, languages, localeCodes, type Locale } from "@/i18n/config";
import { joinClasses } from "@/utils/format";
import { Icon } from "./Icon";

export function LanguageSelector({ variant = "header" }: { variant?: "header" | "footer" }) {
  const { locale, copy, change } = useLocale();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setOpen(false);
      trigger.current?.focus({ preventScroll: true });
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const choose = (next: Locale) => {
    change(next);
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  };

  return (
    <div ref={root} className="relative">
      <button
        ref={trigger}
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls="language-menu"
        aria-label={`${copy.language}: ${languages[locale]}`}
        onClick={() => setOpen((value) => !value)}
        className={joinClasses(
          "inline-flex min-h-11 items-center gap-2 px-2 text-sm font-medium transition-colors hover:text-accent",
          variant === "footer" && "border border-line px-3",
          open && "text-accent",
        )}
      >
        <Icon name="globe" className="!size-4" />
        <bdi className="meta numeric !text-[0.68rem]">{locale.toUpperCase()}</bdi>
        <Icon
          name="chevron"
          className={joinClasses("!size-3 transition-transform duration-300", open && "rotate-180")}
        />
      </button>

      {open && (
        <div
          id="language-menu"
          aria-label={copy.language}
          className={joinClasses(
            "absolute z-50 grid max-h-[min(60vh,26rem)] w-[min(20rem,82vw)] grid-cols-2 gap-1 overflow-y-auto border border-line-strong bg-ink-soft p-2 shadow-[0_24px_70px_rgba(0,0,0,0.55)]",
            variant === "footer" ? "bottom-full end-0 mb-2" : "top-full end-0 mt-2",
          )}
        >
          {localeCodes.map((code) => {
            const current = code === locale;
            return (
              <button
                key={code}
                type="button"
                lang={code}
                dir={direction(code)}
                aria-pressed={current}
                onClick={() => choose(code)}
                className={joinClasses(
                  "flex min-h-11 items-center justify-between gap-2 px-2.5 text-start text-sm transition-colors hover:bg-white/10",
                  current ? "bg-white/10 text-accent" : "text-paper",
                )}
              >
                <bdi className="truncate">{languages[code]}</bdi>
                {current ? (
                  <Icon name="check" className="!size-3.5 shrink-0" />
                ) : (
                  <bdi className="meta numeric !text-[0.6rem] opacity-40">{code.toUpperCase()}</bdi>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
