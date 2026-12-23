import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { refreshScroll } from "@/animations/core/gsap";
import { CHAPTERS } from "@/data/navigation";
import type { Direction } from "@/types";
import { direction, isLocale, localeFromUrl, localeToUrl, type Locale } from "../../i18n/config";
import type { Copy } from "../../i18n/types";
import { getCopy } from "../../i18n/utils/copy";
import { ensureScriptFont } from "../../i18n/utils/fonts";

interface LocaleContextValue {
  locale: Locale;
  dir: Direction;
  copy: Copy;
  change: (next: Locale) => void;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

function headerHeight(): number {
  return (
    Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) ||
    0
  );
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>(() => localeFromUrl(window.location.search));
  const anchor = useRef<{ id: string; offset: number } | null>(null);
  const copy = getCopy(locale);
  const dir = direction(locale);

  useLayoutEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
    document.title = `FolkFrame — ${copy.tagline}`;
    ensureScriptFont(locale);

    const target = anchor.current;
    anchor.current = null;
    if (target) {
      const scene = document.getElementById(target.id);
      if (scene) {
        const offset = Math.min(target.offset, Math.max(0, scene.offsetHeight - 1));
        window.scrollBy({ top: scene.getBoundingClientRect().top + offset, behavior: "instant" });
      }
      refreshScroll();
    }
  }, [locale, dir, copy]);

  const change = useCallback(
    (next: Locale) => {
      if (next === locale || !isLocale(next)) return;

      const footer = document.querySelector("footer");
      const atEnd = footer ? footer.getBoundingClientRect().top <= window.innerHeight * 0.6 : false;
      if (!atEnd) {
        const threshold = headerHeight() + 42;
        const current = CHAPTERS.map((chapter) => document.getElementById(chapter.id))
          .filter((element): element is HTMLElement => Boolean(element))
          .filter((element) => element.getBoundingClientRect().top <= threshold)
          .at(-1);
        anchor.current = current
          ? { id: current.id, offset: -current.getBoundingClientRect().top }
          : null;
      } else {
        anchor.current = null;
      }

      history.replaceState(null, "", localeToUrl(next));
      setLocale(next);
    },
    [locale],
  );

  return (
    <LocaleContext.Provider value={{ locale, dir, copy, change }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale(): LocaleContextValue {
  const context = useContext(LocaleContext);
  if (!context) throw new Error("useLocale must be used inside LocaleProvider");
  return context;
}
