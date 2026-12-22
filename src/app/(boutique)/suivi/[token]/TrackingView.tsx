"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { motion } from "motion/react";
import { ArrowLeft, Check, PackageCheck, RefreshCw, ShieldCheck, Store, Truck, XCircle } from "lucide-react";
import type { TrackedOrder } from "@/lib/orders-server";
import type { OrderStatus } from "@/store/shop";
import { fcfa } from "@/lib/format";
import { deliveryPlace, PICKUP_LABEL } from "@/lib/delivery";
import { PAYMENT_TEXT, POLICY_TEXT } from "@/lib/shop-info";
import { whatsappLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { BACK } from "@/components/PageTransition";

const STEPS: { status: Exclude<OrderStatus, "annulee">; label: string; hint: string }[] = [
  { status: "envoyee", label: "Envoyée", hint: "BLANCA a reçu ta commande sur WhatsApp." },
  { status: "confirmee", label: "Confirmée", hint: "Ta tenue est mise de côté pour toi." },
  { status: "en_route", label: "En route", hint: "Le livreur arrive bientôt. Garde ton téléphone près de toi." },
  { status: "livree", label: "Livrée", hint: "Merci pour ta confiance. À très vite au prochain live !" },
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
  const place = pickup ? PICKUP_LABEL : deliveryPlace(order.commune ?? "", order.city ?? undefined);
  const when = (status: OrderStatus) => {
    const e = [...order.events].reverse().find((ev) => ev.status === status);
    return e ? dateFmt.format(new Date(e.at)) : null;
  };

  return (
    <main className="px-4 pb-32">
      <header className="sticky top-0 z-30 -mx-4 flex items-center gap-3 border-b border-outline-soft/30 bg-ivory/85 px-4 py-3 backdrop-blur-xl">
        <Link href="/" transitionTypes={BACK} aria-label="Retour à la boutique" className="grid h-11 w-11 place-items-center rounded-full border border-outline-soft/60">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="font-serif text-2xl font-semibold">Suivi de commande</h1>
        <button
          type="button"
          onClick={() => startRefresh(() => router.refresh())}
          aria-label="Actualiser"
          className="ml-auto grid h-11 w-11 place-items-center rounded-full border border-outline-soft/60"
        >
          <RefreshCw size={18} className={refreshing ? "animate-spin" : ""} />
        </button>
      </header>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="pt-6 text-center">
        <p className="font-mono text-sm font-semibold text-wine">COMMANDE #{order.code}</p>
        <p className="mt-2 font-serif text-[28px] font-bold leading-tight">
          {cancelled ? "Commande annulée" : `${order.firstName ? `${order.firstName}, ` : ""}${statusTitle(order.status, pickup)}`}
        </p>
      </motion.div>

      {/* Étapes */}
      {cancelled ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-6 flex items-start gap-3 rounded-3xl bg-surface-high p-5 text-sm"
        >
          <XCircle size={22} className="shrink-0 text-live" />
          <p>Cette commande a été annulée. Une question ? Écris à BLANCA sur WhatsApp.</p>
        </motion.div>
      ) : (
        <ol className="mt-6 rounded-3xl border border-outline-soft/50 bg-white p-5">
          {STEPS.map((step, i) => {
            const done = i <= current;
            const active = i === current;
            const at = done ? when(step.status) : null;
            const label = pickup && step.status === "en_route" ? "Prête au retrait" : step.label;
            return (
              <li key={step.status} className="relative flex gap-4 pb-6 last:pb-0">
                {/* Trait vers l'étape suivante */}
                {i < STEPS.length - 1 && (
                  <span className="absolute left-[15px] top-8 h-[calc(100%-2rem)] w-0.5 overflow-hidden bg-outline-soft/50">
                    <motion.span
                      className="block h-full w-full origin-top bg-wine"
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: i < current ? 1 : 0 }}
                      transition={{ delay: 0.25 + i * 0.25, duration: 0.35, ease: [0.2, 0, 0, 1] }}
                    />
                  </span>
                )}
                <motion.span
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.1 + i * 0.25, type: "spring", stiffness: 320, damping: 20 }}
                  className={`relative grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 ${
                    done ? "border-wine bg-wine text-white" : "border-outline-soft bg-white text-muted"
                  }`}
                >
                  {done ? <Check size={16} strokeWidth={3} /> : <span className="h-2 w-2 rounded-full bg-outline-soft" />}
                  {active && step.status !== "livree" && (
                    <motion.span
                      className="absolute inset-0 rounded-full border-2 border-wine"
                      animate={{ scale: [1, 1.6], opacity: [0.7, 0] }}
                      transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
                    />
                  )}
                </motion.span>
                <motion.div
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.15 + i * 0.25 }}
                  className="min-w-0 pt-1"
                >
                  <p className={`font-bold ${done ? "text-espresso" : "text-muted"}`}>
                    {label}
                    {at && <span className="ml-2 text-xs font-semibold text-muted">{at}</span>}
                  </p>
                  {active && <p className="mt-0.5 text-[13px] text-muted">{pickup && step.status === "en_route" ? "Tu peux passer la récupérer." : step.hint}</p>}
                </motion.div>
              </li>
            );
          })}
        </ol>
      )}

      {/* Récapitulatif */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="mt-5 rounded-3xl border border-outline-soft/50 bg-white p-5"
      >
        <h2 className="font-bold">Récapitulatif</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {order.lines.map((l, i) => (
            <li key={i} className="flex justify-between gap-2 text-muted">
              <span>
                {l.qty}× {l.name} ({l.size}){l.liveCode && <span className="font-mono text-xs"> · {l.liveCode}</span>}
              </span>
              <span className="tabular shrink-0">{fcfa(l.unitPrice * l.qty)}</span>
            </li>
          ))}
          <li className="flex justify-between gap-2 text-muted">
            <span className="inline-flex items-center gap-1.5">
              {pickup ? <Store size={14} /> : <Truck size={14} />} {place}
            </span>
            <span className="tabular shrink-0">{order.deliveryFee ? fcfa(order.deliveryFee) : "Gratuit"}</span>
          </li>
        </ul>
        <div className="mt-3 flex items-baseline justify-between border-t border-outline-soft/50 pt-3">
          <span className="font-bold">Total à payer</span>
          <span className="tabular text-xl font-bold text-wine">{fcfa(order.total)}</span>
        </div>
      </motion.section>

      {/* Paiement et règle */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="mt-5 space-y-2 rounded-3xl bg-surface-low p-5 text-[13px] text-muted"
      >
        <p className="flex items-start gap-2 font-semibold">
          <ShieldCheck size={16} className="mt-px shrink-0 text-wine" /> {PAYMENT_TEXT}
        </p>
        <p className="flex items-start gap-2">
          <PackageCheck size={16} className="mt-px shrink-0 text-wine" /> {POLICY_TEXT}
        </p>
      </motion.section>

      <div className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-md bg-gradient-to-t from-ivory via-ivory/95 to-transparent px-4 pb-[max(env(safe-area-inset-bottom),14px)] pt-6">
        <a
          href={whatsappLink(`Bonjour BLANCA 👋 Je t'écris pour ma commande #${order.code}.`)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center gap-2.5 rounded-full bg-whatsapp py-4 text-[15px] font-bold text-white shadow-lg shadow-whatsapp/30 active:scale-[0.98]"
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
      return "ta commande est bien partie !";
    case "confirmee":
      return "ta commande est confirmée.";
    case "en_route":
      return pickup ? "ta tenue t'attend." : "ta tenue arrive !";
    case "livree":
      return "ta tenue est livrée.";
    default:
      return "";
  }
}
