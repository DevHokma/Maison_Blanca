import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "./supabase/public";
import type { BodyType, Catalog, Category, LiveInfo, Print, Product, Size } from "./catalog";

/** Étiquette de cache : à invalider (`updateTag` / `revalidateTag`) quand le catalogue change. */
export const CATALOG_TAG = "catalog";

// La base dit « robes », l'interface dit « robes-longues ».
const CATEGORY_FROM_DB: Record<string, Category> = {
  combinaisons: "combinaisons",
  robes: "robes-longues",
  ensembles: "ensembles",
};

type ProductRow = {
  id: string;
  slug: string;
  name: string;
  price: number;
  category: string;
  print: string | null;
  live_code: string | null;
  fabric: string | null;
  description: string | null;
  palette: string[];
  unique_piece: boolean;
  is_new: boolean;
  tiktok_url: string | null;
  product_stock: { size: Size; quantity: number }[];
  product_images: { body_type: BodyType | null; url: string; position: number }[];
};

type LiveRow = {
  id: string;
  title: string;
  starts_at: string | null;
  is_on: boolean;
  live_products: { product_id: string; position: number }[];
};

const FALLBACK_PALETTE: [string, string, string] = ["#7a1e3a", "#f6e5de", "#c9a45c"];

function toProduct(row: ProductRow, liveIds: Set<string>): Product {
  const stock: Product["stock"] = {};
  for (const s of row.product_stock) stock[s.size] = s.quantity;

  const images: Product["images"] = {};
  let photo: string | undefined;
  for (const img of [...row.product_images].sort((a, b) => a.position - b.position)) {
    if (img.body_type && !images[img.body_type]) images[img.body_type] = img.url;
    if (!img.body_type && !photo) photo = img.url;
  }

  const palette = row.palette.length >= 3 ? (row.palette.slice(0, 3) as [string, string, string]) : FALLBACK_PALETTE;

  return {
    slug: row.slug,
    name: row.name,
    price: row.price,
    category: CATEGORY_FROM_DB[row.category] ?? "robes-longues",
    print: (row.print ?? "wax") as Print,
    liveCode: row.live_code ?? "",
    fabric: row.fabric ?? "",
    description: row.description ?? "",
    palette,
    stock,
    uniquePiece: row.unique_piece || undefined,
    inLive: liveIds.has(row.id) || undefined,
    isNew: row.is_new || undefined,
    tiktokUrl: row.tiktok_url ?? undefined,
    images: Object.keys(images).length ? images : undefined,
    photo,
  };
}

/** « Samedi · 20h » ou « Samedi · 20h30 » (heure d'Abidjan = UTC). */
function formatLiveDate(iso: string) {
  const parts = new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "Africa/Abidjan",
  }).formatToParts(new Date(iso));
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const day = get("weekday");
  const min = get("minute");
  return `${day.charAt(0).toUpperCase()}${day.slice(1)} · ${Number(get("hour"))}h${min === "00" ? "" : min}`;
}

/**
 * Tout le catalogue publié + le live en cours, en une seule lecture mise en cache.
 * Le cache est vidé par `updateTag(CATALOG_TAG)` après une commande (stock) ou une modification du Studio.
 */
export async function getCatalog(): Promise<Catalog> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("minutes");

  const supabase = createPublicClient();
  const [productsRes, livesRes] = await Promise.all([
    supabase
      .from("products")
      .select(
        "id, slug, name, price, category, print, live_code, fabric, description, palette, unique_piece, is_new, tiktok_url, product_stock(size, quantity), product_images(body_type, url, position)",
      )
      .eq("published", true)
      .order("created_at", { ascending: false })
      .returns<ProductRow[]>(),
    supabase
      .from("lives")
      .select("id, title, starts_at, is_on, live_products(product_id, position)")
      .order("starts_at", { ascending: false, nullsFirst: false })
      .returns<LiveRow[]>(),
  ]);

  if (productsRes.error) throw new Error(`Lecture du catalogue impossible : ${productsRes.error.message}`);
  if (livesRes.error) throw new Error(`Lecture des lives impossible : ${livesRes.error.message}`);

  const lives = livesRes.data ?? [];
  const current = lives.find((l) => l.is_on);
  // Le prochain live : le plus récent programmé qui n'est pas en cours.
  const next = lives.find((l) => !l.is_on && l.starts_at);

  const liveIds = new Set((current?.live_products ?? []).map((lp) => lp.product_id));
  const products = (productsRes.data ?? []).map((row) => toProduct(row, liveIds));

  const live: LiveInfo = {
    isOn: !!current,
    label: current?.title ?? "Pas de live en ce moment",
    nextLive: next?.starts_at ? formatLiveDate(next.starts_at) : "Bientôt",
  };

  return { products, live };
}
