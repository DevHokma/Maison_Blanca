# Feuille de route

## ✅ Phase 0 : Boutique client (fait)
Accueil, Live du jour, fiche produit, panier + envoi WhatsApp, confirmation, compte local, guide des tailles, animations. Données de démonstration.

## Phase 1 : Finitions boutique
- [ ] Corriger les petits défauts visuels relevés en test mobile réel.
- [ ] Recherche texte (nom, motif, code).
- [ ] Carte d'aperçu WhatsApp/TikTok (Open Graph image par produit).
- [ ] PWA : manifeste, icônes, catalogue consultable hors connexion.
- [ ] Bannière « Prochain live » avec rappel.
- [ ] Alerte « Préviens-moi au réassort ».

## Phase 2 : Supabase
- [ ] Schéma + RLS (voir `ARCHITECTURE.md`), migrations versionnées.
- [ ] Remplacer `catalog.ts` par des lectures Supabase (avec cache Next.js).
- [ ] Enregistrer les commandes côté serveur (Server Action) avant l'envoi WhatsApp.
- [ ] Réservations des pièces uniques côté serveur (expiration 15 min).
- [ ] Auth cliente facultative (téléphone + mot de passe), rattachement des commandes par téléphone.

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
