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
import { CartButton, HeartButton, Reveal } from "@/components/ui";
import { ProductCard } from "@/components/ProductCard";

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
          className="grid h-11 w-11 place-items-center rounded-full border border-white/60 bg-ivory/80 backdrop-blur-md"
        >
          <ArrowLeft size={20} />
        </button>
        <span className="rounded-full bg-ivory/80 px-3 py-1.5 font-mono text-xs font-semibold backdrop-blur-md">
          CODE {product.liveCode}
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
          <span className="absolute bottom-4 left-4 rounded-full bg-wine-deep px-3 py-1 text-xs font-bold text-white">{badge}</span>
        )}
      </div>

      {/* Choix de la morphologie */}
      <section className="px-4 pt-4">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span>
            Voir sur : <span className="text-wine">{BODY_TYPES.find((b) => b.id === body)?.label}</span>
          </span>
          <span className="text-terracotta-deep">Pour toutes · S à 4XL</span>
        </div>
        <div className="mt-3 grid grid-cols-4 gap-2">
          {BODY_TYPES.map((b) => {
            const active = b.id === body;
            return (
              <motion.button
                key={b.id}
                whileTap={{ scale: 0.94 }}
                onClick={() => setBodyType(b.id)}
                className={`relative overflow-hidden rounded-2xl border p-1.5 pb-2 text-center transition-colors ${
                  active ? "border-wine bg-blush" : "border-outline-soft/60 bg-white"
                }`}
              >
                <div className="mx-auto aspect-square w-full overflow-hidden rounded-xl bg-surface">
                  <PrintArt product={product} bodyType={b.id} />
                </div>
                <span className={`mt-1 block text-[11px] font-bold leading-tight ${active ? "text-wine" : "text-muted"}`}>{b.label}</span>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* Titre & prix */}
      <section className="px-4 pt-6">
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs font-semibold uppercase tracking-wider text-muted">
          {product.fabric}
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className="mt-1 font-serif text-[32px] font-bold leading-[1.05]"
        >
          {product.name}
        </motion.h1>
        <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.14 }} className="tabular mt-2 text-xl font-bold text-wine">
          {fcfa(product.price)}
        </motion.p>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">{product.description}</p>
      </section>

      {/* Preuve : vidéo TikTok */}
      {product.tiktokUrl && (
        <Reveal className="px-4 pt-5">
          <a
            href={product.tiktokUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="tiktok-glow flex items-center gap-3 rounded-2xl bg-surface-low p-3"
          >
            <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-espresso">
              <PrintArt product={product} bodyType="moyenne" />
              <span className="absolute inset-0 grid place-items-center bg-black/30">
                <motion.span
                  animate={{ scale: [1, 1.12, 1] }}
                  transition={{ duration: 1.8, repeat: Infinity }}
                  className="grid h-8 w-8 place-items-center rounded-full bg-white/90"
                >
                  <Play size={14} className="ml-0.5 fill-espresso text-espresso" />
                </motion.span>
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-bold">Vue portée en vidéo</p>
              <p className="mt-0.5 text-[13px] text-muted">Regarde la vraie tenue sur TikTok. Ton panier reste sauvegardé.</p>
              <span className="mt-1 inline-flex items-center gap-1 text-[13px] font-bold text-wine">
                Voir la vidéo sur TikTok <ExternalLink size={13} />
              </span>
            </div>
          </a>
        </Reveal>
      )}

      {/* Tailles */}
      <section id="tailles" className="px-4 pt-7">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-bold">Taille</h2>
          <Link href="/guide-des-tailles" className="inline-flex items-center gap-1 text-[13px] font-semibold text-wine underline underline-offset-4">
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
            <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-2 text-xs font-bold text-live">
              Choisis d&apos;abord ta taille.
            </motion.p>
          )}
        </AnimatePresence>
        {size && (product.stock[size] ?? 0) === 1 && (
          <p className="mt-2 text-xs font-semibold text-terracotta-deep">Dernière pièce dans cette taille.</p>
        )}
      </section>

      {/* Autres motifs */}
      {variants.length > 0 && (
        <section className="px-4 pt-7">
          <h2 className="mb-3 font-bold">Disponible en d&apos;autres motifs</h2>
          <div className="flex gap-3">
            {variants.map((v) => (
              <Link key={v.slug} href={`/produit/${v.slug}`} aria-label={v.name} className="h-12 w-12 overflow-hidden rounded-full border-2 border-white shadow ring-1 ring-outline-soft">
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
          className="inline-flex items-center gap-2 rounded-full border border-whatsapp/40 px-4 py-2.5 text-sm font-bold text-whatsapp"
        >
          <Share2 size={16} /> Envoyer à une amie sur WhatsApp
        </button>
      </section>

      {/* Complète ton look */}
      <section className="pt-9">
        <h2 className="px-4 font-serif text-2xl font-semibold">Complète ton look</h2>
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
        <div className="flex items-center gap-3 rounded-full border border-white/70 bg-ivory/85 p-2 pl-5 shadow-[0_10px_40px_-10px_rgba(34,26,22,0.4)] backdrop-blur-xl">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-muted">{size ? `Taille ${size}` : "Prix"}</p>
            <p className="tabular text-[15px] font-bold">{fcfa(product.price)}</p>
          </div>
          <motion.button
            type="button"
            onClick={add}
            whileTap={{ scale: 0.96 }}
            className={`relative ml-auto flex h-13 flex-1 items-center justify-center gap-2 overflow-hidden rounded-full text-[15px] font-bold text-white transition-colors ${
              added ? "bg-whatsapp" : "bg-wine-deep"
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
                  <>Ajoutée au panier ✓</>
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
