"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { PRODUCTS } from "@/lib/catalog";
import { fcfa } from "@/lib/format";
import { type Order, useShop } from "@/store/shop";
import { useHydrated } from "@/lib/use-hydrated";
import { ProductCard } from "@/components/ProductCard";
import { CartButton, Logo } from "@/components/ui";

const STATUS: Record<Order["status"], { label: string; cls: string }> = {
  envoyee: { label: "Nouvelle", cls: "bg-blush text-wine" },
  confirmee: { label: "Confirmée", cls: "bg-surface-high text-terracotta-deep" },
  livree: { label: "Livrée", cls: "bg-whatsapp text-white" },
  annulee: { label: "Annulée", cls: "bg-surface-highest text-muted" },
};

export function AccountView() {
  const hydrated = useHydrated();
  const orders = useShop((s) => s.orders);
  const favorites = useShop((s) => s.favorites);
  const account = useShop((s) => s.account);
  const customer = useShop((s) => s.customer);
  const [tab, setTab] = useState<"commandes" | "favoris">("commandes");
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
                {account ? `+225 ${account.phone}` : "Pas encore de compte : tes achats sont gardés sur ce téléphone."}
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
                    className="rounded-2xl border border-outline-soft/50 bg-white p-4"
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
                  </motion.li>
                ))}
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
    </main>
  );
}
