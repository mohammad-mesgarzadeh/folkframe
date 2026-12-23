import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const locales = [
  "en",
  "fa",
  "ru",
  "hi",
  "ar",
  "zh",
  "ja",
  "ko",
  "fr",
  "de",
  "es",
  "pt",
  "tr",
  "it",
];

const errors = [];
const typeSource = fs.readFileSync(path.join(root, "src/i18n/types.ts"), "utf8");
const interfaceStart = typeSource.indexOf("export interface Dictionary {");
const interfaceEnd = typeSource.indexOf("\n}", interfaceStart);
const expectedKeys = Array.from(
  typeSource.slice(interfaceStart, interfaceEnd).matchAll(/^\s{2}(\w+):/gm),
  (match) => match[1],
);

const titleKeys = [
  "hero",
  "lens",
  "galleryTitle",
  "storyTitle",
  "communityTitle",
  "aboutTitle",
  "businessTitle",
  "contactTitle",
  "finalTitle",
];

const dictionaries = new Map();

for (const locale of locales) {
  const file = path.join(root, "src/i18n/dictionaries", locale, "index.ts");
  if (!fs.existsSync(file)) {
    errors.push(`${locale}: dictionary file missing`);
    continue;
  }

  const source = fs.readFileSync(file, "utf8");
  const marker = `const ${locale}: Dictionary = `;
  const start = source.indexOf(marker);
  const end = source.indexOf("\n};\n\nexport default", start);
  if (start < 0 || end < 0) {
    errors.push(`${locale}: could not read dictionary object`);
    continue;
  }

  let dictionary;
  try {
    const literal = source.slice(start + marker.length, end + 2);
    dictionary = new Function(`return (${literal})`)();
  } catch (error) {
    errors.push(`${locale}: dictionary is not valid JavaScript (${error.message})`);
    continue;
  }

  dictionaries.set(locale, dictionary);

  const actualKeys = Object.keys(dictionary);
  const missing = expectedKeys.filter((key) => !(key in dictionary));
  const extra = actualKeys.filter((key) => !expectedKeys.includes(key));
  if (missing.length > 0) errors.push(`${locale}: missing keys ${missing.join(", ")}`);
  if (extra.length > 0) errors.push(`${locale}: unknown keys ${extra.join(", ")}`);

  for (const key of ["categories", "titles", "storyTexts", "services"]) {
    if (!Array.isArray(dictionary[key]) || dictionary[key].length === 0) {
      errors.push(`${locale}: ${key} must be a non-empty array`);
    }
  }
  if (dictionary.categories?.length !== 8)
    errors.push(`${locale}: categories must contain 8 items`);
  if (dictionary.titles?.length !== 8) errors.push(`${locale}: titles must contain 8 items`);
  if (dictionary.storyTexts?.length !== 3)
    errors.push(`${locale}: storyTexts must contain 3 items`);
  if (dictionary.services?.length !== 7) errors.push(`${locale}: services must contain 7 items`);

  for (const key of titleKeys) {
    const value = dictionary[key];
    if (typeof value !== "string") {
      errors.push(`${locale}: ${key} must be a string`);
      continue;
    }
    const breaks = value.split("~").length - 1;
    if (breaks !== 1) errors.push(`${locale}: ${key} must contain exactly one ~ break`);
  }

  for (const key of [
    "exhibition",
    "partners",
    "viewFrame",
    "officialChannel",
    "keyboardHint",
    "backToGallery",
    "preparingExhibition",
    "photoBy",
    "photographerFallback",
    "altOpening",
    "altCoast",
    "altClosing",
  ]) {
    if (typeof dictionary[key] !== "string" || dictionary[key].trim() === "") {
      errors.push(`${locale}: ${key} must be a non-empty string`);
    }
  }
}

if (dictionaries.size !== locales.length) {
  errors.push(`expected ${locales.length} dictionaries, found ${dictionaries.size}`);
}

const siteSource = fs.readFileSync(path.join(root, "src/data/site.ts"), "utf8");
for (const url of ["https://t.me/Peyman404", "https://t.me/photography"]) {
  if (!siteSource.includes(url)) errors.push(`src/data/site.ts is missing ${url}`);
}

if (errors.length > 0) {
  console.error(`Content validation failed with ${errors.length} issue(s):`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

console.log(
  `Content valid: ${dictionaries.size} locales × ${expectedKeys.length} keys, 8 frames, 3 story chapters, 7 services.`,
);
