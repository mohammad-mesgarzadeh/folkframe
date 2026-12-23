import { useLayoutEffect, useState, type RefObject } from "react";
import { CHAPTER_THRESHOLD } from "../core/motionConfig";
import { gsap, ScrollTrigger } from "../core/gsap";
import { CHAPTERS } from "@/data/navigation";
import type { SectionId } from "@/types";

/**
 * Tracks the current chapter from real section geometry. ScrollTrigger instances
 * only wake the sync on boundaries and refreshes, so we never read nine rects on
 * every scroll event.
 */
export function useActiveChapter(root: RefObject<HTMLElement | null>, locale: string): SectionId {
  const [active, setActive] = useState<SectionId>("top");

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;

    let current: SectionId = "top";
    const sync = () => {
      const line = window.innerHeight * CHAPTER_THRESHOLD;
      let next: SectionId = "top";
      for (const chapter of CHAPTERS) {
        const node = el.querySelector<HTMLElement>(`#${chapter.id}`);
        if (node && node.getBoundingClientRect().top <= line) next = chapter.id;
      }
      if (next !== current) {
        current = next;
        setActive(next);
      }
    };

    const context = gsap.context(() => {
      for (const chapter of CHAPTERS) {
        const node = el.querySelector<HTMLElement>(`#${chapter.id}`);
        if (!node) continue;
        ScrollTrigger.create({
          trigger: node,
          start: "top 78%",
          end: "bottom 12%",
          onToggle: sync,
          onRefresh: sync,
        });
      }
    }, el);

    sync();
    window.addEventListener("resize", sync, { passive: true });
    return () => {
      window.removeEventListener("resize", sync);
      context.revert();
    };
  }, [root, locale]);

  return active;
}
