import { joinClasses } from "@/utils/format";
import { Icon } from "./Icon";

export function Brand({ size = "sm", className }: { size?: "sm" | "lg"; className?: string }) {
  return (
    <a
      href="#top"
      aria-label="FolkFrame — back to the opening frame"
      dir="ltr"
      className={joinClasses("inline-flex min-h-11 shrink-0 items-center gap-2.5", className)}
    >
      <Icon name="logo" className={size === "lg" ? "!size-8 text-accent" : "!size-6 text-accent"} />
      <span
        className={joinClasses(
          "font-bold leading-none tracking-[-0.055em]",
          size === "lg" ? "text-3xl" : "text-[1.35rem]",
        )}
      >
        FolkFrame<span className="text-accent">.</span>
      </span>
    </a>
  );
}
