import type { Metadata } from "next";
import { Suspense } from "react";
import { getStudioDashboard } from "@/lib/studio-server";
import { DashboardView } from "./DashboardView";

export const metadata: Metadata = { title: "Tableau de bord" };

export default function StudioPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <Dashboard />
    </Suspense>
  );
}

// Lit la session (cookies) : rendu à chaque requête, derrière le Suspense.
async function Dashboard() {
  const data = await getStudioDashboard();
  return <DashboardView data={data} />;
}

function DashboardSkeleton() {
  const block = "animate-pulse rounded-2xl bg-studio-card";
  return (
    <div aria-busy="true" aria-label="Chargement du tableau de bord" className="flex flex-col gap-5 px-4 pt-4">
      <div className="h-11 w-40 rounded-lg bg-studio-card" />
      <div className={`${block} h-20`} />
      <div className="grid grid-cols-3 gap-2.5">
        {[0, 1, 2].map((i) => (
          <div key={i} className={`${block} h-20`} />
        ))}
      </div>
      {[0, 1, 2].map((i) => (
        <div key={i} className={`${block} h-36`} />
      ))}
    </div>
  );
}
