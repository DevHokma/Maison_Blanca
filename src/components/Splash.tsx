"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { SHOP_NAME } from "@/lib/shop-info";
import { BLANCA_LETTERS, BLANCA_WIDTH, MAISON_PATH, MAISON_WIDTH } from "./brand-paths";

const FIRST_VISIT_MS = 3000;
const WINE = "#6b0f2e";
const GOLD = "#c9a45c";

/**
 * Écran d'ouverture (une fois par visite).
 * 1. La caméra avance en 3D dans des rubans de tissu wax (image générée, 64 Ko).
 * 2. Le monogramme se construit : la barre monte, les deux « yeux » de wax éclosent.
 * 3. Les lettres BLANCA basculent une à une, « Maison » apparaît.
 * Tout est en CSS (transform, opacity, filter) : fluide même sur un petit Android. Un toucher passe l'animation.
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
          exit={{ opacity: 0, scale: 1.15, filter: "blur(12px)" }}
          transition={{ duration: 0.6, ease: [0.3, 0, 0.2, 1] }}
          className="sp-bg fixed inset-0 z-[100] overflow-hidden [animation:splash-failsafe_0.4s_4.5s_forwards]"
        >
          <style>{`@keyframes splash-failsafe{to{opacity:0;visibility:hidden;pointer-events:none}}`}</style>

          {/* 1. La caméra dans les rubans de wax */}
          <div className="sp-stage absolute inset-0" aria-hidden>
            {/* eslint-disable-next-line @next/next/no-img-element -- image locale décorative */}
            <img src="/brand/ouverture.webp" alt="" className="sp-film absolute inset-0 h-full w-full object-cover" draggable={false} />
            <div className="absolute inset-0 bg-[radial-gradient(60%_40%_at_50%_48%,rgb(0_0_0/0.72),transparent_75%)]" />
          </div>

          {/* 2 et 3. Le logo qui se construit */}
          <div className="absolute inset-0 grid place-items-center px-10">
            <svg viewBox={`0 0 ${BLANCA_WIDTH} 300`} className="w-full max-w-[300px] overflow-visible" role="img" aria-label={SHOP_NAME}>
              <g transform={`translate(${(BLANCA_WIDTH - 130) / 2} 0) scale(1.3)`}>
                <rect className="sp-stem" x="6" y="6" width="26" height="108" rx="3" fill="#fff" />
                <rect className="sp-stem" x="28" y="28" width="24" height="64" fill="#fff" />
                <g className="sp-eye [--d:0.78s]">
                  <circle cx="52" cy="34" r="28" fill="#fff" />
                  <circle className="sp-ring" cx="52" cy="34" r="16" fill="none" stroke={WINE} strokeWidth="5" pathLength={1} />
                  <circle className="sp-dot" cx="52" cy="34" r="6" fill={GOLD} />
                </g>
                <g className="sp-eye [--d:0.92s]">
                  <circle cx="56" cy="83" r="31" fill="#fff" />
                  <circle className="sp-ring" cx="56" cy="83" r="18" fill="none" stroke={WINE} strokeWidth="5" pathLength={1} />
                  <circle className="sp-dot" cx="56" cy="83" r="7" fill={GOLD} />
                </g>
              </g>
              <path
                className="sp-fade"
                style={{ animationDelay: "1.55s" }}
                d={MAISON_PATH}
                fill="rgb(255 255 255 / 0.75)"
                transform={`translate(${(BLANCA_WIDTH - MAISON_WIDTH * 0.36) / 2} 200) scale(0.36)`}
              />
              <g transform="translate(0 296)">
                {BLANCA_LETTERS.map((d, i) => (
                  <path key={i} className="sp-letter" d={d} fill="#fff" style={{ "--i": i } as React.CSSProperties} />
                ))}
              </g>
            </svg>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
