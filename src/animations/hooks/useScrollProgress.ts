import { useLayoutEffect, type RefObject } from "react";
import { gsap, ScrollTrigger } from "../core/gsap";

/** Drives the top hairline from the real document scroll progress. */
export function useScrollProgress(ref: RefObject<HTMLElement | null>): void {
  useLayoutEffect(() => {
    const bar = ref.current;
    if (!bar) return;
    const set = gsap.quickSetter(bar, "scaleX") as (value: number) => void;
    const trigger = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => set(self.progress),
      onRefresh: (self) => set(self.progress),
    });
    set(trigger.progress);
    return () => trigger.kill();
  }, [ref]);
}
