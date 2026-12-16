# Feuille de route

## ✅ Phase 0 : Boutique client (fait)
Accueil, Live du jour, fiche produit, panier + envoi WhatsApp, confirmation, mes commandes (local), guide des tailles, animations. Données de démonstration.

## ✅ Phase 0 bis : infos vendeuse (fait, branche `feat/infos-vendeuse`)
Numéro WhatsApp, zones et frais de livraison, paiement à la livraison, pas de retour/remboursement, suppression du compte client. Prototype validé par la vendeuse.

## Phase 1 : Finitions boutique
- [ ] Corriger les petits défauts visuels relevés en test mobile réel.
- [ ] Recherche texte (nom, motif, code).
- [ ] Carte d'aperçu WhatsApp/TikTok (Open Graph image par produit).
- [ ] PWA : manifeste, icônes, catalogue consultable hors connexion.
- [ ] Bannière « Prochain live » avec rappel.
- [ ] Alerte « Préviens-moi au réassort ».

## Phase 2 : Supabase
- [x] Schéma + RLS : `supabase/migrations/20261216000000_init.sql` (à exécuter dans le SQL Editor).
- [ ] Clients Supabase (`@supabase/ssr`) : navigateur (publishable), serveur (secret, `server-only`).
- [ ] Script d'import des 8 tenues de démo de `catalog.ts` dans la base (seed).
- [ ] Remplacer `catalog.ts` par des lectures Supabase (avec cache Next.js, même types).
- [ ] Server Action `placeOrder` → `place_order()` avant l'envoi WhatsApp ; gérer « rupture ».
- [ ] Page `/suivi/[token]` : statut, étapes animées, récapitulatif, bouton WhatsApp. Lien ajouté au message.
- [ ] Retrouver une commande : numéro + 4 derniers chiffres du téléphone.
- [ ] Réservations des pièces uniques côté serveur (expiration 15 min).
- ~~Auth cliente~~ : abandonnée (16/12/2026).

## Phase 3 : Studio vendeuse (`/studio`)
Maquettes : `design/stitch/studio_nouvelle_tenue`, `design/stitch/studio_tableau_de_bord`.
- [ ] Connexion vendeuse (protégée).
- [ ] Tableau de bord : Mode Live, stats du jour, commandes et statuts.
- [ ] Tenues : liste, ajout/modification, stock par taille, code live, lien TikTok, pièce unique.
- [ ] Mannequins : bibliothèque de 6 à 8 mannequins IA.
- [ ] Upload photo (caméra, galerie, extraction d'image d'une vidéo).

## Phase 4 : IA d'essayage
- [ ] Banc d'essai sur 5 vraies tenues : Vertex AI Virtual Try-On, Gemini Image, FASHN (qualité, coût, délai).
- [ ] Intégration du meilleur : génération en tâche de fond, statut, valider/régénérer.
- [ ] Optimisation des images (WebP/AVIF, tailles responsives).

## Phase 5 : Mise en ligne
- [ ] Vercel + domaine, variables d'environnement.
- [ ] Message d'accueil WhatsApp Business avec le lien.
- [ ] Test avec la cliente pendant un vrai live.
