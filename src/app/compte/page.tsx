import type { Metadata } from "next";
import { AccountView } from "./AccountView";

export const metadata: Metadata = { title: "Mes commandes" };

export default function Page() {
  return <AccountView />;
}
