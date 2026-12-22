import type { Metadata } from "next";
import { FindOrderForm } from "./FindOrderForm";
import { PageTransition } from "@/components/PageTransition";

export const metadata: Metadata = {
  title: "Retrouver ma commande",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <PageTransition>
      <FindOrderForm />
    </PageTransition>
  );
}
