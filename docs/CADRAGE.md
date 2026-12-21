# Cadrage : Maison Blanca

> Ancien nom : BLANCA Collection, renommée Maison Blanca le 18/12/2026. Domaine : maisonblanca.com. « BLANCA » seul reste le nom court dans les phrases (« BLANCA te répond sur WhatsApp »).

## Contexte
- **Cliente** : Maison Blanca (TikTok `@blanca_collection`, pas encore renommé), Côte d'Ivoire. Combinaisons, robes longues, ensembles en wax, bogolan, tie-dye. Tailles **S à 4XL** (« Pour toutes »). Prix autour de **14 000 FCFA**.
- **Comment elle vend aujourd'hui** : vidéos et lives TikTok où elle porte chaque tenue (ou la présente sur un buste doré), puis les clientes écrivent sur WhatsApp pour commander ou poser des questions.
- **Problème** : tout passe par des messages WhatsApp un par un, sans catalogue, sans suivi, et les pièces uniques partent dans la confusion pendant les lives.

## Objectif de la version rapide
Une boutique web mobile, ouverte depuis un lien WhatsApp ou TikTok, **sans installation** :
1. La cliente parcourt les tenues (surtout celles du live du jour).
2. Elle choisit morphologie, taille, ajoute au panier.
3. Elle envoie sa commande **sur le WhatsApp de la boutique** (message pré-rédigé via `wa.me`).
4. **Pas de compte client** (décision du 16/12/2026, pour aller vite). Elle suit sa commande avec un **lien de suivi personnel** reçu dans le message WhatsApp (`/suivi/<code secret>`), et retrouve ses commandes sur son téléphone.

Pas de bot WhatsApp ni de paiement en ligne dans cette version.

## Règles de la boutique (données par la vendeuse, 16/12/2026)
- **WhatsApp Business** et **Wave / Orange Money** : 07 79 67 68 70 (`src/lib/shop-info.ts`).
- **Paiement à la livraison** (espèces, Wave ou Orange Money). La cliente vérifie la tenue à la livraison avant de payer : **une fois payée, ni retour ni remboursement**.
- **Livraison** : 1 000 F dans les communes d'Abidjan ; 2 000 F autour d'Abidjan (Bingerville, Grand-Bassam, Azito, Songon ; Anyama à confirmer) ; **expédition** vers les autres villes 2 000 F.
- Prototype cliquable validé par la vendeuse le 16/12/2026.

Accueil automatique WhatsApp Business (côté vendeuse) : « Bonjour 👋 Découvre et commande les tenues du live ici : [lien] ».

## Fonctionnalités clés
### Boutique (clientes)
- Accueil : Live du jour, recherche par **code live** (ex : R12), catégories, nouveautés, prochain live.
- Live du jour : défilement vertical plein écran façon TikTok.
- Fiche produit : la tenue sur **4 morphologies** (fine, moyenne, ronde, grande taille) générées par IA, **lien vers la vraie vidéo TikTok** (preuve que l'article existe), tailles, autres motifs, partage à une amie.
- Panier : **réservation 15 min des pièces uniques**, livraison par commune ou retrait, envoi WhatsApp.
- Sans compte : « Mes commandes » et favoris gardés sur le téléphone ; page de suivi par lien secret (statut mis à jour par la vendeuse).

### Studio (vendeuse) : à construire
- Ajouter une tenue : photo (sur buste, à plat, ou image extraite de sa vidéo) → choix de mannequins IA pré-créés → **génération IA de l'essayage** → valider / régénérer → prix, stock par taille, code live, catégorie, **lien TikTok**, pièce unique.
- Mannequins : 6 à 8 femmes africaines générées une fois (morphologies et teints variés).
- **Mode Live** : activer, choisir les tenues présentées, elles passent en tête de la boutique.
- Commandes : liste et statuts (nouvelle, confirmée, livrée, annulée), bouton « Ouvrir WhatsApp ».
- Statistiques simples : chiffre du jour, tenues les plus vues, réservées.

## Hors périmètre (pour l'instant)
Bot WhatsApp (API Cloud), paiement en ligne (CinetPay / PayDunya / Wave), application installable des stores. Prévu en version 2.

## Points à valider avec la cliente
- Anyama : 1 000 F ou 2 000 F ?
- Expédition hors Abidjan : payée à la réception ou par Wave avant l'envoi ? Quel transporteur ?
- « Retrait en boutique » : a-t-elle un point de retrait ? Sinon retirer l'option.
- Grille de tailles réelle (`/guide-des-tailles` : valeurs provisoires).
- Logo : en cours (prompt Recraft / Ideogram fourni).

## Risque principal
La qualité de l'**IA d'essayage** sur des tenues africaines amples (wax, boubous, drapés). À valider sur 5 vraies tenues avant de le promettre.
