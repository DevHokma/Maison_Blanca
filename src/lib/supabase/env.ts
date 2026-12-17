// Variables publiques (préfixées NEXT_PUBLIC_) : elles peuvent partir au navigateur.
// La clé secrète, elle, n'est lue que dans `admin.ts` (marqué server-only).

export function supabaseUrl() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) throw new Error("NEXT_PUBLIC_SUPABASE_URL manque dans .env.local");
  return url;
}

export function supabasePublishableKey() {
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!key) throw new Error("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY manque dans .env.local");
  return key;
}
