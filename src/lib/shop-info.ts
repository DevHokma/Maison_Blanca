// Informations de la boutique données par la vendeuse. Ce ne sont pas des secrets :
// le numéro est déjà public sur son TikTok.

/** Nom de la marque (renommée le 18/12/2026, ancien nom : BLANCA Collection). */
export const SHOP_NAME = "Maison Blanca";
/** Nom court, dans les phrases : « BLANCA te répond sur WhatsApp ». */
export const SHOP_SHORT_NAME = "BLANCA";
export const SHOP_SLOGAN = "Pour toutes";

/** Compte TikTok (pas encore renommé : ancien lien par défaut). */
export const TIKTOK_URL = process.env.NEXT_PUBLIC_TIKTOK_URL || "https://www.tiktok.com/@blanca_collection";

/** WhatsApp Business de la boutique, format international sans « + ». */
export const SHOP_WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "2250779676870";

/** Adresse publique du site, pour le lien de suivi envoyé sur WhatsApp. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://maisonblanca.com").replace(/\/$/, "");

export function trackingUrl(token: string) {
  return `${SITE_URL}/suivi/${token}`;
}

/** Numéro Wave et Orange Money, tel qu'on l'affiche. */
export const MOBILE_MONEY_NUMBER = "07 79 67 68 70";

export const PAYMENT_TEXT = `Paiement à la livraison : espèces, Wave ou Orange Money (${MOBILE_MONEY_NUMBER})`;

export const POLICY_TEXT = "Vérifie ta tenue à la livraison avant de payer : une fois payée, ni retour ni remboursement.";
