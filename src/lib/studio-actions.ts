"use server";

import { redirect } from "next/navigation";
import { refresh, updateTag } from "next/cache";
import { createSessionClient } from "./supabase/server";
import { getSeller, STUDIO_LOGIN } from "./studio-server";
import { CATALOG_TAG } from "./catalog-server";
import type { OrderStatus } from "@/store/shop";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type ActionResult = { ok: true } | { ok: false; error: string };

/* ---------- Connexion ---------- */

export type SignInState = { error?: string; email?: string };

export async function signIn(_prev: SignInState, formData: FormData): Promise<SignInState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Renseigne ton e-mail et ton mot de passe.", email };

  const supabase = await createSessionClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) {
    const wrong = error?.code === "invalid_credentials" || /invalid login/i.test(error?.message ?? "");
    return {
      error: wrong ? "E-mail ou mot de passe incorrect." : "Connexion impossible pour le moment. Réessaie dans un instant.",
      email,
    };
  }

  // Un compte Supabase ne suffit pas : il faut être dans la table `sellers`.
  const { data: seller } = await supabase.from("sellers").select("user_id").eq("user_id", data.user.id).maybeSingle();
  if (!seller) {
    await supabase.auth.signOut();
    return { error: "Ce compte n'a pas accès au Studio.", email };
  }
  redirect("/studio");
}

export async function signOut() {
  const supabase = await createSessionClient();
  await supabase.auth.signOut();
  redirect(STUDIO_LOGIN);
}

/* ---------- Commandes ---------- */

// Statut visé → statuts de départ autorisés. L'annulation passe par cancel_order().
const FROM: Partial<Record<OrderStatus, OrderStatus[]>> = {
  confirmee: ["envoyee"],
  en_route: ["confirmee"],
  livree: ["confirmee", "en_route"],
};

export async function setOrderStatus(orderId: string, to: OrderStatus): Promise<ActionResult> {
  const seller = await getSeller();
  if (!seller) redirect(STUDIO_LOGIN);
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
  const seller = await getSeller();
  if (!seller) redirect(STUDIO_LOGIN);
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
