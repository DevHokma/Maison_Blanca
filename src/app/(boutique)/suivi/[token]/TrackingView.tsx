"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { motion } from "motion/react";
import { ArrowLeft, Check, PackageCheck, RefreshCw, Send, ShieldCheck, Store, Truck } from "lucide-react";
import type { TrackedOrder } from "@/lib/orders-server";
import type { OrderStatus } from "@/store/shop";
import { fcfa } from "@/lib/format";
import { deliveryPlace, PICKUP_LABEL } from "@/lib/delivery";
import { PAYMENT_TEXT, POLICY_TEXT } from "@/lib/shop-info";
import { whatsappLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { BACK } from "@/components/PageTransition";

const STEPS: { status: Exclude<OrderStatus, "annulee">; label: string; hint: string; icon: typeof Send }[] = [
  { status: "envoyee", label: "Envoyée", hint: "BLANCA a reçu ta commande sur WhatsApp.", icon: Send },
  { status: "confirmee", label: "Confirmée", hint: "Ta tenue est mise de côté pour toi.", icon: Check },
  { status: "en_route", label: "En route", hint: "Le livreur arrive bientôt. Garde ton téléphone près de toi.", icon: Truck },
  { status: "livree", label: "Livrée", hint: "Merci pour ta confiance. À très vite au prochain live.", icon: PackageCheck },
];

const dateFmt = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Africa/Abidjan",
});

export function TrackingView({ order }: { order: TrackedOrder }) {
  const router = useRouter();
  const [refreshing, startRefresh] = useTransition();
  const cancelled = order.status === "annulee";
  const current = cancelled ? -1 : STEPS.findIndex((s) => s.status === order.status);
  const pickup = order.mode === "retrait";
  const done = order.status === "livree";
  const place = pickup ? PICKUP_LABEL : deliveryPlace(order.commune ?? "", order.city ?? undefined);
  const when = (status: OrderStatus) => {
    const e = [...order.events].reverse().find((ev) => ev.status === status);
    return e ? dateFmt.format(new Date(e.at)) : null;
  };
  const stepLabel = (st: (typeof STEPS)[number]) => (pickup && st.status === "en_route" ? "Prête" : st.label);
  const hint = cancelled ? "" : pickup && order.status === "en_route" ? "Tu peux passer la récupérer." : STEPS[current]?.hint;

  return (
    <main className="px-4 pb-32">
      <header className="sticky top-0 z-30 -mx-4 flex items-center gap-3 bg-white/90 px-4 py-3 backdrop-blur-xl">
        <Link href="/" transitionTypes={BACK} aria-label="Retour à la boutique" className="grid h-11 w-11 place-items-center rounded-full bg-surface">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="flex-1 text-center text-[17px] font-bold">Suivi de commande</h1>
        <button
          type="button"
          onClick={() => startRefresh(() => router.refresh())}
          aria-label="Actualiser"
          className="grid h-11 w-11 place-items-center rounded-full bg-surface"
        >
          <RefreshCw size={18} className={refreshing ? "animate-spin" : ""} />
        </button>
      </header>

      {/* État de la commande */}
      <section className="mt-3 rounded-[24px] bg-surface p-5">
        <div className="flex items-center justify-between text-[13px]">
          <span className="tabular text-muted">Commande {order.code}</span>
          {cancelled ? (
            <span className="font-semibold text-live">Annulée</span>
          ) : done ? (
            <span className="inline-flex items-center gap-1 font-semibold text-whatsapp">
              <Check size={14} strokeWidth={3} /> Terminée
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 font-semibold text-wine">
              <span className="h-1.5 w-1.5 rounded-full bg-wine" /> En cours
            </span>
          )}
        </div>
        <p className="mt-2 font-serif text-[26px] font-extrabold leading-[1.05]">
          {cancelled ? "Commande annulée" : statusTitle(order.status, pickup)}
        </p>
        <p className="mt-1.5 text-[14px] text-muted">
          {cancelled ? "Une question ? Écris à BLANCA sur WhatsApp." : `${order.firstName ? `${order.firstName}, ` : ""}${hint?.charAt(0).toLowerCase()}${hint?.slice(1)}`}
        </p>

        {!cancelled && (
          <ol className="mt-6 grid grid-cols-4" aria-label="Étapes de la commande">
            {STEPS.map((st, i) => {
              const reached = i <= current;
              const active = i === current && !done;
              const Icon = st.icon;
              return (
                <li key={st.status} className="relative flex flex-col items-center text-center">
                  {i > 0 && (
                    <span className="absolute right-1/2 top-[17px] h-[2px] w-full bg-surface-highest">
                      <motion.span
                        className="block h-full origin-left bg-espresso"
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: reached ? 1 : 0 }}
                        transition={{ delay: 0.15 + i * 0.18, duration: 0.35, ease: [0.2, 0, 0, 1] }}
                      />
                    </span>
                  )}
                  <motion.span
                    initial={{ scale: 0.7 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.1 + i * 0.18, type: "spring", stiffness: 340, damping: 20 }}
                    className={`relative z-10 grid h-9 w-9 place-items-center rounded-full ${
                      active ? "bg-wine text-white ring-4 ring-wine/15" : reached ? "bg-espresso text-white" : "bg-surface-highest text-muted"
                    }`}
                  >
                    <Icon size={16} strokeWidth={2.2} />
                  </motion.span>
                  <span className={`mt-2 text-[12px] leading-tight ${active ? "font-bold text-wine" : reached ? "font-semibold" : "text-muted"}`}>
                    {stepLabel(st)}
                  </span>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      {/* Historique */}
      {!cancelled && (
        <section className="mt-3 rounded-[24px] bg-surface p-5">
          <h2 className="text-[15px] font-bold">Historique</h2>
          <ol className="mt-4">
            {STEPS.map((st, i) => {
              const at = when(st.status);
              const reached = i <= current;
              const active = i === current && !done;
              return (
                <li key={st.status} className="relative flex gap-3 pb-4 last:pb-0">
                  {i < STEPS.length - 1 && (
                    <span className={`absolute left-[4px] top-4 h-[calc(100%-0.5rem)] w-px ${i < current ? "bg-espresso" : "bg-surface-highest"}`} />
                  )}
                  <span
                    className={`relative mt-1.5 h-[9px] w-[9px] shrink-0 rounded-full ${
                      active ? "bg-wine" : reached ? "bg-espresso" : "border border-outline bg-transparent"
                    }`}
                  />
                  <div className="min-w-0">
                    <p className={`text-[14px] ${active ? "font-bold text-wine" : reached ? "font-semibold" : "text-muted"}`}>
                      {pickup && st.status === "en_route" ? "Prête au retrait" : st.label}
                    </p>
                    <p className="tabular text-[12px] text-muted">{at ?? (reached ? "" : "À venir")}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      {/* Livraison */}
      <section className="mt-3 rounded-[24px] bg-surface p-5">
        <h2 className="text-[15px] font-bold">{pickup ? "Retrait" : "Livraison"}</h2>
        <p className="mt-2 flex items-start gap-2 text-[14px]">
          {pickup ? <Store size={17} className="mt-0.5 shrink-0" /> : <Truck size={17} className="mt-0.5 shrink-0" />}
          <span>{place}</span>
        </p>
      </section>

      {/* Articles */}
      <section className="mt-3 rounded-[24px] bg-surface p-5">
        <h2 className="text-[15px] font-bold">
          Articles <span className="font-normal text-muted">({order.lines.reduce((a, l) => a + l.qty, 0)})</span>
        </h2>
        <ul className="mt-3 space-y-3">
          {order.lines.map((l, i) => (
            <li key={i} className="flex justify-between gap-3 text-[14px]">
              <span className="min-w-0">
                <span className="block font-semibold">{l.name}</span>
                <span className="text-[13px] text-muted">
                  Taille {l.size}, quantité {l.qty}
                  {l.liveCode ? `, code ${l.liveCode}` : ""}
                </span>
              </span>
              <span className="tabular shrink-0 font-semibold">{fcfa(l.unitPrice * l.qty)}</span>
            </li>
          ))}
          <li className="flex justify-between gap-3 text-[14px] text-muted">
            <span>{pickup ? "Retrait" : "Livraison"}</span>
            <span className="tabular shrink-0">{order.deliveryFee ? fcfa(order.deliveryFee) : "Gratuit"}</span>
          </li>
        </ul>
        <div className="mt-4 flex items-baseline justify-between border-t border-surface-highest pt-4">
          <span className="font-bold">Total à payer</span>
          <span className="tabular text-[20px] font-extrabold">{fcfa(order.total)}</span>
        </div>
      </section>

      {/* Paiement et règle */}
      <section className="mt-5 space-y-2.5 px-1 text-[13px] text-muted">
        <p className="flex items-start gap-2">
          <ShieldCheck size={16} className="mt-px shrink-0 text-espresso" /> {PAYMENT_TEXT}
        </p>
        <p className="flex items-start gap-2">
          <PackageCheck size={16} className="mt-px shrink-0 text-espresso" /> {POLICY_TEXT}
        </p>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-md bg-gradient-to-t from-white via-white/95 to-transparent px-4 pb-[max(env(safe-area-inset-bottom),14px)] pt-6">
        <a
          href={whatsappLink(`Bonjour BLANCA, je t'écris pour ma commande ${order.code}.`)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center gap-2.5 rounded-full bg-whatsapp py-4 text-[15px] font-bold text-white active:scale-[0.98]"
        >
          <WhatsAppIcon /> Écrire à BLANCA sur WhatsApp
        </a>
      </div>
    </main>
  );
}

function statusTitle(status: OrderStatus, pickup: boolean) {
  switch (status) {
    case "envoyee":
      return "Commande reçue";
    case "confirmee":
      return "Commande confirmée";
    case "en_route":
      return pickup ? "Prête au retrait" : "Ta tenue arrive";
    case "livree":
      return pickup ? "Tenue récupérée" : "Tenue livrée";
    default:
      return "";
  }
}
