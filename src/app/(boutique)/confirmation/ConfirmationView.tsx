"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { fcfa } from "@/lib/format";
import { deliveryPlace } from "@/lib/delivery";
import { PAYMENT_TEXT, POLICY_TEXT } from "@/lib/shop-info";
import { orderMessage, whatsappLink } from "@/lib/whatsapp";
import { useShop } from "@/store/shop";
import { useHydrated } from "@/lib/use-hydrated";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";

export function ConfirmationView() {
  const hydrated = useHydrated();
  const order = useShop((s) => s.orders[0]);

  if (!hydrated) return <main className="min-h-dvh" />;
  if (!order) {
    return (
      <main className="grid min-h-dvh place-items-center px-8 text-center">
        <div>
          <h1 className="font-serif text-2xl font-extrabold">Aucune commande récente</h1>
          <Link href="/" className="mt-5 inline-block rounded-full bg-espresso px-6 py-3.5 font-bold text-white">
            Retour à la boutique
          </Link>
        </div>
      </main>
    );
  }

  const where =
    order.customer.mode === "livraison"
      ? `la livraison à ${deliveryPlace(order.customer.commune, order.customer.city)}`
      : "le retrait en boutique";

  return (
    <main className="px-5 pb-16 pt-16">
      {/* Le seul moment animé de l'écran : la coche qui se dessine */}
      <div className="relative h-20 w-20">
        <motion.div
          className="absolute inset-0 rounded-full bg-espresso"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 18 }}
        />
        <svg viewBox="0 0 52 52" className="absolute inset-0 h-full w-full" aria-hidden>
          <motion.path
            d="M16 27 l7 7 l14 -16"
            fill="none"
            stroke="#fff"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ delay: 0.25, duration: 0.4, ease: "easeOut" }}
          />
        </svg>
      </div>

      <h1 className="mt-7 font-serif text-[40px] font-extrabold leading-[1.02]">Merci&nbsp;!</h1>
      <p className="mt-3 max-w-xs text-[15px] leading-relaxed text-muted">
        Ta commande <b className="tabular text-espresso">{order.id}</b> est partie sur WhatsApp. BLANCA te répond pour confirmer {where}.
      </p>

      <section className="mt-8 rounded-[22px] bg-surface p-5">
        <ul className="space-y-3 text-[15px]">
          {order.lines.map((l) => (
            <li key={l.slug + l.size} className="flex justify-between gap-3">
              <span>
                {l.name}
                <span className="text-muted">{`, ${l.size}${l.qty > 1 ? `, ${l.qty} pièces` : ""}`}</span>
              </span>
              <span className="tabular shrink-0 font-semibold">{fcfa(l.price * l.qty)}</span>
            </li>
          ))}
          {order.deliveryFee > 0 && (
            <li className="flex justify-between gap-3 text-muted">
              <span>Livraison, {deliveryPlace(order.customer.commune, order.customer.city)}</span>
              <span className="tabular">{fcfa(order.deliveryFee)}</span>
            </li>
          )}
        </ul>
        <div className="mt-4 flex items-baseline justify-between border-t border-black/5 pt-4">
          <span className="font-semibold">Total</span>
          <span className="tabular text-[24px] font-extrabold">{fcfa(order.total)}</span>
        </div>
      </section>

      <div className="mt-5 space-y-2 text-sm leading-relaxed text-muted">
        <p>{PAYMENT_TEXT}.</p>
        <p>{POLICY_TEXT}</p>
        {order.trackingToken && <p>Le lien de suivi est aussi dans ton message WhatsApp.</p>}
      </div>

      <div className="mt-8 space-y-3">
        {order.trackingToken ? (
          <Link href={`/suivi/${order.trackingToken}`} className="block rounded-full bg-espresso py-4 text-center font-bold text-white">
            Suivre ma commande
          </Link>
        ) : (
          <Link href="/compte" className="block rounded-full bg-espresso py-4 text-center font-bold text-white">
            Voir mes commandes
          </Link>
        )}
        <Link href="/" className="block rounded-full bg-surface py-4 text-center font-bold">
          Continuer mes achats
        </Link>
      </div>

      <a
        href={whatsappLink(orderMessage(order))}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-6 flex items-center justify-center gap-1.5 text-sm font-semibold text-whatsapp"
      >
        <WhatsAppIcon size={16} /> WhatsApp ne s&apos;est pas ouvert ? Renvoyer le message
      </a>
    </main>
  );
}
