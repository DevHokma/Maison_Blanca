"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { ArrowRight, Bell, Play, QrCode, Search } from "lucide-react";
import { useCatalog } from "@/components/CatalogProvider";
import { ProductCard } from "@/components/ProductCard";
import { PrintArt } from "@/components/PrintArt";
import { CartButton, LiveBadge, Logo, Reveal } from "@/components/ui";
import { TIKTOK_URL } from "@/lib/shop-info";
import { FORWARD } from "@/components/PageTransition";
import { useTilt } from "@/lib/use-tilt";

type Filter = string; // « tout », « nouveautes » ou l'identifiant d'une catégorie

export function HomeView() {
  const router = useRouter();
  const { products: PRODUCTS, live: LIVE, categories, findByLiveCode, liveProducts } = useCatalog();
  const [filter, setFilter] = useState<Filter>("tout");
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 80]);
  const heroScale = useTransform(scrollYProgress, [0, 1], [1.08, 1.18]);
  const { rotateX, rotateY } = useTilt(heroRef);
  // Le tissu glisse un peu à l'opposé de l'inclinaison : effet de profondeur.
  const heroShiftX = useTransform(rotateY, (v) => v * -2.2);
  const heroShiftY = useTransform(rotateX, (v) => v * 2.2);
  const live = liveProducts();
  const heroProduct = live[0] ?? PRODUCTS[0];
  if (!heroProduct) return <EmptyShop />;

  const chips = [
    { id: "tout", label: "Tout" },
    ...categories,
    ...(PRODUCTS.some((p) => p.isNew) ? [{ id: "nouveautes", label: "Nouveautés" }] : []),
  ];
  const products = PRODUCTS.filter((p) =>
    filter === "tout" ? true : filter === "nouveautes" ? p.isNew : p.category === filter,
  );

  function submitCode(e: React.FormEvent) {
    e.preventDefault();
    const p = findByLiveCode(code);
    if (p) router.push(`/produit/${p.slug}`, { transitionTypes: FORWARD });
    else setCodeError(true);
  }

  return (
    <main className="pb-32">
      {/* En-tête */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-outline-soft/30 bg-ivory/80 px-4 py-3 backdrop-blur-xl">
        <Logo />
        <div className="flex items-center gap-2">
          <Link
            href="#catalogue"
            aria-label="Rechercher"
            className="grid h-11 w-11 place-items-center rounded-full border border-outline-soft/60 bg-ivory/80"
          >
            <Search size={20} strokeWidth={1.8} />
          </Link>
          <CartButton />
        </div>
      </header>

      {/* Recherche par code du live */}
      <form onSubmit={submitCode} className="px-4 pt-4">
        <motion.label
          animate={codeError ? { x: [0, -8, 8, -5, 5, 0] } : { x: 0 }}
          transition={{ duration: 0.4 }}
          className={`flex items-center gap-3 rounded-full border bg-white px-4 py-3 transition-colors ${
            codeError ? "border-live" : "border-outline-soft focus-within:border-wine"
          }`}
        >
          <QrCode size={20} className="text-muted" />
          <input
            value={code}
            onChange={(e) => {
              setCode(e.target.value.toUpperCase());
              setCodeError(false);
            }}
            placeholder="Code du live (ex : R12)"
            className="w-full bg-transparent font-mono text-sm uppercase outline-none placeholder:font-sans placeholder:normal-case placeholder:text-outline"
            aria-label="Code de la tenue vue en live"
          />
          <AnimatePresence>
            {code && (
              <motion.button
                type="submit"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-wine text-white"
                aria-label="Trouver la tenue"
              >
                <ArrowRight size={16} />
              </motion.button>
            )}
          </AnimatePresence>
        </motion.label>
        <AnimatePresence>
          {codeError && (
            <motion.p
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="px-4 pt-2 text-xs font-semibold text-live"
            >
              Aucune tenue avec le code « {code} ». Vérifie le code annoncé dans le live.
            </motion.p>
          )}
        </AnimatePresence>
      </form>

      {/* Hero : Live du jour */}
      <section className="px-4 pt-4">
        <motion.div
          ref={heroRef}
          style={{ rotateX, rotateY, transformPerspective: 1000 }}
          className="grain relative h-[460px] overflow-hidden rounded-3xl bg-espresso text-white shadow-[0_24px_50px_-24px_rgb(34_26_22/0.6)]"
        >
          <motion.div className="absolute inset-0" style={{ y: heroY, scale: heroScale }}>
            <motion.div className="absolute inset-0" style={{ x: heroShiftX, y: heroShiftY }}>
              <motion.div
                className="h-full w-full"
                animate={{ scale: [1, 1.06, 1] }}
                transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
              >
                <PrintArt product={heroProduct} />
              </motion.div>
            </motion.div>
          </motion.div>
          <div className="absolute inset-0 bg-gradient-to-t from-espresso via-espresso/40 to-transparent" />
          <div className="absolute left-4 right-4 top-4 flex items-center justify-between">
            {LIVE.isOn ? <LiveBadge label={`LIVE · ${live.length} TENUES`} /> : <span />}
            <span className="rounded-full bg-white/85 px-2.5 py-1 text-[11px] font-bold text-espresso">Tailles S à 4XL</span>
          </div>
          <div className="absolute inset-x-0 bottom-0 p-5">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold"
            >
              En direct de TikTok
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="mt-1 font-serif text-[34px] font-bold leading-[1.05]"
            >
              Le Live du jour
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mt-2 text-sm text-white/80"
            >
              Wax, bogolan et coupes fluides, du S au 4XL.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
              <Link
                href="/live"
                className="mt-4 flex items-center justify-center gap-2 rounded-full bg-wine py-3.5 text-[15px] font-bold text-white shadow-lg shadow-black/30 active:scale-[0.98]"
              >
                <Play size={18} className="fill-white" /> Voir les tenues du live
              </Link>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* Prochain live */}
      <Reveal className="px-4 pt-4">
        <div className="flex items-center gap-3 rounded-2xl border border-gold/40 bg-surface-low px-4 py-3">
          <div className="grid h-10 w-10 place-items-center rounded-full bg-gold/20 text-terracotta-deep">
            <Bell size={18} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted">Prochain live</p>
            <p className="font-serif text-[17px] font-semibold">{LIVE.nextLive}</p>
          </div>
          <a
            href={TIKTOK_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-wine px-3 py-2 text-xs font-bold text-wine"
          >
            Suivre
          </a>
        </div>
      </Reveal>

      {/* Catégories */}
      <div id="catalogue" className="no-scrollbar mt-6 flex scroll-mt-20 gap-2 overflow-x-auto px-4">
        {chips.map((c) => {
          const active = filter === c.id;
          return (
            <button
              key={c.id}
              onClick={() => setFilter(c.id)}
              className={`relative shrink-0 rounded-full border px-4 py-2.5 text-[13px] font-semibold transition-colors ${
                active ? "border-wine text-white" : "border-outline-soft bg-white text-espresso"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="chip"
                  className="absolute inset-0 rounded-full bg-wine-deep"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <span className="relative">{c.label}</span>
            </button>
          );
        })}
      </div>

      {/* Grille */}
      <section className="px-4 pt-6">
        <div className="flex items-baseline justify-between">
          <h2 className="font-serif text-2xl font-semibold">Sélection du moment</h2>
          <span className="text-xs font-semibold text-muted">
            {products.length} tenue{products.length > 1 ? "s" : ""}
          </span>
        </div>
        <motion.div layout className="mt-4 columns-2 gap-3 [&>*]:mb-3 [&>*]:break-inside-avoid">
          <AnimatePresence mode="popLayout">
            {products.map((p, i) => (
              <ProductCard key={p.slug} product={p} index={i} />
            ))}
          </AnimatePresence>
        </motion.div>
        {products.length === 0 && (
          <p className="py-16 text-center text-sm text-muted">Aucune tenue dans cette catégorie pour le moment.</p>
        )}
      </section>
    </main>
  );
}

function EmptyShop() {
  return (
    <main className="grid min-h-dvh place-items-center px-8 text-center">
      <div>
        <Logo />
        <h1 className="mt-6 font-serif text-2xl font-semibold">Les nouvelles tenues arrivent</h1>
        <p className="mt-2 text-sm text-muted">Reviens pendant le prochain live sur TikTok.</p>
      </div>
    </main>
  );
}
