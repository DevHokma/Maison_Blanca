"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronRight, Search } from "lucide-react";
import { refreshOrderStatuses } from "@/lib/order-actions";
import { useCatalog } from "@/components/CatalogProvider";
import { fcfa } from "@/lib/format";
import { type Order, useShop } from "@/store/shop";
import { useHydrated } from "@/lib/use-hydrated";
import { ProductCard } from "@/components/ProductCard";
import { CartButton, Logo } from "@/components/ui";
import { FORWARD } from "@/components/PageTransition";

const STATUS: Record<Order["status"], { label: string; cls: string }> = {
  envoyee: { label: "Envoyée", cls: "bg-blush text-wine" },
  confirmee: { label: "Confirmée", cls: "bg-surface-high text-terracotta-deep" },
  en_route: { label: "En route", cls: "bg-gold text-espresso" },
  livree: { label: "Livrée", cls: "bg-whatsapp text-white" },
  annulee: { label: "Annulée", cls: "bg-surface-highest text-muted" },
};

export function AccountView() {
  const hydrated = useHydrated();
  const { products: PRODUCTS } = useCatalog();
  const orders = useShop((s) => s.orders);
  const favorites = useShop((s) => s.favorites);
  const customer = useShop((s) => s.customer);
  const [tab, setTab] = useState<"commandes" | "favoris">("commandes");
  const setOrderStatuses = useShop((s) => s.setOrderStatuses);
  const tokensKey = orders
    .map((o) => o.trackingToken)
    .filter(Boolean)
    .join(",");

  // Statuts à jour depuis la base (la vendeuse les fait avancer).
  useEffect(() => {
    if (!tokensKey) return;
    let cancelled = false;
    refreshOrderStatuses(tokensKey.split(","))
      .then((statuses) => {
        if (!cancelled) setOrderStatuses(statuses);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [tokensKey, setOrderStatuses]);
  const favProducts = PRODUCTS.filter((p) => favorites.includes(p.slug));
  const name = customer.name || "Bienvenue";
  const initials = (customer.name || "B").split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();

  return (
    <main className="pb-32">
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-outline-soft/30 bg-ivory/80 px-4 py-3 backdrop-blur-xl">
        <Logo />
        <CartButton />
      </header>

      {!hydrated ? null : (
        <div className="px-4 pt-5">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-4 rounded-3xl border border-outline-soft/50 bg-white p-4"
          >
            <div className="grid h-14 w-14 place-items-center rounded-full bg-wine-deep font-serif text-xl font-bold text-white">{initials}</div>
            <div className="min-w-0">
              <p className="font-serif text-2xl font-semibold leading-tight">{name}</p>
              <p className="text-sm text-muted">
                Pas besoin de compte : tes commandes sont gardées sur ce téléphone.
              </p>
            </div>
          </motion.div>

          {/* Onglets */}
          <div className="mt-5 grid grid-cols-2 rounded-full bg-surface p-1">
            {(
              [
                ["commandes", `Mes commandes (${orders.length})`],
                ["favoris", `Mes favoris (${favorites.length})`],
              ] as const
            ).map(([id, label]) => (
              <button key={id} onClick={() => setTab(id)} className="relative rounded-full py-3 text-sm font-bold">
                {tab === id && <motion.span layoutId="acc-tab" className="absolute inset-0 rounded-full bg-wine-deep" />}
                <span className={`relative ${tab === id ? "text-white" : "text-espresso"}`}>{label}</span>
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {tab === "commandes" ? (
              <motion.ul
                key="c"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="mt-5 space-y-3"
              >
                {orders.length === 0 && (
                  <li className="py-12 text-center text-sm text-muted">
                    Aucune commande pour l&apos;instant.{" "}
                    <Link href="/live" className="font-bold text-wine underline">
                      Voir le live
                    </Link>
                  </li>
                )}
                {orders.map((o, i) => (
                  <motion.li
                    key={o.id + o.createdAt}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="relative rounded-2xl border border-outline-soft/50 bg-white p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-sm font-semibold">#{o.id}</span>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${STATUS[o.status].cls}`}>{STATUS[o.status].label}</span>
                    </div>
                    <p className="mt-2 text-[15px]">{o.lines.map((l) => `${l.name} (${l.size})`).join(" + ")}</p>
                    <div className="mt-2 flex items-center justify-between text-xs text-muted">
                      <span>{new Date(o.createdAt).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" })}</span>
                      <span className="tabular text-sm font-bold text-wine">{fcfa(o.total)}</span>
                    </div>
                    {o.trackingToken && (
                      <Link
                        href={`/suivi/${o.trackingToken}`}
                        className="mt-3 flex items-center justify-between border-t border-outline-soft/50 pt-3 text-[13px] font-bold text-wine after:absolute after:inset-0"
                      >
                        Suivre ma commande <ChevronRight size={16} />
                      </Link>
                    )}
                  </motion.li>
                ))}
                <li>
                  <Link
                    href="/suivi"
                    className="flex items-center justify-center gap-2 rounded-full border border-outline-soft py-3 text-[13px] font-bold text-espresso"
                  >
                    <Search size={16} /> Retrouver une commande
                  </Link>
                </li>
              </motion.ul>
            ) : (
              <motion.div
                key="f"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="mt-5"
              >
                {favProducts.length === 0 ? (
                  <p className="py-12 text-center text-sm text-muted">Touche le ♡ d&apos;une tenue pour la retrouver ici.</p>
                ) : (
                  <div className="columns-2 gap-3 [&>*]:mb-3 [&>*]:break-inside-avoid">
                    {favProducts.map((p, i) => (
                      <ProductCard key={p.slug} product={p} index={i} />
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
      <p className="mt-10 text-center text-xs text-muted">
        <Link href="/confidentialite" transitionTypes={FORWARD} className="underline underline-offset-4">
          Confidentialité et mes données
        </Link>
      </p>
    </main>
  );
}
