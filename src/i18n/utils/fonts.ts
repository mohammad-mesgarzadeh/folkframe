import type { Locale } from "../config";

/**
 * Latin faces load with the document. Other scripts are fetched only when a
 * visitor actually selects that language, so the 14-language site does not pay
 * for nine font families up front.
 */
const scriptFontStylesheets: Partial<Record<Locale, string>> = {
  fa: "https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;500;600;700&display=swap",
  ar: "https://fonts.googleapis.com/css2?family=Noto+Sans+Arabic:wght@400;500;600;700&display=swap",
  hi: "https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;500;600;700&display=swap",
  ru: "https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&display=swap",
  zh: "https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;600;700&display=swap",
  ja: "https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;600;700&display=swap",
  ko: "https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;600;700&display=swap",
};

const requested = new Set<Locale>();

export function ensureScriptFont(locale: Locale): void {
  const href = scriptFontStylesheets[locale];
  if (!href || requested.has(locale) || typeof document === "undefined") return;
  requested.add(locale);
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = href;
  link.dataset.scriptFont = locale;
  document.head.append(link);
}
