@AGENTS.md

# BLANCA Collection : règles du projet

Boutique web mobile (sans installation) pour BLANCA Collection, marque ivoirienne de vêtements femme vendus en live TikTok et commandés sur WhatsApp. Client final : la vendeuse (Studio) et ses clientes (boutique). Projet mené par HokmaLabs.

Lire avant de coder : `docs/CADRAGE.md` (le quoi et le pourquoi), `docs/ARCHITECTURE.md` (le comment), `docs/ROADMAP.md` (l'ordre), `docs/DESIGN_SYSTEM.md` (le style). Maquettes de référence : `design/stitch/*/code.html`.

## Communication
- Répondre en **français**, clairement, sans jargon inutile.
- Le développeur travaille sous **Windows 11** : donner les commandes en **PowerShell**.

## Règles techniques
- Next.js 16 (App Router, `cacheComponents: true`) : les API ont changé, lire `node_modules/next/dist/docs/` avant d'utiliser une API Next.js.
- Avec Cache Components, pas de `Date.now()`, `new Date()`, `Math.random()` ni `useSearchParams()` pendant le rendu sans `<Suspense>` : les mettre dans un effet, un gestionnaire d'évènement ou un module utilitaire.
- Tailwind v4 : les tokens de couleur et de police sont dans `src/app/globals.css` (`@theme`). Ne pas inventer de couleurs hors du design system.
- Animations : `motion/react` + `<ViewTransition>` de React. Animer seulement `transform`, `opacity` et `filter`. Respecter `prefers-reduced-motion` (déjà géré par `Providers`).
- Mobile d'abord (390 px). Tester sur téléphone Android d'entrée de gamme : pas d'effet lourd, images WebP/AVIF.
- Textes de l'interface en français ivoirien chaleureux, prix au format `14 000 FCFA` (utiliser `fcfa()` de `src/lib/format.ts`).
- Pas de vidéo hébergée dans l'app : on met un lien vers la vidéo TikTok.
- Secrets uniquement dans `.env.local` (jamais commité).

## Vérifier avant de dire « terminé »
```powershell
npm run lint
npx tsc --noEmit
npm run build
```
Puis ouvrir les écrans touchés dans le navigateur en largeur mobile (390 px).

## Git
- Une branche par fonctionnalité (`feat/studio`, `feat/supabase`…), messages de commit en français.
- Ne pas pousser sur `main` sans que le développeur l'ait validé.
