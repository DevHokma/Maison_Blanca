import "server-only";

import { createHmac } from "node:crypto";
import { headers } from "next/headers";
import { createAdminClient } from "./supabase/admin";

/**
 * Empreinte de l'appareil qui fait la requête (adresse IP passée au hachage) :
 * on ne garde jamais l'adresse en clair. Sur Vercel, `x-forwarded-for` est fiable.
 */
export async function visitorKey() {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "inconnue";
  const secret = process.env.SUPABASE_SECRET_KEY ?? "blanca";
  return createHmac("sha256", secret).update(ip).digest("hex").slice(0, 32);
}

/**
 * Compte un essai pour `key` et dit s'il est permis (au plus `max` essais par fenêtre).
 * Si la base ne répond pas, on laisse passer : une panne ne doit pas bloquer les clientes.
 */
export async function rateLimit(key: string, max: number, windowSeconds: number): Promise<boolean> {
  const { data, error } = await createAdminClient().rpc("rate_limit_hit", {
    p_key: key,
    p_max: max,
    p_window_seconds: windowSeconds,
  });
  if (error) {
    console.error("rateLimit", error.message);
    return true;
  }
  return data === true;
}
