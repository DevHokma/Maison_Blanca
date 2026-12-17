"use client";

import { createBrowserClient } from "@supabase/ssr";
import { supabasePublishableKey, supabaseUrl } from "./env";

/**
 * Client Supabase du navigateur, avec la clé publishable.
 * Il ne voit que ce que la RLS autorise au public (catalogue publié, zones).
 * Servira au Studio vendeuse (connexion Supabase Auth).
 */
export function createClient() {
  return createBrowserClient(supabaseUrl(), supabasePublishableKey());
}
