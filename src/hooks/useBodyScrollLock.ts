import { useEffect } from "react";

type SavedProperty = {
  value: string;
  priority: string;
};

type SavedLockState = {
  scrollX: number;
  scrollY: number;
  rootOverflow: SavedProperty;
  rootOverscrollBehavior: SavedProperty;
  bodyPaddingInlineEnd: SavedProperty;
  rootHadStyleAttribute: boolean;
  bodyHadStyleAttribute: boolean;
};

// ===========================================================
// SHARED SCROLL LOCK STATE
// ===========================================================

let lockCount = 0;
let savedState: SavedLockState | null = null;

function saveProperty(element: HTMLElement, property: string): SavedProperty {
  return {
    value: element.style.getPropertyValue(property),
    priority: element.style.getPropertyPriority(property),
  };
}

function restoreProperty(
  element: HTMLElement,
  property: string,
  saved: SavedProperty,
): void {
  if (saved.value) {
    element.style.setProperty(property, saved.value, saved.priority);
  } else {
    element.style.removeProperty(property);
  }
}

function cleanupEmptyStyleAttribute(element: HTMLElement, hadAttribute: boolean): void {
  if (!hadAttribute && element.getAttribute("style") === "") {
    element.removeAttribute("style");
  }
}

// ===========================================================
// APPLY SCROLL LOCK
//
// We deliberately avoid `position: fixed` on <body>, and we only set
// `overflow: hidden` on the root element. Setting `overflow: hidden` on
// <body> turns the body into a scroll container in Chromium, which makes the
// sticky exhibition stage jump out of place while a dialog is open. Locking
// the root element keeps sticky stages, ScrollTrigger measurements and the
// current scroll offset intact.
// ===========================================================

function applyLock(): void {
  const root = document.documentElement;
  const body = document.body;

  // Calculate the scrollbar width before locking.
  const scrollbarWidth = Math.max(0, window.innerWidth - root.clientWidth);
  const currentPadding =
    Number.parseFloat(window.getComputedStyle(body).paddingInlineEnd) || 0;

  savedState = {
    scrollX: window.scrollX,
    scrollY: window.scrollY,
    rootOverflow: saveProperty(root, "overflow"),
    rootOverscrollBehavior: saveProperty(root, "overscroll-behavior"),
    bodyPaddingInlineEnd: saveProperty(body, "padding-inline-end"),
    rootHadStyleAttribute: root.hasAttribute("style"),
    bodyHadStyleAttribute: body.hasAttribute("style"),
  };

  root.style.overflow = "hidden";
  root.style.overscrollBehavior = "none";

  // Preserve the viewport width when the scrollbar disappears.
  if (scrollbarWidth > 0) {
    body.style.paddingInlineEnd = `${currentPadding + scrollbarWidth}px`;
  }
}

// ===========================================================
// RELEASE SCROLL LOCK
// ===========================================================

function releaseLock(): void {
  if (!savedState) return;

  const state = savedState;
  savedState = null;

  const root = document.documentElement;
  const body = document.body;

  // Restore the exact inline styles that were present before locking.
  restoreProperty(root, "overflow", state.rootOverflow);
  restoreProperty(root, "overscroll-behavior", state.rootOverscrollBehavior);
  restoreProperty(body, "padding-inline-end", state.bodyPaddingInlineEnd);

  cleanupEmptyStyleAttribute(root, state.rootHadStyleAttribute);
  cleanupEmptyStyleAttribute(body, state.bodyHadStyleAttribute);

  // Restore the exact scroll coordinates. Temporarily override smooth
  // scrolling so restoration always happens immediately. Always restore the
  // captured coordinates because closing a native <dialog> can move focus as
  // it unmounts.
  const previousRootScrollBehavior = saveProperty(root, "scroll-behavior");
  root.style.scrollBehavior = "auto";
  window.scrollTo(state.scrollX, state.scrollY);
  restoreProperty(root, "scroll-behavior", previousRootScrollBehavior);

  cleanupEmptyStyleAttribute(root, state.rootHadStyleAttribute);
}

// ===========================================================
// REFERENCE-COUNTED SCROLL LOCK HOOK
// ===========================================================

export function useBodyScrollLock(locked: boolean): void {
  useEffect(() => {
    if (!locked) return;

    lockCount += 1;

    // Apply the actual lock only for the first consumer.
    if (lockCount === 1) {
      applyLock();
    }

    return () => {
      lockCount = Math.max(0, lockCount - 1);

      // Release only when every consumer has unlocked.
      if (lockCount === 0) {
        releaseLock();
      }
    };
  }, [locked]);
}
