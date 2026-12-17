import type { Metadata } from "next";
import { ConfirmationView } from "./ConfirmationView";

export const metadata: Metadata = { title: "Commande envoyée" };

export default function Page() {
  return <ConfirmationView />;
}
