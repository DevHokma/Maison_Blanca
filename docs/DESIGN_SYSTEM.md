---
name: "Maison Blanca, boutique mobile"
description: "Design system de la boutique Maison Blanca : fond blanc, encre noire, une seule couleur de marque (bordeaux), Archivo en largeur variable."
---

## Overview

Maison Blanca is an inclusive Ivorian women's fashion house ("Pour toutes", sizes S to 4XL) selling long jumpsuits, maxi dresses, and two-piece sets in wax, bogolan, and tie-dye prints. Customers discover outfits on TikTok Lives and tap a link to land directly in a fast, no-install mobile web app.

**Direction since 22/12/2026 (branch `feat/refonte-design`)**: the client asked to remove everything that makes the app look generated ("vibe codé"): outlined cards, ornamental serif plus gold, uppercase tracked labels, "A · B" strings, mono labels, decorative glows and staggered fade-ups. The reference is a clean black-and-white grotesk checkout (video 2). The new rules:

- **The fabrics are the colour.** The UI is white, grey and ink so the wax, bogolan and tie-dye prints carry the page.
- **One brand accent.** Wine `#6b0f2e` only signals something: unique piece, low stock, current tracking step, favourite, cart count. WhatsApp green only on WhatsApp actions. Live red only on the live dot.
- **Filled shapes, no outlines.** Blocks are `bg-surface` grey fills with large radii; buttons are black pills; selected states use ink (`bg-espresso`) or a 2px ink ring.
- **One typeface, two widths.** Archivo everywhere; titles and the BLANCA wordmark use its wide axis (`font-stretch` 118 to 125%) and heavy weights.
- **Restrained motion.** Three orchestrated moments (opening, page turn, order bag) plus feedback that answers a tap. No looping decoration.

The seller Studio keeps its white background, black text mode (tokens `studio-*` in `globals.css`) and inherits Archivo automatically.

## Logo

The brand is a lockup, not typed text (`src/components/BrandLogo.tsx`, vector paths in `brand-paths.ts`, generated once from Archivo Black at width 125 with opentype.js so it renders the same everywhere):

- **Monogram**: a "B" built from a stem and two wax "eyes" (concentric circles, the signature motif of the prints): wine body, white ring, gold centre. On dark or wine backgrounds it turns white with wine rings (`tone="light"`).
- **Horizontal** (headers): monogram, then "Maison" small and muted above a heavy, wide BLANCA.
- **Stacked** (opening, bag, error pages): monogram centred above "Maison" and BLANCA.
- App icons (`src/app/icon.svg`, `apple-icon.png`, `favicon.ico`) use the white monogram on a wine tile. Share images embed the horizontal logo.

## Colors

```yaml
colors:
  ivory: "#ffffff"          # page background (name kept for compatibility)
  espresso: "#1b1612"       # ink: text, primary buttons, selected states
  espresso-deep: "#120e0b"
  surface-low: "#f7f5f3"
  surface: "#f2f0ed"        # filled blocks, inputs, secondary buttons
  surface-high: "#ebe8e4"
  surface-highest: "#e3dfda"
  muted: "#6f6862"          # secondary text
  outline: "#9d958e"
  outline-soft: "#e6e2dd"   # hairline dividers inside a block only
  wine: "#6b0f2e"           # single brand accent, used for meaning
  wine-soft: "#f3e3e8"      # tinted pill background (e.g. reservation)
  gold: "#c9a45c"           # only inside the wax art (splash panels, prints)
  whatsapp: "#157a3f"
  live: "#d7263d"
```

## Typography

**Archivo** (variable, `wdth` 62 to 125) loaded with `next/font/google` (`--font-archivo`). `font-serif`, `font-sans` and `font-mono` all map to it so older class names keep working:

- `.font-serif`: titles, `font-stretch: 118%`, weight 700 to 800, tracking -0.015em.
- `.wordmark`: BLANCA, `font-stretch: 125%`, weight 800. "Maison" sits before it, small and muted, on the same baseline.
- body: `font-stretch: 100%`, 15px, weight 400 to 600.
- `.tabular`: prices, codes, order numbers (tabular figures, no monospace face).

Share images (`src/lib/og.tsx`) use static Archivo WOFF files in `src/assets/fonts/` (expanded 800 and regular 500). The receipt image (`receipt-image.ts`) draws with Archivo through the canvas.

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

Hierarchy comes from tonal fills (white page, `surface` blocks, `surface-high` for nested parts), not from borders or shadows. Only floating elements get a soft shadow: the bottom bar, the product buy bar and sheets. Translucent white (`bg-white/90` with blur) is used for buttons over photos and the sticky bars. Over full-bleed photography, a bottom-up ink scrim keeps text legible.

## Shapes

Radii follow hierarchy: `28px` for the hero and the buy bar, `20 to 24px` for photo cards and blocks, `14 to 16px` for inputs and size tiles, `9999px` for buttons, chips and avatars. Cards never get an outline.

## Motion & Micro-interaction

Motion feels fluid and editorial—never jittery. Taps on size pills, model avatars, and heart icons respond within `120ms`. Full-screen Live snap transitions and drawer reveals decelerate smoothly over `280ms`. Pulsing is strictly reserved for the active live indicator; shimmer is only used on loading skeletons. No staggered fade-up on lists, no rotating glows, no confetti, no grain overlay. Respect `prefers-reduced-motion` and animate only `transform` and `opacity`.

Immersive layer (added 22/12/2026, CSS 3D only, no WebGL, so it stays smooth on entry-level Android):
- **Opening (`Splash`)**: once per visit, the camera pushes in 3D through floating wax ribbons (`public/brand/ouverture.webp`, generated with Higgsfield, 64 KB), then the monogram builds itself (stem rises, the two wax eyes bloom, rings draw, gold dots pop) and the BLANCA letters rise one by one (3 s, tap to skip).
- **Add to cart (`BagDrop`)**: a real 3D-rendered paper bag (`public/brand/sac.webp`, generated with Higgsfield, cut out, 17 KB) rises with the logo printed on it; the outfit spins in 3D above it and drops inside, passing behind the front panel (the image is drawn twice, the front copy clipped at the rim); the bag takes the weight, shows "Dans ton sac", then flies to the cart icon.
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

All UI copy is written in warm, natural **Ivorian-friendly French**—confident, welcoming, and direct ("Pour toutes", "Va bien avec", "BLANCA te répond sur WhatsApp").

- **Capitalisation:** Sentence case everywhere, no tracked uppercase labels. Live codes keep their own form (`R12`).
- **Separators:** write sentences or use commas (`Taille M, code R12`), never `A · B` strings.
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
