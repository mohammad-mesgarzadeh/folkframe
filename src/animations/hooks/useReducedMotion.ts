
import { MEDIA } from '@/animations/core/motionConfig';
import { useMediaQuery } from '@/hooks/useMediaQuery';

/**
 * Respect the visitor's operating system motion preference.
 */
export function useReducedMotion(): boolean {
  return useMediaQuery(MEDIA.reduced);
}

/**
 * Cinematic scrolling is available on every viewport.
 * Desktop pinning is controlled separately by MEDIA.desktopPin.
 */
export function useCinematicStage(): boolean {
  return useMediaQuery(MEDIA.motion);
}
