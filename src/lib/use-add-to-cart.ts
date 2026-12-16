"use client";

import { useCallback } from "react";
import type { Product, Size } from "./catalog";
import { useFly, useShop } from "@/store/shop";
import { haptic } from "@/components/ui";

/** Ajoute au panier et lance l'animation « la tenue vole vers le panier ». */
export function useAddToCart() {
  const add = useShop((s) => s.addToCart);
  const launch = useFly((s) => s.launch);
  return useCallback(
    (product: Product, size: Size, from?: Element | null) => {
      add(product.slug, size, product.uniquePiece);
      haptic(18);
      if (from) launch(from.getBoundingClientRect(), product.palette);
    },
    [add, launch],
  );
}
