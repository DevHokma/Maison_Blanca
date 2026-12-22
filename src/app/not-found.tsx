import Link from "next/link";
import { HangerScene } from "@/components/HangerScene";

export default function NotFound() {
  return (
    <main className="relative grid min-h-dvh place-items-center overflow-hidden bg-ivory px-8 text-center">
      <div className="relative">
        <HangerScene />
        <p className="wordmark -mt-4 text-[80px] leading-none text-espresso">404</p>
        <h1 className="sp-fade mt-4 font-serif text-[28px] font-extrabold leading-tight [animation-delay:0.15s]">
          Cette tenue s&apos;est envolée
        </h1>
        <p className="sp-fade mx-auto mt-2 max-w-xs text-sm text-muted [animation-delay:0.3s]">
          Elle a peut-être été vendue pendant le live, ou le lien est incomplet.
        </p>
        <div className="sp-fade mt-7 flex flex-col gap-3 [animation-delay:0.45s]">
          <Link href="/" className="rounded-full bg-espresso px-6 py-3.5 font-bold text-white active:scale-[0.98]">
            Retour à la boutique
          </Link>
          <Link href="/live" className="rounded-full bg-surface px-6 py-3.5 font-bold text-espresso active:scale-[0.98]">
            Voir les tenues du live
          </Link>
        </div>
      </div>
    </main>
  );
}
