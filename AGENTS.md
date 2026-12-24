# FolkFrame

FolkFrame is a multilingual photography exhibition built with React 19, TypeScript, Vite 8, Tailwind CSS v4, GSAP, and Three.js.

## Development

- Install dependencies: `npm install`
- Start the dev server: `npm run dev` (defaults to `http://localhost:8443`; `PORT` and `HOST` can override)
- Run quality checks: `npm run check`
- Run all checks plus production build: `npm run check:all`
- Run tests: `npm test`
- Type-check: `npm run typecheck`
- Lint: `npm run lint`

## Project Structure

- `index.html` - Vite HTML shell with metadata, font links, image preloads, and `#root`
- `src/app/main.tsx` - React entry point; imports `src/index.css` and mounts `App` inside `LocaleProvider`
- `src/app/App.tsx` - Composes the page shell, overlays, navigation, motion hooks, and sections
- `src/app/providers/LocaleProvider.tsx` - Locale state, `?lang=` URL sync, direction, title, and scroll anchoring
- `src/sections/` - Exhibition chapters: Hero, Lens, ExhibitionHall, Gallery, Categories, Stories, Community, About, Collaborations, Contact, Closing
- `src/components/` - Layout, UI primitives, motion pointer effects, and Three.js scenes
- `src/animations/` - GSAP core setup, motion configuration, hooks, and shared reveal helpers
- `src/data/` - Site links, navigation, image metadata, gallery frames, stories, and collaboration media
- `src/i18n/` - 14 locale dictionaries, locale config, and copy/font helpers
- `src/styles/` and `src/index.css` - Tailwind CSS v4 import, design tokens, typography, RTL, motion, and scene styles
- `scripts/validate-content.mjs` - Validates dictionary completeness and required site links
- `vite.config.ts` - Vite configuration with React, Tailwind CSS v4, the `@` alias for `src`, and optional `HOST`/`PORT`/`PUBLIC_URL` settings
- `.mise.toml` - Toolchain pin for Node.js 22

## Styling

This project uses **Tailwind CSS v4** through the `@tailwindcss/vite` plugin configured in `vite.config.ts`. `src/index.css` imports Tailwind with `@import "tailwindcss";`. Use Tailwind utility classes in JSX and put global CSS or theme customization in `src/index.css` and `src/styles/`.

Keep CSS `@import` statements first. Tailwind's Preflight handles box-sizing, margins, and form inheritance; put global element styles in `@layer base` where Tailwind utilities should still be able to override them.

## Code Quality

- Follow the existing TypeScript, React, and CSS conventions in nearby files.
- Keep dictionary keys and array lengths aligned with `src/i18n/types.ts` and `src/data/gallery.ts`; `npm run validate:content` enforces this.
- Ensure JSX tags and braces are balanced and avoid unescaped apostrophes in single-quoted strings.
- Run `npm run check` before finishing changes.
