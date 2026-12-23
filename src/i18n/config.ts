export const languages = {
  en: "English",
  fa: "فارسی",
  ru: "Русский",
  hi: "हिन्दी",
  ar: "العربية",
  zh: "简体中文",
  ja: "日本語",
  ko: "한국어",
  fr: "Français",
  de: "Deutsch",
  es: "Español",
  pt: "Português",
  tr: "Türkçe",
  it: "Italiano",
} as const;

export type Locale = keyof typeof languages;

export const defaultLocale: Locale = "en";
export const localeCodes = Object.keys(languages) as Locale[];

const rtlLocales = new Set<Locale>(["fa", "ar"]);

export function isLocale(value: string): value is Locale {
  return Object.hasOwn(languages, value);
}

export function direction(locale: Locale): "ltr" | "rtl" {
  return rtlLocales.has(locale) ? "rtl" : "ltr";
}

export function localeFromUrl(search: string): Locale {
  const requested = new URLSearchParams(search).get("lang") ?? "";
  return isLocale(requested) ? requested : defaultLocale;
}

export function localeToUrl(locale: Locale): string {
  const url = new URL(window.location.href);
  url.searchParams.set("lang", locale);
  return `${url.pathname}${url.search}${url.hash}`;
}
