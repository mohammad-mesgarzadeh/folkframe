import { useState, type CSSProperties } from "react";
import type { ImageAsset } from "@/types";
import { joinClasses } from "@/utils/format";
import { Icon } from "./Icon";

interface PhotoProps {
  image: ImageAsset;
  alt: string;
  className?: string;
  eager?: boolean;
  priority?: boolean;
  style?: CSSProperties;
}

/**
 * Fixed intrinsic dimensions reserve space before decode, so photography never
 * causes layout shift. Narrow screens can use an art-directed crop when one is
 * available; every other image keeps its licensed full crop.
 */
export function Photo({
  image,
  alt,
  className = "",
  eager = false,
  priority = false,
  style,
}: PhotoProps) {
  const [failed, setFailed] = useState(false);
  const base = `${import.meta.env.BASE_URL}images/`;

  if (failed) {
    return (
      <div
        role={alt ? "img" : undefined}
        aria-label={alt || undefined}
        className={joinClasses("grid place-items-center bg-panel text-accent", className)}
        style={style}
      >
        <Icon name="logo" className="!size-9 opacity-50" />
      </div>
    );
  }

  return (
    <picture className="contents">
      {image.compactSrc && (
        <source
          media="(max-width: 700px)"
          srcSet={`${base}${image.compactSrc}.webp`}
          width={image.compactWidth}
          height={image.compactHeight}
        />
      )}
      <img
        src={`${base}${image.src}.webp`}
        alt={alt}
        width={image.width}
        height={image.height}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={priority ? "high" : "auto"}
        draggable={false}
        onError={() => setFailed(true)}
        className={joinClasses("block", className)}
        style={style}
      />
    </picture>
  );
}
