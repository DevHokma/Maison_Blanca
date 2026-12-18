import "server-only";
import { redirect } from "next/navigation";
import { io } from "next/cache";
import { createSessionClient } from "./supabase/server";
import { deliveryPlace } from "./delivery";
import type { OrderStatus } from "@/store/shop";
import type { Size } from "./catalog";

export const STUDIO_LOGIN = "/studio/connexion";
export const STUDIO_NEW_PIN = "/studio/nouveau-pin";

/**
 * Personne connectée au Studio, si son compte est dans `sellers` et actif.
 * `mustChangePin` : PIN provisoire, elle doit d'abord choisir le sien.
 */
export async function getSeller() {
  // Tout ce qui suit dépend de la requête (session, expiration du jeton, heure) : jamais pré-rendu.
  await io();
  const supabase = await createSessionClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return null;
  const { data: seller } = await supabase
    .from("sellers")
    .select("name, phone, role, active, must_change_pin")
    .eq("user_id", userId)
    .maybeSingle();
  if (!seller?.active) return null;
  return {
    supabase,
    userId,
    name: seller.name as string,
    phone: seller.phone as string | null,
    isAdmin: seller.role === "admin",
    mustChangePin: Boolean(seller.must_change_pin),
  };
}

/**
 * À appeler en tête de chaque page et de chaque Server Action du Studio :
 * renvoie vers la connexion, ou vers le choix du PIN si le code est encore provisoire.
 */
export async function requireSeller() {
  const seller = await getSeller();
  if (!seller) redirect(STUDIO_LOGIN);
  if (seller.mustChangePin) redirect(STUDIO_NEW_PIN);
  return seller;
}

/** Super admin uniquement (portail des comptes). */
export async function requireAdmin() {
  const seller = await requireSeller();
  if (!seller.isAdmin) redirect("/studio");
  return seller;
}

export type StudioOrder = {
  id: string;
  code: string;
  token: string;
  customerName: string;
  phone: string;
  mode: "livraison" | "retrait";
  place: string;
  landmark: string | null;
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  when: string;
  /** Date complète pour le reçu : « 18 déc. 2026 à 14:15 ». */
  date: string;
  lines: { name: string; liveCode: string | null; size: Size; qty: number; price: number }[];
};

export type StudioDashboard = {
  sellerName: string;
  isAdmin: boolean;
  live: { id: string; title: string; isOn: boolean; count: number } | null;
  stats: { ordersToday: number; revenueToday: number; toConfirm: number };
  orders: StudioOrder[];
};

type OrderRow = {
  id: string;
  code: string;
  tracking_token: string;
  customer_name: string;
  phone: string;
  mode: "livraison" | "retrait";
  commune: string | null;
  city: string | null;
  landmark: string | null;
  subtotal: number;
  delivery_fee: number;
  total: number;
  status: OrderStatus;
  created_at: string;
  order_lines: { product_name: string; live_code: string | null; size: Size; qty: number; unit_price: number }[];
};

type LiveRow = { id: string; title: string; is_on: boolean; created_at: string; live_products: { product_id: string }[] };

/**
 * Le live piloté depuis le Studio : celui qui est en cours, sinon le plus récent qui a des tenues,
 * sinon le plus récent tout court. `lives` doit être trié du plus récent au plus ancien.
 */
export function pickLive<T extends { is_on: boolean; live_products: unknown[] }>(lives: T[]): T | null {
  return lives.find((l) => l.is_on) ?? lives.find((l) => l.live_products.length > 0) ?? lives[0] ?? null;
}

const TZ = "Africa/Abidjan";
const dayKey = (d: Date) => d.toLocaleDateString("fr-FR", { timeZone: TZ });
const hourFmt = new Intl.DateTimeFormat("fr-FR", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });
const dayFmt = new Intl.DateTimeFormat("fr-FR", { timeZone: TZ, day: "numeric", month: "short" });
const fullFmt = new Intl.DateTimeFormat("fr-FR", { timeZone: TZ, day: "numeric", month: "short", year: "numeric" });

/** Libellé court : « 14:15 » aujourd'hui, « 15 déc. · 14:15 » sinon. */
function whenLabel(iso: string, today: string) {
  const d = new Date(iso);
  const hour = hourFmt.format(d);
  return dayKey(d) === today ? hour : `${dayFmt.format(d)} · ${hour}`;
}

export async function getStudioDashboard(): Promise<StudioDashboard> {
  const { supabase, name, isAdmin } = await requireSeller();

  const [ordersRes, livesRes, toConfirmRes] = await Promise.all([
    supabase
      .from("orders")
      .select(
        "id, code, tracking_token, customer_name, phone, mode, commune, city, landmark, subtotal, delivery_fee, total, status, created_at, order_lines (product_name, live_code, size, qty, unit_price)",
      )
      .order("created_at", { ascending: false })
      .limit(150),
    supabase
      .from("lives")
      .select("id, title, is_on, created_at, live_products (product_id)")
      .order("created_at", { ascending: false }),
    supabase.from("orders").select("id", { count: "exact", head: true }).eq("status", "envoyee"),
  ]);
  if (ordersRes.error) throw new Error(`Commandes illisibles : ${ordersRes.error.message}`);
  if (livesRes.error) throw new Error(`Lives illisibles : ${livesRes.error.message}`);

  await io(); // l'heure se lit à la requête, jamais au pré-rendu
  const today = dayKey(new Date());
  const rows = (ordersRes.data ?? []) as OrderRow[];

  const orders: StudioOrder[] = rows.map((o) => ({
    id: o.id,
    code: o.code,
    token: o.tracking_token,
    customerName: o.customer_name,
    phone: o.phone,
    mode: o.mode,
    place: o.mode === "retrait" ? "Retrait" : deliveryPlace(o.commune ?? "", o.city ?? undefined),
    landmark: o.landmark,
    subtotal: o.subtotal,
    deliveryFee: o.delivery_fee,
    total: o.total,
    status: o.status,
    when: whenLabel(o.created_at, today),
    date: `${fullFmt.format(new Date(o.created_at))} à ${hourFmt.format(new Date(o.created_at))}`,
    lines: o.order_lines.map((l) => ({ name: l.product_name, liveCode: l.live_code, size: l.size, qty: l.qty, price: l.unit_price })),
  }));

  const todays = rows.filter((o) => dayKey(new Date(o.created_at)) === today && o.status !== "annulee");

  // Le live piloté par le bouton : celui qui est en cours, sinon le plus récent qui a des tenues.
  const lives = (livesRes.data ?? []) as LiveRow[];
  const live = pickLive(lives);

  return {
    sellerName: name,
    isAdmin,
    live: live ? { id: live.id, title: live.title, isOn: live.is_on, count: live.live_products.length } : null,
    stats: {
      ordersToday: todays.length,
      revenueToday: todays.reduce((s, o) => s + o.total, 0),
      toConfirm: toConfirmRes.count ?? 0,
    },
    orders,
  };
}
