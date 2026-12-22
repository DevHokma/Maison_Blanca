"use server";

import { redirect } from "next/navigation";
import { refresh, revalidatePath, updateTag } from "next/cache";
import { CATALOG_TAG } from "./catalog-server";
import { pickLive, requireSeller } from "./studio-server";
import { nextLiveCode } from "./studio-products-server";
import { PRINT_PALETTE, SIZES, type Print } from "./catalog";
import { ensureCategory, slugify } from "./studio-settings-server";
import { supabaseUrl } from "./supabase/env";
import { createAdminClient } from "./supabase/admin";

type Seller = Awaited<ReturnType<typeof requireSeller>>;
type Db = Seller["supabase"];

export type SaveResult = { ok: false; error: string; field?: string };
export type QuickResult = { ok: true } | { ok: false; error: string };

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PRINTS: Print[] = ["wax", "bogolan", "tie-dye"];
const BUCKET = "product-images";
const MAX_PHOTOS = 8;

/** Seules les photos envoyées dans notre stockage sont acceptées. */
function photoPrefix() {
  return `${supabaseUrl()}/storage/v1/object/public/${BUCKET}/products/`;
}
function storagePath(url: string) {
  const marker = `/object/public/${BUCKET}/`;
  const i = url.indexOf(marker);
  return i >= 0 ? url.slice(i + marker.length) : null;
}

/** Supprime des fichiers du stockage (après vérification de la vendeuse par l'appelant). */
async function removeFiles(urls: string[]) {
  const paths = urls.map(storagePath).filter((p): p is string => !!p);
  if (paths.length) await createAdminClient().storage.from(BUCKET).remove(paths);
}

function isTikTokUrl(value: string) {
  try {
    const u = new URL(value);
    return u.protocol === "https:" && (u.hostname === "tiktok.com" || u.hostname.endsWith(".tiktok.com"));
  } catch {
    return false;
  }
}

/** Le live piloté par le Studio ; créé si besoin quand on y ajoute une tenue. */
async function liveTarget(db: Db, create: boolean) {
  const { data } = await db.from("lives").select("id, is_on, live_products(product_id)").order("created_at", { ascending: false });
  const live = pickLive((data ?? []) as { id: string; is_on: boolean; live_products: unknown[] }[]);
  if (live || !create) return live?.id ?? null;
  const title = `Live du ${new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", timeZone: "Africa/Abidjan" }).format(new Date())}`;
  const { data: created } = await db.from("lives").insert({ title }).select("id").single();
  return created?.id ?? null;
}

async function setInLive(db: Db, productId: string, on: boolean) {
  const liveId = await liveTarget(db, on);
  if (!liveId) return;
  if (on) {
    await db.from("live_products").upsert({ live_id: liveId, product_id: productId }, { onConflict: "live_id,product_id", ignoreDuplicates: true });
  } else {
    await db.from("live_products").delete().eq("live_id", liveId).eq("product_id", productId);
  }
}

/* ---------- Création / modification ---------- */

export async function saveProduct(formData: FormData): Promise<SaveResult> {
  const { supabase: db } = await requireSeller();
  const str = (k: string) => String(formData.get(k) ?? "").trim();
  const on = (k: string) => formData.get(k) === "on";

  const id = str("id");
  if (id && !UUID_RE.test(id)) return { ok: false, error: "Tenue introuvable." };

  const name = str("name").replace(/\s+/g, " ");
  if (name.length < 2 || name.length > 80) return { ok: false, error: "Donne un nom à la tenue.", field: "name" };

  const price = Number(str("price").replace(/\D/g, ""));
  if (!Number.isInteger(price) || price < 500 || price > 5_000_000) {
    return { ok: false, error: "Prix invalide (en FCFA, ex. 14000).", field: "price" };
  }

  // Catégorie existante, ou nouvelle catégorie tapée par la vendeuse (« Autre »).
  // Elle n'est créée qu'après toutes les vérifications.
  let category = str("category");
  const newCategory = category === "__nouvelle__" ? str("category_new") : null;
  if (newCategory !== null) {
    if (!slugify(newCategory)) return { ok: false, error: "Donne un nom à la nouvelle catégorie.", field: "category" };
  } else {
    const { data: known } = category ? await db.from("categories").select("slug").eq("slug", category).maybeSingle() : { data: null };
    if (!known) return { ok: false, error: "Choisis une catégorie.", field: "category" };
  }
  const print = str("print") as Print;
  if (!PRINTS.includes(print)) return { ok: false, error: "Choisis un motif.", field: "print" };

  // Nouvelle tenue sans code choisi à la main : prochain code libre, calculé à l'enregistrement.
  const autoCode = !id && formData.get("live_code_auto") === "1";
  let liveCode = autoCode ? await nextLiveCode(db) : str("live_code").toUpperCase().replace(/\s+/g, "");
  if (liveCode && !/^[A-Z0-9]{1,8}$/.test(liveCode)) {
    return { ok: false, error: "Code live : lettres et chiffres seulement (ex. R20).", field: "live_code" };
  }

  const fabric = str("fabric").slice(0, 80);
  const description = str("description").slice(0, 800);
  const tiktokUrl = str("tiktok_url");
  if (tiktokUrl && !isTikTokUrl(tiktokUrl)) {
    return { ok: false, error: "Colle le lien d'une vidéo TikTok (https://www.tiktok.com/…).", field: "tiktok_url" };
  }

  const stock = SIZES.map((size) => ({ size, quantity: Math.trunc(Number(str(`stock_${size}`) || 0)) }));
  if (stock.some((s) => !Number.isFinite(s.quantity) || s.quantity < 0 || s.quantity > 999)) {
    return { ok: false, error: "Stock invalide.", field: "stock" };
  }
  const uniquePiece = on("unique_piece");
  if (uniquePiece && stock.reduce((a, s) => a + s.quantity, 0) > 1) {
    return { ok: false, error: "Une pièce unique n'a qu'un seul exemplaire : mets 1 dans une seule taille.", field: "stock" };
  }

  let photos: { id?: string; url: string }[];
  try {
    photos = JSON.parse(str("photos") || "[]");
  } catch {
    return { ok: false, error: "Photos illisibles. Réessaie.", field: "photos" };
  }
  const prefix = photoPrefix();
  if (
    !Array.isArray(photos) ||
    photos.length > MAX_PHOTOS ||
    photos.some((p) => typeof p?.url !== "string" || !p.url.startsWith(prefix) || (p.id !== undefined && !UUID_RE.test(p.id)))
  ) {
    return { ok: false, error: "Photos invalides.", field: "photos" };
  }

  if (newCategory !== null) {
    const created = await ensureCategory(db, newCategory);
    if ("error" in created) return { ok: false, error: created.error, field: "category" };
    category = created.id;
  }

  const fields = {
    name,
    price,
    category,
    print,
    live_code: liveCode || null,
    fabric: fabric || null,
    description: description || null,
    tiktok_url: tiktokUrl || null,
    unique_piece: uniquePiece,
    is_new: on("is_new"),
    published: on("published"),
  };

  let productId = id;
  if (id) {
    const { data: current } = await db.from("products").select("print").eq("id", id).maybeSingle();
    if (!current) return { ok: false, error: "Tenue introuvable." };
    // Couleurs de remplacement : seulement si le motif change (on garde celles choisies à la main).
    const palette = current.print !== print ? { palette: PRINT_PALETTE[print] } : {};
    const { error } = await db.from("products").update({ ...fields, ...palette }).eq("id", id);
    if (error) return productError(error, await nextLiveCode(db));
  } else {
    const base = slugify(name) || "tenue";
    let created: { id: string } | null = null;
    let slug = base;
    for (let attempt = 0; attempt < 5 && !created; attempt++) {
      const { data, error } = await db
        .from("products")
        .insert({ ...fields, live_code: liveCode || null, slug, palette: PRINT_PALETTE[print] })
        .select("id")
        .single();
      if (!error) created = data;
      else if (error.code === "23505" && error.message.includes("slug")) slug = `${base}-${Math.random().toString(36).slice(2, 6)}`;
      // Code automatique pris entre-temps (deux tenues créées en même temps) : on prend le suivant.
      else if (autoCode && error.code === "23505" && error.message.includes("live_code")) liveCode = await nextLiveCode(db);
      else return productError(error, await nextLiveCode(db));
    }
    if (!created) return { ok: false, error: "Enregistrement impossible. Réessaie." };
    productId = created.id;
  }

  const stockRes = await db
    .from("product_stock")
    .upsert(stock.map((s) => ({ product_id: productId, ...s })), { onConflict: "product_id,size" });
  if (stockRes.error) return { ok: false, error: "Stock non enregistré. Réessaie.", field: "stock" };

  const photoError = await syncPhotos(db, productId, photos);
  if (photoError) return { ok: false, error: photoError, field: "photos" };

  await setInLive(db, productId, on("in_live"));

  updateTag(CATALOG_TAG);
  revalidatePath("/studio/tenues"); // la liste doit refléter le changement au retour
  redirect("/studio/tenues");
}

function productError(error: { code?: string; message: string }, freeCode: string): SaveResult {
  if (error.code === "23505" && error.message.includes("live_code")) {
    return { ok: false, error: `Ce code live est déjà pris par une autre tenue. Prends ${freeCode} : il est libre.`, field: "live_code" };
  }
  return { ok: false, error: "Enregistrement impossible. Réessaie." };
}

/** Photos d'origine : garde l'ordre voulu, ajoute les nouvelles, supprime celles retirées (et leurs fichiers). */
async function syncPhotos(db: Db, productId: string, photos: { id?: string; url: string }[]) {
  const { data: existing } = await db
    .from("product_images")
    .select("id, url")
    .eq("product_id", productId)
    .is("body_type", null);
  const keep = new Set(photos.filter((p) => p.id).map((p) => p.id));
  const removed = (existing ?? []).filter((e) => !keep.has(e.id));
  if (removed.length) {
    await db.from("product_images").delete().in("id", removed.map((r) => r.id));
    await removeFiles(removed.map((r) => r.url));
  }

  const known = new Set((existing ?? []).map((e) => e.id));
  for (const [position, p] of photos.entries()) {
    const res =
      p.id && known.has(p.id)
        ? await db.from("product_images").update({ position }).eq("id", p.id)
        : await db.from("product_images").insert({ product_id: productId, url: p.url, body_type: null, status: "validated", position });
    if (res.error) return "Photo non enregistrée. Réessaie.";
  }
  return null;
}

/* ---------- Actions rapides depuis la liste ---------- */

export async function setPublished(productId: string, published: boolean): Promise<QuickResult> {
  const { supabase: db } = await requireSeller();
  if (!UUID_RE.test(productId)) return { ok: false, error: "Tenue introuvable." };
  const { error } = await db.from("products").update({ published }).eq("id", productId);
  if (error) return { ok: false, error: "Mise à jour impossible. Réessaie." };
  updateTag(CATALOG_TAG);
  refresh();
  return { ok: true };
}

export async function setProductInLive(productId: string, inLive: boolean): Promise<QuickResult> {
  const { supabase: db } = await requireSeller();
  if (!UUID_RE.test(productId)) return { ok: false, error: "Tenue introuvable." };
  await setInLive(db, productId, inLive);
  updateTag(CATALOG_TAG);
  refresh();
  return { ok: true };
}

export async function deleteProduct(productId: string): Promise<QuickResult> {
  const { supabase: db } = await requireSeller();
  if (!UUID_RE.test(productId)) return { ok: false, error: "Tenue introuvable." };
  const { data: images } = await db.from("product_images").select("url").eq("product_id", productId);
  // Les commandes passées gardent leur copie du nom et du prix (order_lines).
  const { error } = await db.from("products").delete().eq("id", productId);
  if (error) return { ok: false, error: "Suppression impossible. Réessaie." };
  await removeFiles((images ?? []).map((i) => i.url));
  updateTag(CATALOG_TAG);
  revalidatePath("/studio/tenues"); // la liste doit refléter le changement au retour
  redirect("/studio/tenues");
}
