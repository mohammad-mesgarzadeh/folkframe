import type { StoryChapter } from "@/types";

/** Each chapter borrows a frame from the exhibition and a crop with its own focus. */
export const storyChapters: readonly StoryChapter[] = [
  { id: "sand", frameIndex: 0, position: "50% 55%" },
  { id: "rain", frameIndex: 1, position: "50% 44%" },
  { id: "light", frameIndex: 2, position: "57% 34%" },
];
