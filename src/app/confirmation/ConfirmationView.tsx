"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "motion/react";
import { fcfa, isValidPhoneCI } from "@/lib/format";
import { orderMessage, whatsappLink } from "@/lib/whatsapp";
import { useShop } from "@/store/shop";
import { useHydrated } from "@/lib/use-hydrated";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";

const CONFETTI_COLORS = ["#7a1e3a", "#c4552d", "#c9a45c", "#5c0325", "#fc7f53"];

export function ConfirmationView() {
  const hydrated = useHydrated();
  const order = useShop((s) => s.orders[0]);
  const account = useShop((s) => s.account);

  if (!hydrated) return <main className="min-h-dvh" />;
  if (!order) {
    return (
      <main className="grid min-h-dvh place-items-center px-8 text-center">
        <div>
          <h1 className="font-serif text-2xl font-semibold">Aucune commande récente</h1>
          <Link href="/" className="mt-5 inline-block rounded-full bg-wine-deep px-6 py-3.5 font-bold text-white">
            Retour à la boutique
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="relative overflow-hidden px-4 pb-16 pt-14">
      <Confetti />

      {/* Coche animée */}
      <div className="relative mx-auto h-24 w-24">
        <motion.div
          className="absolute inset-0 rounded-full bg-whatsapp"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 16 }}
        />
        <motion.div
          className="absolute inset-0 rounded-full border-2 border-whatsapp"
          initial={{ scale: 1, opacity: 0.8 }}
          animate={{ scale: 1.7, opacity: 0 }}
          transition={{ delay: 0.3, duration: 1 }}
        />
        <svg viewBox="0 0 52 52" className="absolute inset-0 h-full w-full">
          <motion.path
            d="M15 27 l8 8 l15 -17"
            fill="none"
            stroke="#fff"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ delay: 0.3, duration: 0.45, ease: "easeOut" }}
          />
        </svg>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="mt-6 text-center"
      >
        <p className="font-mono text-sm font-semibold text-wine">COMMANDE #{order.id}</p>
        <h1 className="mt-2 font-serif text-[32px] font-bold leading-tight">Commande envoyée !</h1>
        <p className="mx-auto mt-2 max-w-xs text-[15px] text-muted">
          BLANCA te répond sur WhatsApp pour confirmer {order.customer.mode === "livraison" ? `la livraison à ${order.customer.commune}` : "le retrait en boutique"}.
        </p>
        <a
          href={whatsappLink(orderMessage(order))}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-whatsapp underline underline-offset-4"
        >
          <WhatsAppIcon size={16} /> WhatsApp ne s&apos;est pas ouvert ? Renvoyer
        </a>
      </motion.div>

      {/* Récapitulatif */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.65 }}
        className="mt-7 rounded-3xl border border-outline-soft/50 bg-white p-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-bold">Récapitulatif</h2>
          <span className="text-xs font-bold text-whatsapp">Envoyée sur WhatsApp</span>
        </div>
        <ul className="mt-3 space-y-2 text-sm">
          {order.lines.map((l) => (
            <li key={l.slug + l.size} className="flex justify-between gap-2 text-muted">
              <span>
                {l.qty}× {l.name} ({l.size})
              </span>
              <span className="tabular shrink-0">{fcfa(l.price * l.qty)}</span>
            </li>
          ))}
          {order.deliveryFee > 0 && (
            <li className="flex justify-between text-muted">
              <span>Livraison · {order.customer.commune}</span>
              <span className="tabular">{fcfa(order.deliveryFee)}</span>
            </li>
          )}
        </ul>
        <div className="mt-3 flex items-baseline justify-between border-t border-outline-soft/50 pt-3">
          <span className="font-bold">Total</span>
          <span className="tabular text-xl font-bold text-wine">{fcfa(order.total)}</span>
        </div>
      </motion.section>

      {/* Compte facultatif */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}>
        {account ? (
          <Link href="/compte" className="mt-5 block rounded-3xl bg-blush p-5 text-center font-bold text-wine">
            Commande ajoutée à ton compte · Voir mes commandes
          </Link>
        ) : (
          <AccountOffer defaultPhone={order.customer.phone} />
        )}
      </motion.div>
    </main>
  );
}

function AccountOffer({ defaultPhone }: { defaultPhone: string }) {
  const create = useShop((s) => s.createAccount);
  const [phone, setPhone] = useState(defaultPhone);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  return (
    <section className="mt-5 rounded-3xl border border-outline-soft/50 bg-surface-low p-5">
      <h2 className="font-serif text-2xl font-semibold">Garde une trace de tes achats</h2>
      <p className="mt-1 text-sm text-muted">Suis tes commandes et retrouve tes tenues favorites. C&apos;est facultatif.</p>
      <form
        className="mt-4 space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (!isValidPhoneCI(phone)) return setError("Numéro à 10 chiffres.");
          if (password.length < 6) return setError("Mot de passe : 6 caractères minimum.");
          // TODO Supabase Auth : création réelle du compte + rattachement des commandes par téléphone.
          create(phone);
        }}
      >
        <input
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          inputMode="tel"
          placeholder="Téléphone (+225)"
          className="w-full rounded-xl border border-outline-soft bg-white px-4 py-3.5 text-base outline-none focus:border-wine"
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Choisis un mot de passe"
          className="w-full rounded-xl border border-outline-soft bg-white px-4 py-3.5 text-base outline-none focus:border-wine"
        />
        {error && <p className="text-xs font-semibold text-live">{error}</p>}
        <button className="w-full rounded-full bg-wine-deep py-4 font-bold text-white">Créer mon compte</button>
      </form>
      <Link href="/" className="mt-4 block text-center text-sm font-semibold text-muted underline underline-offset-4">
        Non merci, continuer mes achats
      </Link>
    </section>
  );
}

/** Confettis aux couleurs de la marque (positions fixes, pas d'aléatoire au rendu). */
function Confetti() {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 h-80" aria-hidden>
      {Array.from({ length: 28 }).map((_, i) => {
        const x = ((i * 37) % 100) - 50;
        const drift = ((i * 53) % 60) - 30;
        const rot = (i * 97) % 360;
        const w = 6 + (i % 3) * 2;
        return (
          <motion.span
            key={i}
            className="absolute left-1/2 top-24 block"
            style={{ width: w, height: w * (i % 2 ? 1.8 : 1), background: CONFETTI_COLORS[i % CONFETTI_COLORS.length], borderRadius: i % 3 === 0 ? 999 : 2 }}
            initial={{ x: 0, y: 0, opacity: 0, rotate: 0 }}
            animate={{
              x: [0, x * 3.2, x * 3.6 + drift],
              y: [0, -110 - (i % 5) * 18, 260 + (i % 4) * 30],
              opacity: [0, 1, 0],
              rotate: [0, rot, rot * 2],
            }}
            transition={{ delay: 0.35 + (i % 6) * 0.03, duration: 1.9, ease: [0.2, 0.6, 0.4, 1] }}
          />
        );
      })}
    </div>
  );
}
