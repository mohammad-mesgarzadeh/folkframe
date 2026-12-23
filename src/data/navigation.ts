import type { Chapter, NavItem, SectionId } from "@/types";

export const CHAPTERS: readonly Chapter[] = [
  { id: "top", number: "00", copyKey: "frame" },
  { id: "lens", number: "01", copyKey: "perspectives" },
  { id: "gallery", number: "02", copyKey: "gallery" },
  { id: "stories", number: "03", copyKey: "stories" },
  { id: "community", number: "04", copyKey: "community" },
  { id: "about", number: "05", copyKey: "about" },
  { id: "collaborations", number: "06", copyKey: "partners" },
  { id: "contact", number: "07", copyKey: "contact" },
  { id: "final", number: "08", copyKey: "last" },
];

export const NAV_ITEMS: readonly NavItem[] = [
  { id: "gallery", copyKey: "gallery" },
  { id: "stories", copyKey: "stories" },
  { id: "community", copyKey: "community" },
  { id: "about", copyKey: "about" },
  { id: "collaborations", copyKey: "partners" },
  { id: "contact", copyKey: "contact" },
];

export const SECTION_IDS = CHAPTERS.map((chapter) => chapter.id);

export function sectionHref(id: SectionId): string {
  return `#${id}`;
}
