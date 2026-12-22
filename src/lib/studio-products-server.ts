import "server-only";
import { pickLive, requireSeller } from "./studio-server";
import { PRINT_PALETTE, SIZES, type BodyType, type Category, type Print, type Size } from "./catalog";
import type { TryOnPhoto } from "./studio-tryon-actions";

/** Tenue telle que la voit le Studio (y compris les brouillons non publiés). */
export type StudioProduct = {
  id: string;
  slug: string;
  name: string;
  price: number;
  category: Category;
  print: Print;
  liveCode: string;
  fabric: string;
  description: string;
  tiktokUrl: string;
  uniquePiece: boolean;
  isNew: boolean;
  published: boolean;
  inLive: boolean;
  stock: Record<Size, number>;
  /** Photos d'origine (prises par la vendeuse), dans l'ordre : la 1re est la principale. */
  photos: { id: string; url: string }[];
  /** Photos IA sur les mannequins : gardées (affichées en boutique) ou proposées. */
  tryOns: TryOnPhoto[];
  palette: [string, string, string];
};

type Row = {
  id: string;
  slug: string;
  name: string;
  price: number;
  category: string;
  print: string | null;
  live_code: string | null;
  fabric: string | null;
  description: string | null;
  tiktok_url: string | null;
  unique_piece: boolean;
  is_new: boolean;
  published: boolean;
  palette: string[];
  product_stock: { size: Size; quantity: number }[];
  product_images: { id: string; url: string; body_type: string | null; position: number; status: string }[];
};

const SELECT =
  "id, slug, name, price, category, print, live_code, fabric, description, tiktok_url, unique_piece, is_new, published, palette, product_stock(size, quantity), product_images(id, url, body_type, position, status)";

function toStudioProduct(r: Row, liveIds: Set<string>): StudioProduct {
  const stock = Object.fromEntries(SIZES.map((s) => [s, 0])) as Record<Size, number>;
  for (const s of r.product_stock) stock[s.size] = s.quantity;
  const images = [...r.product_images].sort((a, b) => a.position - b.position);
  const print = (["wax", "bogolan", "tie-dye"].includes(r.print ?? "") ? r.print : "wax") as Print;
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    price: r.price,
    category: r.category,
    print,
    liveCode: r.live_code ?? "",
    fabric: r.fabric ?? "",
    description: r.description ?? "",
    tiktokUrl: r.tiktok_url ?? "",
    uniquePiece: r.unique_piece,
    isNew: r.is_new,
    published: r.published,
    inLive: liveIds.has(r.id),
    stock,
    photos: images.filter((i) => !i.body_type).map((i) => ({ id: i.id, url: i.url })),
    tryOns: images
      .filter((i) => i.body_type)
      .map((i) => ({ id: i.id, url: i.url, bodyType: i.body_type as BodyType, validated: i.status === "validated" })),
    palette: r.palette.length >= 3 ? (r.palette.slice(0, 3) as [string, string, string]) : PRINT_PALETTE[print],
  };
}

async function liveProductIds(supabase: Awaited<ReturnType<typeof requireSeller>>["supabase"]) {
  const { data } = await supabase
    .from("lives")
    .select("id, is_on, live_products(product_id)")
    .order("created_at", { ascending: false });
  const live = pickLive((data ?? []) as { id: string; is_on: boolean; live_products: { product_id: string }[] }[]);
  return {
    live: live ? { id: live.id, isOn: live.is_on } : null,
    ids: new Set((live?.live_products ?? []).map((lp) => lp.product_id)),
  };
}

export async function listStudioProducts() {
  const { supabase } = await requireSeller();
  const [res, live] = await Promise.all([
    supabase.from("products").select(SELECT).order("created_at", { ascending: false }).returns<Row[]>(),
    liveProductIds(supabase),
  ]);
  if (res.error) throw new Error(`Tenues illisibles : ${res.error.message}`);
  return { products: (res.data ?? []).map((r) => toStudioProduct(r, live.ids)), live: live.live };
}

export async function getStudioProduct(id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { supabase } = await requireSeller();
  const [res, live] = await Promise.all([
    supabase.from("products").select(SELECT).eq("id", id).maybeSingle<Row>(),
    liveProductIds(supabase),
  ]);
  if (res.error) throw new Error(`Tenue illisible : ${res.error.message}`);
  return res.data ? toStudioProduct(res.data, live.ids) : null;
}

/**
 * Prochain code live libre : R + (plus grand numéro déjà utilisé + 1), sur 2 chiffres au moins.
 * On compte aussi les codes des commandes passées : un code d'une tenue supprimée n'est pas
 * redonné, pour ne pas mélanger avec un vieux commentaire TikTok ou une ancienne commande.
 */
export async function nextLiveCode(db: Awaited<ReturnType<typeof requireSeller>>["supabase"]) {
  const [products, lines] = await Promise.all([
    db.from("products").select("live_code").like("live_code", "R%"),
    db.from("order_lines").select("live_code").like("live_code", "R%"),
  ]);
  let max = 0;
  for (const row of [...(products.data ?? []), ...(lines.data ?? [])]) {
    const m = /^R(\d{1,6})$/.exec(row.live_code ?? "");
    if (m) max = Math.max(max, Number(m[1]));
  }
  return `R${String(max + 1).padStart(2, "0")}`;
}

/** Code proposé dans le formulaire d'une nouvelle tenue. */
export async function suggestLiveCode() {
  const { supabase } = await requireSeller();
  return nextLiveCode(supabase);
}
