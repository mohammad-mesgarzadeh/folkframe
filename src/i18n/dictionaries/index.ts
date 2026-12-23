import type { Locale } from "../config";
import type { Dictionary } from "../types";
import en from "./en";
import fa from "./fa";
import ru from "./ru";
import hi from "./hi";
import ar from "./ar";
import zh from "./zh";
import ja from "./ja";
import ko from "./ko";
import fr from "./fr";
import de from "./de";
import es from "./es";
import pt from "./pt";
import tr from "./tr";
import it from "./it";

export const dictionaries: Record<Locale, Dictionary> = {
  en,
  fa,
  ru,
  hi,
  ar,
  zh,
  ja,
  ko,
  fr,
  de,
  es,
  pt,
  tr,
  it,
};
