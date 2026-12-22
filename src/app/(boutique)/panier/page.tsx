import type { Metadata } from "next";
import { CartView } from "./CartView";
import { PageTransition } from "@/components/PageTransition";

export const metadata: Metadata = { title: "Panier & livraison" };

export default function Page() {
  return (
    <PageTransition>
      <CartView />
    </PageTransition>
  );
}
