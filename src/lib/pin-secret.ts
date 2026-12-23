import "server-only";

import { createHmac } from "node:crypto";

/**
 * Mot de passe Supabase Auth d'un compte Studio, tiré du PIN.
 *
 * Pourquoi pas le PIN lui-même : l'identifiant se déduit du numéro (public, c'est celui de WhatsApp)
 * et un PIN n'a qu'un million de valeurs. En appelant Supabase directement, on contournerait le
 * blocage après 5 essais du site. Avec ce mot de passe dérivé d'un secret serveur, seul le site peut
 * transformer un PIN en mot de passe : le blocage après 5 essais ne se contourne plus.
 *
 * Tant que `STUDIO_PIN_SECRET` n'est pas défini, on garde l'ancien fonctionnement (le PIN tel quel).
 * Ne jamais changer ni perdre ce secret : tous les comptes devraient recevoir un nouveau code.
 */
export function authPassword(phone: string, pin: string) {
  const secret = process.env.STUDIO_PIN_SECRET;
  if (!secret) return pin;
  return `p1_${createHmac("sha256", secret).update(`${phone}:${pin}`).digest("base64url")}`;
}

/** Les comptes créés avant le secret ont encore leur PIN comme mot de passe : migrés à la connexion. */
export function hasPinSecret() {
  return Boolean(process.env.STUDIO_PIN_SECRET);
}
