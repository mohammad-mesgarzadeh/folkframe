import { useLocale } from "@/app/providers/LocaleProvider";
import { CHAPTERS, sectionHref } from "@/data/navigation";
import { joinClasses } from "@/utils/format";

export function ChapterRail({ active }: { active: string }) {
  const { copy } = useLocale();

  return (
    <nav aria-label={copy.navigation} className="chapter-rail">
      {CHAPTERS.map((chapter) => {
        const current = active === chapter.id;
        return (
          <a
            key={chapter.id}
            href={sectionHref(chapter.id)}
            aria-current={current ? "location" : undefined}
            aria-label={`${chapter.number} — ${copy[chapter.copyKey]}`}
            className="chapter-rail__link"
          >
            <span className="chapter-rail__label">{copy[chapter.copyKey]}</span>
            <bdi className={joinClasses("chapter-rail__number numeric", current && "text-accent")}>
              {chapter.number}
            </bdi>
            <span aria-hidden="true" className="chapter-rail__tick" />
          </a>
        );
      })}
    </nav>
  );
}
