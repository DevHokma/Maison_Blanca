import type { Metadata } from "next";
import { Suspense } from "react";
import { listStudioCategories, listStudioZones } from "@/lib/studio-settings-server";
import { SettingsView } from "./SettingsView";

export const metadata: Metadata = { title: "Réglages" };

export default function StudioSettingsPage() {
  return (
    <div className="flex min-h-dvh flex-col pb-28">
      <header className="sticky top-0 z-30 border-b border-studio-line/50 bg-studio/90 px-4 py-3 backdrop-blur-md">
        <p className="font-serif text-[24px] font-bold leading-none">Réglages</p>
        <p className="mt-1 text-xs text-studio-muted">Livraison et catégories</p>
      </header>
      <Suspense fallback={<SettingsSkeleton />}>
        <Settings />
      </Suspense>
    </div>
  );
}

// Lit la session (cookies) : derrière le Suspense.
async function Settings() {
  const [zones, categories] = await Promise.all([listStudioZones(), listStudioCategories()]);
  return <SettingsView zones={zones} categories={categories} />;
}

function SettingsSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-3 px-4 pt-4">
      <div className="h-6 w-40 animate-pulse rounded-full bg-studio-card" />
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} className="h-16 animate-pulse rounded-2xl bg-studio-card" />
      ))}
    </div>
  );
}
