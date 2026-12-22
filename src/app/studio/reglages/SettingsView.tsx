"use client";

import { useEffect, useState, useTransition } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown, Loader2, Minus, Plus, Tag, Trash2, Truck } from "lucide-react";
import { fcfa } from "@/lib/format";
import { EXPEDITION, ZONE_GROUPS, type ZoneGroup } from "@/lib/delivery";
import {
  addCategory,
  addZone,
  deleteCategory,
  deleteZone,
  renameCategory,
  setZoneActive,
  setZoneFee,
  type SettingsResult,
} from "@/lib/studio-settings-actions";
import type { StudioCategory, StudioZone } from "@/lib/studio-settings-server";

const field =
  "w-full rounded-xl border border-studio-line bg-studio-card px-4 py-3 text-base text-studio-text outline-none transition-colors placeholder:text-studio-muted/50 focus:border-studio-text";
const STEP = 500;

type Run = (action: () => Promise<SettingsResult>, onOk?: () => void) => void;

/** Lance une action serveur ; une erreur s'affiche en bas de l'écran. */
function useRunner(setToast: (t: string) => void): [boolean, Run] {
  const [pending, start] = useTransition();
  const run: Run = (action, onOk) =>
    start(async () => {
      try {
        const res = await action();
        if (res.ok) onOk?.();
        else setToast(res.error);
      } catch {
        setToast("Pas de connexion. Réessaie.");
      }
    });
  return [pending, run];
}

export function SettingsView({ zones, categories }: { zones: StudioZone[]; categories: StudioCategory[] }) {
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 4500);
    return () => window.clearTimeout(id);
  }, [toast]);

  const groups = (Object.keys(ZONE_GROUPS) as ZoneGroup[]).filter((g) => zones.some((z) => z.group === g));

  return (
    <main className="flex flex-col gap-10 px-4 pt-5">
      {/* ---------- Livraison ---------- */}
      <section id="livraison" className="scroll-mt-20">
        <SectionTitle icon={<Truck size={18} />} title="Livraison" hint="Les clientes voient ces communes et ces frais dans leur panier." />
        <div className="mt-4 flex flex-col gap-5">
          {groups.map((g) => (
            <div key={g}>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-studio-muted">{ZONE_GROUPS[g]}</h3>
              <ul className="divide-y divide-studio-line/40 overflow-hidden rounded-2xl border border-studio-line/50 bg-studio-card">
                {zones
                  .filter((z) => z.group === g)
                  .map((z) => (
                    <ZoneRow key={z.name} zone={z} setToast={setToast} />
                  ))}
              </ul>
            </div>
          ))}
          <AddZone setToast={setToast} />
        </div>
      </section>

      {/* ---------- Catégories ---------- */}
      <section id="categories" className="scroll-mt-20">
        <SectionTitle
          icon={<Tag size={18} />}
          title="Catégories"
          hint="Une catégorie s'affiche dans la boutique dès qu'une tenue en ligne y est rangée."
        />
        <ul className="mt-4 divide-y divide-studio-line/40 overflow-hidden rounded-2xl border border-studio-line/50 bg-studio-card">
          {categories.map((c) => (
            <CategoryRow key={c.id} category={c} setToast={setToast} />
          ))}
        </ul>
        <AddCategory setToast={setToast} />
      </section>

      <AnimatePresence>
        {toast && (
          <motion.p
            role="alert"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed inset-x-4 bottom-24 z-40 mx-auto max-w-sm rounded-2xl bg-studio-error px-4 py-3 text-center text-sm font-bold text-espresso shadow-lg"
          >
            {toast}
          </motion.p>
        )}
      </AnimatePresence>
    </main>
  );
}

function SectionTitle({ icon, title, hint }: { icon: React.ReactNode; title: string; hint: string }) {
  return (
    <div>
      <h2 className="flex items-center gap-2 font-serif text-xl font-semibold">
        <span className="text-studio-text">{icon}</span>
        {title}
      </h2>
      <p className="mt-1 text-sm text-studio-muted">{hint}</p>
    </div>
  );
}

/* ---------- Zones ---------- */

function ZoneRow({ zone: z, setToast }: { zone: StudioZone; setToast: (t: string) => void }) {
  const [open, setOpen] = useState(false);
  const [fee, setFee] = useState(z.fee);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [pending, run] = useRunner(setToast);
  const canDelete = z.name !== EXPEDITION && z.orders === 0;

  return (
    <li className={z.active ? "" : "opacity-60"}>
      <div className="flex items-center gap-3 px-4 py-3">
        <button
          type="button"
          onClick={() => {
            setOpen((o) => !o);
            setFee(z.fee);
            setConfirmDelete(false);
          }}
          aria-expanded={open}
          className="flex min-w-0 flex-1 items-center justify-between gap-2 text-left"
        >
          <span className="min-w-0">
            <span className="block truncate font-semibold">{z.name}</span>
            <span className="text-xs text-studio-muted">
              {z.active ? (z.orders ? `${z.orders} commande${z.orders > 1 ? "s" : ""}` : "Aucune commande") : "En pause : invisible au panier"}
            </span>
          </span>
          <span className="flex shrink-0 items-center gap-1 rounded-full bg-studio-high px-3 py-1.5 text-sm font-bold text-studio-text tabular-nums">
            {z.fee ? fcfa(z.fee).replace(/\s*FCFA$/, " F") : "Gratuit"}
            <ChevronDown size={14} className={`text-studio-muted transition-transform ${open ? "rotate-180" : ""}`} />
          </span>
        </button>
        <Switch
          on={z.active}
          label={z.active ? `Mettre ${z.name} en pause` : `Réactiver ${z.name}`}
          disabled={pending}
          onChange={(active) => run(() => setZoneActive(z.name, active))}
        />
      </div>

      {open && (
        <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-3 px-4 pb-4">
          <div className="flex items-center gap-2">
            <StepButton label="Baisser les frais" onClick={() => setFee((f) => Math.max(0, f - STEP))}>
              <Minus size={16} />
            </StepButton>
            <input
              value={fee}
              onChange={(e) => setFee(Math.min(100_000, Number(e.target.value.replace(/\D/g, "")) || 0))}
              inputMode="numeric"
              aria-label={`Frais de livraison pour ${z.name}`}
              className={`${field} text-center font-bold tabular-nums`}
            />
            <StepButton label="Augmenter les frais" onClick={() => setFee((f) => Math.min(100_000, f + STEP))}>
              <Plus size={16} />
            </StepButton>
          </div>
          <div className="flex gap-2">
            {canDelete && (
              <button
                type="button"
                disabled={pending}
                onClick={() => (confirmDelete ? run(() => deleteZone(z.name)) : setConfirmDelete(true))}
                className={`inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-3 text-sm font-bold ${
                  confirmDelete ? "bg-live text-white" : "border border-studio-line text-studio-error"
                }`}
              >
                <Trash2 size={15} /> {confirmDelete ? "Confirmer" : "Supprimer"}
              </button>
            )}
            <button
              type="button"
              disabled={pending || fee === z.fee}
              onClick={() => run(() => setZoneFee(z.name, fee), () => setOpen(false))}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-studio-accent px-4 py-3 text-sm font-bold text-studio-on-accent disabled:opacity-50"
            >
              {pending ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
              Enregistrer {fcfa(fee)}
            </button>
          </div>
        </motion.div>
      )}
    </li>
  );
}

function AddZone({ setToast }: { setToast: (t: string) => void }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [group, setGroup] = useState<"abidjan" | "autour">("abidjan");
  const [fee, setFee] = useState(1000);
  const [pending, run] = useRunner(setToast);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center justify-center gap-2 rounded-full border border-dashed border-studio-line py-3 text-sm font-bold text-studio-text"
      >
        <Plus size={16} /> Ajouter une commune
      </button>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        run(
          () => addZone(name, group, fee),
          () => {
            setName("");
            setOpen(false);
          },
        );
      }}
      className="flex flex-col gap-3 rounded-2xl border border-studio-line/50 bg-studio-card p-4"
    >
      <p className="font-semibold">Nouvelle commune</p>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        autoFocus
        maxLength={40}
        placeholder="Ex : Dabou"
        aria-label="Nom de la commune"
        className={field}
      />
      <div className="flex gap-2">
        {(["abidjan", "autour"] as const).map((g) => (
          <button
            key={g}
            type="button"
            aria-pressed={group === g}
            onClick={() => {
              setGroup(g);
              setFee(g === "abidjan" ? 1000 : 2000);
            }}
            className={`flex-1 rounded-full px-3 py-2.5 text-sm font-semibold ${
              group === g ? "bg-studio-accent text-studio-on-accent" : "border border-studio-line/60 bg-studio-high text-studio-text"
            }`}
          >
            {ZONE_GROUPS[g]}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <StepButton label="Baisser les frais" onClick={() => setFee((f) => Math.max(0, f - STEP))}>
          <Minus size={16} />
        </StepButton>
        <input
          value={fee}
          onChange={(e) => setFee(Math.min(100_000, Number(e.target.value.replace(/\D/g, "")) || 0))}
          inputMode="numeric"
          aria-label="Frais de livraison"
          className={`${field} text-center font-bold tabular-nums`}
        />
        <StepButton label="Augmenter les frais" onClick={() => setFee((f) => Math.min(100_000, f + STEP))}>
          <Plus size={16} />
        </StepButton>
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-full border border-studio-line px-4 py-3 text-sm font-bold text-studio-muted"
        >
          Annuler
        </button>
        <button
          type="submit"
          disabled={pending || name.trim().length < 2}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-studio-accent px-4 py-3 text-sm font-bold text-studio-on-accent disabled:opacity-50"
        >
          {pending ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
          Ajouter
        </button>
      </div>
    </form>
  );
}

/* ---------- Catégories ---------- */

function CategoryRow({ category: c, setToast }: { category: StudioCategory; setToast: (t: string) => void }) {
  const [open, setOpen] = useState(false);
  const [label, setLabel] = useState(c.label);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [pending, run] = useRunner(setToast);

  return (
    <li>
      <button
        type="button"
        onClick={() => {
          setOpen((o) => !o);
          setLabel(c.label);
          setConfirmDelete(false);
        }}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left"
      >
        <span className="min-w-0">
          <span className="block truncate font-semibold">{c.label}</span>
          <span className="text-xs text-studio-muted">{c.count ? `${c.count} tenue${c.count > 1 ? "s" : ""}` : "Vide"}</span>
        </span>
        <ChevronDown size={16} className={`shrink-0 text-studio-muted transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <motion.form
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={(e) => {
            e.preventDefault();
            run(() => renameCategory(c.id, label), () => setOpen(false));
          }}
          className="flex flex-col gap-3 px-4 pb-4"
        >
          <input value={label} onChange={(e) => setLabel(e.target.value)} maxLength={30} aria-label="Nom de la catégorie" className={field} />
          <div className="flex gap-2">
            <button
              type="button"
              disabled={pending}
              onClick={() => {
                if (c.count) return setToast(`Change d'abord la catégorie de ${c.count > 1 ? `ses ${c.count} tenues` : "sa tenue"}.`);
                if (confirmDelete) run(() => deleteCategory(c.id));
                else setConfirmDelete(true);
              }}
              className={`inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-3 text-sm font-bold ${
                confirmDelete ? "bg-live text-white" : "border border-studio-line text-studio-error"
              } ${c.count ? "opacity-50" : ""}`}
            >
              <Trash2 size={15} /> {confirmDelete ? "Confirmer" : "Supprimer"}
            </button>
            <button
              type="submit"
              disabled={pending || label.trim() === c.label || label.trim().length < 2}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-studio-accent px-4 py-3 text-sm font-bold text-studio-on-accent disabled:opacity-50"
            >
              {pending ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
              Renommer
            </button>
          </div>
        </motion.form>
      )}
    </li>
  );
}

function AddCategory({ setToast }: { setToast: (t: string) => void }) {
  const [label, setLabel] = useState("");
  const [pending, run] = useRunner(setToast);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        run(() => addCategory(label), () => setLabel(""));
      }}
      className="mt-3 flex gap-2"
    >
      <input
        value={label}
        onChange={(e) => setLabel(e.target.value)}
        maxLength={30}
        placeholder="Nouvelle catégorie (ex : Robes courtes)"
        aria-label="Nom de la nouvelle catégorie"
        className={field}
      />
      <button
        type="submit"
        disabled={pending || label.trim().length < 2}
        aria-label="Ajouter la catégorie"
        className="grid h-[50px] w-[50px] shrink-0 place-items-center rounded-full bg-studio-accent text-studio-on-accent disabled:opacity-50"
      >
        {pending ? <Loader2 size={18} className="animate-spin" /> : <Plus size={20} />}
      </button>
    </form>
  );
}

/* ---------- Petits éléments ---------- */

function StepButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid h-[50px] w-[50px] shrink-0 place-items-center rounded-full border border-studio-line text-studio-text"
    >
      {children}
    </button>
  );
}

function Switch({ on, label, disabled, onChange }: { on: boolean; label: string; disabled?: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!on)}
      className={`relative h-8 w-14 shrink-0 rounded-full transition-colors disabled:opacity-60 ${on ? "bg-studio-accent" : "bg-studio-highest"}`}
    >
      <motion.span
        className={`absolute left-1 top-1 h-6 w-6 rounded-full shadow ${on ? "bg-studio" : "bg-studio-text"}`}
        animate={{ x: on ? 24 : 0 }}
        transition={{ type: "spring", stiffness: 600, damping: 34 }}
      />
    </button>
  );
}
