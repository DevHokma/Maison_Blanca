"use client";

import { useEffect } from "react";
import { useMotionValue, useReducedMotion, useSpring } from "motion/react";

const MAX = 7; // inclinaison maximale en degrés

/**
 * Inclinaison 3D qui suit le téléphone (gyroscope Android) ou la souris (ordinateur).
 * Sur iPhone, le gyroscope demande une autorisation : on s'en passe, la carte reste droite.
 * Renvoie des valeurs à brancher sur `rotateX` / `rotateY` d'un motion.div.
 */
export function useTilt<T extends HTMLElement>(ref: React.RefObject<T | null>) {
  const reduced = useReducedMotion();
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const rotateX = useSpring(rx, { stiffness: 120, damping: 18 });
  const rotateY = useSpring(ry, { stiffness: 120, damping: 18 });

  useEffect(() => {
    if (reduced) return;
    const clamp = (v: number) => Math.max(-MAX, Math.min(MAX, v));
    let base: number | null = null; // position de départ du téléphone (tenu en main, penché)

    function onOrientation(e: DeviceOrientationEvent) {
      if (e.beta == null || e.gamma == null) return;
      if (base == null) base = e.beta;
      rx.set(clamp(-(e.beta - base) * 0.35));
      ry.set(clamp(e.gamma * 0.35));
    }
    function onPointer(e: PointerEvent) {
      if (e.pointerType !== "mouse" || !ref.current) return;
      const r = ref.current.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      if (Math.abs(px) > 0.7 || Math.abs(py) > 0.7) {
        rx.set(0);
        ry.set(0);
        return;
      }
      rx.set(clamp(-py * MAX * 2));
      ry.set(clamp(px * MAX * 2));
    }

    window.addEventListener("deviceorientation", onOrientation);
    window.addEventListener("pointermove", onPointer);
    return () => {
      window.removeEventListener("deviceorientation", onOrientation);
      window.removeEventListener("pointermove", onPointer);
    };
  }, [reduced, ref, rx, ry]);

  return { rotateX, rotateY };
}
