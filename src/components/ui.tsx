"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useTransform } from "motion/react";
import { Heart, Home, PlayCircle, ShoppingBag, ReceiptText } from "lucide-react";
import { useFly, useShop } from "@/store/shop";
import { useHydrated } from "@/lib/use-hydrated";
import { fcfa } from "@/lib/format";
import { SHOP_NAME, SHOP_SLOGAN } from "@/lib/shop-info";

/* ---------- Logo ---------- */
export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <Link href="/" className="group block leading-none" aria-label={`${SHOP_NAME}, accueil`}>
      <span className={`block text-[10px] font-bold uppercase tracking-[0.42em] ${dark ? "text-gold" : "text-terracotta-deep"}`}>
        Maison
      </span>
      <span
        className={`font-serif text-[26px] font-bold tracking-[0.06em] ${dark ? "text-ivory" : "text-wine"}`}
      >
        BLANCA
      </span>
      <span className={`mt-0.5 block text-[11px] font-semibold tracking-wide ${dark ? "text-ivory/70" : "text-muted"}`}>
        {SHOP_SLOGAN}
      </span>
    </Link>
  );
}

/* ---------- Pastille LIVE ---------- */
export function LiveBadge({ label = "LIVE" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-live px-2.5 py-1 font-mono text-[11px] font-semibold tracking-wider text-white">
      <span className="h-1.5 w-1.5 rounded-full bg-white animate-live-pulse" />
      {label}
    </span>
  );
}

/* ---------- Icône panier (cible de l'animation) ---------- */
export function CartButton({ dark = false }: { dark?: boolean }) {
  const hydrated = useHydrated();
  const count = useShop((s) => s.cart.reduce((a, i) => a + i.qty, 0));
  const bump = useFly((s) => s.bump);
  return (
    <Link
      href="/panier"
      data-cart-target
      aria-label={`Panier, ${hydrated ? count : 0} article(s)`}
      className={`relative grid h-11 w-11 place-items-center rounded-full border ${
        dark ? "border-white/20 bg-black/30 text-white backdrop-blur-md" : "border-outline-soft/60 bg-ivory/80 text-espresso"
      }`}
    >
      <motion.span key={bump} initial={{ scale: bump ? 1.35 : 1 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 14 }}>
        <ShoppingBag size={20} strokeWidth={1.8} />
      </motion.span>
      <AnimatePresence>
        {hydrated && count > 0 && (
          <motion.span
            key={count}
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.4, opacity: 0 }}
            transition={{ type: "spring", stiffness: 600, damping: 18 }}
            className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-wine-deep px-1 font-mono text-[10px] font-semibold text-white"
          >
            {count}
          </motion.span>
        )}
      </AnimatePresence>
    </Link>
  );
}

/* ---------- Barre de navigation basse ---------- */
const NAV = [
  { href: "/", label: "Boutique", icon: Home },
  { href: "/live", label: "Live", icon: PlayCircle },
  { href: "/panier", label: "Panier", icon: ShoppingBag },
  { href: "/compte", label: "Commandes", icon: ReceiptText },
];

export function BottomNav() {
  // Sur Vercel, le rendu serveur de l'accueil voit « /index » au lieu de « / » : sans cette
  // correction, l'onglet Boutique n'est pas allumé côté serveur et React refait la barre (erreur #418).
  const raw = usePathname();
  const path = raw === "/index" ? "/" : raw;
  const hidden = path.startsWith("/live") || path.startsWith("/produit") || path.startsWith("/panier") || path.startsWith("/confirmation") || path.startsWith("/suivi/");
  if (hidden) return null;
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-md px-4 pb-[max(env(safe-area-inset-bottom),12px)]">
      <div className="flex items-center justify-around rounded-full border border-white/60 bg-ivory/75 px-2 py-2 shadow-[0_10px_40px_-12px_rgba(34,26,22,0.35)] backdrop-blur-xl">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = href === "/" ? path === "/" : path.startsWith(href);
          return (
            <Link key={href} href={href} className="relative flex flex-1 flex-col items-center gap-0.5 py-1.5">
              {active && (
                <motion.span
                  layoutId="nav-pill"
                  className="absolute inset-0 rounded-full bg-wine/10"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                />
              )}
              <Icon size={20} strokeWidth={active ? 2.2 : 1.7} className={active ? "text-wine" : "text-muted"} />
              <span className={`relative text-[11px] font-semibold ${active ? "text-wine" : "text-muted"}`}>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

/* ---------- Cœur favori avec éclats ---------- */
export function HeartButton({ slug, className = "", dark = false }: { slug: string; className?: string; dark?: boolean }) {
  const hydrated = useHydrated();
  const fav = useShop((s) => s.favorites.includes(slug));
  const toggle = useShop((s) => s.toggleFavorite);
  const [burst, setBurst] = useState(0);
  const on = hydrated && fav;
  return (
    <button
      type="button"
      aria-label={on ? "Retirer des favoris" : "Ajouter aux favoris"}
      aria-pressed={on}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!fav) setBurst((b) => b + 1);
        toggle(slug);
      }}
      className={`relative grid h-9 w-9 place-items-center rounded-full ${className}`}
    >
      <motion.span whileTap={{ scale: 0.75 }} animate={on ? { scale: [1, 1.3, 1] } : { scale: 1 }} transition={{ duration: 0.32 }}>
        <Heart
          size={20}
          strokeWidth={1.8}
          className={on ? "fill-wine text-wine" : dark ? "text-white" : "text-espresso"}
        />
      </motion.span>
      <AnimatePresence>
        {burst > 0 && on && (
          <motion.span key={burst} className="pointer-events-none absolute inset-0" initial="a" animate="b" exit={{ opacity: 0 }}>
            {Array.from({ length: 7 }).map((_, i) => {
              const angle = (i / 7) * Math.PI * 2;
              return (
                <motion.span
                  key={i}
                  className="absolute left-1/2 top-1/2 h-1.5 w-1.5 rounded-full"
                  style={{ background: i % 2 ? "var(--color-gold)" : "var(--color-wine)" }}
                  variants={{
                    a: { x: -3, y: -3, scale: 1, opacity: 1 },
                    b: { x: Math.cos(angle) * 22 - 3, y: Math.sin(angle) * 22 - 3, scale: 0, opacity: 0 },
                  }}
                  transition={{ duration: 0.55, ease: "easeOut" }}
                />
              );
            })}
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}

/* ---------- Couche d'animation « vole vers le panier » ---------- */
export function FlyLayer() {
  const flights = useFly((s) => s.flights);
  const land = useFly((s) => s.land);
  return (
    <div className="pointer-events-none fixed inset-0 z-[60]">
      {flights.map((f) => {
        const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-cart-target]"))
          .map((el) => el.getBoundingClientRect())
          .filter((r) => r.width > 0);
        const to = targets[0] ?? new DOMRect(window.innerWidth - 40, 20, 24, 24);
        const size = Math.min(f.from.width, f.from.height, 140);
        const startX = f.from.left + f.from.width / 2 - size / 2;
        const startY = f.from.top + f.from.height / 2 - size / 2;
        const endX = to.left + to.width / 2 - 10;
        const endY = to.top + to.height / 2 - 10;
        return (
          <motion.div
            key={f.id}
            className="absolute left-0 top-0 rounded-2xl shadow-2xl"
            style={{
              width: size,
              height: size,
              background: `radial-gradient(circle at 35% 35%, ${f.palette[2]} 0 18%, transparent 19%), repeating-radial-gradient(circle at 50% 50%, ${f.palette[1]} 0 6px, ${f.palette[0]} 6px 14px)`,
            }}
            initial={{ x: startX, y: startY, scale: 1, opacity: 1, rotate: 0 }}
            animate={{
              x: [startX, (startX + endX) / 2, endX],
              y: [startY, Math.min(startY, endY) - 120, endY],
              scale: [1, 0.6, 0.12],
              rotate: [0, -12, 8],
              opacity: [1, 1, 0.4],
              borderRadius: ["16px", "40px", "999px"],
            }}
            transition={{ duration: 0.75, ease: [0.2, 0, 0, 1] }}
            onAnimationComplete={() => land(f.id)}
          />
        );
      })}
    </div>
  );
}

/* ---------- Montant animé (compteur) ---------- */
export function AnimatedPrice({ value, className = "" }: { value: number; className?: string }) {
  const mv = useMotionValue(value);
  const text = useTransform(mv, (v) => fcfa(v));
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      mv.set(value);
      return;
    }
    const c = animate(mv, value, { duration: 0.6, ease: [0.2, 0, 0, 1] });
    return () => c.stop();
  }, [value, mv]);
  return <motion.span className={`tabular ${className}`}>{text}</motion.span>;
}

/* ---------- Apparition au défilement ---------- */
export function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5, delay, ease: [0.2, 0, 0, 1] }}
    >
      {children}
    </motion.div>
  );
}

/** Vibration légère sur Android (ignorée ailleurs). */
export function haptic(ms = 12) {
  if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(ms);
}
