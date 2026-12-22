import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSeller, STUDIO_LOGIN } from "@/lib/studio-server";
import { PinForm } from "./PinForm";

export const metadata: Metadata = { title: "Choisir mon code" };

export default function NewPinPage() {
  return (
    <main className="flex min-h-dvh flex-col justify-center px-6 pb-16">
      <p className="font-serif text-[34px] font-bold leading-none tracking-[0.04em]">
        BLANCA <span className="text-studio-text">Studio</span>
      </p>
      <Suspense fallback={<div className="mt-10 h-72 animate-pulse rounded-2xl bg-studio-card" />}>
        <Greeting />
      </Suspense>
    </main>
  );
}

// Lit la session : derrière le Suspense.
async function Greeting() {
  const seller = await getSeller();
  if (!seller) redirect(STUDIO_LOGIN);
  const first = seller.name.split(" ")[0];
  return (
    <>
      <h1 className="mt-6 font-serif text-2xl font-extrabold">Bienvenue {first} 👋</h1>
      <p className="mt-2 text-sm text-studio-muted">
        {seller.mustChangePin
          ? "Ton code actuel est provisoire. Choisis ton propre code à 6 chiffres : c'est lui qui t'ouvrira le Studio."
          : "Choisis un nouveau code à 6 chiffres."}
      </p>
      <PinForm />
    </>
  );
}
