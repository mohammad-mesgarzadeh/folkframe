import { splitTitle } from "@/i18n/utils/copy";
import { joinClasses } from "@/utils/format";
import { Eyebrow } from "./Eyebrow";

type Size = "sm" | "md" | "lg" | "xl";

const sizes: Record<Size, string> = {
  sm: "[--title-size:clamp(2rem,3.4vw,3.9rem)]",
  md: "[--title-size:clamp(2.3rem,5.2vw,6.2rem)]",
  lg: "[--title-size:clamp(2.6rem,6.6vw,7.8rem)]",
  xl: "[--title-size:clamp(2.8rem,8vw,9.6rem)]",
};

export function SectionHeading({
  number,
  eyebrow,
  title,
  size = "md",
  tone = "dark",
  eyebrowTone,
  align = "start",
  className,
  titleClassName,
}: {
  number: string;
  eyebrow: string;
  title: string;
  size?: Size;
  tone?: "dark" | "paper";
  eyebrowTone?: "default" | "accent" | "muted" | "ink";
  align?: "start" | "center";
  className?: string;
  titleClassName?: string;
}) {
  const [first, second] = splitTitle(title);
  return (
    <div className={joinClasses(align === "center" && "text-center", className)}>
      <Eyebrow
        number={number}
        tone={eyebrowTone ?? (tone === "paper" ? "ink" : "default")}
        className={align === "center" ? "justify-center" : undefined}
      >
        {eyebrow}
      </Eyebrow>
      <h2 className={joinClasses("display-title mt-4", sizes[size], titleClassName)}>
        <span className="block" data-title-line>
          {first}
        </span>
        {second && (
          <em className="block" data-title-line>
            {second}
          </em>
        )}
      </h2>
    </div>
  );
}
