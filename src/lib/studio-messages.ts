import type { OrderStatus } from "@/store/shop";
import { fcfa } from "./format";
import { MOBILE_MONEY_NUMBER, trackingUrl } from "./shop-info";
import { whatsappLink } from "./whatsapp";

type MessageOrder = { code: string; token: string; customerName: string; phone: string; total: number; status: OrderStatus };

const firstName = (name: string) => name.trim().split(/\s+/)[0] || name;

/** Message WhatsApp de la vendeuse vers la cliente, selon le statut de la commande. */
export function customerMessage(o: MessageOrder) {
  const hi = `Bonjour ${firstName(o.customerName)} 👋 C'est BLANCA Collection.`;
  const track = `📦 Suivre ta commande : ${trackingUrl(o.token)}`;
  switch (o.status) {
    case "envoyee":
      return [hi, `J'ai bien reçu ta commande *#${o.code}* (${fcfa(o.total)}).`, ``, track].join("\n");
    case "confirmee":
      return [hi, `Ta commande *#${o.code}* est confirmée ✅ Je te préviens dès qu'elle part.`, ``, track].join("\n");
    case "en_route":
      return [
        hi,
        `Ta commande *#${o.code}* est en route 🛵`,
        `À payer à la livraison : *${fcfa(o.total)}* (espèces, Wave ou Orange Money ${MOBILE_MONEY_NUMBER}).`,
        ``,
        track,
      ].join("\n");
    case "livree":
      return `Merci ${firstName(o.customerName)} pour ta commande #${o.code} 💛 À très vite en live sur TikTok !`;
    case "annulee":
      return `${hi}\nJe t'écris au sujet de ta commande #${o.code}.`;
  }
}

/** Lien wa.me vers la cliente (numéro ivoirien à 10 chiffres, indicatif 225). */
export function customerWhatsappLink(o: MessageOrder) {
  return whatsappLink(customerMessage(o), `225${o.phone.replace(/\D/g, "")}`);
}
