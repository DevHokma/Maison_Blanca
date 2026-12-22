"use client";

import { useEffect } from "react";
import { RefreshCw } from "lucide-react";

export default function StudioError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="grid min-h-dvh place-items-center bg-studio px-8 text-center text-studio-text">
      <div className="sp-fade">
        <p className="font-serif text-3xl font-bold">BLANCA Studio</p>
        <h1 className="mt-6 text-xl font-bold">Le Studio n&apos;a pas pu charger</h1>
        <p className="mx-auto mt-2 max-w-xs text-sm text-studio-muted">
          Vérifie ta connexion internet puis réessaie. Tes commandes et tes tenues ne sont pas perdues.
        </p>
        <button
          type="button"
          onClick={() => retry()}
          className="mt-7 inline-flex items-center gap-2 rounded-full bg-studio-accent px-7 py-3.5 font-bold text-studio-on-accent active:scale-[0.98]"
        >
          <RefreshCw size={18} /> Réessayer
        </button>
      </div>
    </main>
  );
}
