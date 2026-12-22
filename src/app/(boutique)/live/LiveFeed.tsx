"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ChevronDown, PlayCircle, Share2, ShoppingBag } from "lucide-react";
import { BODY_TYPES, type BodyType, type Product, type Size, sizeRange, stockLabel } from "@/lib/catalog";
import { useCatalog } from "@/components/CatalogProvider";
import { fcfa } from "@/lib/format";
import { PrintArt } from "@/components/PrintArt";
import { CartButton, HeartButton, LiveBadge, haptic } from "@/components/ui";
import { SizeSheet } from "@/components/SizeSheet";
import { useAddToCart } from "@/lib/use-add-to-cart";
import { shareProductLink } from "@/lib/whatsapp";
import { BACK, FORWARD } from "@/components/PageTransition";

export function LiveFeed() {
  const { live: LIVE, liveProducts } = useCatalog();
  const items = liveProducts();
  const [index, setIndex] = useState(0);
  const [sheetFor, setSheetFor] = useState<Product | null>(null);
  const [size, setSize] = useState<Size | null>(null);
  const addToCart = useAddToCart();
  const scroller = useRef<HTMLDivElement>(null);
  const imageRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    const root = scroller.current;
    if (!root) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            const i = Number((e.target as HTMLElement).dataset.index);
            setIndex((prev) => {
              if (prev !== i) haptic(8);
              return i;
            });
          }
        }
      },
      { root, threshold: 0.6 },
    );
    root.querySelectorAll("[data-index]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const next = () => {
    const root = scroller.current;
    if (!root) return;
    root.scrollBy({ top: root.clientHeight, behavior: "smooth" });
  };

  if (items.length === 0) {
    return (
      <main className="fixed inset-0 mx-auto grid max-w-md place-items-center bg-espresso-deep px-8 text-center text-white">
        <div>
          <h1 className="font-serif text-2xl font-extrabold">Pas de live en ce moment</h1>
          <p className="mt-2 text-sm text-white/75">Prochain live : {LIVE.nextLive}. En attendant, toutes les tenues sont dans la boutique.</p>
          <Link href="/" className="mt-6 inline-block rounded-full bg-wine px-6 py-3.5 font-bold">
            Voir la boutique
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="fixed inset-0 mx-auto max-w-md bg-espresso-deep text-white">
      {/* Barre du haut */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between bg-gradient-to-b from-black/60 to-transparent px-4 pb-8 pt-[max(env(safe-area-inset-top),14px)]">
        <Link href="/" transitionTypes={BACK} aria-label="Retour" className="pointer-events-auto grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-black/30 backdrop-blur-md">
          <ArrowLeft size={20} />
        </Link>
        <div className="flex items-center gap-2">
          <LiveBadge label={LIVE.label.replace("Live du ", "").toUpperCase()} />
          <span className="tabular rounded-full border border-white/20 bg-black/30 px-2.5 py-1 tabular text-[11px] font-semibold backdrop-blur">
            {index + 1} / {items.length}
          </span>
        </div>
        <div className="pointer-events-auto">
          <CartButton dark />
        </div>
      </div>

      {/* Barre de progression */}
      <div className="absolute inset-x-4 top-[max(calc(env(safe-area-inset-top)+64px),76px)] z-20 flex gap-1">
        {items.map((p, i) => (
          <div key={p.slug} className="h-0.5 flex-1 overflow-hidden rounded-full bg-white/25">
            <motion.div className="h-full bg-white" animate={{ width: i <= index ? "100%" : "0%" }} transition={{ duration: 0.35 }} />
          </div>
        ))}
      </div>

      <div ref={scroller} className="no-scrollbar h-full snap-y snap-mandatory overflow-y-scroll overscroll-contain">
        {items.map((p, i) => (
          <Slide
            key={p.slug}
            product={p}
            index={i}
            active={i === index}
            isLast={i === items.length - 1}
            onNext={next}
            imageRef={(el) => {
              imageRefs.current[p.slug] = el;
            }}
            onAdd={() => {
              setSize(null);
              setSheetFor(p);
            }}
          />
        ))}
      </div>

      <SizeSheet
        product={sheetFor}
        open={!!sheetFor}
        value={size}
        onChange={setSize}
        onClose={() => setSheetFor(null)}
        onConfirm={() => {
          if (!sheetFor || !size) return;
          addToCart(sheetFor, size, imageRefs.current[sheetFor.slug]);
          setSheetFor(null);
        }}
      />
    </main>
  );
}

function Slide({
  product,
  index,
  active,
  isLast,
  onNext,
  onAdd,
  imageRef,
}: {
  product: Product;
  index: number;
  active: boolean;
  isLast: boolean;
  onNext: () => void;
  onAdd: () => void;
  imageRef: (el: HTMLDivElement | null) => void;
}) {
  const [body, setBody] = useState<BodyType>("moyenne");
  const badge = stockLabel(product);

  return (
    <section data-index={index} className="relative h-full w-full snap-start snap-always overflow-hidden">
      {/* Photo plein écran : fondu + flou au changement de morphologie */}
      <div ref={imageRef} className="absolute inset-0">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.div
            key={body}
            className="absolute inset-0"
            initial={{ opacity: 0, filter: "blur(14px)", scale: 1.06 }}
            animate={{ opacity: 1, filter: "blur(0px)", scale: active ? 1.03 : 1.1 }}
            exit={{ opacity: 0, filter: "blur(14px)" }}
            transition={{ duration: 0.55, ease: [0.2, 0, 0, 1] }}
          >
            <PrintArt product={product} bodyType={body} />
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/30" />

      {/* Actions à droite */}
      <motion.div
        className="absolute bottom-[300px] right-3 z-10 flex flex-col items-center gap-4"
        initial={false}
        animate={active ? { opacity: 1, x: 0 } : { opacity: 0, x: 20 }}
        transition={{ duration: 0.4, delay: active ? 0.25 : 0 }}
      >
        <Action label="Favori">
          <HeartButton slug={product.slug} dark className="h-12 w-12 border border-white/20 bg-black/35 backdrop-blur-md" />
        </Action>
        {product.tiktokUrl && (
          <Action label="TikTok">
            <a
              href={product.tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Voir la vidéo sur TikTok"
              className="grid h-12 w-12 place-items-center rounded-full border border-white/20 bg-black/35 backdrop-blur-md"
            >
              <PlayCircle size={22} />
            </a>
          </Action>
        )}
        <Action label="Partager">
          <button
            type="button"
            aria-label="Partager sur WhatsApp"
            onClick={() => window.open(shareProductLink(product.name, `${location.origin}/produit/${product.slug}`), "_blank")}
            className="grid h-12 w-12 place-items-center rounded-full bg-whatsapp"
          >
            <Share2 size={20} />
          </button>
        </Action>
        {!isLast && (
          <Action label="Suivant">
            <motion.button
              type="button"
              onClick={onNext}
              aria-label="Tenue suivante"
              animate={{ y: [0, 4, 0] }}
              transition={{ duration: 1.6, repeat: Infinity }}
              className="grid h-12 w-12 place-items-center rounded-full border border-white/20 bg-black/35 backdrop-blur-md"
            >
              <ChevronDown size={22} />
            </motion.button>
          </Action>
        )}
      </motion.div>

      {/* Infos en bas */}
      <div className="absolute inset-x-0 bottom-0 z-10 px-4 pb-[max(env(safe-area-inset-bottom),18px)]">
        <motion.div
          initial={false}
          animate={active ? "in" : "out"}
          variants={{ in: { transition: { staggerChildren: 0.07, delayChildren: 0.1 } }, out: {} }}
        >
          <Line>
            <div className="mb-3 flex items-center gap-2">
              <span className="shrink-0 whitespace-nowrap text-xs font-semibold text-white/80">Voir sur :</span>
              <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
                {BODY_TYPES.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setBody(b.id)}
                    className={`relative shrink-0 rounded-full border px-3 py-1.5 text-[12px] font-semibold transition-colors ${
                      body === b.id ? "border-wine-soft text-white" : "border-white/25 bg-black/25 text-white/85"
                    }`}
                  >
                    {body === b.id && (
                      <motion.span layoutId={`body-${product.slug}`} className="absolute inset-0 rounded-full bg-wine" />
                    )}
                    <span className="relative">{b.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </Line>
          <Line>
            <div className="flex flex-wrap items-center gap-2 text-[12px] font-semibold">
              <span className="rounded-full bg-white/15 px-2.5 py-0.5 tabular text-white backdrop-blur-sm">Code {product.liveCode}</span>
              {badge && <span className="text-wine-soft">{badge}</span>}
              <span className="text-white/75">Tailles {sizeRange(product)}</span>
            </div>
          </Line>
          <Line>
            <div className="mt-2 flex items-end justify-between gap-3">
              <Link href={`/produit/${product.slug}`} transitionTypes={FORWARD} className="font-serif text-[30px] font-bold leading-[1.05]">
                {product.name}
              </Link>
              <span className="tabular shrink-0 pb-1 text-lg font-bold text-gold">{fcfa(product.price)}</span>
            </div>
          </Line>
          <Line>
            <motion.button
              type="button"
              onClick={onAdd}
              whileTap={{ scale: 0.97 }}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-wine py-4 text-[15px] font-bold shadow-xl shadow-black/40"
            >
              <ShoppingBag size={18} /> Ajouter au panier
            </motion.button>
          </Line>
        </motion.div>
      </div>
    </section>
  );
}

function Line({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      variants={{ in: { opacity: 1, y: 0 }, out: { opacity: 0, y: 18 } }}
      transition={{ duration: 0.45, ease: [0.2, 0, 0, 1] }}
    >
      {children}
    </motion.div>
  );
}

function Action({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-1">
      {children}
      <span className="text-[11px] font-semibold text-white/90 drop-shadow">{label}</span>
    </div>
  );
}
