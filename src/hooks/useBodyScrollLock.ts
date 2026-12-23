import { useEffect, useRef } from "react";

let lockCount = 0;
let previousOverflow = "";
let previousPadding = "";

function applyLock(): void {
  const root = document.documentElement;
  const scrollbar = window.innerWidth - root.clientWidth;
  previousOverflow = document.body.style.overflow;
  previousPadding = document.body.style.paddingInlineEnd;
  document.body.style.overflow = "hidden";
  if (scrollbar > 0) document.body.style.paddingInlineEnd = `${scrollbar}px`;
}

function releaseLock(): void {
  document.body.style.overflow = previousOverflow;
  document.body.style.paddingInlineEnd = previousPadding;
}

/** Reference-counted scroll lock shared by the menu and dialogs. */
export function useBodyScrollLock(locked: boolean): void {
  const active = useRef(false);

  useEffect(() => {
    if (locked && !active.current) {
      active.current = true;
      if (lockCount === 0) applyLock();
      lockCount += 1;
    }
    if (!locked && active.current) {
      active.current = false;
      lockCount = Math.max(0, lockCount - 1);
      if (lockCount === 0) releaseLock();
    }
  }, [locked]);

  useEffect(
    () => () => {
      if (!active.current) return;
      active.current = false;
      lockCount = Math.max(0, lockCount - 1);
      if (lockCount === 0) releaseLock();
    },
    [],
  );
}
