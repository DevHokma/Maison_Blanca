"use client";

import Link from "next/link";
import { ViewTransition } from "react";
import { motion } from "motion/react";
import { Play } from "lucide-react";
import { type Product, stockLabel } from "@/lib/catalog";
import { fcfa } from "@/lib/format";
import { useShop } from "@/store/shop";
import { useHydrated } from "@/lib/use-hydrated";
import { PrintArt } from "./PrintArt";
import { HeartButton } from "./ui";
import { FORWARD } from "./PageTransition";

export function ProductCard({ product }: { product: Product; index?: number }) {
  const hydrated = useHydrated();
  const bodyType = useShop((s) => s.bodyType);
  const badge = stockLabel(product);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94 }}
      transition={{ duration: 0.3, ease: [0.2, 0, 0, 1] }}
      className="relative"
    >
      <Link href={`/produit/${product.slug}`} transitionTypes={FORWARD} className="block">
        <div className="relative aspect-[3/4] overflow-hidden rounded-[20px] bg-surface">
          <ViewTransition name={`product-${product.slug}`} share="morph" default="none">
            <div className="h-full w-full">
              <PrintArt product={product} bodyType={hydrated ? bodyType : "moyenne"} />
            </div>
          </ViewTransition>
          {badge && (
            <span
              className={`absolute left-2.5 top-2.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                product.uniquePiece ? "bg-wine text-white" : "bg-white text-espresso"
              }`}
            >
              {badge}
            </span>
          )}
          <span className="tabular absolute bottom-2.5 left-2.5 rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-bold text-white backdrop-blur">
            {product.liveCode}
          </span>
          {product.tiktokUrl && (
            <span className="absolute bottom-2.5 right-2.5 grid h-7 w-7 place-items-center rounded-full bg-black/55 text-white backdrop-blur" aria-label="Vue en vidéo">
              <Play size={12} className="ml-0.5 fill-white" />
            </span>
          )}
        </div>
        <h3 className="mt-2.5 line-clamp-2 pr-8 text-[15px] font-semibold leading-snug text-espresso">{product.name}</h3>
        <p className="tabular mt-1 text-[15px] font-bold text-espresso">{fcfa(product.price)}</p>
      </Link>
      <HeartButton slug={product.slug} className="absolute right-2 top-2 bg-white/90 backdrop-blur" />
    </motion.article>
  );
}
