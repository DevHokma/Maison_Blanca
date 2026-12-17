"use client";

import { createContext, useContext, useMemo } from "react";
import {
  type Catalog,
  type Product,
  complementary,
  findByLiveCode,
  findBySlug,
  liveProducts,
} from "@/lib/catalog";

type CatalogContext = Catalog & {
  getProduct: (slug: string) => Product | undefined;
  findByLiveCode: (code: string) => Product | undefined;
  liveProducts: () => Product[];
  complementary: (p: Product, count?: number) => Product[];
};

const Ctx = createContext<CatalogContext | null>(null);

/** Reçoit le catalogue lu côté serveur (Supabase, mis en cache) et le rend aux composants client. */
export function CatalogProvider({ catalog, children }: { catalog: Catalog; children: React.ReactNode }) {
  const value = useMemo<CatalogContext>(() => {
    const { products } = catalog;
    return {
      ...catalog,
      getProduct: (slug) => findBySlug(products, slug),
      findByLiveCode: (code) => findByLiveCode(products, code),
      liveProducts: () => liveProducts(products),
      complementary: (p, count) => complementary(products, p, count),
    };
  }, [catalog]);
  return <Ctx value={value}>{children}</Ctx>;
}

export function useCatalog() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCatalog doit être utilisé sous <CatalogProvider>");
  return ctx;
}
