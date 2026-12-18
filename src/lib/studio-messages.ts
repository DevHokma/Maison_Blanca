import type { OrderStatus } from "@/store/shop";
import { fcfa } from "./format";
import { MOBILE_MONEY_NUMBER, SITE_URL, trackingUrl } from "./shop-info";
import { formatPhone } from "./pin";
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

/** Message du super admin vers une vendeuse : accès au Studio avec son code provisoire. */
export function accessWhatsappLink(a: { name: string; phone: string; pin: string; isNew: boolean }) {
  const text = [
    `Bonjour ${firstName(a.name)} 👋`,
    a.isNew ? `Voici ton accès au Studio BLANCA :` : `Voici ton nouveau code pour le Studio BLANCA :`,
    `${SITE_URL}/studio/connexion`,
    ``,
    `📱 Numéro : ${formatPhone(a.phone)}`,
    `🔑 Code provisoire : *${a.pin}*`,
    ``,
    `À la première connexion, tu choisiras ton propre code à 6 chiffres. Ne le partage avec personne.`,
  ].join("\n");
  return whatsappLink(text, `225${a.phone}`);
}

type ReceiptOrder = MessageOrder & {
  mode: "livraison" | "retrait";
  place: string;
  landmark: string | null;
  subtotal: number;
  deliveryFee: number;
  date: string;
  lines: { name: string; liveCode: string | null; size: string; qty: number; price: number }[];
};

/** Une commande livrée a été payée (paiement à la livraison ou au retrait). */
export const isPaid = (o: { status: OrderStatus }) => o.status === "livree";

/** Reçu en texte, pour WhatsApp (gras avec *…*). */
export function receiptMessage(o: ReceiptOrder) {
  const lines = o.lines.map(
    (l) => `${l.qty} × ${l.name}${l.liveCode ? ` (${l.liveCode})` : ""} · ${l.size} : ${fcfa(l.price * l.qty)}`,
  );
  const delivery =
    o.mode === "retrait" ? `Retrait en boutique : gratuit` : `Livraison (${o.place}) : ${o.deliveryFee ? fcfa(o.deliveryFee) : "gratuite"}`;
  const payment = isPaid(o)
    ? `✅ *Payée.* Merci pour ta confiance 💛`
    : `💵 À payer ${o.mode === "retrait" ? "au retrait" : "à la livraison"} : espèces, Wave ou Orange Money (${MOBILE_MONEY_NUMBER}).`;
  return [
    `🧾 *Reçu BLANCA Collection*`,
    `Commande *#${o.code}* · ${o.date}`,
    `Cliente : ${o.customerName} · ${formatPhone(o.phone)}`,
    ``,
    ...lines,
    ``,
    `Sous-total : ${fcfa(o.subtotal)}`,
    delivery,
    `*Total : ${fcfa(o.total)}*`,
    payment,
    ``,
    `📦 Suivi : ${trackingUrl(o.token)}`,
  ].join("\n");
}

export function receiptWhatsappLink(o: ReceiptOrder) {
  return whatsappLink(receiptMessage(o), `225${o.phone.replace(/\D/g, "")}`);
}
