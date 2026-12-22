"use server";

import { headers } from "next/headers";
import { updateTag } from "next/cache";
import { CATALOG_TAG } from "./catalog-server";
import { requireSeller } from "./studio-server";
import { rateLimit } from "./rate-limit";
import { BODY_TYPES, type BodyType } from "./catalog";
import { createAdminClient } from "./supabase/admin";
import { supabaseUrl } from "./supabase/env";
import { dressMannequin, TryOnError, tryOnEnabled } from "./tryon";

export type TryOnPhoto = { id: string; url: string; bodyType: BodyType; validated: boolean };
export type TryOnResult = { ok: true; photo: TryOnPhoto } | { ok: false; error: string };
export type TryOnQuick = { ok: true } | { ok: false; error: string };

type Db = Awaited<ReturnType<typeof requireSeller>>["supabase"];

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const BUCKET = "product-images";
/** Garde-fou sur la dépense : au plus 60 photos générées par vendeuse et par jour. */
const DAILY_MAX = 60;
/** Photos de la tenue envoyées au modèle (la principale d'abord). */
const OUTFIT_PHOTOS = 3;

function isBodyType(v: string): v is BodyType {
  return BODY_TYPES.some((b) => b.id === v);
}

function storagePath(url: string) {
  const marker = `/object/public/${BUCKET}/`;
  const i = url.indexOf(marker);
  return i >= 0 ? url.slice(i + marker.length) : null;
}

async function removeFiles(urls: string[]) {
  const paths = urls.map(storagePath).filter((p): p is string => !!p);
  if (paths.length) await createAdminClient().storage.from(BUCKET).remove(paths);
}

/** Adresse du site qui reçoit la requête : les photos des mannequins y sont servies. */
async function siteOrigin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (!host) return process.env.NEXT_PUBLIC_SITE_URL ?? "https://maisonblanca.com";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

/**
 * Habille les mannequins demandés avec la tenue (photos déjà enregistrées), en parallèle :
 * Next exécute les actions serveur une par une côté client, donc tout se fait dans un seul appel.
 * Chaque résultat est une proposition : la boutique ne l'affiche qu'une fois gardée par la vendeuse.
 */
export async function generateTryOns(productId: string, bodyTypes: string[]): Promise<Partial<Record<BodyType, TryOnResult>>> {
  const { supabase: db, userId } = await requireSeller();
  const wanted = [...new Set(bodyTypes)].filter(isBodyType);
  if (!UUID_RE.test(productId) || !wanted.length) return {};
  if (!tryOnEnabled()) {
    return Object.fromEntries(wanted.map((b) => [b, { ok: false, error: "L'essayage IA n'est pas encore activé." }]));
  }

  const { data: photos } = await db
    .from("product_images")
    .select("url")
    .eq("product_id", productId)
    .is("body_type", null)
    .order("position")
    .limit(OUTFIT_PHOTOS);
  if (!photos?.length) {
    const error = "Ajoute d'abord une photo de la tenue, puis enregistre.";
    return Object.fromEntries(wanted.map((b) => [b, { ok: false, error }]));
  }

  const origin = await siteOrigin();
  const outfitUrls = photos.map((p) => p.url);
  const results = await Promise.all(wanted.map((b) => generateOne(db, userId, productId, b, origin, outfitUrls)));
  return Object.fromEntries(wanted.map((b, i) => [b, results[i]]));
}

async function generateOne(
  db: Db,
  userId: string,
  productId: string,
  bodyType: BodyType,
  origin: string,
  outfitUrls: string[],
): Promise<TryOnResult> {
  if (!(await rateLimit(`tryon:${userId}`, DAILY_MAX, 24 * 60 * 60))) {
    return { ok: false, error: "Limite du jour atteinte (60 photos). Réessaie demain." };
  }

  let webp: Buffer;
  try {
    webp = await dressMannequin({ origin, bodyType, outfitUrls });
  } catch (e) {
    console.error("generateTryOn", bodyType, e);
    const message = e instanceof Error ? e.message : "";
    if (/auth|api key|oidc|unauthorized|401|403/i.test(message)) {
      return { ok: false, error: "L'essayage IA n'est pas encore activé sur le site." };
    }
    if (e instanceof TryOnError) return { ok: false, error: "Habillage raté. Refais-le, ou change de photo." };
    return { ok: false, error: "Habillage impossible pour le moment. Réessaie dans un instant." };
  }

  const path = `products/essayage/${crypto.randomUUID()}.webp`;
  const upload = await createAdminClient().storage.from(BUCKET).upload(path, webp, {
    contentType: "image/webp",
    cacheControl: "31536000",
    upsert: false,
  });
  if (upload.error) return { ok: false, error: "Photo non enregistrée. Réessaie." };
  const url = `${supabaseUrl()}/storage/v1/object/public/${BUCKET}/${path}`;

  // Une seule proposition par mannequin : l'ancienne (non gardée) est remplacée.
  const { data: old } = await db
    .from("product_images")
    .select("id, url")
    .eq("product_id", productId)
    .eq("body_type", bodyType)
    .neq("status", "validated");
  if (old?.length) {
    await db.from("product_images").delete().in("id", old.map((o) => o.id));
    await removeFiles(old.map((o) => o.url));
  }

  const { data: row, error } = await db
    .from("product_images")
    .insert({ product_id: productId, body_type: bodyType, url, status: "generated", position: 0 })
    .select("id")
    .single();
  if (error || !row) {
    await removeFiles([url]);
    return { ok: false, error: "Photo non enregistrée. Réessaie." };
  }
  return { ok: true, photo: { id: row.id, url, bodyType, validated: false } };
}

/** Garde la proposition : elle remplace la photo de ce mannequin dans la boutique. */
export async function keepTryOn(imageId: string): Promise<TryOnQuick> {
  const { supabase: db } = await requireSeller();
  if (!UUID_RE.test(imageId)) return { ok: false, error: "Photo introuvable." };
  const { data: img } = await db.from("product_images").select("id, product_id, body_type").eq("id", imageId).maybeSingle();
  if (!img?.body_type) return { ok: false, error: "Photo introuvable." };

  const { data: previous } = await db
    .from("product_images")
    .select("id, url")
    .eq("product_id", img.product_id)
    .eq("body_type", img.body_type)
    .eq("status", "validated");
  const { error } = await db.from("product_images").update({ status: "validated" }).eq("id", imageId);
  if (error) return { ok: false, error: "Mise à jour impossible. Réessaie." };
  if (previous?.length) {
    await db.from("product_images").delete().in("id", previous.map((p) => p.id));
    await removeFiles(previous.map((p) => p.url));
  }
  updateTag(CATALOG_TAG);
  return { ok: true };
}

/** Retire une photo de mannequin (proposition ou photo en boutique). */
export async function removeTryOn(imageId: string): Promise<TryOnQuick> {
  const { supabase: db } = await requireSeller();
  if (!UUID_RE.test(imageId)) return { ok: false, error: "Photo introuvable." };
  const { data: img } = await db.from("product_images").select("id, url, body_type, status").eq("id", imageId).maybeSingle();
  if (!img?.body_type) return { ok: false, error: "Photo introuvable." };
  const { error } = await db.from("product_images").delete().eq("id", imageId);
  if (error) return { ok: false, error: "Suppression impossible. Réessaie." };
  await removeFiles([img.url]);
  if (img.status === "validated") updateTag(CATALOG_TAG);
  return { ok: true };
}
