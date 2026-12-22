import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { listAccounts } from "@/lib/admin-data";
import { AccountsView } from "./AccountsView";

export const metadata: Metadata = { title: "Comptes" };

export default function AdminPage() {
  return (
    <div className="flex min-h-dvh flex-col pb-10">
      <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-studio-line/50 bg-studio/90 px-4 py-3 backdrop-blur-md">
        <Link
          href="/studio"
          aria-label="Retour au tableau de bord"
          className="grid h-11 w-11 place-items-center rounded-full border border-studio-line text-studio-muted"
        >
          <ArrowLeft size={18} />
        </Link>
        <div className="leading-none">
          <p className="font-serif text-[22px] font-bold">Comptes du Studio</p>
          <p className="mt-1 text-xs text-studio-muted">Super admin · HokmaLabs</p>
        </div>
      </header>
      <Suspense fallback={<div className="m-4 h-64 animate-pulse rounded-2xl bg-studio-card" />}>
        <Accounts />
      </Suspense>
    </div>
  );
}

// Vérifie le rôle admin (cookies) : derrière le Suspense.
async function Accounts() {
  const accounts = await listAccounts();
  return <AccountsView accounts={accounts} />;
}
