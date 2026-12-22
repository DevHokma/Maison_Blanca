"use client";

import Link from "next/link";
import { ViewTransition } from "react";
import { motion } from "motion/react";
import { PlayCircle } from "lucide-react";
import { type Product, stockLabel } from "@/lib/catalog";
import { fcfa } from "@/lib/format";
import { useShop } from "@/store/shop";
import { useHydrated } from "@/lib/use-hydrated";
import { PrintArt } from "./PrintArt";
import { HeartButton } from "./ui";
import { FORWARD } from "./PageTransition";

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const hydrated = useHydrated();
  const bodyType = useShop((s) => s.bodyType);
  const badge = stockLabel(product);
  // Grille « masonry » légère : une carte sur deux un peu plus haute
  const tall = index % 4 === 0 || index % 4 === 3;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.94 }}
      transition={{ duration: 0.45, delay: Math.min(index, 6) * 0.06, ease: [0.2, 0, 0, 1] }}
      className="overflow-hidden rounded-3xl border border-outline-soft/40 bg-white"
    >
      <Link href={`/produit/${product.slug}`} transitionTypes={FORWARD} className="block">
        <div className={`relative ${tall ? "aspect-[3/4.4]" : "aspect-[3/3.7]"} overflow-hidden bg-surface`}>
          <ViewTransition name={`product-${product.slug}`} share="morph" default="none">
            <motion.div className="h-full w-full" whileHover={{ scale: 1.04 }} transition={{ duration: 0.6 }}>
              <PrintArt product={product} bodyType={hydrated ? bodyType : "moyenne"} />
            </motion.div>
          </ViewTransition>
          {product.tiktokUrl && (
            <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-white/85 px-2 py-1 text-[10px] font-bold text-espresso backdrop-blur-md">
              <PlayCircle size={12} /> Vue en vidéo
            </span>
          )}
          <span className="absolute bottom-2.5 left-2.5 rounded-full bg-espresso/75 px-2 py-0.5 font-mono text-[10px] font-semibold text-white backdrop-blur">
            {product.liveCode}
          </span>
          {badge && (
            <span
              className={`absolute bottom-2.5 right-2.5 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                product.uniquePiece ? "bg-wine-deep text-white" : "bg-gold text-espresso"
              }`}
            >
              {badge}
            </span>
          )}
        </div>
        <div className="flex items-start justify-between gap-1 p-3">
          <div className="min-w-0">
            <h3 className="font-serif text-[15px] font-semibold leading-tight text-espresso">{product.name}</h3>
            <p className="tabular mt-1.5 text-[13px] font-bold text-wine">{fcfa(product.price)}</p>
          </div>
          <HeartButton slug={product.slug} className="-mr-1 -mt-1 shrink-0" />
        </div>
      </Link>
    </motion.article>
  );
}
