# FolkFrame Photography

FolkFrame is a frontend-only photography exhibition in React, TypeScript, Vite and Tailwind. In Make, open the existing Preview. In a local checkout:

```sh
pnpm install
pnpm dev
pnpm exec tsc --noEmit
pnpm build
```

## Architecture

- `src/App.tsx` composes exhibition chapters and the site shell.
- `src/sections/` contains the cinematic bookends and editorial scenes.
- `src/components/` contains layout, shared primitives, the gallery and lightbox, and the story stage. Each interactive module owns its own state.
- `src/animations/motion.ts` registers GSAP ScrollTrigger and manages shared progress, chapter detection, parallax, mask ranges and teardown. Sticky CSS provides the layout; GSAP never intercepts wheel or touch input.
- `src/exhibition.ts` holds chapter, frame and destination data. `src/locales.ts` contains the existing 14 complete dictionaries; `src/i18n.ts` manages locale, direction, chapter position and shareable URL state.
- `src/index.css` owns design tokens, script-specific typography and responsive motion rules. Hero and closing each include a pre-sized mobile art direction; below-the-fold images load lazily.

Try `/?lang=fa#gallery` or `/?lang=ru#stories`. Use native scrolling on touch devices, Left/Right/Home/End in the gallery, and Escape to dismiss dialogs. Desktop pins require 1024px width and 700px height; reduced motion keeps the content and controls in normal flow.

See [FOLKFRAME-DESIGN.md](FOLKFRAME-DESIGN.md) for the motion and design handoff. Replace generated imagery, policies and unverified audience figures before publication.
