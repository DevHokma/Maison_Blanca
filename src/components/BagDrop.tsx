"use client";

import { useEffect, useRef } from "react";
import { animate, motion, useReducedMotion } from "motion/react";
import { useFly, type Flight } from "@/store/shop";
import { PrintArt } from "./PrintArt";
import { BrandLogo } from "./BrandLogo";

/**
 * Ajout au panier : le sac Maison Blanca monte, la tenue tourne en 3D et tombe dedans
 * (elle passe derrière la face avant), puis le sac file vers l'icône du panier.
 * Le sac est une photo 3D coupée en deux couches : l'arrière et la face avant.
 */
const RIM = 0.331; // hauteur du bord avant du sac, en fraction de l'image

export function BagDrop() {
  const flight = useFly((s) => s.flights[0]);
  const land = useFly((s) => s.land);
  const reduce = useReducedMotion();

  // Mouvement réduit : pas de scène, le compteur du panier saute simplement.
  useEffect(() => {
    if (flight && reduce) land(flight.id);
  }, [flight, reduce, land]);

  if (!flight || reduce) return null;
  return <Scene key={flight.id} flight={flight} onDone={() => land(flight.id)} />;
}

function Scene({ flight, onDone }: { flight: Flight; onDone: () => void }) {
  const backdrop = useRef<HTMLDivElement>(null);
  const bag = useRef<HTMLDivElement>(null);
  const item = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLDivElement>(null);
  const finished = useRef(false);

  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    onDone();
  };

  useEffect(() => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const S = Math.min(280, vw * 0.7);
    const left = vw / 2 - S / 2;
    const top = vh * 0.4 - S / 2;
    const w = S * 0.3;
    const h = (w * 4) / 3;

    // Départ : le bouton ou la photo touchée ; sinon depuis le haut de l'écran.
    const f = flight.from;
    const sx = f ? f.left + f.width / 2 - left - w / 2 : S / 2 - w / 2;
    const sy = f ? f.top + f.height / 2 - top - h / 2 : -top - h;
    const cx = S / 2 - w / 2;
    const hoverY = S * RIM - h - S * 0.06;
    const insideY = S * 0.36; // le bas de la tenue reste caché derrière la face avant

    let cancelled = false;
    const run = async () => {
      const el = { b: bag.current!, i: item.current!, l: label.current!, d: backdrop.current! };
      el.b.style.left = `${left}px`;
      el.b.style.top = `${top}px`;
      el.b.style.width = `${S}px`;
      el.b.style.height = `${S}px`;
      el.i.style.width = `${w}px`;
      el.i.style.height = `${h}px`;

      animate(el.d, { opacity: [0, 1] }, { duration: 0.25 });
      animate(el.b, { y: [90, 0], scale: [0.86, 1], rotateX: [18, 0], opacity: [0, 1] }, { type: "spring", stiffness: 210, damping: 20 });

      // 1. La tenue s'envole en tournant au-dessus de l'ouverture du sac.
      await animate(
        el.i,
        {
          x: [sx, (sx + cx) / 2, cx],
          y: [sy, Math.min(sy, hoverY) - S * 0.35, hoverY],
          rotateY: [0, 200, 360],
          rotateZ: [0, -10, 4],
          scale: [f ? 1.15 : 1, 1.05, 1],
          opacity: [0, 1, 1],
        },
        { duration: 0.62, ease: [0.25, 0.1, 0.2, 1] },
      );
      if (cancelled) return;
      // 2. Elle tombe dans le sac (elle passe derrière la face avant).
      await animate(el.i, { y: insideY, rotateZ: 0 }, { duration: 0.24, ease: [0.5, 0, 1, 1] });
      if (cancelled) return;
      // 3. Le sac encaisse le poids, le message apparaît.
      animate(el.b, { scaleY: [1, 0.94, 1.03, 1], scaleX: [1, 1.04, 0.99, 1] }, { duration: 0.45 });
      await animate(el.l, { opacity: [0, 1], y: [10, 0] }, { duration: 0.3 });
      await new Promise((r) => setTimeout(r, 520));
      if (cancelled) return;

      // 4. Le sac file vers l'icône du panier.
      const target = Array.from(document.querySelectorAll<HTMLElement>("[data-cart-target]"))
        .map((t) => t.getBoundingClientRect())
        .find((r) => r.width > 0);
      const tx = target ? target.left + target.width / 2 - (left + S / 2) : vw / 2 - 40 - (left + S / 2);
      const ty = target ? target.top + target.height / 2 - (top + S / 2) : -top;
      animate(el.l, { opacity: 0 }, { duration: 0.15 });
      animate(el.d, { opacity: 0 }, { duration: 0.4 });
      await animate(el.b, { x: tx, y: ty, scale: 0.1, opacity: [1, 1, 0.3] }, { duration: 0.5, ease: [0.5, 0, 0.2, 1] });
      finish();
    };
    run();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- scène jouée une seule fois par ajout
  }, []);

  return (
    <div className="fixed inset-0 z-[70] [perspective:900px]" onClick={finish} role="status" aria-live="polite">
      <div ref={backdrop} className="absolute inset-0 bg-white/95 opacity-0" />

      <div ref={bag} className="absolute opacity-0">
        {/* Arrière du sac (image entière) */}
        {/* eslint-disable-next-line @next/next/no-img-element -- image décorative locale */}
        <img src="/brand/sac.webp" alt="" className="absolute inset-0 h-full w-full mix-blend-multiply" draggable={false} />

        {/* La tenue, entre les deux couches */}
        <motion.div
          ref={item}
          className="absolute left-0 top-0 overflow-hidden rounded-xl bg-surface opacity-0 shadow-xl shadow-black/25"
          style={{ transformPerspective: 700 }}
        >
          <PrintArt product={flight.product} />
        </motion.div>

        {/* Face avant du sac, avec le logo imprimé */}
        <div className="absolute inset-0" style={{ clipPath: `inset(${RIM * 100}% 0 0 0)` }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- image décorative locale */}
          <img src="/brand/sac.webp" alt="" className="absolute inset-0 h-full w-full mix-blend-multiply" draggable={false} />
          <BrandLogo variant="stacked" className="absolute left-1/2 top-[61%] w-[34%] -translate-x-1/2 opacity-90 mix-blend-multiply" />
        </div>
      </div>

      <div ref={label} className="absolute inset-x-0 top-[calc(40%+min(140px,35vw)+8px)] px-8 text-center opacity-0">
        <p className="font-serif text-[22px] font-extrabold">Dans ton sac</p>
        <p className="mt-1 text-sm text-muted">
          {flight.product.name}, taille {flight.size}
        </p>
      </div>
    </div>
  );
}
