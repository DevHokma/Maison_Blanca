# Architecture

## Stack
| Brique | Choix |
|---|---|
| Front | Next.js 16 (App Router, Cache Components), React 19.3, TypeScript |
| Style | Tailwind CSS v4 (tokens dans `src/app/globals.css`) |
| Animations | `motion/react`, `<ViewTransition>` (React) |
| État client | Zustand persisté (`src/store/shop.ts`) : panier, favoris, commandes, coordonnées |
| Données (à venir) | Supabase : Postgres, Storage (images), Auth |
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
    confirmation/                 Confirmation + compte facultatif
    compte/                       Commandes et favoris
    guide-des-tailles/
  components/                     ui.tsx (Logo, CartButton, BottomNav, HeartButton, FlyLayer…),
                                  PrintArt (visuel de remplacement), ProductCard, SizeSheet, Splash
  lib/                            catalog.ts (données démo), format.ts, whatsapp.ts, delivery.ts
  store/shop.ts                   Zustand
design/stitch/                    Maquettes HTML exportées de Google Stitch (référence visuelle)
docs/                             Cadrage, architecture, roadmap, design system
```

## Modèle de données cible (Supabase)
- `products` : id, slug, name, price, category, print, live_code (unique), fabric, description, palette, unique_piece, is_new, tiktok_url, published, created_at
- `product_stock` : product_id, size, quantity
- `product_images` : product_id, body_type (fine | moyenne | ronde | grande), url, status (pending | generated | validated)
- `models` (mannequins IA) : id, name, body_type, skin_tone, image_url, active
- `lives` : id, title, starts_at, is_on ; `live_products` : live_id, product_id, position
- `orders` : id (court, ex : A1023), customer_name, phone, commune, landmark, mode, subtotal, delivery_fee, total, status, user_id (nullable), created_at
- `order_lines` : order_id, product_id, size, qty, unit_price
- `reservations` : product_id, size, expires_at, session_id (pièces uniques, 15 min)
- `customers` (profil lié à Auth) : user_id, phone

Règles RLS : lecture publique des produits publiés ; écriture réservée au rôle vendeuse ; une cliente ne lit que ses commandes.

## Flux de commande (version rapide)
1. Panier → validation du formulaire.
2. (À venir) `POST` Server Action : crée la commande + décrémente/réserve le stock dans Supabase, renvoie le numéro.
3. Ouverture de `wa.me/<numéro boutique>?text=<message>` (`src/lib/whatsapp.ts`).
4. Page confirmation ; la commande apparaît dans le Studio.

## Points de branchement déjà prévus dans le code
- `src/lib/catalog.ts` → remplacer par des requêtes Supabase (garder les mêmes types).
- `PrintArt` affiche `product.images[bodyType]` dès qu'une photo existe.
- `TODO Supabase` dans `panier/CartView.tsx` et `confirmation/ConfirmationView.tsx`.
