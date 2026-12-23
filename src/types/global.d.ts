export {};

declare global {
  interface Window {
    __folkframe?: {
      version: string;
      scrollTriggers: () => number;
      refresh: () => void;
    };
  }
}
