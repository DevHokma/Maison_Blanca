import type { Metadata } from "next";
import { ConfirmationView } from "./ConfirmationView";
import { PageTransition } from "@/components/PageTransition";

export const metadata: Metadata = { title: "Commande envoyée" };

export default function Page() {
  return (
    <PageTransition>
      <ConfirmationView />
    </PageTransition>
  );
}
