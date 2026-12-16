import type { Metadata } from "next";
import { CartView } from "./CartView";

export const metadata: Metadata = { title: "Panier & livraison" };

export default function Page() {
  return <CartView />;
}
