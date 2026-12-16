# Prompt de reprise pour Claude Code (VS Code)

À coller dans Claude Code, dossier `blanca-collection` ouvert.

---

Tu reprends le projet BLANCA Collection. Lis d'abord `CLAUDE.md`, puis `docs/CADRAGE.md`, `docs/ARCHITECTURE.md`, `docs/ROADMAP.md` et `docs/DESIGN_SYSTEM.md`. Réponds en français, commandes en PowerShell.

**État** : la boutique client est faite (données de démo dans `src/lib/catalog.ts`). La branche `feat/infos-vendeuse` contient les vraies infos de la vendeuse (WhatsApp, zones de livraison, paiement à la livraison, pas de compte client). Le schéma Supabase est prêt et testé : `supabase/migrations/20261216000000_init.sql`. Je l'ai exécuté dans le SQL Editor et rempli `.env.local` (voir `.env.example`).

**Objectif : la Phase 2 de `docs/ROADMAP.md`**, dans cet ordre, sur une branche `feat/supabase` partie de `feat/infos-vendeuse` :
1. Installer `@supabase/supabase-js` et `@supabase/ssr`. Créer `src/lib/supabase/` : client navigateur (clé publishable) et client serveur admin (clé secrète, fichier marqué `import "server-only"`). Lire la doc Next.js 16 dans `node_modules/next/dist/docs/` avant d'écrire du code serveur (Cache Components, Server Actions).
2. Script de seed (`scripts/seed.ts`, lancé avec `npx tsx`) qui importe les 8 tenues de `catalog.ts` dans `products` et `product_stock`, avec `published = true`.
3. Remplacer les lectures de `catalog.ts` par Supabase en gardant les mêmes types `Product`, avec le cache Next.js (`"use cache"`, `cacheTag`, invalidation quand la vendeuse modifie).
4. Server Action `placeOrder` qui appelle la fonction SQL `place_order()` (clé secrète) avant d'ouvrir WhatsApp. Gérer la rupture de stock avec un message clair. Le numéro de commande vient de la base (`A1001`…). `src/lib/order-id.ts` ne sert plus.
5. Page `/suivi/[token]` : lecture serveur par `tracking_token`, étapes animées (Envoyée → Confirmée → En route → Livrée, depuis `order_events`), récapitulatif, rappel paiement et règle « pas de retour » (`src/lib/shop-info.ts`), bouton WhatsApp. Ajouter le lien `NEXT_PUBLIC_SITE_URL/suivi/<token>` dans le message WhatsApp (`src/lib/whatsapp.ts`) et dans « Mes commandes ».
6. Formulaire « Retrouver ma commande » : numéro + 4 derniers chiffres du téléphone, côté serveur.

Tu peux créer des sous-agents si c'est utile : un pour la couche données (étapes 1 à 3), un pour la commande et le suivi (4 à 6), un relecteur sécurité qui vérifie qu'aucune clé secrète ne part au navigateur et que le public ne peut lire aucune commande.

**Règles** : ne jamais mettre de secret dans le code ni dans Git. Garder le design et les animations actuels (tokens de `globals.css`). Avant de dire « terminé » : `npm run lint`, `npx tsc --noEmit`, `npm run build`, puis tester le parcours complet en 390 px. Commits en français. Ne pas pousser sur `main` sans mon accord.
