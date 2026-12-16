# Cadrage : BLANCA Collection

## Contexte
- **Cliente** : BLANCA Collection (TikTok `@blanca_collection`), Côte d'Ivoire. Combinaisons, robes longues, ensembles en wax, bogolan, tie-dye. Tailles **S à 4XL** (« Pour toutes »). Prix autour de **14 000 FCFA**.
- **Comment elle vend aujourd'hui** : vidéos et lives TikTok où elle porte chaque tenue (ou la présente sur un buste doré), puis les clientes écrivent sur WhatsApp pour commander ou poser des questions.
- **Problème** : tout passe par des messages WhatsApp un par un, sans catalogue, sans suivi, et les pièces uniques partent dans la confusion pendant les lives.

## Objectif de la version rapide
Une boutique web mobile, ouverte depuis un lien WhatsApp ou TikTok, **sans installation** :
1. La cliente parcourt les tenues (surtout celles du live du jour).
2. Elle choisit morphologie, taille, ajoute au panier.
3. Elle envoie sa commande **sur le WhatsApp de la boutique** (message pré-rédigé via `wa.me`).
4. Elle peut créer un compte **si elle veut** pour garder une trace ; sinon elle achète et part.

Pas de bot WhatsApp ni de paiement en ligne dans cette version. Paiement : à la livraison ou Wave / Orange Money directement avec la vendeuse.

Accueil automatique WhatsApp Business (côté vendeuse) : « Bonjour 👋 Découvre et commande les tenues du live ici : [lien] ».

## Fonctionnalités clés
### Boutique (clientes)
- Accueil : Live du jour, recherche par **code live** (ex : R12), catégories, nouveautés, prochain live.
- Live du jour : défilement vertical plein écran façon TikTok.
- Fiche produit : la tenue sur **4 morphologies** (fine, moyenne, ronde, grande taille) générées par IA, **lien vers la vraie vidéo TikTok** (preuve que l'article existe), tailles, autres motifs, partage à une amie.
- Panier : **réservation 15 min des pièces uniques**, livraison par commune ou retrait, envoi WhatsApp.
- Compte facultatif : historique des commandes, favoris (rattachés par numéro de téléphone).

### Studio (vendeuse) : à construire
- Ajouter une tenue : photo (sur buste, à plat, ou image extraite de sa vidéo) → choix de mannequins IA pré-créés → **génération IA de l'essayage** → valider / régénérer → prix, stock par taille, code live, catégorie, **lien TikTok**, pièce unique.
- Mannequins : 6 à 8 femmes africaines générées une fois (morphologies et teints variés).
- **Mode Live** : activer, choisir les tenues présentées, elles passent en tête de la boutique.
- Commandes : liste et statuts (nouvelle, confirmée, livrée, annulée), bouton « Ouvrir WhatsApp ».
- Statistiques simples : chiffre du jour, tenues les plus vues, réservées.

## Hors périmètre (pour l'instant)
Bot WhatsApp (API Cloud), paiement en ligne (CinetPay / PayDunya / Wave), application installable des stores. Prévu en version 2.

## Points à valider avec la cliente
- Numéro WhatsApp de réception des commandes.
- Communes livrées et frais (`src/lib/delivery.ts` : valeurs provisoires).
- Grille de tailles réelle (`/guide-des-tailles` : valeurs provisoires).
- Logo HD.

## Risque principal
La qualité de l'**IA d'essayage** sur des tenues africaines amples (wax, boubous, drapés). À valider sur 5 vraies tenues avant de le promettre.
