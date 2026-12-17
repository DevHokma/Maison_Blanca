import "server-only";

import { createAdminClient } from "./supabase/admin";
import type { OrderStatus } from "@/store/shop";
import type { Size } from "./catalog";

// Les commandes ne sont jamais lisibles avec la clé publique (RLS).
// Tout passe ici, côté serveur, avec la clé secrète, et on ne renvoie que le nécessaire.

/** tracking_token = 16 caractères hexadécimaux (voir le schéma SQL). */
export const TOKEN_RE = /^[a-f0-9]{16}$/;
/** Numéro de commande : A1001, A1002… */
export const CODE_RE = /^A\d{4,7}$/;

export type TrackedOrder = {
  code: string;
  firstName: string;
  mode: "livraison" | "retrait";
  commune: string | null;
  city: string | null;
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
  lines: { name: string; liveCode: string | null; size: Size; qty: number; unitPrice: number }[];
  events: { status: OrderStatus; at: string }[];
};

type OrderRow = {
  code: string;
  customer_name: string;
  mode: "livraison" | "retrait";
  commune: string | null;
  city: string | null;
  subtotal: number;
  delivery_fee: number;
  total: number;
  status: OrderStatus;
  created_at: string;
  order_lines: { product_name: string; live_code: string | null; size: Size; qty: number; unit_price: number }[];
  order_events: { status: OrderStatus; created_at: string }[];
};

/** Commande lue pour la page de suivi. Pas de téléphone ni d'adresse complète dans la réponse. */
export async function getOrderByToken(token: string): Promise<TrackedOrder | null> {
  if (!TOKEN_RE.test(token)) return null;
  const { data, error } = await createAdminClient()
    .from("orders")
    .select(
      "code, customer_name, mode, commune, city, subtotal, delivery_fee, total, status, created_at, order_lines(product_name, live_code, size, qty, unit_price), order_events(status, created_at)",
    )
    .eq("tracking_token", token)
    .maybeSingle<OrderRow>();
  if (error) throw new Error(`Lecture de la commande impossible : ${error.message}`);
  if (!data) return null;

  return {
    code: data.code,
    firstName: data.customer_name.trim().split(/\s+/)[0] ?? "",
    mode: data.mode,
    commune: data.commune,
    city: data.city,
    subtotal: data.subtotal,
    deliveryFee: data.delivery_fee,
    total: data.total,
    status: data.status,
    createdAt: data.created_at,
    lines: data.order_lines.map((l) => ({
      name: l.product_name,
      liveCode: l.live_code,
      size: l.size,
      qty: l.qty,
      unitPrice: l.unit_price,
    })),
    events: [...data.order_events]
      .sort((a, b) => a.created_at.localeCompare(b.created_at))
      .map((e) => ({ status: e.status, at: e.created_at })),
  };
}

/** Retrouver une commande : numéro + 4 derniers chiffres du téléphone. Renvoie le token ou null. */
export async function findOrderToken(code: string, last4: string): Promise<string | null> {
  if (!CODE_RE.test(code) || !/^\d{4}$/.test(last4)) return null;
  const { data, error } = await createAdminClient()
    .from("orders")
    .select("tracking_token, phone")
    .eq("code", code)
    .maybeSingle<{ tracking_token: string; phone: string }>();
  if (error) throw new Error(`Recherche de commande impossible : ${error.message}`);
  if (!data || !data.phone.endsWith(last4)) return null;
  return data.tracking_token;
}

/** Statuts à jour pour « Mes commandes » (tokens gardés sur le téléphone). */
export async function statusesByTokens(tokens: string[]): Promise<Record<string, OrderStatus>> {
  const valid = [...new Set(tokens)].filter((t) => TOKEN_RE.test(t)).slice(0, 50);
  if (!valid.length) return {};
  const { data, error } = await createAdminClient()
    .from("orders")
    .select("tracking_token, status")
    .in("tracking_token", valid);
  if (error) throw new Error(`Lecture des statuts impossible : ${error.message}`);
  return Object.fromEntries((data ?? []).map((r) => [r.tracking_token as string, r.status as OrderStatus]));
}
