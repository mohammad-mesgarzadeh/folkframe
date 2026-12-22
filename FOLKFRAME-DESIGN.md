# FolkFrame exhibition handoff

The Make preview is the interactive reference. It runs in the existing React/Vite project; no backend or account is needed. Images are generated stand-ins, not a record of real people, places, or projects. Replace with licensed editorial photography before publication and replace the marked legal and community-statistics placeholders with verified material.

## Suggested Figma pages

| Page | Contents |
| --- | --- |
| 01 — Brand Identity | Wordmark and viewfinder mark; tagline; sample exhibition cover and visual tone |
| 02 — Design System | Ink `#080808`, panel `#111111`, paper `#F2F0EA`, accent `#D9BB8D`, muted `#B1ABA2`, line `#34312E`; 4px spacing base; display, body, and mono roles |
| 03 — Components | CTA (filled/outline), language disclosure, mobile nav, chapter index, exhibit frame, filter, story picker, lightbox and legal dialog |
| 04 — Desktop Experience | English at 1440 and 1280; align reading column, sticky scene, and margins to viewport |
| 05 — Mobile Experience | English at 390 and tablet at 768; natural chapter flow, touch-scroll gallery, wrapping actions |
| 06 — RTL Experience | Persian desktop and mobile, with logical Start/End layout and native font; Arabic uses the same directional structure |
| 07 — Multilingual Components | 14 native language names; Persian and Russian title/menu examples; check text expansion and wrap |
| 08 — Motion & Scroll Specifications | Interaction table below; include static reduced-motion states |

Live examples: `/?lang=en`, `/?lang=fa`, `/?lang=ru`. Add `#gallery`, `#stories`, or any chapter anchor to share a specific chapter in that language. Latin uses Bodoni Moda and DM Sans; Russian uses Manrope; Persian uses Vazirmatn; Arabic, Devanagari and CJK use script-specific Noto families. Components use logical inline spacing; photography is never mirrored.

## Motion and scroll specifications

| Scene | Mode and trigger | Initial → final, duration or range and easing | Mobile / reduced motion |
| --- | --- | --- | --- |
| Opening photograph | Load and scroll | CSS settles the initial 1.07 crop in 2.6s. ScrollTrigger then maps opening progress to 1–1.18 scale, 0–9% image travel, independent title lift, and .05–.65 overlay. | Compact art-directed crop / static |
| Hero lettering | Load | First line and italic counterline unclasp a 38% bottom mask, rise and fade in with a stagger; supporting copy and actions follow. | Same hierarchy / visible immediately |
| Coastline | Scroll-linked | Wide inset photograph scales 1.13–1.02 and drifts –3% to +2%; a 5–6% inset opens before the scene reaches 28% of the viewport. | Natural flow / static |
| Exhibition | Scroll-linked and interactive | From stage top at 68px until its bottom releases, progress maps to the native rail offset, with alternating image depth. Filtering removes the pin; focus, touch, arrows, Home and End can operate the rail. | Native horizontal snap; no vertical pin below 1024×700 or with reduced motion |
| Beyond the Image | Scroll-linked and interactive | Sticky sequence divides scroll into three beats; each uses a different crop, 700ms mask/crossfade, independent 550ms title reveal, and a progressive zoom. Buttons override automatic selection until leaving the scene. | Numbered controls and normal flow / instant changes |
| Community | Scroll-linked | Three interleaved crops move at different rates and unfold as the section enters. | Same natural flow / static |
| About | Scroll-linked | Paper interlude uses counter-moving wave and architectural crops; image base begins slightly inset. | Stack content and image plate / static |
| Collaborations and contact | Scroll-linked | Architecture crop and typography move independently, leading to a quieter contact intertitle. | Natural flow / static |
| Closing | Scroll-linked | Full-bleed coast drifts and opens in scale while a darkening overlay dissolves into the oversized footer wordmark. | Compact art-directed crop / static |
| Navigation and dialogs | Scroll and interactive | Header becomes solid after 26px; progress is measured to the end of the page. Native dialogs trap focus, close with Escape and restore the trigger. | Mobile disclosure; progress remains readable without transition |

GSAP owns reusable scroll mappings. CSS owns layout, sticky stages, interaction styling and finite entrance effects. The effect contexts revert on rebuild; gallery and story drivers dispose of local triggers; and dimension observers disconnect on cleanup.
