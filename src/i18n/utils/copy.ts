import type { Locale } from "../config";
import { dictionaries } from "../dictionaries";
import type { Copy } from "../types";

export function getCopy(locale: Locale): Copy {
  return dictionaries[locale];
}

/** Titles use a tilde to mark the serif counterline in every locale. */
export function splitTitle(value: string): readonly [string, string?] {
  const [first, ...rest] = value.split("~");
  const second = rest.join("~");
  return second ? [first, second] : [first];
}

export function splitWords(value: string): string[] {
  return value.trim().split(/\s+/).filter(Boolean);
}
