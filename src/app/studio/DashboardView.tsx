"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ExternalLink, Loader2, LogOut, MapPin, Phone, ReceiptText, Users } from "lucide-react";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { InstallStudio } from "@/components/InstallStudio";
import { fcfa } from "@/lib/format";
import { customerWhatsappLink } from "@/lib/studio-messages";
import { setLiveOn, setOrderStatus, signOut } from "@/lib/studio-actions";
import type { StudioDashboard, StudioOrder } from "@/lib/studio-server";
import type { OrderStatus } from "@/store/shop";
import { ReceiptSheet } from "./ReceiptSheet";
import { NewOrderAlert } from "./NewOrderAlert";

/* ---------- Onglets et statuts ---------- */

const TABS = [
  { id: "nouvelles", label: "Nouvelles", statuses: ["envoyee"] },
  { id: "en-cours", label: "En cours", statuses: ["confirmee", "en_route"] },
  { id: "livrees", label: "Livrées", statuses: ["livree"] },
  { id: "annulees", label: "Annulées", statuses: ["annulee"] },
] as const satisfies readonly { id: string; label: string; statuses: readonly OrderStatus[] }[];
type TabId = (typeof TABS)[number]["id"];

const STATUS_CHIP: Record<OrderStatus, { label: string; className: string }> = {
  envoyee: { label: "Nouvelle", className: "bg-studio-accent text-studio-on-accent" },
  confirmee: { label: "Confirmée", className: "bg-studio-highest text-studio-text" },
  en_route: { label: "En route", className: "border border-studio-text/70 text-studio-text" },
  livree: { label: "Livrée", className: "bg-whatsapp text-white" },
  annulee: { label: "Annulée", className: "bg-studio-high text-studio-muted line-through" },
};

/** Étape suivante proposée sur la carte. */
function nextStep(o: StudioOrder): { to: OrderStatus; label: string } | null {
  if (o.status === "envoyee") return { to: "confirmee", label: "Confirmer" };
  if (o.status === "confirmee")
    return o.mode === "retrait" ? { to: "livree", label: "Retirée" } : { to: "en_route", label: "En route" };
  if (o.status === "en_route") return { to: "livree", label: "Livrée" };
  return null;
}

const canCancel = (s: OrderStatus) => s === "envoyee" || s === "confirmee" || s === "en_route";

/* ---------- Vue ---------- */

export function DashboardView({ data }: { data: StudioDashboard }) {
  const router = useRouter();
  const [tab, setTab] = useState<TabId>("nouvelles");
  const [error, setError] = useState<string | null>(null);

  // Nouvelles commandes pendant le live : on recharge les données toutes les 20 s si l'onglet est visible.
  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, 20_000);
    return () => window.clearInterval(id);
  }, [router]);

  useEffect(() => {
    if (!error) return;
    const id = window.setTimeout(() => setError(null), 4000);
    return () => window.clearTimeout(id);
  }, [error]);

  const counts = Object.fromEntries(
    TABS.map((t) => [t.id, data.orders.filter((o) => (t.statuses as readonly OrderStatus[]).includes(o.status)).length]),
  ) as Record<TabId, number>;
  const current = TABS.find((t) => t.id === tab)!;
  const orders = data.orders.filter((o) => (current.statuses as readonly OrderStatus[]).includes(o.status));

  return (
    <div className="flex min-h-dvh flex-col pb-28">
      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-studio-line/50 bg-studio/90 px-4 py-3 backdrop-blur-md">
        <div className="leading-none">
          <p className="font-serif text-[24px] font-bold tracking-[0.04em]">
            BLANCA <span className="text-studio-text">Studio</span>
          </p>
          <p className="mt-1 text-xs text-studio-muted">Espace vendeuse de {data.sellerName}</p>
        </div>
        <div className="flex items-center gap-2">
          <NewOrderAlert orders={data.orders} />
          {data.isAdmin && (
            <Link
              href="/studio/admin"
              aria-label="Comptes du Studio"
              className="grid h-11 w-11 place-items-center rounded-full border border-studio-line text-studio-text"
            >
              <Users size={18} />
            </Link>
          )}
          <form action={signOut}>
          <button
            type="submit"
            aria-label="Se déconnecter"
            className="grid h-11 w-11 place-items-center rounded-full border border-studio-line text-studio-muted"
          >
            <LogOut size={18} />
          </button>
          </form>
        </div>
      </header>

      <main className="flex flex-col gap-5 px-4 pt-4">
        <InstallStudio />
        <LiveCard live={data.live} onError={setError} />

        <section aria-label="Statistiques du jour" className="grid grid-cols-3 gap-2.5">
          <Stat label="Commandes" value={String(data.stats.ordersToday)} hint="aujourd'hui" />
          <Stat label="Chiffre du jour" value={fcfa(data.stats.revenueToday).replace(/\s*FCFA$/, " F")} gold />
          <Stat label="À confirmer" value={String(data.stats.toConfirm)} />
        </section>

        <nav aria-label="Filtrer les commandes" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
          {TABS.map((t) => {
            const active = t.id === tab;
            return (
              <button
                key={t.id}
                type="button"
                aria-pressed={active}
                onClick={() => setTab(t.id)}
                className={`relative shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                  active ? "text-studio-on-accent" : "border border-studio-line/60 bg-studio-card text-studio-text"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="studio-tab"
                    className="absolute inset-0 rounded-full bg-studio-accent"
                    transition={{ type: "spring", stiffness: 500, damping: 38 }}
                  />
                )}
                <span className="relative">
                  {t.label}
                  {counts[t.id] > 0 && <span className="ml-1 font-mono text-xs opacity-80">({counts[t.id]})</span>}
                </span>
              </button>
            );
          })}
        </nav>

        <section aria-label="Liste des commandes" className="flex flex-col gap-3">
          <AnimatePresence initial={false} mode="popLayout">
            {orders.map((o) => (
              <OrderCard key={o.id} order={o} onError={setError} />
            ))}
          </AnimatePresence>
          {orders.length === 0 && <EmptyTab tab={tab} />}
        </section>
      </main>

      <AnimatePresence>
        {error && (
          <motion.p
            role="alert"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed inset-x-4 bottom-24 z-40 mx-auto max-w-sm rounded-2xl bg-studio-error px-4 py-3 text-center text-sm font-bold text-white shadow-lg"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------- Mode Live ---------- */

function LiveCard({ live, onError }: { live: StudioDashboard["live"]; onError: (e: string) => void }) {
  const [pending, start] = useTransition();

  if (!live) {
    return (
      <section aria-label="Mode Live" className="rounded-2xl border border-dashed border-studio-line p-4">
        <p className="font-serif text-lg font-semibold">Aucun live préparé</p>
        <p className="mt-1 text-sm text-studio-muted">Ajoute des tenues à un live pour pouvoir le lancer d&apos;ici.</p>
      </section>
    );
  }

  const toggle = () =>
    start(async () => {
      const res = await setLiveOn(live.id, !live.isOn);
      if (!res.ok) onError(res.error);
    });

  const tenues = `${live.count} tenue${live.count > 1 ? "s" : ""}`;
  return (
    <section
      aria-label="Mode Live"
      className={`flex items-center justify-between gap-3 rounded-2xl border p-4 transition-colors ${
        live.isOn ? "border-live/50 bg-live/10" : "border-studio-line/60 bg-studio-card"
      }`}
    >
      <div className="flex min-w-0 items-center gap-3">
        <span
          className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${live.isOn ? "bg-live" : "bg-studio-high"}`}
        >
          <span className={`h-3 w-3 rounded-full ${live.isOn ? "animate-live-pulse bg-white" : "bg-studio-muted/60"}`} />
        </span>
        <div className="min-w-0">
          <h1 className="font-serif text-lg font-semibold leading-tight">
            {live.isOn ? "Mode Live actif" : "Live arrêté"}
          </h1>
          <p className="truncate text-sm text-studio-muted">
            {live.isOn ? `${tenues} visibles en direct` : `${live.title}, ${tenues} prêtes`}
          </p>
        </div>
      </div>
      <button
        type="button"
        aria-pressed={live.isOn}
        aria-label={live.isOn ? "Arrêter le live" : "Lancer le live"}
        onClick={toggle}
        disabled={pending}
        className={`flex min-w-[68px] items-center justify-center rounded-full px-4 py-2 font-mono text-sm font-semibold transition-colors disabled:opacity-70 ${
          live.isOn ? "bg-live text-white" : "border border-studio-line bg-studio-high text-studio-text"
        }`}
      >
        {pending ? <Loader2 size={16} className="animate-spin" /> : live.isOn ? "ON" : "OFF"}
      </button>
    </section>
  );
}

/* ---------- Chiffres ---------- */

function Stat({ label, value, hint, gold }: { label: string; value: string; hint?: string; gold?: boolean }) {
  return (
    <article className="flex flex-col gap-1 rounded-2xl border border-studio-line/40 bg-studio-card p-3">
      <span className="text-[11px] font-semibold text-studio-muted">{label}</span>
      <span
        className={`tabular leading-tight ${gold ? "text-[15px] font-bold text-studio-text" : "font-serif text-2xl font-extrabold"}`}
      >
        {value}
      </span>
      {hint && <span className="text-[10px] text-studio-muted/70">{hint}</span>}
    </article>
  );
}

/* ---------- Carte commande ---------- */

function OrderCard({ order: o, onError }: { order: StudioOrder; onError: (e: string) => void }) {
  const [pending, start] = useTransition();
  const [confirmCancel, setConfirmCancel] = useState(false);
  // Copie de la commande à l'ouverture : le rechargement automatique ne refait pas l'image.
  const [receipt, setReceipt] = useState<StudioOrder | null>(null);
  const hasReceipt = o.status !== "annulee";
  const step = nextStep(o);
  const chip = STATUS_CHIP[o.status];

  useEffect(() => {
    if (!confirmCancel) return;
    const id = window.setTimeout(() => setConfirmCancel(false), 3500);
    return () => window.clearTimeout(id);
  }, [confirmCancel]);

  const move = (to: OrderStatus) =>
    start(async () => {
      const res = await setOrderStatus(o.id, to);
      if (!res.ok) onError(res.error);
    });

  const cancel = () => {
    if (!confirmCancel) return setConfirmCancel(true);
    setConfirmCancel(false);
    move("annulee");
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: pending ? 0.6 : 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
      className="flex flex-col gap-3 rounded-2xl border border-studio-line/50 bg-studio-card p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-baseline gap-2">
          <span className="font-mono text-base font-semibold text-studio-text">#{o.code}</span>
          <span className="text-xs text-studio-muted">{o.when}</span>
        </div>
        <span className={`rounded-full px-3 py-0.5 text-xs font-semibold ${chip.className}`}>{chip.label}</span>
      </div>

      <div className="flex items-baseline justify-between gap-2">
        <p className="min-w-0 truncate font-semibold">
          {o.customerName} <span className="font-normal text-studio-muted">· {o.place}</span>
        </p>
        <p className="tabular shrink-0 font-bold text-studio-text">{fcfa(o.total)}</p>
      </div>

      <ul className="flex flex-col gap-0.5 text-sm text-studio-muted">
        {o.lines.map((l, i) => (
          <li key={i} className="truncate">
            {l.qty} × {l.name}
            {l.liveCode && <span className="font-mono text-xs"> ({l.liveCode})</span>}, taille <b className="text-studio-text">{l.size}</b>
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-studio-muted">
        <a href={`tel:${o.phone}`} className="inline-flex items-center gap-1 underline-offset-2 hover:underline">
          <Phone size={12} /> {o.phone.replace(/(\d{2})(?=\d)/g, "$1 ")}
        </a>
        {o.landmark && (
          <span className="inline-flex min-w-0 items-center gap-1">
            <MapPin size={12} className="shrink-0" /> <span className="truncate">{o.landmark}</span>
          </span>
        )}
        <Link href={`/suivi/${o.token}`} target="_blank" className="inline-flex items-center gap-1 underline-offset-2 hover:underline">
          <ExternalLink size={12} /> Suivi
        </Link>
        {hasReceipt && step && (
          <button type="button" onClick={() => setReceipt(o)} className="inline-flex items-center gap-1 underline-offset-2 hover:underline">
            <ReceiptText size={12} /> Reçu
          </button>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2 pt-1">
        {step ? (
          <button
            type="button"
            disabled={pending}
            onClick={() => move(step.to)}
            className="flex items-center justify-center gap-1.5 rounded-full bg-studio-accent py-2.5 text-sm font-bold text-studio-on-accent disabled:opacity-70"
          >
            {pending && <Loader2 size={14} className="animate-spin" />}
            {step.label}
          </button>
        ) : hasReceipt ? (
          <button
            type="button"
            onClick={() => setReceipt(o)}
            className="flex items-center justify-center gap-1.5 rounded-full border border-studio-text/70 py-2.5 text-sm font-bold text-studio-text"
          >
            <ReceiptText size={15} /> Reçu
          </button>
        ) : (
          <span />
        )}
        <a
          href={customerWhatsappLink(o)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-1.5 rounded-full bg-whatsapp py-2.5 text-sm font-bold text-studio-on-accent"
        >
          <WhatsAppIcon size={16} /> WhatsApp
        </a>
        {canCancel(o.status) ? (
          <button
            type="button"
            disabled={pending}
            onClick={cancel}
            className={`rounded-full py-2.5 text-sm font-semibold transition-colors disabled:opacity-70 ${
              confirmCancel ? "bg-studio-error text-white" : "border border-studio-line bg-studio-high text-studio-text"
            }`}
          >
            {confirmCancel ? "Sûre ?" : "Annuler"}
          </button>
        ) : (
          <span />
        )}
      </div>
      {receipt && <ReceiptSheet order={receipt} onClose={() => setReceipt(null)} />}
    </motion.article>
  );
}

function EmptyTab({ tab }: { tab: TabId }) {
  const text: Record<TabId, string> = {
    nouvelles: "Pas de nouvelle commande pour l'instant. Elles arrivent ici pendant le live.",
    "en-cours": "Aucune commande en préparation ou en route.",
    livrees: "Aucune commande livrée pour le moment.",
    annulees: "Aucune commande annulée.",
  };
  return <p className="rounded-2xl border border-dashed border-studio-line px-4 py-8 text-center text-sm text-studio-muted">{text[tab]}</p>;
}
