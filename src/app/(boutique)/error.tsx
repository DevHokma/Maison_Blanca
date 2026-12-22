"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { HangerScene } from "@/components/HangerScene";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { whatsappLink } from "@/lib/whatsapp";

export default function BoutiqueError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="relative grid min-h-dvh place-items-center overflow-hidden px-8 pb-24 text-center">
      <div className="relative">
        <HangerScene />
        <h1 className="sp-fade mt-2 font-serif text-[28px] font-semibold leading-tight">Oups, un fil s&apos;est emmêlé</h1>
        <p className="sp-fade mx-auto mt-2 max-w-xs text-sm text-muted [animation-delay:0.15s]">
          Ce n&apos;est pas toi, c&apos;est nous. Vérifie ta connexion internet puis réessaie : ton panier est bien gardé.
        </p>
        <div className="sp-fade mt-7 flex flex-col gap-3 [animation-delay:0.3s]">
          <button
            type="button"
            onClick={() => retry()}
            className="flex items-center justify-center gap-2 rounded-full bg-wine-deep px-6 py-3.5 font-bold text-white shadow-lg shadow-wine/30 active:scale-[0.98]"
          >
            <RefreshCw size={18} /> Réessayer
          </button>
          <a
            href={whatsappLink("Bonjour BLANCA, la boutique affiche une erreur chez moi.")}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-full border border-whatsapp/40 px-6 py-3.5 font-bold text-whatsapp"
          >
            <WhatsAppIcon size={18} /> Écrire à BLANCA
          </a>
          <Link href="/" className="text-sm font-semibold text-muted underline underline-offset-4">
            Retour à l&apos;accueil
          </Link>
        </div>
      </div>
    </main>
  );
}
