import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getOrderByToken } from "@/lib/orders-server";
import { TrackingView } from "./TrackingView";
import { BrandLoader } from "@/components/BrandLoader";
import { PageTransition } from "@/components/PageTransition";

// Page personnelle : pas d'indexation, et le lien secret ne part pas dans le « Referer »
// quand la cliente clique vers WhatsApp ou TikTok.
export const metadata: Metadata = {
  title: "Suivi de commande",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function Page({ params }: PageProps<"/suivi/[token]">) {
  return (
    <PageTransition>
      <Suspense fallback={<BrandLoader label="On cherche ta commande" cards={false} />}>
        {params.then(({ token }) => (
          <Tracking token={token} />
        ))}
      </Suspense>
    </PageTransition>
  );
}

// Lu à chaque visite (pas de cache) : le statut doit être celui que la vendeuse vient de mettre.
async function Tracking({ token }: { token: string }) {
  const order = await getOrderByToken(token);
  if (!order) notFound();
  return <TrackingView order={order} />;
}

