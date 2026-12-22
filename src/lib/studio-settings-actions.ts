"use server";

import { refresh, updateTag } from "next/cache";
import { CATALOG_TAG } from "./catalog-server";
import { EXPEDITION, type ZoneGroup } from "./delivery";
import { requireSeller } from "./studio-server";
import { cleanCategoryLabel, ensureCategory, slugify } from "./studio-settings-server";

export type SettingsResult = { ok: true; id?: string } | { ok: false; error: string };

const fail = (error: string): SettingsResult => ({ ok: false, error });

/** Après une modification : la boutique (en cache) et l'écran du Studio se rechargent. */
function done(id?: string): SettingsResult {
  updateTag(CATALOG_TAG);
  refresh();
  return { ok: true, id };
}

/* ---------- Catégories ---------- */

export async function addCategory(label: unknown): Promise<SettingsResult> {
  const { supabase } = await requireSeller();
  if (typeof label !== "string") return fail("Nom invalide.");
  const res = await ensureCategory(supabase, label);
  return "error" in res ? fail(res.error) : done(res.id);
}

export async function renameCategory(id: unknown, label: unknown): Promise<SettingsResult> {
  const { supabase } = await requireSeller();
  if (typeof id !== "string" || typeof label !== "string") return fail("Nom invalide.");
  const clean = cleanCategoryLabel(label);
  if (clean.length < 2 || !slugify(clean)) return fail("Donne un nom à la catégorie (2 lettres au moins).");
  const { error } = await supabase.from("categories").update({ label: clean }).eq("slug", id);
  if (error) return fail("Nom non enregistré. Réessaie.");
  return done(id);
}

export async function deleteCategory(id: unknown): Promise<SettingsResult> {
  const { supabase } = await requireSeller();
  if (typeof id !== "string") return fail("Catégorie introuvable.");

  const [{ count }, { count: total }] = await Promise.all([
    supabase.from("products").select("id", { count: "exact", head: true }).eq("category", id),
    supabase.from("categories").select("slug", { count: "exact", head: true }),
  ]);
  if (count) {
    return fail(
      `${count} tenue${count > 1 ? "s sont" : " est"} dans cette catégorie : change-${count > 1 ? "les" : "la"} de catégorie d'abord.`,
    );
  }
  if ((total ?? 0) <= 1) return fail("Il faut garder au moins une catégorie.");

  const { error } = await supabase.from("categories").delete().eq("slug", id);
  if (error) {
    if (error.code === "23503") return fail("Des tenues sont encore dans cette catégorie.");
    return fail("Suppression impossible. Réessaie.");
  }
  return done();
}

/* ---------- Zones de livraison ---------- */

const GROUPS: ZoneGroup[] = ["abidjan", "autour", "expedition"];

function validFee(fee: unknown): fee is number {
  return typeof fee === "number" && Number.isInteger(fee) && fee >= 0 && fee <= 100_000;
}

export async function setZoneFee(name: unknown, fee: unknown): Promise<SettingsResult> {
  const { supabase } = await requireSeller();
  if (typeof name !== "string") return fail("Zone introuvable.");
  if (!validFee(fee)) return fail("Frais invalides (entre 0 et 100 000 FCFA).");
  const { error } = await supabase.from("delivery_zones").update({ fee }).eq("name", name);
  if (error) return fail("Frais non enregistrés. Réessaie.");
  return done();
}

export async function setZoneActive(name: unknown, active: unknown): Promise<SettingsResult> {
  const { supabase } = await requireSeller();
  if (typeof name !== "string" || typeof active !== "boolean") return fail("Zone introuvable.");
  if (!active) {
    const { count } = await supabase.from("delivery_zones").select("name", { count: "exact", head: true }).eq("active", true);
    if ((count ?? 0) <= 1) return fail("Il faut garder au moins une zone de livraison.");
  }
  const { error } = await supabase.from("delivery_zones").update({ active }).eq("name", name);
  if (error) return fail("Changement non enregistré. Réessaie.");
  return done();
}

export async function addZone(rawName: unknown, group: unknown, fee: unknown): Promise<SettingsResult> {
  const { supabase } = await requireSeller();
  const name = typeof rawName === "string" ? rawName.trim().replace(/\s+/g, " ") : "";
  if (name.length < 2 || name.length > 40 || !/^[\p{L}][\p{L}\d' .-]*$/u.test(name)) {
    return fail("Nom de commune invalide (lettres, espaces, tirets).");
  }
  if (!GROUPS.includes(group as ZoneGroup) || group === "expedition") return fail("Choisis Abidjan ou Autour d'Abidjan.");
  if (!validFee(fee)) return fail("Frais invalides (entre 0 et 100 000 FCFA).");

  const { data: last } = await supabase
    .from("delivery_zones")
    .select("position")
    .eq("zone_group", group)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();
  const { error } = await supabase
    .from("delivery_zones")
    .insert({ name, fee, zone_group: group, position: (last?.position ?? 0) + 1 });
  if (error) {
    if (error.code === "23505") return fail("Cette commune est déjà dans la liste.");
    return fail("Commune non ajoutée. Réessaie.");
  }
  return done(name);
}

export async function deleteZone(name: unknown): Promise<SettingsResult> {
  const { supabase } = await requireSeller();
  if (typeof name !== "string") return fail("Zone introuvable.");
  if (name === EXPEDITION) return fail("Cette zone sert aux expéditions : mets-la en pause si tu n'expédies plus.");
  const { error } = await supabase.from("delivery_zones").delete().eq("name", name);
  if (error) {
    // Des commandes gardent le nom de la commune : on ne peut que la mettre en pause.
    if (error.code === "23503") return fail("Des commandes ont été livrées ici : mets plutôt la zone en pause.");
    return fail("Suppression impossible. Réessaie.");
  }
  return done();
}
