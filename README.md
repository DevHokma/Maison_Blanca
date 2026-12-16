# BLANCA Collection : boutique web

Boutique mobile (sans installation) pour **BLANCA Collection** : tenues vues en live TikTok, commandées sur WhatsApp.

Documentation : [CADRAGE](docs/CADRAGE.md) · [ARCHITECTURE](docs/ARCHITECTURE.md) · [ROADMAP](docs/ROADMAP.md) · [DESIGN_SYSTEM](docs/DESIGN_SYSTEM.md) · maquettes dans `design/stitch/`.

Version rapide : pas de bot WhatsApp ni de paiement en ligne. La cliente parcourt, remplit son panier, et la commande part sur le WhatsApp de la boutique avec un message déjà rédigé (lien `wa.me`).

## Démarrer

```bash
npm install
cp .env.example .env.local   # puis mettre le vrai numéro WhatsApp
npm run dev                  # http://localhost:3000
```

Pour tester sur un téléphone du même réseau Wi-Fi : `npm run dev -- -H 0.0.0.0`, puis ouvrir `http://<IP-du-PC>:3000`.

## Stack

- Next.js 16 (App Router, Cache Components), React 19.3, TypeScript
- Tailwind CSS v4 : tokens du design system Stitch dans `src/app/globals.css`
- Motion (ex-Framer Motion) pour les animations, `<ViewTransition>` de React pour la transition carte → fiche produit
- Zustand (persisté dans le téléphone) pour le panier, les favoris et l'historique des commandes

## Écrans (client)

| Route | Écran |
|---|---|
| `/` | Accueil : Live du jour, recherche par code live, catégories, grille |
| `/live` | Défilement vertical des tenues du live (façon TikTok) |
| `/produit/[slug]` | Fiche : morphologies, vidéo TikTok, tailles, autres motifs |
| `/panier` | Panier, réservation des pièces uniques (15 min), livraison, envoi WhatsApp |
| `/confirmation` | Confirmation + création de compte facultative |
| `/compte` | Commandes et favoris |
| `/guide-des-tailles` | Mesures S à 4XL |

## Animations

Écran d'ouverture (logo lettre par lettre), parallaxe et effet Ken Burns sur le hero, cartes en cascade, transition partagée carte → fiche, changement de morphologie en fondu avec flou, cœur avec éclats, tenue qui « vole » vers le panier, compteurs animés, compte à rebours de réservation, confettis à la confirmation, retour haptique sur Android.
Tout respecte le réglage « réduire les animations » du téléphone.

## Où brancher la suite

- `src/lib/catalog.ts` : catalogue de démonstration, à remplacer par Supabase (Studio vendeuse).
- `src/components/PrintArt.tsx` : visuel de remplacement ; affiche automatiquement `product.images[morphologie]` dès que les photos IA existent.
- `src/app/panier/CartView.tsx` : `TODO Supabase`, enregistrer la commande côté serveur avant l'envoi WhatsApp.
- `src/app/confirmation/ConfirmationView.tsx` : `TODO Supabase Auth`, vraie création de compte.
- `src/lib/delivery.ts` : communes et frais de livraison, à confirmer avec la cliente.

## Prochaines étapes

1. Studio vendeuse (`/studio`) : ajout de tenues, mannequins IA, mode Live, commandes.
2. Supabase : base, stockage des images, authentification.
3. Banc d'essai des IA d'essayage virtuel sur de vraies tenues.
4. PWA (catalogue consultable hors connexion).
