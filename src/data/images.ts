import type { ImageAsset } from "@/types";

export const images = {
  opening: {
    src: "opening",
    width: 1536,
    height: 864,
    compactSrc: "opening-compact",
    compactWidth: 880,
    compactHeight: 864,
  },
  peaks: { src: "hero", width: 1536, height: 864 },
  coast: { src: "coast", width: 1536, height: 864 },
  closing: {
    src: "closing",
    width: 1536,
    height: 864,
    compactSrc: "closing-compact",
    compactWidth: 880,
    compactHeight: 864,
  },
  dune: { src: "dune", width: 634, height: 506 },
  street: { src: "street", width: 634, height: 506 },
  portrait: { src: "portrait", width: 634, height: 506 },
  architecture: { src: "architecture", width: 634, height: 506 },
  wildlife: { src: "wildlife", width: 634, height: 506 },
  documentary: { src: "documentary", width: 634, height: 506 },
  fineArt: { src: "fine-art", width: 634, height: 506 },
  conceptual: { src: "conceptual", width: 634, height: 506 },
} satisfies Record<string, ImageAsset>;
