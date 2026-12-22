"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Loader2, Search } from "lucide-react";
import { findOrder } from "@/lib/order-actions";
import { BACK } from "@/components/PageTransition";

export function FindOrderForm() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [last4, setLast4] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      try {
        const res = await findOrder(code, last4);
        if ("token" in res) router.push(`/suivi/${res.token}`);
        else setError(res.error);
      } catch {
        setError("Pas de connexion. Vérifie ton internet puis réessaie.");
      }
    });
  }

  return (
    <main className="px-4 pb-32">
      <header className="sticky top-0 z-30 -mx-4 flex items-center gap-3 border-b border-outline-soft/30 bg-ivory/85 px-4 py-3 backdrop-blur-xl">
        <Link href="/compte" transitionTypes={BACK} aria-label="Retour" className="grid h-11 w-11 place-items-center rounded-full border border-outline-soft/60">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="font-serif text-2xl font-semibold">Retrouver ma commande</h1>
      </header>

      <p className="mt-6 text-[15px] text-muted">
        Tu as changé de téléphone ou perdu le lien ? Indique le numéro de ta commande (dans ton message WhatsApp) et les 4 derniers chiffres de ton numéro.
      </p>

      <motion.form
        onSubmit={submit}
        animate={error ? { x: [0, -6, 6, -3, 3, 0] } : { x: 0 }}
        transition={{ duration: 0.35 }}
        className="mt-6 space-y-4"
      >
        <div>
          <label htmlFor="f-code" className="mb-1.5 block text-[13px] font-semibold">
            Numéro de commande
          </label>
          <input
            id="f-code"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="Ex : A1001"
            autoComplete="off"
            maxLength={10}
            required
            className="w-full rounded-xl border border-outline-soft bg-white px-4 py-3.5 font-mono text-base uppercase outline-none focus:border-wine"
          />
        </div>
        <div>
          <label htmlFor="f-last4" className="mb-1.5 block text-[13px] font-semibold">
            4 derniers chiffres de ton téléphone
          </label>
          <input
            id="f-last4"
            value={last4}
            onChange={(e) => setLast4(e.target.value.replace(/\D/g, "").slice(0, 4))}
            inputMode="numeric"
            placeholder="Ex : 6870"
            autoComplete="off"
            required
            className="tabular w-full rounded-xl border border-outline-soft bg-white px-4 py-3.5 font-mono text-base outline-none focus:border-wine"
          />
        </div>

        <AnimatePresence>
          {error && (
            <motion.p
              role="alert"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="text-xs font-semibold text-live"
            >
              {error}
            </motion.p>
          )}
        </AnimatePresence>

        <motion.button
          type="submit"
          disabled={pending || !code || last4.length !== 4}
          whileTap={{ scale: 0.97 }}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-wine-deep py-4 text-[15px] font-bold text-white disabled:opacity-60"
        >
          {pending ? <Loader2 size={18} className="animate-spin" /> : <Search size={18} />}
          {pending ? "Recherche…" : "Voir ma commande"}
        </motion.button>
      </motion.form>
    </main>
  );
}
