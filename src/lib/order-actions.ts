"use server";

import { updateTag } from "next/cache";
import { SIZES, type Size } from "./catalog";
import { CATALOG_TAG } from "./catalog-server";
import { createAdminClient } from "./supabase/admin";
import { findOrderToken, statusesByTokens } from "./orders-server";
import { rateLimit, visitorKey } from "./rate-limit";
import type { OrderStatus } from "@/store/shop";

// Ces fonctions sont appelables par n'importe qui (requête POST) : on valide tout,
// et les prix, frais et stock viennent de la base (fonction SQL place_order).

export type PlaceOrderInput = {
  customer: {
    name: string;
    phone: string;
    mode: "livraison" | "retrait";
    commune: string;
    city?: string;
    landmark: string;
  };
  lines: { slug: string; size: Size; qty: number }[];
};

export type PlacedLine = { slug: string; name: string; liveCode: string; size: Size; qty: number; price: number };

export type PlaceOrderResult =
  | {
      ok: true;
      code: string;
      trackingToken: string;
      subtotal: number;
      deliveryFee: number;
      total: number;
      lines: PlacedLine[];
    }
  | { ok: false; reason: "invalide" | "rupture" | "introuvable" | "zone" | "erreur"; message: string };

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** « 07 00 00 00 00 » ou « +225 0700000000 » → « 0700000000 » ; null si ce n'est pas 10 chiffres. */
function phone10(input: unknown) {
  const digits = text(input, 30).replace(/\D/g, "");
  const local = digits.length === 13 && digits.startsWith("225") ? digits.slice(3) : digits;
  return /^\d{10}$/.test(local) ? local : null;
}

export async function placeOrder(input: PlaceOrderInput): Promise<PlaceOrderResult> {
  const invalid = (message: string): PlaceOrderResult => ({ ok: false, reason: "invalide", message });

  const c = input?.customer;
  const name = text(c?.name, 80);
  const phone = phone10(c?.phone);
  const mode = c?.mode === "retrait" ? "retrait" : c?.mode === "livraison" ? "livraison" : null;
  if (name.length < 2) return invalid("Indique ton nom.");
  if (!phone) return invalid("Ton numéro doit avoir 10 chiffres.");
  if (!mode) return invalid("Choisis livraison ou retrait.");
  const commune = mode === "livraison" ? text(c.commune, 60) : null;
  if (mode === "livraison" && !commune) return invalid("Choisis ta commune.");

  const rawLines = Array.isArray(input?.lines) ? input.lines.slice(0, 30) : [];
  const lines = rawLines.filter(
    (l) =>
      typeof l?.slug === "string" &&
      l.slug.length <= 120 &&
      SIZES.includes(l.size) &&
      Number.isInteger(l.qty) &&
      l.qty >= 1 &&
      l.qty <= 9,
  );
  if (!lines.length || lines.length !== rawLines.length) return invalid("Ton panier n'est pas valide. Recharge la page.");

  // Au plus 8 commandes en 10 minutes par appareil : un robot ne peut pas vider le stock.
  if (!(await rateLimit(`commande:${await visitorKey()}`, 8, 600))) {
    return {
      ok: false,
      reason: "erreur",
      message: "Beaucoup de commandes d'un coup ! Attends quelques minutes, ou écris à BLANCA sur WhatsApp.",
    };
  }

  const supabase = createAdminClient();

  // Le navigateur envoie des slugs : on retrouve les identifiants en base.
  const { data: products, error: productsError } = await supabase
    .from("products")
    .select("id, slug")
    .in("slug", [...new Set(lines.map((l) => l.slug))])
    .eq("published", true);
  if (productsError) {
    console.error("placeOrder / produits", productsError);
    return { ok: false, reason: "erreur", message: "La boutique ne répond pas. Réessaie dans un instant." };
  }
  const idBySlug = new Map(products.map((p) => [p.slug as string, p.id as string]));
  const slugById = new Map(products.map((p) => [p.id as string, p.slug as string]));
  if (lines.some((l) => !idBySlug.has(l.slug))) {
    return { ok: false, reason: "introuvable", message: "Une tenue de ton panier n'est plus en vente. Retire-la puis réessaie." };
  }

  const { data: placed, error } = await supabase
    .rpc("place_order", {
      p_customer_name: name,
      p_phone: phone,
      p_mode: mode,
      p_commune: commune,
      p_city: mode === "livraison" ? text(c.city, 60) || null : null,
      p_landmark: mode === "livraison" ? text(c.landmark, 160) || null : null,
      p_lines: lines.map((l) => ({ product_id: idBySlug.get(l.slug), size: l.size, qty: l.qty })),
    })
    .single<{ order_id: string; code: string; tracking_token: string; total: number }>();

  if (error || !placed) {
    const msg = error?.message ?? "";
    if (msg.startsWith("rupture")) {
      // Message SQL : « rupture: <nom> <taille> »
      const m = msg.replace(/^rupture:\s*/, "").match(/^(.+)\s(\S+)$/);
      const what = m ? `« ${m[1]} » en taille ${m[2]}` : "une tenue de ton panier";
      return {
        ok: false,
        reason: "rupture",
        message: `Désolée, ${what} vient de partir. Retire-la du panier ou choisis une autre taille.`,
      };
    }
    if (msg.startsWith("zone_inconnue")) return { ok: false, reason: "zone", message: "Cette commune n'est pas livrée. Choisis-en une autre." };
    if (msg.startsWith("produit_introuvable")) {
      return { ok: false, reason: "introuvable", message: "Une tenue de ton panier n'est plus en vente. Retire-la puis réessaie." };
    }
    console.error("placeOrder / place_order", error);
    return { ok: false, reason: "erreur", message: "La commande n'est pas passée. Réessaie dans un instant." };
  }

  // Le stock a changé : le catalogue en cache doit être relu.
  updateTag(CATALOG_TAG);

  // Montants et lignes tels qu'enregistrés en base (prix copiés au moment de la commande).
  const { data: order } = await supabase
    .from("orders")
    .select("subtotal, delivery_fee, total, order_lines(product_id, product_name, live_code, size, qty, unit_price)")
    .eq("id", placed.order_id)
    .single<{
      subtotal: number;
      delivery_fee: number;
      total: number;
      order_lines: { product_id: string; product_name: string; live_code: string | null; size: Size; qty: number; unit_price: number }[];
    }>();

  return {
    ok: true,
    code: placed.code,
    trackingToken: placed.tracking_token,
    subtotal: order?.subtotal ?? placed.total,
    deliveryFee: order?.delivery_fee ?? 0,
    total: order?.total ?? placed.total,
    lines: (order?.order_lines ?? []).map((l) => ({
      slug: slugById.get(l.product_id) ?? "",
      name: l.product_name,
      liveCode: l.live_code ?? "",
      size: l.size,
      qty: l.qty,
      price: l.unit_price,
    })),
  };
}

/** « Retrouver ma commande » : numéro + 4 derniers chiffres du téléphone. */
export async function findOrder(code: string, last4: string): Promise<{ token: string } | { error: string }> {
  const cleanCode = text(code, 12).toUpperCase().replace(/[\s#]/g, "");
  const cleanLast4 = text(last4, 8).replace(/\D/g, "");
  if (!/^A\d{3,8}$/.test(cleanCode) || !/^\d{4}$/.test(cleanLast4)) {
    return { error: "Indique le numéro (ex : A1001) et les 4 derniers chiffres de ton téléphone." };
  }

  // Au plus 10 recherches par appareil et 5 par numéro de commande en 15 minutes :
  // deviner les 4 chiffres d'une commande devient impossible.
  const tooMany = { error: "Trop d'essais. Attends 15 minutes puis réessaie, ou écris à BLANCA sur WhatsApp." };
  if (!(await rateLimit(`suivi:${await visitorKey()}`, 10, 900))) return tooMany;
  if (!(await rateLimit(`suivi-code:${cleanCode}`, 5, 900))) return tooMany;

  // Petit délai fixe : ralentit encore les essais en série.
  await new Promise((r) => setTimeout(r, 400));
  const token = await findOrderToken(cleanCode, cleanLast4);
  return token ? { token } : { error: "Aucune commande ne correspond. Vérifie le numéro (ex : A1001) et les 4 derniers chiffres." };
}

/** Statuts à jour des commandes gardées sur le téléphone. */
export async function refreshOrderStatuses(tokens: string[]): Promise<Record<string, OrderStatus>> {
  if (!Array.isArray(tokens)) return {};
  try {
    return await statusesByTokens(tokens.filter((t): t is string => typeof t === "string"));
  } catch (e) {
    console.error("refreshOrderStatuses", e);
    return {};
  }
}
