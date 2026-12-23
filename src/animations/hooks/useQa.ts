import { useEffect } from "react";
import { ScrollTrigger, refreshScroll } from "../core/gsap";

/** Small read-only QA surface used by the browser checks in docs/DEVELOPMENT.md. */
export function useQa(): void {
  useEffect(() => {
    window.__folkframe = {
      version: "2.0.0",
      scrollTriggers: () => ScrollTrigger.getAll().length,
      refresh: refreshScroll,
    };
    return () => {
      delete window.__folkframe;
    };
  }, []);
}
