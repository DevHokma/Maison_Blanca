# Feuille de route

## ✅ Phase 0 : Boutique client (fait)
Accueil, Live du jour, fiche produit, panier + envoi WhatsApp, confirmation, mes commandes (local), guide des tailles, animations. Données de démonstration.

## ✅ Phase 0 bis : infos vendeuse (fait, branche `feat/infos-vendeuse`)
Numéro WhatsApp, zones et frais de livraison, paiement à la livraison, pas de retour/remboursement, suppression du compte client. Prototype validé par la vendeuse.

## Phase 1 : Finitions boutique
- [ ] Corriger les petits défauts visuels relevés en test mobile réel.
- [ ] Recherche texte (nom, motif, code).
- [x] Carte d'aperçu WhatsApp/TikTok (Open Graph : `app/opengraph-image.tsx` et une image par tenue, photo convertie en PNG avec sharp, sinon motif wax).
- [x] Page `/confidentialite` (loi 2013-450, ARTCI) avec bouton « Effacer mes données de ce téléphone ».
- [ ] PWA : manifeste, icônes, catalogue consultable hors connexion.
- [ ] Bannière « Prochain live » avec rappel.
- [ ] Alerte « Préviens-moi au réassort ».

## Phase 2 : Supabase
- [x] Schéma + RLS : `supabase/migrations/20261216000000_init.sql` (à exécuter dans le SQL Editor).
- [x] Clients Supabase (`src/lib/supabase/`) : navigateur (publishable), serveur public (lecture du catalogue), admin (secret, `server-only`).
- [x] Seed des 8 tenues de démo + live en cours + prochain live : `npx tsx scripts/seed.ts` (données dans `scripts/seed-data.ts`).
- [x] Catalogue lu depuis Supabase (`src/lib/catalog-server.ts`, `"use cache"` + `cacheTag("catalog")`), transmis aux composants par `useCatalog()`. Mêmes types.
- [x] Server Action `placeOrder` (`src/lib/order-actions.ts`) → `place_order()` avant l'envoi WhatsApp ; message clair en cas de rupture ; `updateTag("catalog")` après la commande.
- [x] Page `/suivi/[token]` : statut, étapes animées, récapitulatif, bouton WhatsApp. Lien ajouté au message et dans « Mes commandes » (statuts rafraîchis).
- [x] Retrouver une commande (`/suivi`) : numéro + 4 derniers chiffres du téléphone.
- [x] Zones de livraison lues depuis `delivery_zones` (panier) et réglables dans le Studio (`/studio/reglages`).
- [ ] « Autres motifs » (`variants`) : pas encore de colonne en base, la section est masquée.
- [x] Limite d'essais (`rate_limit_hit`) : « Retrouver ma commande » 10 par appareil et 5 par numéro en 15 min ; commandes 8 par appareil en 10 min.
- [x] Invalider le cache (`updateTag("catalog")`) depuis les actions du Studio (live, annulation).
- [ ] Réservations des pièces uniques côté serveur (expiration 15 min).
- ~~Auth cliente~~ : abandonnée (16/12/2026).

## Phase 3 : Studio vendeuse (`/studio`)
Maquettes : `design/stitch/studio_nouvelle_tenue`, `design/stitch/studio_tableau_de_bord`.
- [x] Connexion vendeuse : téléphone + PIN 6 chiffres, blocage après 5 essais, PIN provisoire puis choix du sien (`/studio/nouveau-pin`).
- [x] Portail super admin `/studio/admin` : créer les vendeuses, envoyer le code par WhatsApp, nouveau code, bloquer/débloquer. Premier compte : `npx tsx scripts/create-admin.ts <tél> "Nom"`.
- [ ] Multi-boutiques (autres vendeuses) : quand un 2e client arrive.
- [x] Tableau de bord : Mode Live, stats du jour, commandes et statuts, WhatsApp vers la cliente, annulation avec remise en stock (`cancel_order`).
- [ ] Notifications temps réel des nouvelles commandes (Supabase Realtime) : aujourd'hui rechargement toutes les 20 s.
- [x] Tenues (`/studio/tenues`) : liste avec recherche et filtres, ajout/modification, stock par taille, code live unique, lien TikTok, pièce unique, nouveauté, brouillon/publiée, dans le live, suppression.
- [x] App installable « BLANCA Studio » (PWA, portée /studio) + connexion automatique au 6e chiffre du code.
- [x] Réglages (`/studio/reglages`) : communes et frais de livraison (ajout, pause, suppression), catégories créées par la vendeuse (« + Autre » dans la fiche tenue).
- [x] Alerte nouvelle commande dans le Studio : carillon (Web Audio), vibration, bannière et compteur dans le titre ; bouton cloche pour couper le son.
- [x] Reçu de commande : image créée sur le téléphone (partage WhatsApp) ou reçu en texte envoyé à la cliente.
- [x] Mannequins : 4 mannequins photoréalistes, une par morphologie (`public/mannequins/`).
- [x] Photos : caméra ou galerie, réduites en WebP 1600 px sur le téléphone, 8 max, photo principale au choix. Affichées en boutique tant qu'il n'y a pas de photo IA.
- [ ] Extraire une image d'une vidéo.
- [ ] Choisir les couleurs de remplacement (aujourd'hui : selon le motif).

## Phase 4 : IA d'essayage
- [x] Choix du modèle : Gemini « Nano Banana 3 » (essai concluant sur une robe wax portée par la grande taille).
- [ ] Valider sur 5 vraies tenues de Blanca (wax, boubou, drapé, ensemble, jupe).
- [x] Intégration : « Habiller les 4 mannequins » dans la fiche tenue, proposition → garder / refaire / retirer.
- [ ] Activer la passerelle IA dans le compte Vercel de Maison Blanca.
- [ ] Optimisation des images (WebP/AVIF, tailles responsives).

## Phase 5 : Mise en ligne
- [ ] Vercel + domaine, variables d'environnement.
- [ ] Message d'accueil WhatsApp Business avec le lien.
- [ ] Test avec la cliente pendant un vrai live.
