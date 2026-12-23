import { useLayoutEffect, useRef, type DependencyList, type RefObject } from "react";
import { gsap, getDirection, refreshScroll } from "../core/gsap";
import type { Direction } from "@/types";

export interface SceneApi {
  root: HTMLElement;
  mm: ReturnType<typeof gsap.matchMedia>;
  dir: Direction;
  refresh: typeof refreshScroll;
}

export type SceneBuilder = (scene: SceneApi) => void;

/**
 * One lifecycle for every scroll scene:
 *  - a scoped gsap.context for tweens and timelines,
 *  - a gsap.matchMedia for responsive branches,
 *  - guaranteed teardown of both when deps change or the section unmounts.
 */
export function useScene(
  ref: RefObject<HTMLElement | null>,
  build: SceneBuilder,
  deps: DependencyList = [],
): void {
  const latest = useRef(build);
  latest.current = build;

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const mm = gsap.matchMedia(root);
    const context = gsap.context(() => {
      latest.current({
        root,
        mm,
        dir: getDirection(root),
        refresh: refreshScroll,
      });
    }, root);
    refreshScroll();
    return () => {
      mm.revert();
      context.revert();
    };
    // The caller owns the dependency list; the builder itself is always current.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
