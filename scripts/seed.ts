/**
 * Importe les 8 tenues de démonstration dans Supabase (products, product_stock)
 * et crée le live en cours + le prochain live.
 *
 * Lancer (PowerShell, à la racine du projet) :
 *   npx tsx scripts/seed.ts
 *
 * Utilise la clé secrète de .env.local. Peut être relancé sans créer de doublons
 * (mise à jour par slug). Attention : il remet le stock aux valeurs de démo.
 */
import { createClient } from "@supabase/supabase-js";
import { SIZES, type Category } from "../src/lib/catalog";
import { PRODUCTS } from "./seed-data";

process.loadEnvFile(".env.local");

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secret = process.env.SUPABASE_SECRET_KEY;
if (!url || !secret) {
  console.error("NEXT_PUBLIC_SUPABASE_URL et SUPABASE_SECRET_KEY doivent être dans .env.local");
  process.exit(1);
}

const supabase = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });

const CATEGORY_TO_DB: Record<Category, string> = {
  combinaisons: "combinaisons",
  "robes-longues": "robes",
  ensembles: "ensembles",
};

function fail(step: string, error: { message: string } | null) {
  if (!error) return;
  console.error(`✗ ${step} : ${error.message}`);
  process.exit(1);
}

/** Prochain samedi à 20h, heure d'Abidjan (UTC). */
function nextSaturday20h() {
  const d = new Date();
  d.setUTCHours(20, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + ((6 - d.getUTCDay() + 7) % 7 || 7));
  return d.toISOString();
}

async function main() {
  // 1. Tenues. created_at décroissant pour garder l'ordre de la démo (la plus récente en premier).
  const base = Date.now();
  const rows = PRODUCTS.map((p, i) => ({
    slug: p.slug,
    name: p.name,
    price: p.price,
    category: CATEGORY_TO_DB[p.category],
    print: p.print,
    live_code: p.liveCode,
    fabric: p.fabric,
    description: p.description,
    palette: p.palette,
    unique_piece: !!p.uniquePiece,
    is_new: !!p.isNew,
    tiktok_url: p.tiktokUrl ?? null,
    published: true,
    created_at: new Date(base - i * 60_000).toISOString(),
  }));

  const { data: saved, error } = await supabase.from("products").upsert(rows, { onConflict: "slug" }).select("id, slug");
  fail("tenues", error);
  const idBySlug = new Map(saved!.map((r) => [r.slug as string, r.id as string]));
  console.log(`✓ ${saved!.length} tenues`);

  // 2. Stock : une ligne par taille (0 quand la taille n'existe pas dans la démo).
  const stock = PRODUCTS.flatMap((p) =>
    SIZES.map((size) => ({ product_id: idBySlug.get(p.slug)!, size, quantity: p.stock[size] ?? 0 })),
  );
  const { error: stockError } = await supabase.from("product_stock").upsert(stock, { onConflict: "product_id,size" });
  fail("stock", stockError);
  console.log(`✓ ${stock.length} lignes de stock`);

  // 3. Lives : on repart de zéro pour les lives de démo.
  fail("anciens lives", (await supabase.from("lives").delete().in("title", ["Live du 15 déc.", "Prochain live"])).error);

  const { data: live, error: liveError } = await supabase
    .from("lives")
    .insert({ title: "Live du 15 déc.", is_on: true })
    .select("id")
    .single();
  fail("live en cours (un autre live est peut-être déjà actif)", liveError);

  const liveLinks = PRODUCTS.filter((p) => p.inLive).map((p, position) => ({
    live_id: live!.id,
    product_id: idBySlug.get(p.slug)!,
    position,
  }));
  fail("tenues du live", (await supabase.from("live_products").insert(liveLinks)).error);
  console.log(`✓ Live en cours avec ${liveLinks.length} tenues`);

  fail(
    "prochain live",
    (await supabase.from("lives").insert({ title: "Prochain live", starts_at: nextSaturday20h(), is_on: false })).error,
  );
  console.log("✓ Prochain live : samedi 20h");
}

main();
