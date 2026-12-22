"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { Product } from "@/lib/catalog";
import { PrintArt } from "./PrintArt";

const STEPS = ["On plie tes tenues", "On les range dans ton sac", "On envoie ta commande à BLANCA"];
const TILT = [-8, 6, -4, 9];

// Macaron dentelé (12 festons) pour la coche de réussite, calculé une fois.
const SEAL = (() => {
  const pts: string[] = [];
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const r = 46 + (i % 4 < 2 ? 4 : 0);
    pts.push(`${(50 + r * Math.cos(a)).toFixed(1)},${(50 + r * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(" ");
})();

/**
 * Plein écran pendant l'envoi de la commande : les tenues du panier tombent une à une dans un sac
 * Maison Blanca en 3D (elles passent derrière la face avant du sac), puis un macaron vert apparaît.
 */
export function OrderSending({ open, done, products }: { open: boolean; done: boolean; products: Product[] }) {
  const items = products.slice(0, 4);
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="sending"
          role="status"
          aria-live="assertive"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-ivory/[0.97] px-8"
        >
          <div className="bag-scene relative h-[300px] w-[260px]">
            <motion.div
              className="absolute left-1/2 top-[120px] -ml-[75px]"
              animate={done ? { y: [0, -26, 0, -8, 0], scale: [1, 1.04, 0.98, 1.01, 1] } : { y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            >
              <div className="bag-float">
                <div className="bag">
                  <div className="bag-face bag-back" />
                  <div className="bag-face bag-left" />
                  <div className="bag-face bag-right" />
                  <div className="bag-face bag-bottom" />
                  <div className="bag-handle" style={{ transform: "translateZ(-22px)" }} />

                  {items.map((p, i) => (
                    <motion.div
                      key={p.slug + i}
                      className="absolute left-[39px] top-[20px] h-[92px] w-[72px] overflow-hidden rounded-xl border-2 border-white bg-surface shadow-lg"
                      initial={{ y: -300, rotate: TILT[i] * 3, opacity: 0, z: 2 - i }}
                      animate={
                        done
                          ? { y: 70, rotate: TILT[i], opacity: 1, z: 2 - i }
                          : { y: [-300, -300, -40 + i * 6], rotate: [TILT[i] * 3, TILT[i] * 3, TILT[i]], opacity: [0, 1, 1], z: 2 - i }
                      }
                      transition={
                        done
                          ? { duration: 0.4, ease: "easeIn" }
                          : { duration: 0.95, delay: 0.25 + i * 0.45, times: [0, 0.05, 1], ease: [0.5, 0, 0.3, 1.2] }
                      }
                    >
                      <PrintArt product={p} />
                    </motion.div>
                  ))}

                  <div className="bag-face bag-front flex flex-col items-center justify-center">
                    <span className="text-[8px] font-bold uppercase tracking-[0.5em] text-gold">Maison</span>
                    <span className="font-serif text-[26px] font-bold leading-none tracking-[0.08em] text-wine-deep">BLANCA</span>
                    <span className="mt-2 h-px w-14 bg-gold/70" />
                  </div>
                  <div className="bag-handle" style={{ transform: "translateZ(22px)" }} />
                </div>
              </div>
            </motion.div>
            <div className="bag-shadow absolute bottom-4 left-1/2 -ml-20 h-5 w-40 rounded-[50%] bg-espresso/40 blur-md" />

            <AnimatePresence>
              {done && (
                <motion.div
                  className="absolute right-2 top-16"
                  initial={{ scale: 0, rotate: -60 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 380, damping: 14, delay: 0.25 }}
                >
                  <svg viewBox="0 0 100 100" className="h-16 w-16 drop-shadow-lg">
                    <polygon points={SEAL} fill="#157a3f" />
                    <motion.path
                      d="M32 52 l12 12 l24 -27"
                      fill="none"
                      stroke="#fff"
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ delay: 0.5, duration: 0.35 }}
                    />
                  </svg>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="h-16 text-center">
            {done ? (
              <motion.p
                key="ok"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="font-serif text-2xl font-bold text-espresso"
              >
                C&apos;est dans le sac !
              </motion.p>
            ) : (
              <Steps />
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Steps() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 1100);
    return () => clearInterval(t);
  }, []);
  return (
    <AnimatePresence mode="wait">
      <motion.p
        key={step}
        initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        exit={{ opacity: 0, y: -10, filter: "blur(4px)" }}
        transition={{ duration: 0.3 }}
        className="flex items-center justify-center gap-2 text-[15px] font-semibold text-muted"
      >
        {STEPS[step]}
        <span className="dot-wave text-wine" aria-hidden>
          <i />
          <i />
          <i />
        </span>
      </motion.p>
    </AnimatePresence>
  );
}
