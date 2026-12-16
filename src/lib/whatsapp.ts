import type { Order } from "@/store/shop";
import { fcfa } from "./format";

/** Numéro WhatsApp de la boutique, au format international sans « + ». */
export const SHOP_WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "2250000000000";

export function orderMessage(o: Order) {
  const lines = o.lines
    .map(
      (l) =>
        `• ${l.qty} × ${l.name} (code ${l.liveCode}) – taille ${l.size} – ${fcfa(l.price * l.qty)}`,
    )
    .join("\n");

  const where =
    o.customer.mode === "livraison"
      ? `🚚 Livraison : ${o.customer.commune}${o.customer.landmark ? `, ${o.customer.landmark}` : ""}`
      : "🏬 Retrait en boutique";

  return [
    `Bonjour BLANCA 👋`,
    `Voici ma commande *#${o.id}* :`,
    ``,
    lines,
    ``,
    `Sous-total : ${fcfa(o.subtotal)}`,
    o.deliveryFee ? `Livraison : ${fcfa(o.deliveryFee)}` : null,
    `*Total : ${fcfa(o.total)}*`,
    ``,
    `👤 ${o.customer.name}`,
    `📞 ${o.customer.phone}`,
    where,
    ``,
    `Paiement : à la livraison ou Wave / Orange Money.`,
  ]
    .filter((l) => l !== null)
    .join("\n");
}

export function whatsappLink(text: string, phone = SHOP_WHATSAPP) {
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export function shareProductLink(name: string, url: string) {
  return `https://wa.me/?text=${encodeURIComponent(`Regarde cette tenue BLANCA 😍 ${name}\n${url}`)}`;
}
