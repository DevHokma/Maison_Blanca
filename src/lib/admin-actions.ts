"use server";

import { randomInt } from "node:crypto";
import { refresh } from "next/cache";
import { createAdminClient } from "./supabase/admin";
import { requireAdmin } from "./studio-server";
import { isWeakPin, normalizeStudioPhone, studioLoginEmail } from "./pin";
import { authPassword } from "./pin-secret";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** PIN provisoire : 6 chiffres tirés au hasard (crypto), jamais un code trop simple. */
function temporaryPin() {
  let pin = "";
  do pin = String(randomInt(0, 1_000_000)).padStart(6, "0");
  while (isWeakPin(pin));
  return pin;
}

/** Ce que le super admin voit une seule fois, pour l'envoyer par WhatsApp. */
export type AccessResult =
  | { ok: true; name: string; phone: string; pin: string; isNew: boolean }
  | { ok: false; error: string };

export type CreateAccountState = AccessResult | null;

export async function createAccount(_prev: CreateAccountState, formData: FormData): Promise<CreateAccountState> {
  await requireAdmin();
  const name = String(formData.get("name") ?? "").trim().replace(/\s+/g, " ");
  const phone = normalizeStudioPhone(String(formData.get("phone") ?? ""));
  if (name.length < 2 || name.length > 60) return { ok: false, error: "Indique le nom de la vendeuse." };
  if (!phone) return { ok: false, error: "Numéro invalide : 10 chiffres, ex. 07 79 67 68 70." };

  const admin = createAdminClient();
  const { data: existing } = await admin.from("sellers").select("user_id").eq("phone", phone).maybeSingle();
  if (existing) return { ok: false, error: "Ce numéro a déjà un compte. Utilise « Nouveau code » sur sa fiche." };

  const pin = temporaryPin();
  const { data, error } = await admin.auth.admin.createUser({
    email: studioLoginEmail(phone),
    password: authPassword(phone, pin),
    email_confirm: true,
    user_metadata: { name },
  });
  if (error || !data.user) {
    return { ok: false, error: /already/i.test(error?.message ?? "") ? "Ce numéro existe déjà dans Supabase Auth." : "Création impossible. Réessaie." };
  }

  const { error: insertError } = await admin
    .from("sellers")
    .insert({ user_id: data.user.id, name, phone, role: "seller", must_change_pin: true });
  if (insertError) {
    await admin.auth.admin.deleteUser(data.user.id);
    return { ok: false, error: "Création impossible. Réessaie." };
  }
  refresh();
  return { ok: true, name, phone, pin, isNew: true };
}

export async function resetPin(userId: string): Promise<AccessResult> {
  await requireAdmin();
  if (!UUID_RE.test(userId)) return { ok: false, error: "Compte introuvable." };
  const admin = createAdminClient();
  const { data: account } = await admin.from("sellers").select("name, phone").eq("user_id", userId).maybeSingle();
  if (!account?.phone) return { ok: false, error: "Compte introuvable." };

  const pin = temporaryPin();
  const { error } = await admin.auth.admin.updateUserById(userId, { password: authPassword(account.phone, pin) });
  if (error) return { ok: false, error: "Impossible de changer le code. Réessaie." };
  await admin
    .from("sellers")
    .update({ must_change_pin: true, failed_attempts: 0, locked_until: null })
    .eq("user_id", userId);
  refresh();
  return { ok: true, name: account.name, phone: account.phone, pin, isNew: false };
}

export async function setAccountActive(userId: string, active: boolean): Promise<{ ok: boolean; error?: string }> {
  const me = await requireAdmin();
  if (!UUID_RE.test(userId)) return { ok: false, error: "Compte introuvable." };
  if (userId === me.userId) return { ok: false, error: "Tu ne peux pas bloquer ton propre compte." };

  const admin = createAdminClient();
  const { error } = await admin.from("sellers").update({ active }).eq("user_id", userId);
  if (error) return { ok: false, error: "Mise à jour impossible. Réessaie." };
  // Bloqué : plus aucun droit tout de suite (is_seller) et sa session ne peut plus se renouveler.
  await admin.auth.admin.updateUserById(userId, { ban_duration: active ? "none" : "876000h" });
  refresh();
  return { ok: true };
}

export async function unlockAccount(userId: string): Promise<{ ok: boolean; error?: string }> {
  await requireAdmin();
  if (!UUID_RE.test(userId)) return { ok: false, error: "Compte introuvable." };
  const { error } = await createAdminClient()
    .from("sellers")
    .update({ failed_attempts: 0, locked_until: null })
    .eq("user_id", userId);
  if (error) return { ok: false, error: "Déblocage impossible. Réessaie." };
  refresh();
  return { ok: true };
}
