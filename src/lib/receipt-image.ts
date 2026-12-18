"use client";

import { fcfa } from "./format";
import { formatPhone } from "./pin";
import { MOBILE_MONEY_NUMBER, trackingUrl } from "./shop-info";
import { isPaid } from "./studio-messages";
import type { StudioOrder } from "./studio-server";

// Couleurs du design system (globals.css) : le canvas ne lit pas les variables CSS.
const C = {
  ivory: "#fff8f6",
  surface: "#fff1eb",
  wineDeep: "#5c0325",
  wine: "#7a1e3a",
  gold: "#c9a45c",
  espresso: "#221a16",
  muted: "#554245",
  line: "#dbc0c4",
  green: "#157a3f",
  pink: "#ffb1c0",
};

const W = 1080;
const PAD = 72;

/** Famille de police chargée par next/font (variable CSS posée sur <html>). */
function fontFamily(variable: string, fallback: string) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
  return v ? `${v}, ${fallback}` : fallback;
}

/** Coupe le texte avec « … » pour qu'il tienne dans `max` pixels. */
function fit(ctx: CanvasRenderingContext2D, text: string, max: number) {
  if (ctx.measureText(text).width <= max) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(`${t}…`).width > max) t = t.slice(0, -1);
  return `${t.trimEnd()}…`;
}

/**
 * Dessine le reçu d'une commande (PNG, 1080 px de large) pour l'envoyer en image sur WhatsApp.
 * Tout se fait sur le téléphone : rien n'est envoyé au serveur.
 */
export async function receiptImage(o: StudioOrder): Promise<Blob> {
  const serif = fontFamily("--font-playfair", "Georgia, serif");
  const sans = fontFamily("--font-raleway", "system-ui, sans-serif");
  const mono = fontFamily("--font-spline-mono", "ui-monospace, monospace");
  await Promise.all([
    document.fonts.load(`700 64px ${serif}`),
    document.fonts.load(`600 30px ${sans}`),
    document.fonts.load(`600 40px ${mono}`),
  ]).catch(() => undefined);

  // On dessine sur une grande toile, puis on la recoupe à la hauteur réelle.
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = 1800 + o.lines.length * 130;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Ton téléphone ne peut pas créer l'image du reçu.");

  ctx.fillStyle = C.ivory;
  ctx.fillRect(0, 0, W, canvas.height);

  // En-tête
  ctx.fillStyle = C.wineDeep;
  ctx.fillRect(0, 0, W, 250);
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#ffffff";
  ctx.font = `700 76px ${serif}`;
  ctx.fillText("BLANCA", PAD, 130);
  const blancaW = ctx.measureText("BLANCA ").width;
  ctx.fillStyle = C.gold;
  ctx.font = `italic 600 76px ${serif}`;
  ctx.fillText("Collection", PAD + blancaW, 130);
  ctx.fillStyle = C.pink;
  ctx.font = `600 30px ${sans}`;
  ctx.fillText("Reçu de commande", PAD, 190);

  let y = 330;
  const right = (text: string, yy: number) => {
    ctx.textAlign = "right";
    ctx.fillText(text, W - PAD, yy);
    ctx.textAlign = "left";
  };
  const label = (text: string, yy: number) => {
    ctx.fillStyle = C.muted;
    ctx.font = `600 24px ${sans}`;
    ctx.fillText(text.toUpperCase(), PAD, yy);
  };
  const divider = (yy: number) => {
    ctx.strokeStyle = C.line;
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    ctx.moveTo(PAD, yy);
    ctx.lineTo(W - PAD, yy);
    ctx.stroke();
    ctx.setLineDash([]);
  };

  // Numéro et date
  label("Commande", y);
  ctx.fillStyle = C.muted;
  ctx.font = `500 26px ${sans}`;
  right(o.date, y);
  y += 58;
  ctx.fillStyle = C.wine;
  ctx.font = `600 52px ${mono}`;
  ctx.fillText(`#${o.code}`, PAD, y);

  // Cliente et livraison
  y += 80;
  label("Cliente", y);
  y += 46;
  ctx.fillStyle = C.espresso;
  ctx.font = `700 34px ${sans}`;
  ctx.fillText(fit(ctx, o.customerName, W - 2 * PAD - 260), PAD, y);
  ctx.font = `500 30px ${sans}`;
  ctx.fillStyle = C.muted;
  right(formatPhone(o.phone), y);

  y += 70;
  label(o.mode === "retrait" ? "Retrait" : "Livraison", y);
  y += 46;
  ctx.fillStyle = C.espresso;
  ctx.font = `600 32px ${sans}`;
  const where = o.mode === "retrait" ? "Retrait en boutique" : o.landmark ? `${o.place} · ${o.landmark}` : o.place;
  ctx.fillText(fit(ctx, where, W - 2 * PAD), PAD, y);

  y += 50;
  divider(y);
  y += 70;

  // Articles
  for (const l of o.lines) {
    ctx.fillStyle = C.espresso;
    ctx.font = `600 32px ${sans}`;
    const price = fcfa(l.price * l.qty);
    const priceW = ctx.measureText(price).width;
    ctx.fillText(fit(ctx, `${l.qty} × ${l.name}`, W - 2 * PAD - priceW - 30), PAD, y);
    right(price, y);
    y += 42;
    ctx.fillStyle = C.muted;
    ctx.font = `500 26px ${sans}`;
    ctx.fillText([l.liveCode, `Taille ${l.size}`, l.qty > 1 ? `${fcfa(l.price)} l'unité` : null].filter(Boolean).join(" · "), PAD, y);
    y += 70;
  }

  divider(y - 20);
  y += 40;

  // Totaux
  const row = (left: string, value: string) => {
    ctx.fillStyle = C.muted;
    ctx.font = `500 30px ${sans}`;
    ctx.fillText(left, PAD, y);
    ctx.fillStyle = C.espresso;
    ctx.font = `600 30px ${sans}`;
    right(value, y);
    y += 52;
  };
  row("Sous-total", fcfa(o.subtotal));
  row(
    o.mode === "retrait" ? "Retrait en boutique" : "Livraison",
    o.mode === "retrait" || !o.deliveryFee ? "Gratuit" : fcfa(o.deliveryFee),
  );
  y += 20;
  ctx.fillStyle = C.espresso;
  ctx.font = `700 38px ${sans}`;
  ctx.fillText("Total", PAD, y);
  ctx.fillStyle = C.wine;
  ctx.font = `700 60px ${serif}`;
  right(fcfa(o.total), y + 4);

  // Paiement
  y += 70;
  const paid = isPaid(o);
  const badge = paid ? "Payée · merci !" : o.mode === "retrait" ? "À payer au retrait" : "À payer à la livraison";
  ctx.font = `700 30px ${sans}`;
  const bw = ctx.measureText(badge).width + 64;
  ctx.fillStyle = paid ? C.green : C.surface;
  ctx.strokeStyle = paid ? C.green : C.gold;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(PAD, y, bw, 70, 35);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = paid ? "#ffffff" : C.wineDeep;
  ctx.textBaseline = "middle";
  ctx.fillText(badge, PAD + 32, y + 36);
  ctx.textBaseline = "alphabetic";
  y += 70;
  if (!paid) {
    y += 50;
    ctx.fillStyle = C.muted;
    ctx.font = `500 26px ${sans}`;
    ctx.fillText(`Espèces, Wave ou Orange Money (${MOBILE_MONEY_NUMBER})`, PAD, y);
  }

  // Pied
  y += 90;
  ctx.fillStyle = C.surface;
  ctx.fillRect(0, y - 10, W, 230);
  y += 70;
  ctx.fillStyle = C.wineDeep;
  ctx.font = `italic 600 36px ${serif}`;
  ctx.textAlign = "center";
  ctx.fillText("Merci pour ta confiance ! À très vite en live sur TikTok.", W / 2, y, W - 2 * PAD);
  y += 56;
  ctx.fillStyle = C.muted;
  ctx.font = `500 24px ${sans}`;
  ctx.fillText(`Suivi : ${trackingUrl(o.token)}`, W / 2, y, W - 2 * PAD);
  ctx.textAlign = "left";
  y += 94;

  const out = document.createElement("canvas");
  out.width = W;
  out.height = Math.min(y, canvas.height);
  out.getContext("2d")!.drawImage(canvas, 0, 0);

  return new Promise((resolve, reject) =>
    out.toBlob((b) => (b ? resolve(b) : reject(new Error("Image du reçu impossible à créer."))), "image/png"),
  );
}
