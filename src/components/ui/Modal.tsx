import { useEffect, useRef, type ReactNode } from "react";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
import { joinClasses } from "@/utils/format";

/**
 * Native <dialog> gives us the focus trap, inert background and Escape handling
 * for free. We add scroll locking and restore focus to the trigger on unmount.
 */
export function Modal({
  id,
  children,
  close,
  className = "",
}: {
  id: string;
  children: ReactNode;
  close: () => void;
  className?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  // Register the dialog lifecycle before the scroll lock so that, during
  // cleanup, focus is returned and the dialog is closed before the scroll
  // lock releases and restores the exact scroll position.
  useEffect(() => {
    const element = dialog.current;
    if (!element) return;

    const trigger =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    if (!element.open) {
      try {
        element.showModal();
      } catch {
        // Fall back to a non-modal open dialog if showModal is unavailable.
        element.setAttribute("open", "");
      }
    }

    const focusTarget =
      element.querySelector<HTMLElement>("[data-dialog-focus]") ?? element;
    focusTarget.focus({ preventScroll: true });

    return () => {
      if (element.open) element.close();

      if (trigger && trigger.isConnected && trigger !== document.body) {
        trigger.focus({ preventScroll: true });
      }
    };
  }, []);

  useBodyScrollLock(true);

  return (
    <dialog
      ref={dialog}
      tabIndex={-1}
      aria-labelledby={id}
      aria-modal="true"
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
      className={joinClasses(
        "m-auto max-h-[94dvh] overflow-y-auto border border-line-strong bg-panel text-paper backdrop:bg-black/85",
        className,
      )}
    >
      {children}
    </dialog>
  );
}
