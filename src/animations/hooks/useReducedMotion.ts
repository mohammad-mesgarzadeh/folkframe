import { MEDIA } from "@/animations/core/motionConfig";
import { useMediaQuery } from "@/hooks/useMediaQuery";

export function useReducedMotion(): boolean {
  return useMediaQuery(MEDIA.reduced);
}

/** True only when cinematic staging (sticky + scrub) is appropriate. */
export function useCinematicStage(): boolean {
  return useMediaQuery(MEDIA.desktopPin);
}
