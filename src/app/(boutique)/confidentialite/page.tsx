import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BACK, PageTransition } from "@/components/PageTransition";
import { SHOP_NAME } from "@/lib/shop-info";
import { ClearLocalData } from "./ClearLocalData";

export const metadata: Metadata = { title: "Confidentialité" };

// Mis à jour le 22/12/2026. Cadre : loi ivoirienne n° 2013-450 relative à la protection
// des données à caractère personnel (autorité de contrôle : ARTCI).
const SECTIONS: { title: string; body: React.ReactNode }[] = [
  {
    title: "Ce que nous recevons",
    body: (
      <>
        Quand tu envoies une commande : ton <b>nom</b>, ton <b>numéro WhatsApp</b>, ta <b>commune</b> (ou ta ville) et ton{" "}
        <b>quartier ou repère</b> pour la livraison, et les tenues commandées. Rien d&apos;autre : pas de compte, pas de mot de passe,
        pas de carte bancaire.
      </>
    ),
  },
  {
    title: "Pourquoi",
    body: "Uniquement pour préparer ta commande, te livrer, te répondre sur WhatsApp et te permettre de suivre ta commande. Nous ne vendons ni ne louons jamais tes informations, et nous ne t'envoyons pas de publicité sans ton accord.",
  },
  {
    title: "Qui les voit",
    body: (
      <>
        Seulement l&apos;équipe {SHOP_NAME} qui traite les commandes, et le livreur pour ton adresse et ton numéro. Le site est
        hébergé par Vercel, les commandes sont gardées dans une base de données Supabase, et la conversation se fait sur WhatsApp
        (Meta) : ces prestataires stockent les données pour nous, sans pouvoir les utiliser pour eux-mêmes.
      </>
    ),
  },
  {
    title: "Combien de temps",
    body: "Les commandes sont gardées le temps du suivi et de la comptabilité de la boutique, puis supprimées. Pour éviter les abus, l'adresse internet de ton téléphone est enregistrée sous une forme brouillée (illisible) pendant 24 heures environ quand tu passes ou recherches une commande.",
  },
  {
    title: "Sur ton téléphone",
    body: "Ton panier, tes favoris, tes coordonnées (pour ne pas les retaper) et l'historique de tes commandes restent sur ton téléphone, dans le navigateur. Le site n'utilise pas de cookies publicitaires ni d'outil de statistiques. Tu peux tout effacer avec le bouton plus bas.",
  },
  {
    title: "Tes droits",
    body: (
      <>
        Tu peux à tout moment demander à voir, corriger ou supprimer tes informations, ou t&apos;opposer à leur utilisation : écris-nous
        simplement sur WhatsApp. Si tu n&apos;es pas satisfaite de notre réponse, tu peux saisir l&apos;ARTCI (Autorité de Régulation des
        Télécommunications/TIC de Côte d&apos;Ivoire, artci.ci).
      </>
    ),
  },
];

export default function Page() {
  return (
    <PageTransition>
      <main className="px-4 pb-32">
        <header className="flex items-center gap-3 py-3">
          <Link href="/compte" transitionTypes={BACK} aria-label="Retour" className="grid h-11 w-11 place-items-center rounded-full border border-outline-soft/60">
            <ArrowLeft size={20} />
          </Link>
          <h1 className="font-serif text-2xl font-semibold">Confidentialité</h1>
        </header>
        <p className="mt-1 text-sm text-muted">
          Chez {SHOP_NAME}, tes informations servent à une seule chose : te livrer ta tenue. Voici tout ce qu&apos;il faut savoir, simplement.
        </p>

        <div className="mt-6 space-y-3">
          {SECTIONS.map((s, i) => (
            <section key={s.title} className="sp-fade rounded-2xl border border-outline-soft/50 bg-white p-4" style={{ animationDelay: `${i * 60}ms` }}>
              <h2 className="font-bold text-espresso">{s.title}</h2>
              <p className="mt-1.5 text-[14px] leading-relaxed text-muted">{s.body}</p>
            </section>
          ))}
        </div>

        <ClearLocalData />
        <p className="mt-6 text-center text-xs text-outline">Dernière mise à jour : 22 décembre 2026</p>
      </main>
    </PageTransition>
  );
}
