import { images } from "./images";

/** Seven service rows, each paired with a frame already in the exhibition. */
export const collaborationMedia = [
  { image: images.architecture, frameIndex: 3, position: "50% 58%" },
  { image: images.dune, frameIndex: 0, position: "50% 50%" },
  { image: images.street, frameIndex: 1, position: "50% 46%" },
  { image: images.portrait, frameIndex: 2, position: "56% 32%" },
  { image: images.wildlife, frameIndex: 4, position: "58% 46%" },
  { image: images.documentary, frameIndex: 5, position: "50% 50%" },
  { image: images.fineArt, frameIndex: 6, position: "50% 46%" },
] as const;
