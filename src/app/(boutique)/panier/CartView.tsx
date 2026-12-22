"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, ArrowLeft, ChevronDown, Loader2, Minus, Plus, ShieldCheck, Store, Timer, Trash2, Truck } from "lucide-react";
import { useCatalog } from "@/components/CatalogProvider";
import { EXPEDITION, ZONE_GROUPS, deliveryFee, deliveryPlace } from "@/lib/delivery";
import { PAYMENT_TEXT, POLICY_TEXT } from "@/lib/shop-info";
import { fcfa, isValidPhoneCI, nowMs } from "@/lib/format";
import { orderMessage, whatsappLink } from "@/lib/whatsapp";
import { placeOrder } from "@/lib/order-actions";
import { OrderSending } from "@/components/OrderSending";
import type { Product } from "@/lib/catalog";
import { type CartItem, type Order, useShop } from "@/store/shop";
import { useHydrated } from "@/lib/use-hydrated";
import { PrintArt } from "@/components/PrintArt";
import { AnimatedPrice } from "@/components/ui";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { BACK } from "@/components/PageTransition";

export function CartView() {
  const router = useRouter();
  const hydrated = useHydrated();
  const { getProduct, zones } = useCatalog();
  const cart = useShop((s) => s.cart);
  const savedCustomer = useShop((s) => s.customer);
  // Commune gardée sur le téléphone mais plus livrée (zone désactivée) : on prend la première zone.
  const customer = zones.some((z) => z.name === savedCustomer.commune)
    ? savedCustomer
    : { ...savedCustomer, commune: zones.find((z) => z.name === "Cocody")?.name ?? zones[0]?.name ?? "" };
  const setCustomer = useShop((s) => s.setCustomer);
  const setQty = useShop((s) => s.setQty);
  const remove = useShop((s) => s.remove);
  const purge = useShop((s) => s.purgeExpired);
  const addOrder = useShop((s) => s.addOrder);
  const clearCart = useShop((s) => s.clearCart);
  const [now, setNow] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  // Tenues montrées dans le sac : copiées au clic, car le panier est vidé avant la fin de l'animation.
  const [bag, setBag] = useState<Product[]>([]);
  const [orderError, setOrderError] = useState<string | null>(null);

  // Horloge pour les réservations de pièces uniques
  useEffect(() => {
    const tick = () => {
      const t = Date.now();
      setNow(t);
      purge(t);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [purge]);

  const lines = hydrated
    ? cart.flatMap((i) => {
        const p = getProduct(i.slug);
        return p ? [{ item: i, product: p }] : [];
      })
    : [];
  const subtotal = lines.reduce((a, l) => a + l.product.price * l.item.qty, 0);
  const fee = customer.mode === "livraison" ? deliveryFee(zones, customer.commune) : 0;
  const total = subtotal + fee;
  const count = lines.reduce((a, l) => a + l.item.qty, 0);
  const soonest = lines
    .map((l) => l.item.reservedUntil)
    .filter((t): t is number => !!t)
    .sort((a, b) => a - b)[0];

  async function submit() {
    if (sending) return;
    setOrderError(null);
    const e: Record<string, string> = {};
    if (customer.name.trim().length < 2) e.name = "Indique ton nom.";
    if (!isValidPhoneCI(customer.phone)) e.phone = "Numéro à 10 chiffres (ex : 07 00 00 00 00).";
    const shipping = customer.mode === "livraison" && customer.commune === EXPEDITION;
    if (shipping && (customer.city ?? "").trim().length < 2) e.city = "Indique ta ville.";
    if (customer.mode === "livraison" && customer.landmark.trim().length < 3)
      e.landmark = shipping ? "Indique ton quartier ou la gare de ton choix." : "Indique ton quartier ou un repère.";
    setErrors(e);
    if (Object.keys(e).length) {
      document.getElementById(`f-${Object.keys(e)[0]}`)?.focus();
      return;
    }

    // On ouvre l'onglet WhatsApp tout de suite (dans le clic), sinon le navigateur bloque
    // la fenêtre ouverte après l'attente du serveur.
    const win = window.open("", "_blank");
    win?.document.write(WAITING_PAGE);
    win?.document.close();
    setBag(lines.map((l) => l.product));
    setSending(true);
    // Le sac 3D reste au moins ce temps à l'écran, pour que les tenues aient le temps d'y tomber.
    const minShow = wait(600 + Math.min(lines.length, 4) * 450);
    let result: Awaited<ReturnType<typeof placeOrder>>;
    try {
      result = await placeOrder({
        customer,
        lines: lines.map(({ item }) => ({ slug: item.slug, size: item.size, qty: item.qty })),
      });
    } catch {
      result = { ok: false, reason: "erreur", message: "Pas de connexion. Vérifie ton internet puis réessaie." };
    }
    if (!result.ok) {
      setSending(false);
      win?.close();
      setOrderError(result.message);
      return;
    }

    const order: Order = {
      id: result.code,
      trackingToken: result.trackingToken,
      createdAt: nowMs(),
      lines: result.lines.length
        ? result.lines
        : lines.map(({ item, product }) => ({
            slug: product.slug,
            name: product.name,
            size: item.size,
            qty: item.qty,
            price: product.price,
            liveCode: product.liveCode,
          })),
      subtotal: result.subtotal,
      deliveryFee: result.deliveryFee,
      total: result.total,
      customer,
      status: "envoyee",
    };
    addOrder(order);
    const link = whatsappLink(orderMessage(order));
    if (win) {
      win.opener = null;
      win.location.href = link;
    }
    else window.open(link, "_blank");
    await minShow;
    setSent(true);
    await wait(1300);
    clearCart();
    router.push("/confirmation");
    // La page panier reste montée en arrière-plan : on remet l'écran d'envoi à zéro.
    setTimeout(() => {
      setSending(false);
      setSent(false);
    }, 800);
  }

  return (
    <main className="pb-40">
      <OrderSending open={sending} done={sent} products={bag} />
      <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-outline-soft/30 bg-ivory/85 px-4 py-3 backdrop-blur-xl">
        <Link href="/" transitionTypes={BACK} aria-label="Retour" className="grid h-11 w-11 place-items-center rounded-full border border-outline-soft/60">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="font-serif text-2xl font-semibold">Panier &amp; livraison</h1>
      </header>

      {hydrated && lines.length === 0 ? (
        <EmptyCart />
      ) : (
        <div className="px-4">
          {/* Réservation */}
          <AnimatePresence>
            {soonest && now > 0 && <ReservationPill until={soonest} now={now} />}
          </AnimatePresence>

          {/* Articles */}
          <ul className="mt-4 space-y-3">
            <AnimatePresence initial={false}>
              {lines.map(({ item, product }) => (
                <CartLine
                  key={item.key}
                  item={item}
                  name={product.name}
                  price={product.price}
                  liveCode={product.liveCode}
                  unique={!!product.uniquePiece}
                  art={<PrintArt product={product} />}
                  onQty={(q) => setQty(item.key, q)}
                  onRemove={() => remove(item.key)}
                />
              ))}
            </AnimatePresence>
          </ul>

          {/* Mode de réception */}
          <h2 className="mb-3 mt-7 font-bold">Mode de réception</h2>
          <div className="grid grid-cols-2 gap-3">
            {(
              [
                { id: "livraison", icon: Truck, title: "Livraison", sub: "Abidjan et autres villes", price: fee ? fcfa(fee) : "" },
                { id: "retrait", icon: Store, title: "Retrait", sub: "En boutique", price: "Gratuit" },
              ] as const
            ).map((m) => {
              const active = customer.mode === m.id;
              return (
                <motion.button
                  key={m.id}
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setCustomer({ mode: m.id })}
                  className={`relative rounded-2xl border-2 p-3 text-left transition-colors ${
                    active ? "border-wine bg-blush" : "border-outline-soft/60 bg-white"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <m.icon size={20} className={active ? "text-wine" : "text-muted"} />
                    <span className="tabular text-[11px] font-bold text-muted">{customer.mode === "livraison" || m.id === "retrait" ? m.price : ""}</span>
                  </div>
                  <p className="mt-2 font-bold">{m.title}</p>
                  <p className="text-xs text-muted">{m.sub}</p>
                </motion.button>
              );
            })}
          </div>

          {/* Coordonnées */}
          <h2 className="mb-3 mt-7 font-bold">Tes coordonnées</h2>
          <div className="space-y-4">
            <Field id="name" label="Nom complet" error={errors.name}>
              <input
                id="f-name"
                value={customer.name}
                onChange={(e) => setCustomer({ name: e.target.value })}
                autoComplete="name"
                placeholder="Ex : Awa Touré"
                className="input"
              />
            </Field>
            <Field id="phone" label="Téléphone WhatsApp" error={errors.phone}>
              <div className="flex">
                <span className="grid place-items-center rounded-l-xl border border-r-0 border-outline-soft bg-surface-low px-3 text-sm font-semibold text-muted">
                  +225
                </span>
                <input
                  id="f-phone"
                  value={customer.phone}
                  onChange={(e) => setCustomer({ phone: e.target.value })}
                  inputMode="tel"
                  autoComplete="tel-national"
                  placeholder="07 00 00 00 00"
                  className="input rounded-l-none"
                />
              </div>
            </Field>
            <AnimatePresence initial={false}>
              {customer.mode === "livraison" && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-4 overflow-hidden"
                >
                  <Field id="commune" label="Commune">
                    <div className="relative">
                      <select
                        id="f-commune"
                        value={customer.commune}
                        onChange={(e) => setCustomer({ commune: e.target.value })}
                        className="input appearance-none pr-10"
                      >
                        {(Object.keys(ZONE_GROUPS) as (keyof typeof ZONE_GROUPS)[]).filter((g) => zones.some((z) => z.group === g)).map((g) => (
                          <optgroup key={g} label={ZONE_GROUPS[g]}>
                            {zones.filter((c) => c.group === g).map((c) => (
                              <option key={c.name} value={c.name}>
                                {c.name} · {fcfa(c.fee)}
                              </option>
                            ))}
                          </optgroup>
                        ))}
                      </select>
                      <ChevronDown size={18} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted" />
                    </div>
                  </Field>
                  {customer.commune === EXPEDITION && (
                    <Field id="city" label="Ta ville" error={errors.city}>
                      <input
                        id="f-city"
                        value={customer.city ?? ""}
                        onChange={(e) => setCustomer({ city: e.target.value })}
                        placeholder="Ex : Yamoussoukro, Daloa, Bouaké…"
                        autoComplete="address-level2"
                        className="input"
                      />
                    </Field>
                  )}
                  <Field id="landmark" label="Quartier / repère" error={errors.landmark}>
                    <input
                      id="f-landmark"
                      value={customer.landmark}
                      onChange={(e) => setCustomer({ landmark: e.target.value })}
                      placeholder="Ex : Angré 8e tranche, près de la pharmacie"
                      className="input"
                    />
                  </Field>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Totaux */}
          <div className="mt-7 rounded-2xl border border-outline-soft/50 bg-surface-low p-4">
            <Row label={`Sous-total (${count} tenue${count > 1 ? "s" : ""})`} value={<AnimatedPrice value={subtotal} />} />
            {customer.mode === "livraison" && <Row label={`Livraison (${deliveryPlace(customer.commune, customer.city)})`} value={<AnimatedPrice value={fee} />} />}
            <div className="my-3 h-px bg-outline-soft/60" />
            <div className="flex items-baseline justify-between">
              <span className="font-bold">Total à payer</span>
              <AnimatedPrice value={total} className="text-2xl font-bold text-wine" />
            </div>
            <p className="mt-3 flex items-start gap-1.5 text-xs font-semibold text-muted">
              <ShieldCheck size={14} className="mt-px shrink-0 text-wine" /> {PAYMENT_TEXT}
            </p>
            <p className="mt-1.5 pl-5 text-xs text-muted">{POLICY_TEXT}</p>
            <p className="mt-1.5 pl-5 text-xs text-muted">
              Tes coordonnées servent seulement à te livrer.{" "}
              <Link href="/confidentialite" className="font-semibold underline underline-offset-2">
                En savoir plus
              </Link>
            </p>
          </div>
        </div>
      )}

      {/* Bouton d'envoi */}
      {hydrated && lines.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-md bg-gradient-to-t from-ivory via-ivory/95 to-transparent px-4 pb-[max(env(safe-area-inset-bottom),14px)] pt-6">
          <AnimatePresence>
            {orderError && (
              <motion.p
                role="alert"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                className="mb-3 flex items-start gap-2 rounded-2xl bg-live px-4 py-3 text-[13px] font-semibold text-white shadow-lg"
              >
                <AlertCircle size={18} className="mt-px shrink-0" /> {orderError}
              </motion.p>
            )}
          </AnimatePresence>
          <motion.button
            type="button"
            onClick={submit}
            disabled={sending}
            aria-busy={sending}
            whileTap={{ scale: 0.97 }}
            className="flex w-full items-center justify-center gap-2.5 rounded-full bg-whatsapp py-4 text-[15px] font-bold text-white shadow-lg shadow-whatsapp/30 disabled:opacity-80"
          >
            {sending ? (
              <>
                <Loader2 size={20} className="animate-spin" /> Envoi en cours…
              </>
            ) : (
              <>
                <WhatsAppIcon /> Envoyer ma commande sur WhatsApp
              </>
            )}
          </motion.button>
        </div>
      )}

      <style>{`.input{width:100%;border-radius:.75rem;border:1px solid var(--color-outline-soft);background:#fff;padding:.85rem 1rem;font-size:16px;outline:none;transition:border-color .15s}.input:focus{border-color:var(--color-wine);box-shadow:0 0 0 3px rgb(122 30 58 / .12)}`}</style>
    </main>
  );
}

function CartLine({
  item,
  name,
  price,
  liveCode,
  unique,
  art,
  onQty,
  onRemove,
}: {
  item: CartItem;
  name: string;
  price: number;
  liveCode: string;
  unique: boolean;
  art: React.ReactNode;
  onQty: (q: number) => void;
  onRemove: () => void;
}) {
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -120, transition: { duration: 0.25 } }}
      className="relative"
    >
      {/* Glisser vers la gauche pour supprimer */}
      <div className="absolute inset-0 flex items-center justify-end rounded-2xl bg-live pr-5 text-white">
        <Trash2 size={20} />
      </div>
      <motion.div
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={{ left: 0.5, right: 0 }}
        onDragEnd={(_, i) => i.offset.x < -90 && onRemove()}
        className="relative flex gap-3 rounded-2xl border border-outline-soft/50 bg-white p-3"
      >
        <div className="h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-surface">{art}</div>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-serif text-[15px] font-semibold leading-tight">{name}</h3>
            <button onClick={onRemove} aria-label={`Retirer ${name}`} className="-mr-1 -mt-1 p-1 text-muted">
              <Trash2 size={17} />
            </button>
          </div>
          <p className="mt-0.5 text-xs text-muted">
            Taille {item.size} · Code {liveCode}
            {unique && " · Pièce unique"}
          </p>
          <div className="mt-auto flex items-center justify-between">
            <span className="tabular font-bold text-wine">{fcfa(price * item.qty)}</span>
            {unique ? (
              <span className="font-mono text-xs font-semibold text-muted">Qté 1</span>
            ) : (
              <div className="flex items-center gap-1 rounded-full border border-outline-soft">
                <button onClick={() => onQty(item.qty - 1)} aria-label="Diminuer" className="grid h-8 w-8 place-items-center">
                  <Minus size={14} />
                </button>
                <motion.span key={item.qty} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="tabular w-4 text-center text-sm font-bold">
                  {item.qty}
                </motion.span>
                <button onClick={() => onQty(item.qty + 1)} aria-label="Augmenter" className="grid h-8 w-8 place-items-center">
                  <Plus size={14} />
                </button>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </motion.li>
  );
}

function ReservationPill({ until, now }: { until: number; now: number }) {
  const left = Math.max(0, until - now);
  const m = Math.floor(left / 60000);
  const s = Math.floor((left % 60000) / 1000);
  const urgent = left < 2 * 60 * 1000;
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className={`mt-4 flex items-center gap-2 rounded-full px-4 py-2.5 text-[13px] font-semibold transition-colors ${
        urgent ? "bg-live text-white" : "bg-blush text-wine-deep"
      }`}
    >
      <Timer size={16} className={urgent ? "animate-live-pulse" : ""} />
      Pièce unique réservée pour toi
      <span className="tabular ml-auto font-mono">
        {String(m).padStart(2, "0")}:{String(s).padStart(2, "0")}
      </span>
    </motion.div>
  );
}

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <motion.div animate={error ? { x: [0, -6, 6, -3, 3, 0] } : { x: 0 }} transition={{ duration: 0.35 }}>
      <label htmlFor={`f-${id}`} className="mb-1.5 block text-[13px] font-semibold">
        {label}
      </label>
      {children}
      {error && <p className="mt-1 text-xs font-semibold text-live">{error}</p>}
    </motion.div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between py-1 text-sm text-muted">
      <span>{label}</span>
      <span className="font-semibold text-espresso">{value}</span>
    </div>
  );
}

function EmptyCart() {
  return (
    <div className="px-8 py-24 text-center">
      <motion.div
        initial={{ scale: 0.6, opacity: 0, rotate: -8 }}
        animate={{ scale: 1, opacity: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 18 }}
        className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-blush text-3xl"
      >
        👗
      </motion.div>
      <h2 className="mt-5 font-serif text-2xl font-semibold">Ton panier est vide</h2>
      <p className="mt-2 text-sm text-muted">Découvre les tenues du live et ajoute tes coups de cœur.</p>
      <Link href="/live" className="mt-6 inline-block rounded-full bg-wine-deep px-6 py-3.5 font-bold text-white">
        Voir le Live du jour
      </Link>
    </div>
  );
}

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

// Page affichée dans l'onglet WhatsApp ouvert d'avance, le temps que la commande parte.
const WAITING_PAGE = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Maison Blanca</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:radial-gradient(120% 90% at 50% 30%,#7a1e3a,#5c0325 50%,#19120e);color:#fff8f6;font-family:Georgia,serif;text-align:center}
.c{width:64px;height:64px;margin:0 auto 22px;border-radius:50%;background:#5c0325;box-shadow:inset 0 0 0 3px #c9a45c;display:grid;place-items:center;color:#c9a45c;font-size:30px;font-weight:700;animation:s 1.6s ease-in-out infinite}
@keyframes s{to{transform:rotateY(360deg)}}small{display:block;letter-spacing:.5em;color:#c9a45c;font:600 11px system-ui,sans-serif;margin-bottom:6px}
h1{margin:0;font-size:34px;letter-spacing:.08em}p{font:15px system-ui,sans-serif;opacity:.85;margin-top:14px}</style></head>
<body><div><div class="c">B</div><small>MAISON</small><h1>BLANCA</h1><p>On envoie ta commande…<br>WhatsApp s'ouvre dans un instant.</p></div></body></html>`;
