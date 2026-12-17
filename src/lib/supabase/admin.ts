import "server-only";

import { createClient } from "@supabase/supabase-js";
import { supabaseUrl } from "./env";

/**
 * Client serveur avec la clé SECRÈTE : il passe outre la RLS.
 * À n'utiliser que dans des Server Actions ou des composants serveur,
 * jamais dans un fichier "use client". `server-only` fait échouer le build sinon.
 */
export function createAdminClient() {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!key) throw new Error("SUPABASE_SECRET_KEY manque dans .env.local");
  return createClient(supabaseUrl(), key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
