"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Eye, EyeOff, Radio, Search } from "lucide-react";
import { PrintArt } from "@/components/PrintArt";
import { fcfa } from "@/lib/format";
import { SIZES } from "@/lib/catalog";
import { setProductInLive, setPublished } from "@/lib/studio-product-actions";
import type { StudioProduct } from "@/lib/studio-products-server";

const FILTERS = [
  { id: "toutes", label: "Toutes", test: () => true },
  { id: "en-ligne", label: "En ligne", test: (p: StudioProduct) => p.published },
  { id: "brouillons", label: "Brouillons", test: (p: StudioProduct) => !p.published },
  { id: "live", label: "Dans le live", test: (p: StudioProduct) => p.inLive },
  { id: "epuisees", label: "Épuisées", test: (p: StudioProduct) => total(p) === 0 },
] as const;
type FilterId = (typeof FILTERS)[number]["id"];

const total = (p: StudioProduct) => SIZES.reduce((a, s) => a + p.stock[s], 0);

function normalize(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

export function ProductsView({ products, liveOn }: { products: StudioProduct[]; liveOn: boolean }) {
  const [filter, setFilter] = useState<FilterId>("toutes");
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!error) return;
    const id = window.setTimeout(() => setError(null), 4000);
    return () => window.clearTimeout(id);
  }, [error]);

  const q = normalize(query.trim());
  const test = FILTERS.find((f) => f.id === filter)!.test;
  const shown = products.filter(
    (p) => test(p) && (!q || normalize(`${p.name} ${p.liveCode} ${p.print}`).includes(q)),
  );

  return (
    <main className="flex flex-col gap-4 px-4 pt-4">
      <label className="relative block">
        <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-studio-muted" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Nom ou code live (R12…)"
          aria-label="Chercher une tenue"
          className="w-full rounded-full border border-studio-line bg-studio-card py-3 pl-11 pr-4 text-base text-studio-text outline-none placeholder:text-studio-muted/60 focus:border-studio-text"
        />
      </label>

      <nav aria-label="Filtrer les tenues" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {FILTERS.map((f) => {
          const active = f.id === filter;
          const count = products.filter(f.test).length;
          return (
            <button
              key={f.id}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(f.id)}
              className={`relative shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${
                active ? "text-studio-on-accent" : "border border-studio-line/60 bg-studio-card text-studio-text"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="tenues-filter"
                  className="absolute inset-0 rounded-full bg-studio-accent"
                  transition={{ type: "spring", stiffness: 500, damping: 38 }}
                />
              )}
              <span className="relative">
                {f.label} <span className="font-mono text-xs opacity-80">{count}</span>
              </span>
            </button>
          );
        })}
      </nav>

      <section aria-label="Liste des tenues" className="flex flex-col gap-3">
        {/* Pas d'animation de sortie : la liste reste montée (cachée) pendant qu'on est sur une fiche,
            et une sortie lancée à ce moment-là resterait bloquée. */}
        {shown.map((p) => (
          <ProductRow key={p.id} product={p} liveOn={liveOn} onError={setError} />
        ))}
        {shown.length === 0 && (
          <p className="rounded-2xl border border-dashed border-studio-line px-4 py-8 text-center text-sm text-studio-muted">
            {products.length === 0 ? "Aucune tenue pour l'instant. Ajoute la première avec « + Tenue »." : "Aucune tenue ne correspond."}
          </p>
        )}
      </section>

      <AnimatePresence>
        {error && (
          <motion.p
            role="alert"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed inset-x-4 bottom-24 z-40 mx-auto max-w-sm rounded-2xl bg-studio-error px-4 py-3 text-center text-sm font-bold text-espresso shadow-lg"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </main>
  );
}

function ProductRow({ product: p, liveOn, onError }: { product: StudioProduct; liveOn: boolean; onError: (e: string) => void }) {
  const [pending, start] = useTransition();
  const stock = total(p);
  const sizes = SIZES.filter((s) => p.stock[s] > 0);

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>) =>
    start(async () => {
      const res = await fn();
      if (!res.ok && res.error) onError(res.error);
    });

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: pending ? 0.6 : 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
      className="flex gap-3 rounded-2xl border border-studio-line/50 bg-studio-card p-3"
    >
      <Link href={`/studio/tenues/${p.id}`} className="flex min-w-0 flex-1 gap-3">
        <div className="h-24 w-[72px] shrink-0 overflow-hidden rounded-xl bg-studio-high">
          <PrintArt product={{ palette: p.palette, print: p.print, name: p.name, photo: p.photos[0]?.url }} showFigure={false} />
        </div>
        <div className="flex min-w-0 flex-col gap-1 py-0.5">
          <p className="truncate font-semibold leading-tight">{p.name}</p>
          <p className="text-sm">
            {p.liveCode && <span className="font-mono font-semibold text-studio-text">{p.liveCode} · </span>}
            <span className="tabular">{fcfa(p.price)}</span>
          </p>
          <p className={`text-xs ${stock === 0 ? "font-semibold text-studio-error" : "text-studio-muted"}`}>
            {stock === 0 ? "Épuisée" : `${stock} en stock · ${sizes.length === 1 ? sizes[0] : `${sizes[0]}–${sizes[sizes.length - 1]}`}`}
            {p.uniquePiece && " · pièce unique"}
          </p>
          <div className="mt-auto flex flex-wrap gap-1.5">
            {!p.published && <span className="rounded-full bg-studio-highest px-2 py-0.5 text-[11px] font-semibold">Brouillon</span>}
            {p.isNew && <span className="rounded-full bg-studio-text/15 px-2 py-0.5 text-[11px] font-semibold text-studio-text">Nouveau</span>}
            {p.photos.length === 0 && <span className="rounded-full bg-studio-high px-2 py-0.5 text-[11px] text-studio-muted">Sans photo</span>}
          </div>
        </div>
      </Link>
      <div className="flex shrink-0 flex-col justify-between gap-2">
        <button
          type="button"
          disabled={pending}
          aria-pressed={p.inLive}
          aria-label={p.inLive ? "Retirer du live" : "Mettre dans le live"}
          onClick={() => run(() => setProductInLive(p.id, !p.inLive))}
          className={`flex h-11 w-11 flex-col items-center justify-center rounded-full text-[9px] font-bold ${
            p.inLive ? (liveOn ? "bg-live text-white" : "bg-live/25 text-white") : "border border-studio-line text-studio-muted"
          }`}
        >
          <Radio size={16} />
          LIVE
        </button>
        <button
          type="button"
          disabled={pending}
          aria-pressed={p.published}
          aria-label={p.published ? "Masquer de la boutique" : "Publier dans la boutique"}
          onClick={() => run(() => setPublished(p.id, !p.published))}
          className={`grid h-11 w-11 place-items-center rounded-full ${
            p.published ? "bg-whatsapp/90 text-white" : "border border-studio-line text-studio-muted"
          }`}
        >
          {p.published ? <Eye size={18} /> : <EyeOff size={18} />}
        </button>
      </div>
    </motion.article>
  );
}
