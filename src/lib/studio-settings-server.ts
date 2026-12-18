import "server-only";

import { requireSeller } from "./studio-server";
import type { ZoneGroup } from "./delivery";

type Db = Awaited<ReturnType<typeof requireSeller>>["supabase"];

export type StudioCategory = { id: string; label: string; count: number };
export type StudioZone = { name: string; fee: number; group: ZoneGroup; active: boolean; orders: number };

/** « Robes de soirée » → « robes-de-soiree » */
export function slugify(text: string, max = 60) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, max)
    .replace(/-+$/, "");
}

/** Nom de catégorie propre : espaces réduits, première lettre en majuscule. */
export function cleanCategoryLabel(raw: string) {
  const label = raw.trim().replace(/\s+/g, " ").slice(0, 30);
  return label.charAt(0).toUpperCase() + label.slice(1);
}

/**
 * Retrouve la catégorie qui porte ce nom, ou la crée à la fin de la liste.
 * Renvoie son identifiant, ou un message d'erreur.
 */
export async function ensureCategory(db: Db, rawLabel: string): Promise<{ id: string } | { error: string }> {
  const label = cleanCategoryLabel(rawLabel);
  const id = slugify(label, 40);
  if (label.length < 2 || !id) return { error: "Donne un nom à la catégorie (2 lettres au moins)." };

  const { data: existing } = await db.from("categories").select("slug").eq("slug", id).maybeSingle();
  if (existing) return { id };

  const { data: last } = await db
    .from("categories")
    .select("position")
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();
  const { error } = await db.from("categories").insert({ slug: id, label, position: (last?.position ?? 0) + 1 });
  if (error && error.code !== "23505") {
    console.error("ensureCategory", error);
    return { error: "Catégorie non créée. Réessaie." };
  }
  return { id };
}

/** Catégories du Studio, avec le nombre de tenues de chacune. */
export async function listStudioCategories(db?: Db): Promise<StudioCategory[]> {
  const supabase = db ?? (await requireSeller()).supabase;
  const [cats, products] = await Promise.all([
    supabase.from("categories").select("slug, label").order("position").order("label"),
    supabase.from("products").select("category"),
  ]);
  if (cats.error) throw new Error(`Catégories illisibles : ${cats.error.message}`);
  const counts = new Map<string, number>();
  for (const p of products.data ?? []) counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
  return (cats.data ?? []).map((c) => ({ id: c.slug, label: c.label, count: counts.get(c.slug) ?? 0 }));
}

/** Toutes les zones (y compris celles mises en pause), avec le nombre de commandes passées. */
export async function listStudioZones(): Promise<StudioZone[]> {
  const { supabase } = await requireSeller();
  const [zones, orders] = await Promise.all([
    supabase.from("delivery_zones").select("name, fee, zone_group, active").order("position").order("name"),
    supabase.from("orders").select("commune").not("commune", "is", null),
  ]);
  if (zones.error) throw new Error(`Zones illisibles : ${zones.error.message}`);
  const counts = new Map<string, number>();
  for (const o of orders.data ?? []) counts.set(o.commune, (counts.get(o.commune) ?? 0) + 1);
  return (zones.data ?? []).map((z) => ({
    name: z.name,
    fee: z.fee,
    group: z.zone_group as ZoneGroup,
    active: z.active,
    orders: counts.get(z.name) ?? 0,
  }));
}
