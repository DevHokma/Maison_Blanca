"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { SHOP_NAME } from "@/lib/shop-info";

const LETTERS = "BLANCA".split("");
// Panneaux de tissu (wax, bogolan…) disposés en cercle : la caméra traverse l'anneau.
const PANELS = Array.from({ length: 8 }, (_, i) => ({ angle: i * 45, wax: (i % 4) + 1 }));
const FIRST_VISIT_MS = 2700;

/**
 * Écran d'ouverture immersif (une fois par visite) : un anneau de tissus tourne en 3D et fonce
 * vers l'écran, puis les lettres BLANCA basculent en relief. Tout est en CSS (transform et opacity),
 * donc fluide même sur un petit Android. Un toucher passe l'animation.
 */
export function Splash() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const seen = sessionStorage.getItem("blanca-splash");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const delay = seen ? 0 : reduced ? 700 : FIRST_VISIT_MS;
    sessionStorage.setItem("blanca-splash", "1");
    const t = setTimeout(() => setVisible(false), delay);
    return () => clearTimeout(t);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="splash"
          onClick={() => setVisible(false)}
          style={{ viewTransitionName: "splash" }}
          exit={{ opacity: 0, scale: 1.12, filter: "blur(10px)" }}
          transition={{ duration: 0.55, ease: [0.3, 0, 0.2, 1] }}
          className="sp-bg fixed inset-0 z-[100] overflow-hidden text-ivory [animation:splash-failsafe_0.4s_4.5s_forwards]"
        >
          <style>{`@keyframes splash-failsafe{to{opacity:0;visibility:hidden;pointer-events:none}}`}</style>

          <div className="sp-stage absolute inset-0" aria-hidden>
            <div className="sp-ring">
              {PANELS.map((p) => (
                <div key={p.angle} className={`sp-panel sp-wax-${p.wax}`} style={{ "--a": `${p.angle}deg` } as React.CSSProperties} />
              ))}
            </div>
          </div>

          <div className="absolute inset-0 grid place-items-center">
            <div className="sp-halo absolute h-72 w-72 rounded-full bg-[radial-gradient(circle,rgb(201_164_92/0.35),transparent_65%)]" aria-hidden />
            <div className="relative text-center" role="img" aria-label={SHOP_NAME}>
              <p className="sp-fade mb-3 text-xs font-semibold uppercase tracking-[0.7em] text-gold [animation-delay:0.95s]">
                Maison
              </p>
              <div className="sp-logo flex justify-center font-serif text-[56px] font-bold leading-none tracking-[0.1em]">
                {LETTERS.map((l, i) => (
                  <span key={i} className="sp-letter" style={{ "--i": i } as React.CSSProperties}>
                    {l}
                  </span>
                ))}
              </div>
              <div className="sp-line mx-auto mt-4 h-px w-24 bg-gradient-to-r from-transparent via-gold to-transparent" />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
