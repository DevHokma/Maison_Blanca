/**
 * Crée (ou remet en état) le compte super admin du Studio : téléphone + PIN.
 * À lancer une seule fois ; ensuite, les vendeuses se créent depuis /studio/admin.
 *
 * Lancer (PowerShell, à la racine du projet) :
 *   npx tsx scripts/create-admin.ts 0700000000 "Ton nom"
 *
 * Le PIN (6 chiffres) est demandé deux fois au clavier, sans s'afficher.
 */
import { createHmac } from "node:crypto";
import { createInterface } from "node:readline";
import { createClient } from "@supabase/supabase-js";
import { PIN_RE, isWeakPin, normalizeStudioPhone, studioLoginEmail } from "../src/lib/pin";

process.loadEnvFile(".env.local");

/** Même calcul que src/lib/pin-secret.ts (qui ne peut pas être importé hors de Next). */
function authPassword(phone: string, pin: string) {
  const pinSecret = process.env.STUDIO_PIN_SECRET;
  if (!pinSecret) return pin;
  return `p1_${createHmac("sha256", pinSecret).update(`${phone}:${pin}`).digest("base64url")}`;
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secret = process.env.SUPABASE_SECRET_KEY;
if (!url || !secret) {
  console.error("NEXT_PUBLIC_SUPABASE_URL et SUPABASE_SECRET_KEY doivent être dans .env.local");
  process.exit(1);
}

const phone = normalizeStudioPhone(process.argv[2] ?? "");
const name = process.argv[3]?.trim() || "HokmaLabs";
if (!phone) {
  console.error('Usage : npx tsx scripts/create-admin.ts <téléphone à 10 chiffres> ["Nom"]');
  process.exit(1);
}

/** Lit une ligne sans l'afficher. */
function askHidden(question: string): Promise<string> {
  return new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    let muted = false;
    const out = rl as unknown as { _writeToOutput: (s: string) => void; output: NodeJS.WriteStream };
    out._writeToOutput = (s: string) => {
      if (!muted || s.includes("\n") || s.includes("\r")) out.output.write(muted ? "\n" : s);
    };
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
    muted = true;
  });
}

const supabase = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });

async function findUserId(email: string) {
  for (let page = 1; page < 50; page++) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw error;
    const user = data.users.find((u) => u.email?.toLowerCase() === email);
    if (user) return user.id;
    if (data.users.length < 200) return null;
  }
  return null;
}

async function main() {
  let pin = process.env.ADMIN_PIN;
  if (!pin) {
    pin = await askHidden("Code à 6 chiffres : ");
    const again = await askHidden("Confirme le code : ");
    if (pin !== again) throw new Error("les deux codes ne sont pas identiques");
  }
  if (!PIN_RE.test(pin)) throw new Error("le code doit faire exactement 6 chiffres");
  if (isWeakPin(pin)) throw new Error("code trop facile à deviner (123456, 000000…)");

  const email = studioLoginEmail(phone!);
  let userId = await findUserId(email);
  if (userId) {
    const { error } = await supabase.auth.admin.updateUserById(userId, { password: authPassword(phone!, pin), ban_duration: "none" });
    if (error) throw error;
    console.log("Compte existant : code mis à jour.");
  } else {
    const { data, error } = await supabase.auth.admin.createUser({ email, password: authPassword(phone!, pin), email_confirm: true, user_metadata: { name } });
    if (error) throw error;
    userId = data.user.id;
    console.log("Compte créé.");
  }

  const { error } = await supabase.from("sellers").upsert(
    { user_id: userId, name, phone, role: "admin", active: true, must_change_pin: false, failed_attempts: 0, locked_until: null },
    { onConflict: "user_id" },
  );
  if (error) {
    if (/column .* does not exist|phone/i.test(error.message)) {
      throw new Error("exécute d'abord supabase/migrations/20261218000000_admin.sql dans le SQL Editor");
    }
    throw error;
  }
  console.log(`Super admin prêt : ${name}. Connexion : /studio/connexion avec le ${phone} et ton code.`);
}

main().catch((e) => {
  console.error("Échec :", e.message ?? e);
  process.exit(1);
});
