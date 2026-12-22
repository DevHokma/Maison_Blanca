import type { Metadata } from "next";
import { AccountView } from "./AccountView";
import { PageTransition } from "@/components/PageTransition";

export const metadata: Metadata = { title: "Mes commandes" };

export default function Page() {
  return (
    <PageTransition>
      <AccountView />
    </PageTransition>
  );
}
