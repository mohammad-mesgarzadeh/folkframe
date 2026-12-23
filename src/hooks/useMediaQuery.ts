import { useMemo, useSyncExternalStore } from "react";

export function useMediaQuery(query: string): boolean {
  const [subscribe, getSnapshot] = useMemo(() => {
    if (typeof window === "undefined") {
      return [() => () => {}, () => false] as const;
    }
    const media = window.matchMedia(query);
    return [
      (onChange: () => void) => {
        media.addEventListener("change", onChange);
        return () => media.removeEventListener("change", onChange);
      },
      () => media.matches,
    ] as const;
  }, [query]);

  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}
