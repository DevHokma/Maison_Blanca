# Architecture

## Stack
| Brique | Choix |
|---|---|
| Front | Next.js 16 (App Router, Cache Components), React 19.3, TypeScript |
| Style | Tailwind CSS v4 (tokens dans `src/app/globals.css`) |
| Animations | `motion/react`, `<ViewTransition>` (React) |
| État client | Zustand persisté (`src/store/shop.ts`) : panier, favoris, commandes, coordonnées |
| Données (à venir) | Supabase : Postgres, Storage (images), Auth **vendeuse uniquement** |
| IA d'essayage (à venir) | À choisir après banc d'essai : Google Vertex AI Virtual Try-On, Gemini Image, FASHN API |
| Hébergement | Vercel |

## Arborescence actuelle
```
src/
  app/
    page.tsx, HomeView.tsx        Accueil
    live/                         Live du jour (snap vertical)
    produit/[slug]/               Fiche produit (generateStaticParams)
    panier/                       Panier + envoi WhatsApp
    confirmation/                 Confirmation + « Et maintenant ? »
    compte/                       Mes commandes et favoris (sur le téléphone, sans compte)
    guide-des-tailles/
  components/                     ui.tsx (Logo, CartButton, BottomNav, HeartButton, FlyLayer…),
                                  PrintArt (visuel de remplacement), ProductCard, SizeSheet, Splash
  lib/                            catalog.ts (données démo), format.ts, whatsapp.ts, delivery.ts (zones et frais),
                                  shop-info.ts (WhatsApp, Wave/OM, textes paiement et retours)
  store/shop.ts                   Zustand
design/stitch/                    Maquettes HTML exportées de Google Stitch (référence visuelle)
docs/                             Cadrage, architecture, roadmap, design system
```

## Modèle de données (Supabase)
Le schéma complet est dans `supabase/migrations/20261216000000_init.sql` (testé sur Postgres 16).
- `products`, `product_stock` (par taille), `product_images` (par morphologie, statut), `models` (mannequins IA)
- `lives`, `live_products` (un seul live actif à la fois)
- `delivery_zones` (frais de livraison, modifiables par la vendeuse)
- `orders` (code court `A1001`…, `tracking_token` secret, statut), `order_lines` (prix copié), `order_events` (historique des statuts)
- `reservations` (pièces uniques, 15 min)
- `sellers` : comptes Supabase Auth autorisés à entrer dans le Studio

**Sécurité** : RLS partout. Le public (clé publishable) lit seulement le catalogue publié et les zones. Les commandes ne sont **jamais** lisibles par le public : création par la fonction `place_order()` appelée côté serveur avec la clé secrète (prix, frais et stock vérifiés en base, décrément atomique), lecture de la page de suivi côté serveur par `tracking_token`. La vendeuse connectée (`is_seller()`) gère tout.

## Variables d'environnement (`.env.local`, jamais commité)
```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
SUPABASE_SECRET_KEY=sb_secret_...        # serveur uniquement, jamais NEXT_PUBLIC_
NEXT_PUBLIC_WHATSAPP_NUMBER=2250779676870
NEXT_PUBLIC_SITE_URL=http://localhost:3000   # pour construire le lien de suivi
```

## Flux de commande (version rapide)
1. Panier → validation du formulaire.
2. Server Action → `place_order()` : crée la commande, vérifie et décrémente le stock, renvoie `code` + `tracking_token`. En cas de rupture, message clair à la cliente.
3. Ouverture de `wa.me/<numéro boutique>?text=<message>` (`src/lib/whatsapp.ts`), message qui contient le **lien de suivi** `<site>/suivi/<tracking_token>`.
4. Page confirmation ; la commande apparaît dans le Studio ; la vendeuse fait avancer le statut (Confirmée → En route → Livrée), visible sur la page de suivi.

## Où vit quoi (Phase 2)
| Fichier | Rôle |
|---|---|
| `src/lib/supabase/client.ts` | Client navigateur (clé publishable) : pour le Studio |
| `src/lib/supabase/public.ts` | Client serveur sans cookies (clé publishable) : lecture du catalogue en cache |
| `src/lib/supabase/admin.ts` | Client serveur **clé secrète**, `server-only` : commandes |
| `src/lib/catalog.ts` | Types et helpers purs (`Product`, `stockLabel`…) |
| `src/lib/catalog-server.ts` | `getCatalog()` : produits publiés + live, `"use cache"`, tag `catalog` |
| `src/components/CatalogProvider.tsx` | Le layout lit `getCatalog()` et le passe aux composants client (`useCatalog()`) |
| `src/lib/orders-server.ts` | Lecture par `tracking_token`, recherche numéro + 4 chiffres, statuts |
| `src/lib/order-actions.ts` | Server Actions : `placeOrder`, `findOrder`, `refreshOrderStatuses` |
| `src/app/suivi/` | `/suivi` (retrouver ma commande) et `/suivi/[token]` (suivi, sans cache) |
| `scripts/seed.ts` | Import des tenues de démo (`npx tsx scripts/seed.ts`) |

- Le panier ouvre l'onglet WhatsApp **dans le clic** puis y charge le lien après la réponse du serveur (sinon le navigateur bloque la fenêtre). En cas d'erreur l'onglet est refermé.
- La page de suivi ne renvoie ni téléphone ni adresse complète, n'est pas indexée et n'envoie pas le lien secret en `Referer`.
- `PrintArt` affiche `product.images[bodyType]` dès qu'une photo validée existe dans `product_images`.
