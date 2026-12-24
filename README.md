# FolkFrame

FolkFrame is a frontend-only, multilingual photography exhibition and editorial experience built with React, TypeScript, Vite, Tailwind CSS, GSAP, and Three.js. It presents a cinematic, scroll-driven journey through an opening hero, a scroll-linked lens scene, an interactive Three.js exhibition hall, a 2D gallery fallback, category transitions, stories, community, about, collaborations, contact, and a closing sequence.

The site ships with 14 languages, including right-to-left Persian and Arabic, deep links via `?lang=<locale>#<section>`, accessible dialogs and keyboard controls, reduced-motion alternatives, and progressive WebGL scenes that fall back to static imagery when WebGL is unavailable.

## Technology Stack

- **Runtime:** React 19 and React DOM 19
- **Language:** TypeScript 5.7 (strict mode)
- **Build tool:** Vite 8 with `@vitejs/plugin-react`
- **Styling:** Tailwind CSS v4 through `@tailwindcss/vite`, plus component and global CSS in `src/`
- **Animation:** GSAP 3 with `ScrollTrigger`
- **3D / WebGL:** Three.js
- **Testing:** Vitest 5 with jsdom, Testing Library, and `@vitest/coverage-v8`
- **Linting:** ESLint 9 with `@eslint/js`, `typescript-eslint`, `eslint-plugin-react-hooks`, and `eslint-plugin-react-refresh`
- **Formatting:** oxfmt

There is no backend, API server, database, or routing library. All content is bundled from `src/data` and `src/i18n`, and all imagery is served as static assets from `public/images`.

## Architecture

FolkFrame is a single-page, static frontend. `index.html` loads `src/app/main.tsx`, which imports the global stylesheet (`src/index.css`) and mounts `<App />` inside `<LocaleProvider />`. `src/app/App.tsx` composes the page shell, overlays, navigation, animation hooks, and all exhibition sections.

### Chapters and navigation

The page is organized into nine anchored chapters:

- `#top` — Hero
- `#lens` — Lens / perspectives scene
- `#gallery` — Three.js Exhibition Hall, with the 2D Gallery fallback
- `#stories` — Stories
- `#community` — Community
- `#about` — About
- `#collaborations` — Collaborations and services
- `#contact` — Contact
- `#final` — Closing sequence

Chapter metadata and navigation links live in `src/data/navigation.ts`. The active chapter is tracked from section geometry and highlighted in the header, chapter rail, and mobile menu. The `Categories` section sits after the exhibition and uses the gallery frames as its source data.

### Motion and accessibility

GSAP is configured in `src/animations/core/gsap.ts`. Scroll behavior is defined in `src/animations/hooks` and `src/animations/scenes/reveals.ts` using `gsap.matchMedia`, scoped `gsap.context` instances, and `ScrollTrigger`. The motion configuration in `src/animations/core/motionConfig.ts` gates desktop pinning and scroll-linked effects behind viewport size and `prefers-reduced-motion`.

Layout, sticky stages, and finite entrance effects are handled in CSS, while GSAP coordinates scroll-linked progress and scene timelines. Reduced-motion users receive the content and controls in normal flow. The site also includes a skip link, native `<dialog>` modals, focus trapping, body scroll locking, and keyboard navigation for the gallery.

### 3D scenes

WebGL scenes live in `src/components/three` and are loaded lazily with dynamic `three` imports:

- `DepthField` — page-wide backdrop
- `PhotoTunnel` — hero scene
- `LensScene` — lens/aperture scene
- `LiquidStage` — category transition blend
- `GrainScene` and `PrintRing` — exhibition/section scenes

When WebGL is unavailable or fails, components render a static `<Photo>` fallback. If the Three.js `ExhibitionHall` fails, `App.tsx` switches to the 2D `Gallery` with filtering, a horizontal rail, and a lightbox.

### Internationalization

- `src/i18n/config.ts` defines the 14 locales: `en`, `fa`, `ru`, `hi`, `ar`, `zh`, `ja`, `ko`, `fr`, `de`, `es`, `pt`, `tr`, and `it`; it also defines RTL handling for Persian and Arabic.
- `src/i18n/dictionaries/<locale>/index.ts` contains each locale's copy, implementing the `Dictionary` interface in `src/i18n/types.ts`.
- `src/app/providers/LocaleProvider.tsx` reads and updates `?lang=` in the URL, updates `lang`, `dir`, and the document title, preserves the current chapter/scroll anchor, and prepares the locale's script font.
- `src/i18n/utils/fonts.ts` loads script-specific Google Fonts on demand; Latin fonts are loaded in `index.html`.
- `src/i18n/utils/copy.ts` provides helpers for splitting `~` title markers and words.

### Styling

`src/index.css` imports Tailwind CSS and the global stylesheets under `src/styles`. Section-specific styles live beside their sections (`src/sections/hero.css`, `src/sections/lens.css`) or in `src/styles` (`hall.css`, `cinema.css`, `chrome.css`). Design tokens, typography rules, RTL adjustments, motion preferences, and responsive layout styles are organized as separate CSS modules imported from `src/index.css` and components.

## Folder Structure

```text
.
├── index.html                 # Vite HTML shell, metadata, font links, preloads
├── public/
│   ├── favicon.png
│   ├── robots.txt
│   └── images/                # Static WebP photography assets
├── scripts/
│   └── validate-content.mjs   # Dictionary/content integrity checks
├── src/
│   ├── app/
│   │   ├── App.tsx            # Page composition and fallback orchestration
│   │   ├── main.tsx           # React entry point
│   │   └── providers/
│   │       └── LocaleProvider.tsx
│   ├── animations/
│   │   ├── core/              # GSAP registration and motion configuration
│   │   ├── hooks/             # Scene, chapter, cinema, progress, QA hooks
│   │   └── scenes/reveals.ts  # Shared reveal/parallax/marquee helpers
│   ├── components/
│   │   ├── layout/            # Header, Footer, MobileMenu, ChapterRail, ScrollProgress
│   │   ├── motion/            # PointerFX
│   │   ├── three/             # Three.js scene components
│   │   └── ui/                # Brand, Button, Eyebrow, Icon, LanguageSelector,
│   │                          # Modal, Photo, SectionHeading
│   ├── data/
│   │   ├── site.ts            # Brand, Telegram and contact links
│   │   ├── navigation.ts      # Chapters and navigation items
│   │   ├── images.ts          # Image asset metadata/dimensions
│   │   ├── gallery.ts         # Gallery frames and category mapping
│   │   ├── stories.ts         # Story chapters
│   │   └── collaborations.ts  # Service media mapping
│   ├── hooks/                 # useBodyScrollLock, useFocusTrap, useMediaQuery
│   ├── i18n/
│   │   ├── config.ts
│   │   ├── types.ts
│   │   ├── dictionaries/      # 14 locale dictionaries
│   │   └── utils/             # copy.ts, fonts.ts
│   ├── sections/              # Hero, Lens, ExhibitionHall, Gallery, Categories,
│   │                          # Stories, Community, About, Collaborations,
│   │                          # Contact, Closing and section CSS
│   ├── styles/                # Global tokens, typography, motion, RTL, layout CSS
│   ├── types/                 # Shared TypeScript types
│   ├── utils/                 # format.ts, scroll.ts
│   ├── index.css              # Tailwind import and global stylesheet entry
│   └── vite-env.d.ts
├── test/
│   ├── example.test.ts        # Vitest smoke test
│   └── setup.ts               # Testing Library jest-dom setup
├── vite.config.ts             # Vite, React, Tailwind and build configuration
├── tsconfig.json
├── eslint.config.js
└── .mise.toml                 # Node.js 22 toolchain pin
```

## Installation and Setup

### Prerequisites

- Node.js 22 (pinned in `.mise.toml`)
- npm, using the repository's `package-lock.json`

### Install dependencies

```sh
npm install
```

## Environment Variables

No environment variables or `.env` file are required to run the project. The following optional variables are read by `vite.config.ts`:

| Variable     | Default                                 | Purpose                                                                           |
| ------------ | --------------------------------------- | --------------------------------------------------------------------------------- |
| `PORT`       | `8443`                                  | Port for the Vite dev server and preview server. The dev server uses strict port. |
| `HOST`       | `0.0.0.0`                               | Host interface for the Vite dev server and preview server.                        |
| `PUBLIC_URL` | `/folkframe/` in production, `/` in dev | Optional public base path override when deploying the built site under a subpath. |

For example:

```sh
PORT=5173 npm run dev
PUBLIC_URL=/folkframe npm run build
```

## Running Locally

Start the development server:

```sh
npm run dev
```

Then open `http://localhost:8443`. Locale and chapter deep links work directly, for example:

- `http://localhost:8443/?lang=fa#gallery`
- `http://localhost:8443/?lang=ru#stories`

To preview a production build:

```sh
npm run build
npm run preview
```

## Building

```sh
npm run build
```

The production build is written to `dist/` and defaults to the `/folkframe/` base path for GitHub Pages; the dev server uses `/`. Set `PUBLIC_URL` to override the production base path. By default, production builds are minified and do not emit sourcemaps. Running `npm run build -- --mode development` emits inline sourcemaps and disables minification, matching the `mode === "development"` behavior in `vite.config.ts`.

The build splits GSAP into a separate `motion` chunk and resolves the `@` import alias to `src/`.

## Deployment

Production builds default to the `/folkframe/` base path used by GitHub Pages. Keep `public/images/*.webp` and `public/favicon.png` as regular binary files (not Git LFS pointers). `npm run deploy` publishes `dist/` to the `gh-pages` branch including its `.gitattributes`, which prevents static assets from being converted to LFS pointers on the deployment branch:

```sh
npm install
npm run build
npm run deploy
```

## Testing and Validation

```sh
npm test              # Run the Vitest suite once
npm run test:watch    # Run Vitest in watch mode
npm run test:coverage # Run Vitest with coverage
npm run lint          # Run ESLint
npm run lint:fix      # Run ESLint with automatic fixes
npm run typecheck     # Run tsc --noEmit
npm run format:check  # Check formatting with oxfmt
npm run format        # Format files with oxfmt
npm run validate:content # Validate all 14 dictionaries and site links
npm run check         # lint + typecheck + format:check + validate:content + test
npm run check:all     # check + production build
```

The current test suite contains a smoke test in `test/example.test.ts`. `scripts/validate-content.mjs` checks that every locale dictionary has the expected keys, array lengths, required non-empty strings, title `~` markers, and that the configured Telegram links exist in `src/data/site.ts`.

## Development Notes

- **Images:** Image metadata is defined in `src/data/images.ts`; files live at `public/images/<src>.webp` as regular WebP files, not Git LFS pointers. Optional compact crops are supported for narrow viewports. Update dimensions when replacing images.
- **Gallery:** Frames are defined in `src/data/gallery.ts`; the order of `categories` and `titles` in every dictionary must match `CATEGORY_IDS`.
- **Copy and locales:** Add or update strings across all 14 dictionaries under `src/i18n/dictionaries` and keep `src/i18n/types.ts` in sync, then run `npm run validate:content`.
- **Typography:** Latin font families are loaded in `index.html`; script-specific fonts are declared in `src/i18n/utils/fonts.ts` and mapped in `src/styles/typography.css`.
- **Content status:** Bundled photography assets are stand-ins and some policy/community-statistic copy is placeholder content. Replace them with licensed photography and verified legal/community information before publication.
- **Indexing:** `index.html` includes a `noindex, nofollow` robots meta tag and `public/robots.txt` disallows crawling. Update both before making the site publicly indexable.
- **Design and motion reference:** See [FOLKFRAME-DESIGN.md](FOLKFRAME-DESIGN.md) for the visual system, scene motion specifications, and accessibility notes.
