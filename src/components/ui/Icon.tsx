import type { ReactNode } from "react";
import { joinClasses } from "@/utils/format";

const paths = {
  logo: (
    <>
      <path d="M8 3H3v5m13-5h5v5m0 8v5h-5M3 16v5h5" />
      <path d="M8 16V8h8m-8 4h5" />
    </>
  ),
  arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
  diagonal: <path d="M6 18 18 6M7 6h11v11" />,
  down: <path d="M12 4v15m-5-5 5 5 5-5" />,
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <ellipse cx="12" cy="12" rx="4" ry="9" />
      <path d="M3 12h18" />
    </>
  ),
  chevron: <path d="m7 10 5 5 5-5" />,
  plane: <path d="m21 4-4 16-5-5-4 3 1-6L21 4 3 10l5 2m4 3 9-11" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  menu: <path d="M4 8h16M4 16h16" />,
  plus: <path d="M12 4v16M4 12h16" />,
  check: <path d="m5 12 4.5 4.5L19 7" />,
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof paths;

export function Icon({ name, className = "" }: { name: IconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={joinClasses("size-5 shrink-0", className)}
    >
      {paths[name]}
    </svg>
  );
}
