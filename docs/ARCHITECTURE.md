# Architecture

## Stack
| Brique | Choix |
|---|---|
| Front | Next.js 16 (App Router, Cache Components), React 19.3, TypeScript |
| Style | Tailwind CSS v4 (tokens dans `src/app/globals.css`) |
| Animations | `motion/react`, `<ViewTransition>` (React) |
| État client | Zustand persisté (`src/store/shop.ts`) : panier, favoris, commandes, coordonnées |
| Données (à venir) | Supabase : Postgres, Storage (images), Auth **vendeuse uniquement** |
| IA d'essayage | Gemini « Nano Banana 3 » (`google/gemini-nano-banana-3`) par la passerelle IA de Vercel, kit `ai` 7 (`src/lib/tryon.ts`) |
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
    confidentialite/              Données personnelles (ARTCI) + effacement local
  components/                     ui.tsx (Logo, CartButton, BottomNav, HeartButton, FlyLayer…),
                                  PrintArt (visuel de remplacement), ProductCard, SizeSheet, Splash (ouverture 3D),
                                  PageTransition, OrderSending (sac 3D), BrandLoader, HangerScene (pages d'erreur)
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
AI_GATEWAY_API_KEY=...   # essayage IA en local ; sur Vercel, le jeton OIDC suffit
```

## Essayage IA
- 4 mannequins photoréalistes (une par morphologie) générés une fois sur Higgsfield (Soul 2.0), dans `public/mannequins/<morphologie>.webp` : fine (Awa), moyenne (Fatou), ronde (Mariam), grande taille (Adjoua). Même pose, même fond, tenue de base beige ajustée.
- Studio, fiche tenue : « Habiller les 4 mannequins » → `generateTryOns()` (`src/lib/studio-tryon-actions.ts`) envoie la photo du mannequin et jusqu'à 3 photos de la tenue au modèle, en parallèle dans une seule action (Next exécute les actions une par une côté client).
- Résultat en WebP 1080 × 1440 dans Storage (`products/essayage/`), ligne `product_images` avec `body_type` et `status = generated` : c'est une **proposition**. « Garder » la passe en `validated` (elle remplace l'ancienne) ; la boutique n'affiche que les photos `validated`.
- Garde-fou de dépense : 60 photos par vendeuse et par jour (`rate_limit_hit`). Coût ≈ 0,034 $ l'image (≈ 80 FCFA pour les 4 mannequins).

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
| `src/app/(boutique)/suivi/` | `/suivi` (retrouver ma commande) et `/suivi/[token]` (suivi, sans cache) |
| `scripts/seed.ts` | Import des tenues de démo (`npx tsx scripts/seed.ts`) |

- Le panier ouvre l'onglet WhatsApp **dans le clic** puis y charge le lien après la réponse du serveur (sinon le navigateur bloque la fenêtre). En cas d'erreur l'onglet est refermé.
- La page de suivi ne renvoie ni téléphone ni adresse complète, n'est pas indexée et n'envoie pas le lien secret en `Referer`.
- `PrintArt` affiche `product.images[bodyType]` dès qu'une photo validée existe dans `product_images`.

## Où vit quoi (Phase 3 : Studio)
| Fichier | Rôle |
|---|---|
| `src/app/layout.tsx` | Coquille commune (polices, `Providers`) |
| `src/app/(boutique)/` | Toutes les pages clientes, avec leur layout (catalogue, barre du bas). Le groupe ne change pas les URL |
| `src/app/studio/` | Studio vendeuse sur fond blanc, texte noir (couleurs `studio-*` de `globals.css`) : `/studio/connexion`, `/studio/nouveau-pin`, `/studio` (tableau de bord), `/studio/admin` (super admin) |
| `src/proxy.ts` | Sur `/studio/*` seulement : rafraîchit la session Supabase et renvoie vers la connexion |
| `src/lib/supabase/server.ts` | Client serveur avec la session de la vendeuse (cookies, RLS `is_seller()`) |
| `src/lib/studio-server.ts` | `getSeller` / `requireSeller` / `requireAdmin` (table `sellers` : actif, rôle, PIN provisoire), `getStudioDashboard()` |
| `src/lib/pin.ts` | Téléphone → identifiant technique `<tél>@studio.blanca.invalid`, règles du PIN |
| `src/lib/admin-actions.ts`, `admin-data.ts` | Super admin : créer un compte, nouveau code, bloquer/réactiver, débloquer |
| `src/lib/studio-actions.ts` | Server Actions : `signIn` (téléphone + PIN, blocage 15 min après 5 essais), `changePin`, `signOut`, `setOrderStatus`, `setLiveOn` (chacune revérifie la vendeuse) |
| `src/lib/studio-messages.ts` | Messages WhatsApp de la vendeuse vers la cliente, selon le statut |
| `supabase/migrations/20261217000000_studio.sql` | `cancel_order()` : annule et remet les pièces en stock en une transaction |
| `supabase/migrations/20261218000000_admin.sql` | Colonnes `phone`, `role`, `active`, `must_change_pin`, blocage ; `is_admin()`, `seller_login_failed()` |
| `src/app/studio/tenues/` | Liste (`ProductsView`), fiche partagée ajout/modification (`ProductForm`) |
| `src/lib/studio-products-server.ts`, `studio-product-actions.ts` | Lecture des tenues (brouillons compris) ; `saveProduct`, `setPublished`, `setProductInLive`, `deleteProduct` |
| `src/lib/upload-photo.ts` | Réduit la photo sur le téléphone puis l'envoie dans le bucket `product-images` (session de la vendeuse) |
| `public/studio.webmanifest`, `public/studio-sw.js`, `public/studio-icons/blanca-studio-clair-*.png` | App installable du Studio ; le service worker ne met rien en cache (écran hors connexion seulement) |
| `next.config.ts` | En-têtes de sécurité (anti-iframe, nosniff, HSTS…) |
| `scripts/create-admin.ts` | Crée le tout premier compte super admin (PIN saisi au clavier) |
| `src/app/studio/reglages/` | Réglages : zones de livraison et catégories |
| `src/lib/studio-settings-server.ts`, `studio-settings-actions.ts` | Lecture et modification des zones (`delivery_zones`) et des catégories (`categories`) |
| `src/app/studio/ReceiptSheet.tsx`, `src/lib/receipt-image.ts` | Reçu : image PNG dessinée sur le téléphone (canvas), partage WhatsApp ; texte dans `studio-messages.ts` |
| `src/lib/rate-limit.ts` | Limite d'essais par empreinte d'appareil (IP hachée) ou par numéro de commande |
| `supabase/migrations/20261219000000_reglages.sql` | Table `categories` (remplace l'enum), plafond des frais, table `rate_limits` + `rate_limit_hit()` |

- Statuts : Nouvelle → Confirmée → En route → Livrée (en retrait : Confirmée → Retirée). Annulation possible tant que la commande n'est pas livrée ; le stock revient.
- Le bouton Live pilote le live en cours, sinon le plus récent qui a des tenues ; il invalide le cache `catalog`.
- Le tableau de bord se recharge toutes les 20 s quand l'onglet est visible (nouvelles commandes pendant le live).
- Connexion Studio : téléphone + PIN à 6 chiffres sur Supabase Auth (identifiant technique `.invalid`, aucun e-mail ni SMS). Les comptes sont créés par le super admin ; le PIN provisoire part sur WhatsApp et la vendeuse choisit le sien à la 1re connexion. Inscriptions publiques désactivées dans Supabase.
- Multi-boutiques : pas encore. À faire quand une 2e vendeuse arrive (dupliquer le site, ou ajouter `shop_id`).
- Photos : la photo d'origine (`product_images.body_type = null`) sert d'image en boutique tant qu'il n'y a pas de photo IA pour la morphologie. Seules les URL de notre bucket sont acceptées ; les fichiers retirés sont supprimés du stockage.
- Next 16 garde les pages visitées montées (cachées) : pas d'animation de sortie sur une liste qui peut changer pendant qu'on est ailleurs.
- Catégories : l'identifiant (`slug`) ne change jamais, seul le nom affiché se renomme. Une catégorie qui contient des tenues ne se supprime pas. La boutique n'affiche que les catégories qui ont des tenues en ligne.
- Zones : le nom sert de clé aux commandes. Une zone déjà utilisée ne se supprime pas, on la met en pause. La zone « Autre ville (expédition) » ne se supprime pas.
- Limite d'essais : en cas de panne de la base, on laisse passer (ne jamais bloquer une cliente pour une panne).
