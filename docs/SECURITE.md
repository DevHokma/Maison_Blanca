# Sécurité : tests du 22 décembre 2026

Tests menés sur le site en ligne (maisonblanca.com) et sa base Supabase, avec la clé publique que tout visiteur peut lire dans le site. Aucune vraie donnée n'a été modifiée : les écritures tentées étaient sans effet (même valeur) ou effacées aussitôt si elles avaient réussi (aucune n'a réussi).

## Résultats

| Test | Résultat |
|---|---|
| Lire les commandes, lignes, historique, comptes vendeuses, réservations, limites d'essais, mannequins | Refusé (401) |
| Voir les tenues en brouillon, les photos IA non gardées, les zones inactives | Rien de visible |
| Créer ou modifier une tenue, créer une commande, se créer un compte admin, changer les frais | Refusé |
| Passer commande sans le site (`place_order`), annuler une commande, bloquer un compte, toucher aux limites d'essais | Refusé (42501) |
| Se faire passer pour vendeuse ou admin (`is_seller`, `is_admin`) | Répond `false` |
| Envoyer un fichier dans les photos, lister les photos | Refusé / liste vide |
| Pages du Studio sans session (`/studio`, `/tenues`, `/admin`, `/reglages`) | Redirigé vers la connexion |
| Actions serveur du Studio | Toutes exigent une session vendeuse (ou admin) ; seules commander, retrouver une commande et se connecter sont publiques |
| Page de suivi avec un faux jeton | Aucune commande affichée ; jeton de 60 bits aléatoires |
| HTML injecté (XSS) | Pas de `dangerouslySetInnerHTML` ; le seul `document.write` (page d'attente) n'insère que l'adresse du site |
| Clé secrète dans le code envoyé au navigateur ou dans l'historique Git | Absente |
| En-têtes (HSTS, X-Frame-Options, CSP frame-ancestors, nosniff, Permissions-Policy) | Présents |
| Dépendances (`npm audit`) | 0 vulnérabilité |

## Problèmes trouvés

1. **PIN devinable en contournant le site (corrigé).** Le mot de passe Supabase était le PIN lui-même, et l'identifiant se déduit du numéro (public). En appelant Supabase directement, on évitait le blocage après 5 essais du site. Correction : le mot de passe est maintenant dérivé du PIN avec un secret serveur (`STUDIO_PIN_SECRET`, `src/lib/pin-secret.ts`). Les anciens comptes passent au nouveau format à leur prochaine connexion (fait pour les deux comptes existants).
2. **Inscription libre ouverte dans Supabase (corrigé).** N'importe qui pouvait créer un compte Supabase avec la clé publique. Ce compte n'avait accès à rien (tout passe par `is_seller()`), mais la porte est maintenant fermée : « Allow new users to sign up » est décoché (vérifié : `disable_signup = true` sur `/auth/v1/settings`). Les comptes du Studio sont créés par l'admin avec la clé secrète, ils continuent de marcher.

## Points de vigilance
- La vendeuse connectée a tous les droits sur la boutique (une seule boutique) : un PIN solide et le blocage des comptes inutilisés suffisent.
- `STUDIO_PIN_SECRET` : même valeur en local et sur Vercel ; le changer ou le perdre empêche toutes les connexions (il faudrait relancer `scripts/create-admin.ts` puis redonner un code à chaque vendeuse).
