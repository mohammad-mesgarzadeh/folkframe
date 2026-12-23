import type { ReactNode } from "react";
import { joinClasses } from "@/utils/format";
import { Icon, type IconName } from "./Icon";

export type ButtonVariant = "solid" | "outline" | "quiet";

const base =
  "group/btn inline-flex min-h-12 max-w-full items-center justify-center gap-3 border px-5 py-3 text-center text-[0.82rem] font-semibold tracking-[0.015em] transition-[background-color,border-color,color,transform] duration-300 ease-out active:translate-y-px";

const variants: Record<ButtonVariant, string> = {
  solid: "border-accent bg-accent text-ink hover:border-accent-strong hover:bg-accent-strong",
  outline:
    "border-paper/35 bg-ink/20 text-paper backdrop-blur-sm hover:border-accent hover:text-accent",
  quiet: "border-transparent px-0 text-paper hover:text-accent",
};

export interface ButtonLinkProps {
  href: string;
  children: ReactNode;
  variant?: ButtonVariant;
  icon?: IconName | null;
  className?: string;
  ariaLabel?: string;
}

export function ButtonLink({
  href,
  children,
  variant = "outline",
  icon = "diagonal",
  className,
  ariaLabel,
}: ButtonLinkProps) {
  const external = /^https?:/.test(href);
  return (
    <a
      href={href}
      aria-label={ariaLabel}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer noopener" : undefined}
      className={joinClasses(base, variants[variant], className)}
    >
      <span>{children}</span>
      {icon && (
        <Icon
          name={icon}
          className={joinClasses(
            "!size-4 transition-transform duration-300",
            icon === "arrow" && "group-hover/btn:translate-x-1 rtl:scale-x-[-1]",
            icon === "diagonal" && "rtl:scale-x-[-1]",
          )}
        />
      )}
    </a>
  );
}
