import type { Order } from "@/store/shop";
import { fcfa } from "./format";
import { deliveryPlace } from "./delivery";
import { MOBILE_MONEY_NUMBER, SHOP_WHATSAPP, trackingUrl } from "./shop-info";

export { SHOP_WHATSAPP };

export function orderMessage(o: Order) {
  const lines = o.lines
    .map(
      (l) =>
        `• ${l.qty} × ${l.name} (code ${l.liveCode}) – taille ${l.size} – ${fcfa(l.price * l.qty)}`,
    )
    .join("\n");

  const where =
    o.customer.mode === "livraison"
      ? `🚚 Livraison : ${deliveryPlace(o.customer.commune, o.customer.city)}${o.customer.landmark ? `, ${o.customer.landmark}` : ""}`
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
    `💵 Je paie à la livraison (espèces, Wave ou Orange Money ${MOBILE_MONEY_NUMBER}).`,
    o.trackingToken ? `` : null,
    o.trackingToken ? `📦 Suivre ma commande : ${trackingUrl(o.trackingToken)}` : null,
  ]
    .filter((l) => l !== null)
    .join("\n");
}

export function whatsappLink(text: string, phone = SHOP_WHATSAPP) {
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export function shareProductLink(name: string, url: string) {
  return `https://wa.me/?text=${encodeURIComponent(`Regarde cette tenue Maison Blanca 😍 ${name}\n${url}`)}`;
}
