"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { ArrowRight, Bell, Play, QrCode, Search } from "lucide-react";
import { useCatalog } from "@/components/CatalogProvider";
import { ProductCard } from "@/components/ProductCard";
import { PrintArt } from "@/components/PrintArt";
import { CartButton, LiveBadge, Logo } from "@/components/ui";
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
      <header className="sticky top-0 z-30 flex items-center justify-between bg-white/90 px-4 py-3 backdrop-blur-xl">
        <Logo />
        <div className="flex items-center gap-2">
          <Link href="#catalogue" aria-label="Voir toutes les tenues" className="grid h-11 w-11 place-items-center rounded-full bg-surface">
            <Search size={20} strokeWidth={1.7} />
          </Link>
          <CartButton />
        </div>
      </header>

      {/* Recherche par code du live */}
      <form onSubmit={submitCode} className="px-4 pt-1">
        <motion.label
          animate={codeError ? { x: [0, -8, 8, -5, 5, 0] } : { x: 0 }}
          transition={{ duration: 0.4 }}
          className={`flex items-center gap-3 rounded-2xl px-4 py-3.5 transition-shadow ${
            codeError ? "bg-live/10 ring-1 ring-live" : "bg-surface focus-within:ring-1 focus-within:ring-espresso"
          }`}
        >
          <QrCode size={20} className="shrink-0 text-muted" />
          <input
            value={code}
            onChange={(e) => {
              setCode(e.target.value.toUpperCase());
              setCodeError(false);
            }}
            placeholder="Code vu en live, par exemple R12"
            className="w-full bg-transparent text-[15px] font-semibold uppercase outline-none placeholder:font-normal placeholder:normal-case placeholder:text-muted"
            aria-label="Code de la tenue vue en live"
          />
          <AnimatePresence>
            {code && (
              <motion.button
                type="submit"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-espresso text-white"
                aria-label="Trouver la tenue"
              >
                <ArrowRight size={17} />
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
              className="px-1 pt-2 text-[13px] font-medium text-live"
            >
              Aucune tenue avec le code {code}. Vérifie le code annoncé pendant le live.
            </motion.p>
          )}
        </AnimatePresence>
      </form>

      {/* Le live du jour */}
      <section className="px-4 pt-4">
        <motion.div
          ref={heroRef}
          style={{ rotateX, rotateY, transformPerspective: 1000 }}
          className="relative h-[470px] overflow-hidden rounded-[28px] bg-espresso text-white"
        >
          <motion.div className="absolute inset-0" style={{ y: heroY, scale: heroScale }}>
            <motion.div className="absolute inset-0" style={{ x: heroShiftX, y: heroShiftY }}>
              <PrintArt product={heroProduct} />
            </motion.div>
          </motion.div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
          {LIVE.isOn && (
            <div className="absolute left-4 top-4">
              <LiveBadge label={`En direct, ${live.length} tenue${live.length > 1 ? "s" : ""}`} />
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 p-5">
            <h1 className="font-serif text-[40px] font-extrabold leading-[0.95]">Le live du jour</h1>
            <p className="mt-2.5 max-w-[30ch] text-[15px] leading-snug text-white/80">
              Wax, bogolan et coupes fluides, du S au 4XL. Retrouve ici chaque tenue montrée sur TikTok.
            </p>
            <Link
              href="/live"
              className="mt-5 flex items-center justify-center gap-2 rounded-full bg-white py-4 text-[15px] font-bold text-espresso active:scale-[0.98]"
            >
              <Play size={17} className="fill-espresso" /> Voir les tenues du live
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Prochain live */}
      <div className="flex items-center gap-3 px-4 pt-5">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-surface">
          <Bell size={19} />
        </span>
        <p className="min-w-0 flex-1 text-[15px] leading-tight">
          <span className="block text-[13px] text-muted">Prochain live</span>
          <span className="font-bold">{LIVE.nextLive}</span>
        </p>
        <a href={TIKTOK_URL} target="_blank" rel="noopener noreferrer" className="rounded-full bg-espresso px-4 py-2.5 text-[13px] font-bold text-white">
          Suivre sur TikTok
        </a>
      </div>

      {/* Catégories */}
      <div id="catalogue" className="no-scrollbar mt-8 flex scroll-mt-20 gap-2 overflow-x-auto px-4">
        {chips.map((c) => {
          const active = filter === c.id;
          return (
            <button
              key={c.id}
              onClick={() => setFilter(c.id)}
              aria-pressed={active}
              className={`relative shrink-0 rounded-full px-4 py-2.5 text-[14px] font-semibold transition-colors ${
                active ? "text-white" : "bg-surface text-espresso"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="chip"
                  className="absolute inset-0 rounded-full bg-espresso"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <span className="relative">{c.label}</span>
            </button>
          );
        })}
      </div>

      {/* Grille */}
      <section className="px-4 pt-5">
        <h2 className="sr-only">Tenues</h2>
        <motion.div layout className="grid grid-cols-2 gap-x-3 gap-y-6">
          <AnimatePresence initial={false} mode="popLayout">
            {products.map((p, i) => (
              <ProductCard key={p.slug} product={p} index={i} />
            ))}
          </AnimatePresence>
        </motion.div>
        {products.length === 0 && (
          <p className="py-16 text-center text-[15px] text-muted">Pas encore de tenue dans cette catégorie. Regarde les autres en attendant.</p>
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
        <h1 className="mt-6 font-serif text-2xl font-bold">Les nouvelles tenues arrivent</h1>
        <p className="mt-2 text-[15px] text-muted">Elles seront ici pendant le prochain live sur TikTok.</p>
      </div>
    </main>
  );
}
