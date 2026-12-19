# Asian Taste

Landing page for **Asian Taste**, a Japanese restaurant concept in Maarif, Casablanca. I first built it during my PFE internship at Think Group Agency (2024) with create-react-app. This version is a full redesign of the same project: new look, light and dark themes, English and French, and scroll animations.

> **Demo site.** This is a portfolio project, not a real restaurant. The phone numbers and email are placeholders, the map only shows the area, and the prices are examples. The page says so in the header badge and the footer.

**Live:** https://asian-taste-one.vercel.app/

| Dark | Light | Mobile |
|---|---|---|
| ![Desktop, dark theme](docs/desktop-dark.webp) | ![Desktop, light theme](docs/desktop-light.webp) | ![Mobile, dark theme](docs/mobile-dark.webp) |

## Stack

- React 19 and Vite (migrated from create-react-app)
- Tailwind CSS 4, with the colour tokens in `src/index.css` (`@theme`) and no hard-coded colours in components
- GSAP with ScrollTrigger, and Lenis for smooth scroll
- Three.js for the scroll-driven 3D sushi roll (loaded in its own chunk, after the page is idle)
- Vitest and React Testing Library

## Features

- **A sushi roll made as you scroll** (Three.js). The page has four empty slots, and one roll travels between them, one step of the recipe in each: ingredients hover over nori and rice on a bamboo mat in the hero, sesame falls and the mat rolls the maki in the story, a knife cuts six pieces that turn to show their centre in "From the counter", and the pieces are plated with wasabi, ginger and chopsticks in "Ready to taste?". The sheet is really rolled (its vertices are curled every frame), the roll follows the mouse, and it shrinks away between slots. The food uses studio lighting with soft reflections (ACES tone mapping and a room environment map) and procedural textures: rice grains with a bump map, nori fibres, salmon with fat lines, wood grain on the board and mat, and each piece is cut slightly differently. When the 3D is off, the slots show the food photos instead.
- **Sakura petals** drift across the whole page in the site colours (lacquer red, gold and blossom pink), semi-transparent, and react a little to scrolling. Fewer petals on phones.
- **Hero** with layered parallax (bowl, lacquer disc, gold rings), a steam effect and a staggered title intro
- **Story** section with the restaurant's text and three highlights
- **Signature menu** with a category filter. On desktop the section pins and the cards scroll sideways as you scroll down. On mobile it is a swipeable row.
- **Visit** section with opening hours, the area, placeholder contact details, map and a contact form (Formspree)
- **Light and dark themes**, saved in the browser and set before the first paint
- **English and French**, saved in the browser
- Magnetic buttons and card tilt on desktop (fine pointer only)
- `prefers-reduced-motion` turns smooth scroll, parallax, reveals and the 3D scene off (the 3D scene is also skipped with data saver or without WebGL)

## Accessibility

Skip link, visible focus ring, keyboard-reachable menu track and controls, labelled form fields, `aria-pressed` on toggles, and colour contrast checked in both themes (AA).

## Lighthouse (mobile, local build)

Measured locally on the production build (`vite preview`) with Lighthouse 12, mobile emulation. The "before" column is the original create-react-app build from the `main` branch, measured the same way.

| | Before (CRA) | After |
|---|---|---|
| Performance | 75 | 92–95 |
| Accessibility | 82 | 100 |
| Best practices | 96 | 100 |
| SEO | 100 | 100 |
| Largest Contentful Paint | 13.9 s | 3.0–3.3 s |
| Total page weight | 3,442 KiB | 733 KiB |

The Google Maps embed was blocked in the test environment, so a real visit loads a bit more. On phones the 3D scene only starts after the first touch or scroll, so it is not part of the mobile score; it adds about 145 KiB (gzip) when it loads.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # unit tests
npm run build    # production build in /build
```

## Project structure

```
src/
  components/layout/    Header, Footer
  components/sections/  Hero, Story, Craft, Menu, DishCard, Closing, Visit, ContactForm
  components/ui/        Button, Kicker, Wordmark, ThemeToggle, LanguageSwitch
  context/              theme and language providers
  data/                 menu and contact details
  i18n/                 en.js, fr.js
  motion/               smooth scroll, parallax, reveals, pinned menu
  three/                3D sushi roll scene and its textures
public/images/          optimised WebP photos
```

## Note on content

The text, dishes and opening hours come from the original internship project. The restaurant details are not real: the phone numbers and email are placeholders, and the map shows the Maarif area only.

Prices are demo prices. The original data listed every dish at 90 DH, so they were replaced with prices in line with sushi menus in Casablanca (December 2026), for example California 8 pcs at 75 DH and a 12-piece sashimi platter at 165 DH.

Short version for a portfolio: *Lighthouse mobile (local build): performance 92–95, accessibility 100.* These numbers come from a local production build, and on phones the 3D only loads after the first scroll, so it is not in the score. They should be replaced with a run on the live URL.
