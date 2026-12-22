import type { Metadata, Viewport } from "next";
import { BrandLogo } from "@/components/BrandLogo";

export const metadata: Metadata = {
  title: "On envoie ta commande",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#1b1612" };

/**
 * Onglet ouvert au moment où la cliente valide son panier : il attend la réponse du serveur,
 * puis le panier le redirige vers WhatsApp. Scène : au comptoir de la boutique, le sac
 * Maison Blanca glisse vers la cliente, se soulève comme si on le lui tendait, puis flotte.
 * Tout est en CSS : la page s'affiche et s'anime avant même que le JavaScript ne charge.
 */
export default function EnvoiPage() {
  return (
    <main className="env-scene fixed inset-0 overflow-hidden bg-espresso text-white" aria-live="polite">
      {/* Le comptoir (image générée) */}
      <div className="env-room absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url(/brand/comptoir.webp)" }} />
      <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/80" />

      {/* Le sac sur le comptoir */}
      <div className="env-track absolute left-1/2 w-[min(78vw,340px)]" aria-hidden>
        <div className="env-slide relative">
          <div className="env-shadow absolute inset-x-[18%] bottom-[7%] h-[8%] rounded-[50%] bg-black/60 blur-md" />
          <div className="env-lift">
            <div className="env-float relative aspect-square">
              {/* eslint-disable-next-line @next/next/no-img-element -- image locale décorative */}
              <img src="/brand/sac.webp" alt="" className="absolute inset-0 h-full w-full [mask-image:linear-gradient(#000_86%,transparent_90%)]" />
              <BrandLogo variant="stacked" className="absolute left-1/2 top-[61%] w-[34%] -translate-x-1/2 opacity-90 mix-blend-multiply" />
            </div>
          </div>
        </div>
      </div>

      {/* Le texte */}
      <div className="absolute inset-x-0 bottom-0 px-7 pb-[max(2.5rem,env(safe-area-inset-bottom))]">
        <BrandLogo tone="light" className="h-8 w-auto" />
        <div className="relative mt-5 h-[34px] text-[26px] font-extrabold leading-none [font-stretch:118%]">
          <span className="env-step absolute inset-0">On prépare ton sac</span>
          <span className="env-step absolute inset-0 [--s:1]">On l&apos;emballe</span>
          <span className="env-step absolute inset-0 [--s:2]">Direction WhatsApp</span>
        </div>
        <p className="mt-3 text-[15px] text-white/70">WhatsApp s&apos;ouvre dans un instant avec ta commande.</p>
        <div className="mt-5 h-1 overflow-hidden rounded-full bg-white/15">
          <div className="env-bar h-full w-full origin-left rounded-full bg-white" />
        </div>
      </div>
    </main>
  );
}
