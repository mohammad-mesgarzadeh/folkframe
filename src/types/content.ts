export type Direction = "ltr" | "rtl";

export type SectionId =
  | "top"
  | "lens"
  | "gallery"
  | "stories"
  | "community"
  | "about"
  | "collaborations"
  | "contact"
  | "final";

export type GalleryCategoryId =
  | "landscape"
  | "street"
  | "portrait"
  | "architecture"
  | "wildlife"
  | "documentary"
  | "fineArt"
  | "conceptual";

export type GalleryLayout = "feature" | "tall" | "square" | "wide";

export interface ImageAsset {
  /** Public image name without directory or extension. */
  readonly src: string;
  readonly width: number;
  readonly height: number;
  /** Optional art-directed crop for narrow screens. */
  readonly compactSrc?: string;
  readonly compactWidth?: number;
  readonly compactHeight?: number;
  /** Optional photographer credit. Leave unset until a real credit is known. */
  readonly photographer?: string;
}

export interface GalleryFrame {
  readonly id: string;
  readonly image: ImageAsset;
  readonly category: GalleryCategoryId;
  readonly categoryIndex: number;
  readonly layout: GalleryLayout;
  /** Desktop-only vertical offset in svh, used for asymmetric composition. */
  readonly offset: number;
  /** Scroll-linked image drift in px. */
  readonly drift: number;
  readonly position: string;
  /** Optional photographer credit. Leave unset until a real credit is known. */
  readonly photographer?: string;
}

export interface StoryChapter {
  readonly id: string;
  readonly frameIndex: number;
  readonly position: string;
}

export interface NavItem {
  readonly id: SectionId;
  readonly copyKey: "gallery" | "stories" | "community" | "about" | "partners" | "contact";
}

export interface Chapter {
  readonly id: SectionId;
  readonly number: string;
  readonly copyKey:
    | "frame"
    | "perspectives"
    | "gallery"
    | "stories"
    | "community"
    | "about"
    | "partners"
    | "contact"
    | "last";
}
