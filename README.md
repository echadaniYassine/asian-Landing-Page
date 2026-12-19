# Asian Taste

Landing page for **Asian Taste**, a Japanese restaurant in Maarif, Casablanca. I first built it during my PFE internship at Think Group Agency (2024) with create-react-app. This version is a full redesign of the same project: new look, light and dark themes, English and French, and scroll animations.

**Live:** https://asian-taste-one.vercel.app/

| Dark | Light | Mobile |
|---|---|---|
| ![Desktop, dark theme](docs/desktop-dark.webp) | ![Desktop, light theme](docs/desktop-light.webp) | ![Mobile, dark theme](docs/mobile-dark.webp) |

## Stack

- React 19 and Vite (migrated from create-react-app)
- Tailwind CSS 4, with the colour tokens in `src/index.css` (`@theme`) and no hard-coded colours in components
- GSAP with ScrollTrigger, and Lenis for smooth scroll
- Three.js for the 3D scene behind the whole page (loaded in its own chunk, after the page is idle)
- Vitest and React Testing Library

## Features

- **3D sushi turntable** behind the whole site: maki, nigiri, edamame, chopsticks and pickled ginger turning slowly in a field of sesame seeds, with warm lantern light. The camera moves to a new shot for each section as you scroll, eases toward the mouse, and follows the light and dark theme. Each food type is one instanced mesh, items shrink away when the camera gets close so they don't cover the text, and it pauses when the tab is hidden. On phones it uses fewer items and starts after the first touch or scroll.
- **Hero** with layered parallax (bowl, lacquer disc, gold rings), a steam effect and a staggered title intro
- **Story** section with the restaurant's text and three highlights
- **Signature menu** with a category filter. On desktop the section pins and the cards scroll sideways as you scroll down. On mobile it is a swipeable row.
- **Visit** section with opening hours, address, phone numbers, map and a contact form (Formspree)
- **Light and dark themes**, saved in the browser and set before the first paint
- **English and French**, saved in the browser
- Magnetic buttons and card tilt on desktop (fine pointer only)
- `prefers-reduced-motion` turns smooth scroll, parallax, reveals and the 3D scene off (the 3D scene is also skipped with data saver or without WebGL)

## Accessibility

Skip link, visible focus ring, keyboard-reachable menu track and controls, labelled form fields, `aria-pressed` on toggles, and colour contrast checked in both themes (AA).

## Lighthouse (mobile)

Measured locally on the production build (`vite preview`) with Lighthouse 12, mobile emulation. The "before" column is the original create-react-app build from the `main` branch, measured the same way.

| | Before (CRA) | After |
|---|---|---|
| Performance | 75 | 94–95 |
| Accessibility | 82 | 100 |
| Best practices | 96 | 100 |
| SEO | 100 | 100 |
| Largest Contentful Paint | 13.9 s | 3.0 s |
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
  components/sections/  Hero, Story, Menu, DishCard, Visit, ContactForm
  components/ui/        Button, Kicker, Wordmark, ThemeToggle, LanguageSwitch
  context/              theme and language providers
  data/                 menu and contact details
  i18n/                 en.js, fr.js
  motion/               smooth scroll, parallax, reveals, pinned menu
  three/                3D sushi scene and its textures
public/images/          optimised WebP photos
```

## Note on content

The text, dishes, opening hours, address and contact details come from the original site. Every dish was listed at 90 DH in the original data, and that price is kept until the real prices are confirmed.
