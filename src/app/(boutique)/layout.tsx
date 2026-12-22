import { Suspense } from "react";
import { BottomNav } from "@/components/ui";
import { BagDrop } from "@/components/BagDrop";
import { Splash } from "@/components/Splash";
import { CatalogProvider } from "@/components/CatalogProvider";
import { getCatalog } from "@/lib/catalog-server";

export default async function BoutiqueLayout({ children }: LayoutProps<"/">) {
  // Lecture Supabase mise en cache (« use cache ») : elle fait partie de la coquille statique.
  const catalog = await getCatalog();
  return (
    <CatalogProvider catalog={catalog}>
      <Splash />
      <div className="mx-auto min-h-dvh max-w-md bg-ivory shadow-[0_0_80px_-30px_rgba(34,26,22,0.25)]">{children}</div>
      {/* BottomNav lit l'URL : inconnue au pré-rendu des pages /suivi/<token>. */}
      <Suspense fallback={null}>
        <BottomNav />
      </Suspense>
      <BagDrop />
    </CatalogProvider>
  );
}
