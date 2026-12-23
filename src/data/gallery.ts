import type { GalleryCategoryId, GalleryFrame } from "@/types";
import { images } from "./images";

/**
 * Order matches the localised `categories` and `titles` arrays in every dictionary.
 * Photographer credits can be supplied per frame (`photographer`) or per image
 * asset (`image.photographer`). When absent, the exhibition shows the localised
 * "photographer not provided" fallback instead of inventing a name.
 */
export const CATEGORY_IDS = [
  "landscape",
  "street",
  "portrait",
  "architecture",
  "wildlife",
  "documentary",
  "fineArt",
  "conceptual",
] as const satisfies readonly GalleryCategoryId[];

export const galleryFrames: readonly GalleryFrame[] = [
  {
    id: "lines-of-sand",
    image: images.dune,
    category: "landscape",
    categoryIndex: 0,
    layout: "feature",
    offset: 0,
    drift: 26,
    position: "50% 50%",
  },
  {
    id: "after-the-rain",
    image: images.street,
    category: "street",
    categoryIndex: 1,
    layout: "tall",
    offset: 6,
    drift: -34,
    position: "50% 46%",
  },
  {
    id: "held-in-light",
    image: images.portrait,
    category: "portrait",
    categoryIndex: 2,
    layout: "square",
    offset: 10,
    drift: 18,
    position: "56% 32%",
  },
  {
    id: "angles-of-silence",
    image: images.architecture,
    category: "architecture",
    categoryIndex: 3,
    layout: "wide",
    offset: 2,
    drift: -22,
    position: "50% 58%",
  },
  {
    id: "winter-watch",
    image: images.wildlife,
    category: "wildlife",
    categoryIndex: 4,
    layout: "tall",
    offset: 7,
    drift: 32,
    position: "58% 46%",
  },
  {
    id: "the-way-home",
    image: images.documentary,
    category: "documentary",
    categoryIndex: 5,
    layout: "wide",
    offset: 3,
    drift: -18,
    position: "50% 50%",
  },
  {
    id: "where-water-breaks",
    image: images.fineArt,
    category: "fineArt",
    categoryIndex: 6,
    layout: "square",
    offset: 9,
    drift: 24,
    position: "50% 46%",
  },
  {
    id: "a-circle-of-light",
    image: images.conceptual,
    category: "conceptual",
    categoryIndex: 7,
    layout: "feature",
    offset: 1,
    drift: -28,
    position: "50% 44%",
  },
];

export function framesForCategory(categoryIndex: number): readonly GalleryFrame[] {
  if (categoryIndex < 0) return galleryFrames;
  return galleryFrames.filter((frame) => frame.categoryIndex === categoryIndex);
}
