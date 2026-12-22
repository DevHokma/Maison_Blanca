"use server";

import { redirect } from "next/navigation";
import { refresh, updateTag } from "next/cache";
import { createSessionClient } from "./supabase/server";
import { createAdminClient } from "./supabase/admin";
import { getSeller, requireSeller, STUDIO_LOGIN, STUDIO_NEW_PIN } from "./studio-server";
import { PIN_RE, isWeakPin, normalizeStudioPhone, studioLoginEmail } from "./pin";
import { authPassword, hasPinSecret } from "./pin-secret";
import { CATALOG_TAG } from "./catalog-server";
import type { OrderStatus } from "@/store/shop";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type ActionResult = { ok: true } | { ok: false; error: string };

/* ---------- Connexion : téléphone + PIN ---------- */

export type SignInState = { error?: string; phone?: string };

function lockedMessage(until: string) {
  const minutes = Math.min(15, Math.max(1, Math.ceil((new Date(until).getTime() - Date.now()) / 60_000)));
  return `Trop d'essais ratés. Réessaie dans ${minutes} min.`;
}

export async function signIn(_prev: SignInState, formData: FormData): Promise<SignInState> {
  const rawPhone = String(formData.get("phone") ?? "");
  const pin = String(formData.get("pin") ?? "").trim();
  const phone = normalizeStudioPhone(rawPhone);
  if (!phone || !PIN_RE.test(pin)) {
    return { error: "Entre ton numéro (10 chiffres) et ton code à 6 chiffres.", phone: rawPhone };
  }

  const admin = createAdminClient();
  const { data: account } = await admin
    .from("sellers")
    .select("user_id, active, must_change_pin, locked_until")
    .eq("phone", phone)
    .maybeSingle();
  if (account?.locked_until && new Date(account.locked_until).getTime() > Date.now()) {
    return { error: lockedMessage(account.locked_until), phone: rawPhone };
  }
  if (account && !account.active) return { error: "Ce compte est bloqué.", phone: rawPhone };

  const supabase = await createSessionClient();
  const email = studioLoginEmail(phone);
  let { error } = await supabase.auth.signInWithPassword({ email, password: authPassword(phone, pin) });
  // Compte créé avant le secret : son mot de passe est encore le PIN. On le passe au nouveau format.
  if (error && hasPinSecret() && account && error.code === "invalid_credentials") {
    const legacy = await supabase.auth.signInWithPassword({ email, password: pin });
    if (!legacy.error) {
      error = null;
      await admin.auth.admin.updateUserById(account.user_id, { password: authPassword(phone, pin) });
    }
  }
  if (error) {
    if (account) {
      const { data: until } = await admin.rpc("seller_login_failed", { p_user_id: account.user_id });
      if (until) return { error: lockedMessage(until as string), phone: rawPhone };
    }
    if (error.status === 429) return { error: "Trop d'essais. Patiente quelques minutes.", phone: rawPhone };
    const wrong = error.code === "invalid_credentials" || /invalid login/i.test(error.message);
    return {
      error: wrong ? "Numéro ou code incorrect." : "Connexion impossible pour le moment. Réessaie dans un instant.",
      phone: rawPhone,
    };
  }

  // Un compte Supabase ne suffit pas : il faut être dans `sellers` et actif.
  if (!account?.active) {
    await supabase.auth.signOut();
    return { error: "Ce compte n'a pas accès au Studio.", phone: rawPhone };
  }
  await admin.from("sellers").update({ failed_attempts: 0, locked_until: null }).eq("user_id", account.user_id);
  redirect(account.must_change_pin ? STUDIO_NEW_PIN : "/studio");
}

export async function signOut() {
  const supabase = await createSessionClient();
  await supabase.auth.signOut();
  redirect(STUDIO_LOGIN);
}

/* ---------- Choix du PIN (première connexion ou après réinitialisation) ---------- */

export type PinState = { error?: string };

export async function changePin(_prev: PinState, formData: FormData): Promise<PinState> {
  const seller = await getSeller();
  if (!seller) redirect(STUDIO_LOGIN);

  const pin = String(formData.get("pin") ?? "").trim();
  const confirm = String(formData.get("confirm") ?? "").trim();
  if (!PIN_RE.test(pin)) return { error: "Le code doit faire exactement 6 chiffres." };
  if (isWeakPin(pin)) return { error: "Code trop facile à deviner (ex. 123456, 000000). Choisis-en un autre." };
  if (pin !== confirm) return { error: "Les deux codes ne sont pas identiques." };

  const { data: me } = await createAdminClient().from("sellers").select("phone").eq("user_id", seller.userId).maybeSingle();
  if (!me?.phone) return { error: "Compte sans numéro : demande un nouveau code à l'administratrice." };
  const { error } = await seller.supabase.auth.updateUser({ password: authPassword(me.phone, pin) });
  if (error) {
    if (error.code === "same_password") return { error: "Choisis un code différent du code provisoire." };
    return { error: "Impossible d'enregistrer le code. Réessaie." };
  }
  await createAdminClient()
    .from("sellers")
    .update({ must_change_pin: false, failed_attempts: 0, locked_until: null })
    .eq("user_id", seller.userId);
  redirect("/studio");
}

/* ---------- Commandes ---------- */

// Statut visé → statuts de départ autorisés. L'annulation passe par cancel_order().
const FROM: Partial<Record<OrderStatus, OrderStatus[]>> = {
  confirmee: ["envoyee"],
  en_route: ["confirmee"],
  livree: ["confirmee", "en_route"],
};

export async function setOrderStatus(orderId: string, to: OrderStatus): Promise<ActionResult> {
  const seller = await requireSeller();
  if (!UUID_RE.test(orderId)) return { ok: false, error: "Commande introuvable." };

  if (to === "annulee") {
    const { error } = await seller.supabase.rpc("cancel_order", { p_order_id: orderId });
    if (error) {
      if (error.message.includes("statut_invalide")) return { ok: false, error: "Cette commande ne peut plus être annulée." };
      if (error.code === "PGRST202") return { ok: false, error: "Il manque la migration du Studio dans Supabase." };
      return { ok: false, error: "Annulation impossible. Réessaie." };
    }
    // Les pièces reviennent en stock : la boutique doit le voir.
    updateTag(CATALOG_TAG);
    refresh();
    return { ok: true };
  }

  const from = FROM[to];
  if (!from) return { ok: false, error: "Statut inconnu." };

  const { data, error } = await seller.supabase
    .from("orders")
    .update({ status: to })
    .eq("id", orderId)
    .in("status", from)
    .select("id");
  if (error) return { ok: false, error: "Mise à jour impossible. Réessaie." };
  if (!data?.length) {
    refresh();
    return { ok: false, error: "Cette commande a déjà changé de statut." };
  }
  refresh();
  return { ok: true };
}

/* ---------- Mode Live ---------- */

export async function setLiveOn(liveId: string, on: boolean): Promise<ActionResult> {
  const seller = await requireSeller();
  if (!UUID_RE.test(liveId)) return { ok: false, error: "Live introuvable." };

  const lives = seller.supabase.from("lives");
  if (on) {
    // Un seul live actif à la fois (index unique) : on éteint d'abord les autres.
    const off = await lives.update({ is_on: false }).eq("is_on", true).neq("id", liveId);
    if (off.error) return { ok: false, error: "Impossible de lancer le live. Réessaie." };
  }
  const { error } = await seller.supabase.from("lives").update({ is_on: on }).eq("id", liveId);
  if (error) return { ok: false, error: on ? "Impossible de lancer le live. Réessaie." : "Impossible d'arrêter le live. Réessaie." };

  updateTag(CATALOG_TAG);
  refresh();
  return { ok: true };
}
