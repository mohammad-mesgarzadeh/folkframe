
import { useEffect, useRef } from "react";

type BodyStyles = {
  position: string;
  top: string;
  left: string;
  right: string;
  width: string;
  overflow: string;
  paddingInlineEnd: string;
};

// ===========================================================
// SHARED SCROLL LOCK STATE
// ===========================================================

let lockCount = 0;

let savedScrollX = 0;
let savedScrollY = 0;

let previousBodyStyles: BodyStyles | null = null;
let previousRootScrollBehavior = "";

// ===========================================================
// APPLY SCROLL LOCK
// ===========================================================

function applyLock(): void {
  const body = document.body;
  const root = document.documentElement;

  // Save the exact document scroll position.
  savedScrollX = window.scrollX;
  savedScrollY = window.scrollY;

  // Calculate the scrollbar width before locking.
  const scrollbarWidth = Math.max(
    0,
    window.innerWidth - root.clientWidth
  );

  // Save all inline styles before modifying them.
  previousBodyStyles = {
    position: body.style.position,
    top: body.style.top,
    left: body.style.left,
    right: body.style.right,
    width: body.style.width,
    overflow: body.style.overflow,
    paddingInlineEnd: body.style.paddingInlineEnd,
  };

  previousRootScrollBehavior =
    root.style.scrollBehavior;

  // Preserve the existing padding.
  const currentPadding =
    Number.parseFloat(
      window.getComputedStyle(body).paddingInlineEnd
    ) || 0;

  // Lock the body without changing the visible viewport.
  body.style.position = "fixed";

  body.style.top = `-${savedScrollY}px`;
  body.style.left = `-${savedScrollX}px`;
  body.style.right = "auto";

  body.style.width = "100%";
  body.style.overflow = "hidden";

  // Compensate for the disappearing scrollbar.
  if (scrollbarWidth > 0) {
    body.style.paddingInlineEnd =
      `${currentPadding + scrollbarWidth}px`;
  }
}

// ===========================================================
// RELEASE SCROLL LOCK
// ===========================================================

function releaseLock(): void {
  if (!previousBodyStyles) return;

  const body = document.body;
  const root = document.documentElement;

  // Temporarily disable smooth scrolling so restoration
  // happens immediately instead of animating.
  root.style.scrollBehavior = "auto";

  // Restore the original body styles.
  body.style.position =
    previousBodyStyles.position;

  body.style.top =
    previousBodyStyles.top;

  body.style.left =
    previousBodyStyles.left;

  body.style.right =
    previousBodyStyles.right;

  body.style.width =
    previousBodyStyles.width;

  body.style.overflow =
    previousBodyStyles.overflow;

  body.style.paddingInlineEnd =
    previousBodyStyles.paddingInlineEnd;

  // Restore the exact previous horizontal and vertical
  // scroll coordinates.
  window.scrollTo(
    savedScrollX,
    savedScrollY
  );

  // Restore the original scroll behavior.
  root.style.scrollBehavior =
    previousRootScrollBehavior;

  previousBodyStyles = null;
}

// ===========================================================
// REFERENCE-COUNTED SCROLL LOCK HOOK
// ===========================================================

export function useBodyScrollLock(
  locked: boolean
): void {
  const active = useRef(false);

  // ---------------------------------------------------------
  // HANDLE LOCK / UNLOCK
  // ---------------------------------------------------------

  useEffect(() => {
    if (locked && !active.current) {
      active.current = true;

      // Apply the actual lock only for the first consumer.
      if (lockCount === 0) {
        applyLock();
      }

      lockCount += 1;
    }

    if (!locked && active.current) {
      active.current = false;

      lockCount = Math.max(
        0,
        lockCount - 1
      );

      // Release only when every consumer has unlocked.
      if (lockCount === 0) {
        releaseLock();
      }
    }
  }, [locked]);

  // ---------------------------------------------------------
  // CLEANUP ON UNMOUNT
  // ---------------------------------------------------------

  useEffect(() => {
    return () => {
      if (!active.current) return;

      active.current = false;

      lockCount = Math.max(
        0,
        lockCount - 1
      );

      if (lockCount === 0) {
        releaseLock();
      }
    };
  }, []);
}
