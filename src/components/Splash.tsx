"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { SHOP_NAME, SHOP_SLOGAN } from "@/lib/shop-info";

const LETTERS = "BLANCA".split("");

/** Écran d'ouverture : le logo se dessine lettre par lettre (une fois par visite). */
export function Splash() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const seen = sessionStorage.getItem("blanca-splash");
    const delay = seen ? 0 : 1250;
    sessionStorage.setItem("blanca-splash", "1");
    const t = setTimeout(() => setVisible(false), delay);
    return () => clearTimeout(t);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="splash"
          exit={{ opacity: 0, scale: 1.04, filter: "blur(6px)" }}
          transition={{ duration: 0.45, ease: [0.3, 0, 1, 1] }}
          className="fixed inset-0 z-[100] grid place-items-center bg-wine-deep text-ivory [animation:splash-failsafe_0.4s_3s_forwards]"
        >
          <style>{`@keyframes splash-failsafe{to{opacity:0;visibility:hidden}}`}</style>
          <div className="text-center" role="img" aria-label={`${SHOP_NAME} · ${SHOP_SLOGAN}`}>
            <motion.p
              className="mb-2 text-xs font-semibold uppercase tracking-[0.6em] text-gold"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4 }}
            >
              Maison
            </motion.p>
            <div className="flex justify-center font-serif text-5xl font-bold tracking-[0.12em]">
              {LETTERS.map((l, i) => (
                <motion.span
                  key={i}
                  initial={{ opacity: 0, y: 18, filter: "blur(8px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{ delay: 0.08 * i, duration: 0.5, ease: [0.2, 0, 0, 1] }}
                >
                  {l}
                </motion.span>
              ))}
            </div>
            <motion.div
              className="mx-auto mt-3 h-px bg-gold"
              initial={{ width: 0 }}
              animate={{ width: 120 }}
              transition={{ delay: 0.5, duration: 0.6, ease: [0.2, 0, 0, 1] }}
            />
            <motion.p
              className="mt-3 text-xs font-semibold uppercase tracking-[0.35em] text-gold"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.75 }}
            >
              {SHOP_SLOGAN}
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
