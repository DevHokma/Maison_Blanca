"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Trash2 } from "lucide-react";
import { useShop } from "@/store/shop";

/** Efface tout ce que la boutique garde sur ce téléphone (panier, favoris, coordonnées, historique). */
export function ClearLocalData() {
  const [step, setStep] = useState<"idle" | "confirm" | "done">("idle");

  function clear() {
    // D'abord l'état en mémoire (sinon il réécrirait le stockage), puis le stockage lui-même.
    useShop.setState(useShop.getInitialState(), true);
    useShop.persist.clearStorage();
    sessionStorage.removeItem("blanca-splash");
    setStep("done");
    // Rechargement complet voulu : le panier et les favoris gardés en mémoire repartent de zéro.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    setTimeout(() => window.location.assign("/"), 1200);
  }

  return (
    <div className="mt-6 rounded-2xl border border-live/30 bg-live/5 p-4">
      <h2 className="font-bold text-espresso">Effacer mes données de ce téléphone</h2>
      <p className="mt-1 text-[13px] text-muted">
        Panier, favoris, coordonnées et historique des commandes. Les commandes déjà envoyées à BLANCA ne sont pas annulées.
      </p>
      <AnimatePresence mode="wait">
        {step === "done" ? (
          <motion.p key="done" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-3 flex items-center gap-2 text-sm font-bold text-whatsapp">
            <Check size={18} /> C&apos;est effacé.
          </motion.p>
        ) : (
          <motion.button
            key={step}
            type="button"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => (step === "idle" ? setStep("confirm") : clear())}
            className={`mt-3 flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-bold ${
              step === "confirm" ? "bg-live text-white" : "border border-live/50 text-live"
            }`}
          >
            <Trash2 size={16} /> {step === "confirm" ? "Oui, tout effacer" : "Effacer mes données"}
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
