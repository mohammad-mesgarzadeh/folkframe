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
  useBodyScrollLock(true);

  useEffect(() => {
    const element = dialog.current;
    const trigger = document.activeElement as HTMLElement | null;
    element?.showModal();
    const focusTarget =
      element?.querySelector<HTMLElement>("[data-dialog-focus]") ?? element ?? null;
    focusTarget?.focus({ preventScroll: true });

    return () => {
      element?.close();
      trigger?.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={id}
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
