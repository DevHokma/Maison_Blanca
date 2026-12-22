import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "./supabase/public";
import type { BodyType, Catalog, CategoryInfo, LiveInfo, Print, Product, Size } from "./catalog";
import type { Zone, ZoneGroup } from "./delivery";

/** Étiquette de cache : à invalider (`updateTag` / `revalidateTag`) quand le catalogue change. */
export const CATALOG_TAG = "catalog";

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
  product_images: { body_type: BodyType | null; url: string; position: number; status: string }[];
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
    // Photo de mannequin : seulement celles gardées par la vendeuse.
    if (img.body_type && img.status === "validated" && !images[img.body_type]) images[img.body_type] = img.url;
    if (!img.body_type && !photo) photo = img.url;
  }

  const palette = row.palette.length >= 3 ? (row.palette.slice(0, 3) as [string, string, string]) : FALLBACK_PALETTE;

  return {
    slug: row.slug,
    name: row.name,
    price: row.price,
    category: row.category,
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

/** « Samedi à 20h » ou « Samedi à 20h30 » (heure d'Abidjan = UTC). */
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
  return `${day.charAt(0).toUpperCase()}${day.slice(1)} à ${Number(get("hour"))}h${min === "00" ? "" : min}`;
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
  const [productsRes, livesRes, categoriesRes, zonesRes] = await Promise.all([
    supabase
      .from("products")
      .select(
        "id, slug, name, price, category, print, live_code, fabric, description, palette, unique_piece, is_new, tiktok_url, product_stock(size, quantity), product_images(body_type, url, position, status)",
      )
      .eq("published", true)
      .order("created_at", { ascending: false })
      .returns<ProductRow[]>(),
    supabase
      .from("lives")
      .select("id, title, starts_at, is_on, live_products(product_id, position)")
      .order("starts_at", { ascending: false, nullsFirst: false })
      .returns<LiveRow[]>(),
    supabase.from("categories").select("slug, label").order("position").order("label").returns<{ slug: string; label: string }[]>(),
    supabase
      .from("delivery_zones")
      .select("name, fee, zone_group")
      .eq("active", true)
      .order("position")
      .returns<{ name: string; fee: number; zone_group: ZoneGroup }[]>(),
  ]);

  if (productsRes.error) throw new Error(`Lecture du catalogue impossible : ${productsRes.error.message}`);
  if (livesRes.error) throw new Error(`Lecture des lives impossible : ${livesRes.error.message}`);
  if (zonesRes.error) throw new Error(`Lecture des zones de livraison impossible : ${zonesRes.error.message}`);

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

  // Seules les catégories qui ont des tenues en ligne s'affichent dans la boutique.
  const used = new Set(products.map((p) => p.category));
  const categories: CategoryInfo[] = (categoriesRes.data ?? [])
    .filter((c) => used.has(c.slug))
    .map((c) => ({ id: c.slug, label: c.label }));
  if (categoriesRes.error) console.error("Lecture des catégories impossible", categoriesRes.error.message);

  const zones: Zone[] = (zonesRes.data ?? []).map((z) => ({ name: z.name, fee: z.fee, group: z.zone_group }));

  return { products, live, categories, zones };
}
