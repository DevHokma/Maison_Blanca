import type { Metadata } from "next";
import { LoginForm } from "./LoginForm";
import { InstallStudio } from "@/components/InstallStudio";

export const metadata: Metadata = { title: "Connexion" };

export default function StudioLoginPage() {
  return (
    <main className="flex min-h-dvh flex-col justify-center px-6 pb-16">
      <p className="font-serif text-[34px] font-bold leading-none tracking-[0.04em]">
        BLANCA <span className="text-studio-text">Studio</span>
      </p>
      <p className="mt-2 text-sm text-studio-muted">Espace vendeuse : commandes, live et tenues.</p>
      <LoginForm />
      <div className="mt-8">
        <InstallStudio />
      </div>
    </main>
  );
}
