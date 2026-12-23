import type { ReactNode } from "react";
import { joinClasses } from "@/utils/format";

type Tone = "default" | "accent" | "muted" | "ink";

const tones: Record<Tone, string> = {
  default: "text-paper/75",
  accent: "text-accent",
  muted: "text-muted",
  ink: "text-[#5c5143]",
};

export function Eyebrow({
  number,
  children,
  tone = "default",
  className,
}: {
  number?: string;
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <p className={joinClasses("eyebrow", tones[tone], className)}>
      <span aria-hidden="true" className="eyebrow__mark" />
      {number && (
        <>
          <bdi className="eyebrow__index numeric">{number}</bdi>
          <span aria-hidden="true" className="opacity-40">
            /
          </span>
        </>
      )}
      <span>{children}</span>
    </p>
  );
}
