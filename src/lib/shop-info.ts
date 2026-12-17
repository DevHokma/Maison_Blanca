// Informations de la boutique données par la vendeuse. Ce ne sont pas des secrets :
// le numéro est déjà public sur son TikTok.

/** WhatsApp Business de la boutique, format international sans « + ». */
export const SHOP_WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "2250779676870";

/** Adresse publique du site, pour le lien de suivi envoyé sur WhatsApp. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export function trackingUrl(token: string) {
  return `${SITE_URL}/suivi/${token}`;
}

/** Numéro Wave et Orange Money, tel qu'on l'affiche. */
export const MOBILE_MONEY_NUMBER = "07 79 67 68 70";

export const PAYMENT_TEXT = `Paiement à la livraison : espèces, Wave ou Orange Money (${MOBILE_MONEY_NUMBER})`;

export const POLICY_TEXT = "Vérifie ta tenue à la livraison avant de payer : une fois payée, ni retour ni remboursement.";
