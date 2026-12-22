---
name: "Maison Blanca — Editorial Mobile Commerce"
description: "An ultra-modern, editorial mobile-first fashion design system for Maison Blanca, blending luxury magazine warmth with fast TikTok-to-WhatsApp commerce."
---

## Overview

Maison Blanca is an inclusive Ivorian women's fashion house ("Pour toutes", sizes S to 4XL) selling long jumpsuits, maxi dresses, and two-piece sets in wax, bogolan, and tie-dye prints. Customers discover outfits on TikTok Lives and tap a link to land directly in a fast, no-install mobile web app that feels like a curated fashion editorial paired with the immediacy of a vertical video feed.

The customer storefront uses a warm, sun-drenched **Light Editorial** aesthetic—ivory surfaces, deep espresso typography, burgundy wine primary actions, terracotta print accents, and brushed gold details. The seller back-office studio uses a clean **white background, black text** mode (tokens `studio-*` in `globals.css`: `#f7f7f6` page, white `#ffffff` cards, `#111111` text and primary buttons, light grey `#e2e2df` lines; WhatsApp green, Live red and error red `#b3261e` kept for meaning). Bottom menus use thin outline icons (lucide, stroke 1.4, 1.9 when active) with the label underneath. Chosen by the client on 22/12/2026, replacing the soft black and white dark mode and the former Dark Espresso palette.

## Colors

The palette pairs BLANCA's signature **Wine Burgundy** (`#7A1E3A`) with warm **Ivory** (`#FFF8F6`) and **Deep Espresso** (`#221A16`) for high-contrast editorial legibility. **Terracotta** (`#A33D17`) echoes handcrafted bogolan and wax dyes, while **Warm Gold** (`#C9A45C`) references boutique display busts. Semantic **WhatsApp Green** and **Live Crimson** are reserved strictly for order dispatch and live broadcast indicators.

```yaml
colors:
  wine: "#7A1E3A"
  terracotta: "#C4552D"
  gold: "#C9A45C"
  on-gold: "#1E1612"
  whatsapp: "#157A3F"
  on-whatsapp: "#FFFFFF"
  live: "#C41E2E"
  on-live: "#FFFFFF"
  light:
    primary: "#5C0325"
    on-primary: "#FFFFFF"
    primary-container: "#7A1E3A"
    on-primary-container: "#FF8AA4"
    secondary: "#A33D17"
    on-secondary: "#FFFFFF"
    secondary-container: "#FC7F53"
    on-secondary-container: "#6C1E00"
    tertiary: "#3A2800"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#563D00"
    on-tertiary-container: "#CEA860"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FFF8F6"
    on-background: "#221A16"
    surface: "#FFF8F6"
    surface-dim: "#E7D7D0"
    surface-bright: "#FFF8F6"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#FFF1EB"
    surface-container: "#FBEAE3"
    surface-container-high: "#F6E5DE"
    surface-container-highest: "#F0DFD8"
    on-surface: "#221A16"
    surface-variant: "#F8DCDF"
    on-surface-variant: "#554245"
    outline: "#887175"
    outline-variant: "#DBC0C4"
    inverse-surface: "#382E2A"
    inverse-on-surface: "#FEEDE6"
    inverse-primary: "#FFB1C0"
  dark:
    primary: "#FFB1C0"
    on-primary: "#630929"
    primary-container: "#7A1E3A"
    on-primary-container: "#FF8AA4"
    secondary: "#FFB59D"
    on-secondary: "#5D1900"
    secondary-container: "#832600"
    on-secondary-container: "#FF9B7A"
    tertiary: "#E8C176"
    on-tertiary: "#412D00"
    tertiary-container: "#563D00"
    on-tertiary-container: "#CEA860"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#19120E"
    on-background: "#F0DFD8"
    surface: "#19120E"
    surface-dim: "#19120E"
    surface-bright: "#413732"
    surface-container-lowest: "#140D09"
    surface-container-low: "#221A16"
    surface-container: "#261E1A"
    surface-container-high: "#312824"
    surface-container-highest: "#3C332E"
    on-surface: "#F0DFD8"
    surface-variant: "#554245"
    on-surface-variant: "#DBC0C4"
    outline: "#A38B8E"
    outline-variant: "#554245"
    inverse-surface: "#F0DFD8"
    inverse-on-surface: "#382E2A"
    inverse-primary: "#A03B56"
```

## Typography

**Playfair Display** brings high-contrast couture serif elegance to collection titles, product names, and editorial hero callouts. **Raleway** handles all functional UI, prices, size pills, and form labels with clean geometric clarity, while **Spline Sans Mono** anchors live codes (`R12`), order numbers (`#A1023`), and reservation timers (`14:32`) with tabular precision.

```yaml
typography:
  display-lg:
    fontFamily: "Playfair Display"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Playfair Display"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Playfair Display"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.2px
  headline-md:
    fontFamily: "Playfair Display"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Raleway"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Raleway"
    fontSize: 15px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0.1px
  body-lg:
    fontFamily: "Raleway"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0.1px
  body-md:
    fontFamily: "Raleway"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0.15px
  label-lg:
    fontFamily: "Raleway"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0.2px
  label-md:
    fontFamily: "Raleway"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.3px
  label-sm:
    fontFamily: "Raleway"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.4px
  mono-md:
    fontFamily: "Spline Sans Mono"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0.4px
  mono-sm:
    fontFamily: "Spline Sans Mono"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.5px
```

## Layout & Spacing

Mobile-first **Fluid Grid** targeting `390px` viewports with `16px` horizontal page margins and a `4px` base unit (`8px`, `12px`, `16px`, `24px`, `32px`). Product discovery uses a 2-column masonry-inspired grid with `12px` gutters; full-screen Live feeds and editorial heroes run edge-to-edge (`0px` outer margin) with generous `20px` internal safe padding. Sticky bottom action bars reserve `88px` of bottom scroll clearance.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 32px
  page-margin: 16px
```

## Elevation & Depth

Hierarchy relies on **Tonal Surface Layering** (`surface` → `surface-container-low` → `surface-container`) paired with **Glassmorphism** (`backdrop-blur-md` with translucent surface fills) for sticky top headers, floating TikTok badges, and bottom checkout bars. Hairline borders use `outline-variant` at low opacity rather than heavy drop shadows. Over full-bleed photography, a bottom-up espresso scrim ensures effortless text legibility.

## Shapes

Generous, tactile curves define the brand's warmth: `24px` (`xl`) for editorial hero cards, product look cards, and studio containers; `16px` (`lg`) for secondary cards and video thumbnails; `12px` (`md`) for form inputs and thumbnails; and `9999px` (`full`) for category chips, size pills, model avatars, and primary CTAs.

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion feels fluid and editorial—never jittery. Taps on size pills, model avatars, and heart icons respond within `120ms`. Full-screen Live snap transitions and drawer reveals decelerate smoothly over `280ms`. Pulsing is strictly reserved for the active `LIVE` broadcast indicator; shimmer loading is used only on AI try-on generation placeholders. Respect `prefers-reduced-motion` and animate only `transform` and `opacity`.

Immersive layer (added 22/12/2026, CSS 3D only, no WebGL, so it stays smooth on entry-level Android):
- **Opening (`Splash`)**: once per visit, a ring of wax/bogolan fabric panels spins in 3D and flies toward the camera, then the BLANCA letters flip up in relief (2.7 s, tap to skip).
- **Page transitions (`PageTransition` + `<ViewTransition>`)**: links tagged `nav-forward` turn the page in 3D to the left, `nav-back` to the right; bottom tabs use a recede/rise crossfade. The bottom bar is anchored (`bottom-nav`).
- **Hero tilt (`useTilt`)**: the Live card follows the phone's gyroscope (Android) or the mouse, ±7°.
- **Order sending (`OrderSending`)**: full-screen 3D Maison Blanca shopping bag; cart outfits drop into it one by one, then a green scalloped seal pops. The pre-opened WhatsApp tab shows a branded waiting screen.
- **Loading (`BrandLoader`, `studio/loading.tsx`)**: a 3D spinning "B" coin with shimmering card skeletons.
- **Errors**: `not-found.tsx` and `(boutique)/error.tsx` show a swinging 3D empty hanger ("Cette tenue s'est envolée"); `global-error.tsx` and `studio/error.tsx` keep the brand look.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 280ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

All UI copy is written in warm, natural **Ivorian-friendly French**—confident, welcoming, and direct ("Pour toutes", "Complète ton look", "BLANCA te répond sur WhatsApp").

- **Capitalisation:** Sentence case across headings, buttons, and chips; uppercase reserved only for short mono badges (`LIVE`, `R12`, `S–4XL`).
- **Numbers & Currency:** Always format prices with a space thousand-separator followed by `FCFA` (e.g., `14 000 FCFA`) using `tabular-nums`. Phone numbers use `+225` Ivory Coast formatting.
- **Action Labels:** Verb-first, outcome-clear labels (`Ajouter au panier`, `Voir la vidéo sur TikTok`, `Envoyer ma commande sur WhatsApp`).
- **Trust & Scarcity:** Keep stock signals factual (`Pièce unique`, `Plus que 2`, `Réservé pour toi 14:32`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
