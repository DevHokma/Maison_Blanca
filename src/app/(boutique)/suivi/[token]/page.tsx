import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getOrderByToken } from "@/lib/orders-server";
import { TrackingView } from "./TrackingView";

// Page personnelle : pas d'indexation, et le lien secret ne part pas dans le « Referer »
// quand la cliente clique vers WhatsApp ou TikTok.
export const metadata: Metadata = {
  title: "Suivi de commande",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function Page({ params }: PageProps<"/suivi/[token]">) {
  return (
    <Suspense fallback={<TrackingSkeleton />}>
      {params.then(({ token }) => (
        <Tracking token={token} />
      ))}
    </Suspense>
  );
}

// Lu à chaque visite (pas de cache) : le statut doit être celui que la vendeuse vient de mettre.
async function Tracking({ token }: { token: string }) {
  const order = await getOrderByToken(token);
  if (!order) notFound();
  return <TrackingView order={order} />;
}

function TrackingSkeleton() {
  return (
    <main className="px-4 pt-20" aria-busy>
      <div className="mx-auto h-4 w-32 animate-pulse rounded-full bg-surface" />
      <div className="mx-auto mt-4 h-9 w-56 animate-pulse rounded-full bg-surface" />
      <div className="mt-10 h-64 animate-pulse rounded-3xl bg-surface-low" />
    </main>
  );
}
