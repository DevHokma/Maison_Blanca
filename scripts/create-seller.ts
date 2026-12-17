/**
 * Crée (ou met à jour) le compte de la vendeuse pour le Studio.
 *
 * Lancer (PowerShell, à la racine du projet) :
 *   npx tsx scripts/create-seller.ts vendeuse@exemple.com
 *
 * Le mot de passe est demandé au clavier (il ne s'affiche pas et ne reste pas
 * dans l'historique). Si le compte existe déjà, son mot de passe est remplacé.
 * Le compte est ensuite ajouté à la table `sellers` : c'est ce qui ouvre le Studio.
 */
import { createInterface } from "node:readline";
import { createClient } from "@supabase/supabase-js";

process.loadEnvFile(".env.local");

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secret = process.env.SUPABASE_SECRET_KEY;
if (!url || !secret) {
  console.error("NEXT_PUBLIC_SUPABASE_URL et SUPABASE_SECRET_KEY doivent être dans .env.local");
  process.exit(1);
}

const email = (process.argv[2] ?? "").trim().toLowerCase();
const name = process.argv[3]?.trim() || "BLANCA";
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error("Usage : npx tsx scripts/create-seller.ts <e-mail> [nom affiché]");
  process.exit(1);
}

/** Lit une ligne sans l'afficher (mot de passe). */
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
      resolve(answer);
    });
    muted = true;
  });
}

const supabase = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });

async function findUserId(target: string) {
  for (let page = 1; page < 50; page++) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw error;
    const user = data.users.find((u) => u.email?.toLowerCase() === target);
    if (user) return user.id;
    if (data.users.length < 200) return null;
  }
  return null;
}

async function main() {
  const password = process.env.SELLER_PASSWORD ?? (await askHidden("Mot de passe (10 caractères minimum) : "));
  if (password.length < 10) {
    console.error("Mot de passe trop court : 10 caractères minimum.");
    process.exit(1);
  }

  let userId = await findUserId(email);
  if (userId) {
    const { error } = await supabase.auth.admin.updateUserById(userId, { password, email_confirm: true });
    if (error) throw error;
    console.log(`Compte existant : mot de passe mis à jour (${email}).`);
  } else {
    const { data, error } = await supabase.auth.admin.createUser({ email, password, email_confirm: true });
    if (error) throw error;
    userId = data.user.id;
    console.log(`Compte créé (${email}).`);
  }

  const { error } = await supabase.from("sellers").upsert({ user_id: userId, name }, { onConflict: "user_id" });
  if (error) throw error;
  console.log(`Accès au Studio ouvert pour « ${name} ». Connexion : /studio/connexion`);
}

main().catch((e) => {
  console.error("Échec :", e.message ?? e);
  process.exit(1);
});
