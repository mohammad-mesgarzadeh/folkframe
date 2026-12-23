import { useRef } from "react";
import { useScrollProgress } from "@/animations/hooks/useScrollProgress";

export function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);
  useScrollProgress(bar);

  return (
    <div className="progress" aria-hidden="true">
      <div className="progress__track">
        <div ref={bar} className="progress__bar" />
      </div>
    </div>
  );
}
