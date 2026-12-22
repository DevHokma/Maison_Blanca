"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ViewTransition, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ExternalLink, Play, Ruler, Share2, ShoppingBag } from "lucide-react";
import { BODY_TYPES, type Size, stockLabel } from "@/lib/catalog";
import { useCatalog } from "@/components/CatalogProvider";
import { fcfa } from "@/lib/format";
import { useShop } from "@/store/shop";
import { useHydrated } from "@/lib/use-hydrated";
import { useAddToCart } from "@/lib/use-add-to-cart";
import { shareProductLink } from "@/lib/whatsapp";
import { PrintArt } from "@/components/PrintArt";
import { SizePills } from "@/components/SizeSheet";
import { CartButton, HeartButton } from "@/components/ui";
import { ProductCard } from "@/components/ProductCard";
import { FORWARD } from "@/components/PageTransition";

export function ProductView({ slug }: { slug: string }) {
  const { getProduct, complementary } = useCatalog();
  const product = getProduct(slug)!;
  const router = useRouter();
  const hydrated = useHydrated();
  const storedBody = useShop((s) => s.bodyType);
  const setBodyType = useShop((s) => s.setBodyType);
  const body = hydrated ? storedBody : "moyenne";
  const [size, setSize] = useState<Size | null>(null);
  const [sizeError, setSizeError] = useState(false);
  const [added, setAdded] = useState(false);
  const imageRef = useRef<HTMLDivElement>(null);
  const addToCart = useAddToCart();
  const badge = stockLabel(product);
  const variants = (product.variants ?? []).map(getProduct).filter((p) => !!p);

  function add() {
    if (!size) {
      setSizeError(true);
      document.getElementById("tailles")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    addToCart(product, size, imageRef.current);
    setAdded(true);
    setTimeout(() => setAdded(false), 2200);
  }

  return (
    <main className="pb-36">
      {/* En-tête flottant */}
      <header className="fixed inset-x-0 top-0 z-30 mx-auto flex max-w-md items-center justify-between px-4 pt-[max(env(safe-area-inset-top),12px)]">
        <button
          onClick={() => (history.length > 1 ? router.back() : router.push("/"))}
          aria-label="Retour"
          className="grid h-11 w-11 place-items-center rounded-full bg-white/90 backdrop-blur-md"
        >
          <ArrowLeft size={20} />
        </button>
        <span className="tabular rounded-full bg-white/90 px-3 py-1.5 text-[13px] font-bold backdrop-blur-md">
          Code {product.liveCode}
        </span>
        <CartButton />
      </header>

      {/* Photo principale : reçoit la carte cliquée (transition partagée) */}
      <div ref={imageRef} className="relative aspect-[3/3.9] overflow-hidden bg-surface">
        <ViewTransition name={`product-${product.slug}`} share="morph" default="none">
          <div className="absolute inset-0">
            <AnimatePresence initial={false} mode="popLayout">
              <motion.div
                key={body}
                className="absolute inset-0"
                initial={{ opacity: 0, filter: "blur(14px)", scale: 1.05 }}
                animate={{ opacity: 1, filter: "blur(0px)", scale: 1 }}
                exit={{ opacity: 0, filter: "blur(14px)" }}
                transition={{ duration: 0.55, ease: [0.2, 0, 0, 1] }}
              >
                <PrintArt product={product} bodyType={body} />
              </motion.div>
            </AnimatePresence>
          </div>
        </ViewTransition>
        <HeartButton slug={product.slug} className="absolute bottom-4 right-4 h-11 w-11 bg-white/90 shadow-md" />
        {badge && (
          <span className="absolute bottom-4 left-4 rounded-full bg-wine px-3 py-1 text-xs font-bold text-white">{badge}</span>
        )}
      </div>

      {/* Choix de la morphologie */}
      <section className="px-4 pt-4">
        <p className="text-[13px] text-muted">
          Voir la tenue sur une silhouette <span className="font-semibold text-espresso">{BODY_TYPES.find((b) => b.id === body)?.label.toLowerCase()}</span>
        </p>
        <div className="mt-3 grid grid-cols-4 gap-2">
          {BODY_TYPES.map((b) => {
            const active = b.id === body;
            return (
              <motion.button
                key={b.id}
                whileTap={{ scale: 0.94 }}
                onClick={() => setBodyType(b.id)}
                aria-pressed={active}
                className={`relative overflow-hidden rounded-2xl p-1.5 pb-2 text-center transition-colors ${
                  active ? "bg-espresso" : "bg-surface"
                }`}
              >
                <div className="mx-auto aspect-square w-full overflow-hidden rounded-xl bg-white">
                  <PrintArt product={product} bodyType={b.id} />
                </div>
                <span className={`mt-1 block text-[12px] font-semibold leading-tight ${active ? "text-white" : "text-muted"}`}>{b.label}</span>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* Titre & prix */}
      <section className="px-4 pt-6">
        <h1 className="font-serif text-[30px] font-extrabold leading-[1.02]">{product.name}</h1>
        <p className="tabular mt-2 text-[22px] font-bold">{fcfa(product.price)}</p>
        <p className="mt-1 text-[14px] text-muted">{product.fabric}, tailles S à 4XL</p>
        <p className="mt-4 max-w-[62ch] text-[15px] leading-relaxed text-espresso/80">{product.description}</p>
      </section>

      {/* Preuve : vidéo TikTok */}
      {product.tiktokUrl && (
        <div className="px-4 pt-6">
          <a
            href={product.tiktokUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-[20px] bg-surface p-3"
          >
            <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-espresso">
              <PrintArt product={product} bodyType="moyenne" />
              <span className="absolute inset-0 grid place-items-center bg-black/30">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-white/90">
                  <Play size={14} className="ml-0.5 fill-espresso text-espresso" />
                </span>
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-bold">Voir la tenue portée</p>
              <p className="mt-0.5 text-[13px] text-muted">La vidéo s&apos;ouvre sur TikTok, ton panier reste gardé ici.</p>
              <span className="mt-1.5 inline-flex items-center gap-1 text-[13px] font-bold underline underline-offset-4">
                Ouvrir la vidéo <ExternalLink size={13} />
              </span>
            </div>
          </a>
        </div>
      )}

      {/* Tailles */}
      <section id="tailles" className="px-4 pt-7">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-bold">Taille</h2>
          <Link href="/guide-des-tailles" transitionTypes={FORWARD} className="inline-flex items-center gap-1 text-[13px] font-semibold text-muted underline underline-offset-4">
            <Ruler size={14} /> Guide des tailles
          </Link>
        </div>
        <motion.div animate={sizeError ? { x: [0, -8, 8, -5, 5, 0] } : { x: 0 }} transition={{ duration: 0.4 }}>
          <SizePills
            product={product}
            value={size}
            onChange={(s) => {
              setSize(s);
              setSizeError(false);
            }}
          />
        </motion.div>
        <AnimatePresence>
          {sizeError && (
            <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-2 text-[13px] font-semibold text-live">
              Choisis d&apos;abord ta taille.
            </motion.p>
          )}
        </AnimatePresence>
        {size && (product.stock[size] ?? 0) === 1 && (
          <p className="mt-2 text-[13px] font-semibold text-wine">Dernière pièce dans cette taille.</p>
        )}
      </section>

      {/* Autres motifs */}
      {variants.length > 0 && (
        <section className="px-4 pt-7">
          <h2 className="mb-3 font-bold">Disponible en d&apos;autres motifs</h2>
          <div className="flex gap-3">
            {variants.map((v) => (
              <Link key={v.slug} href={`/produit/${v.slug}`} aria-label={v.name} className="h-12 w-12 overflow-hidden rounded-full bg-surface">
                <PrintArt product={v} showFigure={false} />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Partage */}
      <section className="px-4 pt-6">
        <button
          type="button"
          onClick={() => window.open(shareProductLink(product.name, location.href), "_blank")}
          className="inline-flex items-center gap-2 rounded-full bg-surface px-4 py-3 text-sm font-bold"
        >
          <Share2 size={16} /> Envoyer à une amie
        </button>
      </section>

      {/* Complète ton look */}
      <section className="pt-9">
        <h2 className="px-4 font-serif text-[22px] font-extrabold">Va bien avec</h2>
        <div className="no-scrollbar mt-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2">
          {complementary(product).map((p, i) => (
            <div key={p.slug} className="w-40 shrink-0 snap-start">
              <ProductCard product={p} index={i} />
            </div>
          ))}
        </div>
      </section>

      {/* Barre d'achat fixe */}
      <div className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-md px-4 pb-[max(env(safe-area-inset-bottom),12px)]">
        <div className="flex items-center gap-3 rounded-[28px] bg-white/95 p-2 pl-5 shadow-[0_8px_30px_-10px_rgba(27,22,18,0.3)] backdrop-blur-xl">
          <div className="min-w-0">
            <p className="text-[12px] text-muted">{size ? `Taille ${size}` : "Prix"}</p>
            <p className="tabular text-[16px] font-bold">{fcfa(product.price)}</p>
          </div>
          <motion.button
            type="button"
            onClick={add}
            whileTap={{ scale: 0.96 }}
            className={`relative ml-auto flex h-13 flex-1 items-center justify-center gap-2 overflow-hidden rounded-full text-[15px] font-bold text-white transition-colors ${
              added ? "bg-whatsapp" : "bg-espresso"
            }`}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={added ? "ok" : "add"}
                initial={{ y: 18, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -18, opacity: 0 }}
                className="flex items-center gap-2"
              >
                {added ? (
                  <>Ajoutée au panier</>
                ) : (
                  <>
                    <ShoppingBag size={18} /> Ajouter au panier
                  </>
                )}
              </motion.span>
            </AnimatePresence>
          </motion.button>
        </div>
      </div>
    </main>
  );
}
