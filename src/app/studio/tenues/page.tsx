import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { listStudioProducts } from "@/lib/studio-products-server";
import { ProductsView } from "./ProductsView";

export const metadata: Metadata = { title: "Tenues" };

export default function StudioProductsPage() {
  return (
    <div className="flex min-h-dvh flex-col pb-28">
      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-studio-line/50 bg-studio/90 px-4 py-3 backdrop-blur-md">
        <div className="leading-none">
          <p className="font-serif text-[24px] font-bold">Tenues</p>
          <p className="mt-1 text-xs text-studio-muted">Catalogue, stock et live</p>
        </div>
        <Link
          href="/studio/tenues/nouvelle"
          className="inline-flex items-center gap-1.5 rounded-full bg-studio-accent px-4 py-2.5 text-sm font-bold text-studio-on-accent"
        >
          <Plus size={16} /> Tenue
        </Link>
      </header>
      <Suspense fallback={<ListSkeleton />}>
        <Products />
      </Suspense>
    </div>
  );
}

// Lit la session (cookies) : derrière le Suspense.
async function Products() {
  const { products, live } = await listStudioProducts();
  return <ProductsView products={products} liveOn={live?.isOn ?? false} />;
}

function ListSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-3 px-4 pt-4">
      <div className="h-12 animate-pulse rounded-full bg-studio-card" />
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="h-24 animate-pulse rounded-2xl bg-studio-card" />
      ))}
    </div>
  );
}
