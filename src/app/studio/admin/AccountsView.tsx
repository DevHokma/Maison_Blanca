"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { AnimatePresence, motion } from "motion/react";
import { KeyRound, Lock, LockOpen, ShieldCheck, UserPlus, X } from "lucide-react";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import {
  createAccount,
  resetPin,
  setAccountActive,
  unlockAccount,
  type AccessResult,
  type CreateAccountState,
} from "@/lib/admin-actions";
import type { StudioAccount } from "@/lib/admin-data";
import { accessWhatsappLink } from "@/lib/studio-messages";
import { formatPhone } from "@/lib/pin";
import { StudioAlert, SubmitButton, studioField } from "../connexion/LoginForm";

type Access = Extract<AccessResult, { ok: true }>;

export function AccountsView({ accounts }: { accounts: StudioAccount[] }) {
  const [access, setAccess] = useState<Access | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!error) return;
    const id = window.setTimeout(() => setError(null), 4000);
    return () => window.clearTimeout(id);
  }, [error]);

  return (
    <main className="flex flex-col gap-6 px-4 pt-4">
      <CreateForm onCreated={setAccess} />

      <section aria-label="Comptes" className="flex flex-col gap-3">
        <h2 className="font-serif text-lg font-semibold">Comptes ({accounts.length})</h2>
        {accounts.map((a) => (
          <AccountCard key={a.userId} account={a} onAccess={setAccess} onError={setError} />
        ))}
      </section>

      <AnimatePresence>{access && <AccessSheet access={access} onClose={() => setAccess(null)} />}</AnimatePresence>

      <AnimatePresence>
        {error && (
          <motion.p
            role="alert"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed inset-x-4 bottom-6 z-50 mx-auto max-w-sm rounded-2xl bg-studio-error px-4 py-3 text-center text-sm font-bold text-espresso shadow-lg"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </main>
  );
}

/* ---------- Création ---------- */

function CreateForm({ onCreated }: { onCreated: (a: Access) => void }) {
  // React vide le formulaire après l'action ; le code à envoyer s'affiche dans la fiche.
  const [state, action, pending] = useActionState<CreateAccountState, FormData>(async (prev, formData) => {
    const res = await createAccount(prev, formData);
    if (res?.ok) onCreated(res);
    return res;
  }, null);

  return (
    <section aria-label="Nouvelle vendeuse" className="rounded-2xl border border-studio-line/60 bg-studio-card p-4">
      <h1 className="flex items-center gap-2 font-serif text-lg font-semibold">
        <UserPlus size={18} className="text-studio-text" /> Nouvelle vendeuse
      </h1>
      <p className="mt-1 text-sm text-studio-muted">Un code provisoire est créé ; tu le lui envoies sur WhatsApp.</p>
      <form action={action} className="mt-4 flex flex-col gap-4">
        <label className="block text-sm font-semibold text-studio-muted">
          Nom
          <input name="name" required maxLength={60} autoComplete="off" className={studioField} />
        </label>
        <label className="block text-sm font-semibold text-studio-muted">
          Téléphone (WhatsApp)
          <input name="phone" type="tel" inputMode="numeric" required placeholder="07 00 00 00 00" className={studioField} />
        </label>
        <StudioAlert message={state && !state.ok ? state.error : undefined} />
        <SubmitButton pending={pending} label="Créer le compte" pendingLabel="Création…" />
      </form>
    </section>
  );
}

/* ---------- Fiche compte ---------- */

function AccountCard({
  account: a,
  onAccess,
  onError,
}: {
  account: StudioAccount;
  onAccess: (a: Access) => void;
  onError: (e: string) => void;
}) {
  const [pending, start] = useTransition();

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>) =>
    start(async () => {
      const res = await fn();
      if (!res.ok && res.error) onError(res.error);
    });

  const newCode = () =>
    start(async () => {
      const res = await resetPin(a.userId);
      if (res.ok) onAccess(res);
      else onError(res.error);
    });

  const badges = [
    a.role === "admin" && { label: "Super admin", className: "border border-studio-text/70 text-studio-text" },
    !a.active && { label: "Bloqué", className: "bg-studio-error text-espresso" },
    a.locked && { label: "Trop d'essais", className: "bg-live text-white" },
    a.active && a.mustChangePin && { label: "Code provisoire", className: "bg-studio-highest text-studio-text" },
  ].filter(Boolean) as { label: string; className: string }[];

  const btn = "flex items-center justify-center gap-1.5 rounded-full py-2.5 text-sm font-semibold disabled:opacity-60";

  return (
    <motion.article
      layout
      animate={{ opacity: pending ? 0.6 : 1 }}
      className="flex flex-col gap-3 rounded-2xl border border-studio-line/50 bg-studio-card p-4"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-semibold">
            {a.name} {a.isMe && <span className="font-normal text-studio-muted">(toi)</span>}
          </p>
          <p className="font-mono text-sm text-studio-muted">{a.phone ? formatPhone(a.phone) : "sans numéro"}</p>
        </div>
        {a.role === "admin" && <ShieldCheck size={18} className="shrink-0 text-studio-text" />}
      </div>
      {badges.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {badges.map((b) => (
            <span key={b.label} className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${b.className}`}>
              {b.label}
            </span>
          ))}
        </div>
      )}
      {!a.isMe && (
        <div className="grid grid-cols-2 gap-2">
          <button type="button" disabled={pending || !a.phone} onClick={newCode} className={`${btn} bg-studio-accent text-studio-on-accent`}>
            <KeyRound size={14} /> Nouveau code
          </button>
          {a.locked ? (
            <button type="button" disabled={pending} onClick={() => run(() => unlockAccount(a.userId))} className={`${btn} border border-studio-line bg-studio-high`}>
              <LockOpen size={14} /> Débloquer
            </button>
          ) : (
            <button
              type="button"
              disabled={pending}
              onClick={() => run(() => setAccountActive(a.userId, !a.active))}
              className={`${btn} border border-studio-line bg-studio-high`}
            >
              {a.active ? <Lock size={14} /> : <LockOpen size={14} />} {a.active ? "Bloquer" : "Réactiver"}
            </button>
          )}
        </div>
      )}
    </motion.article>
  );
}

/* ---------- Code à envoyer (affiché une seule fois) ---------- */

function AccessSheet({ access, onClose }: { access: Access; onClose: () => void }) {
  return (
    <motion.div
      className="fixed inset-0 z-40 flex items-end justify-center bg-black/60"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Code d'accès à envoyer"
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        transition={{ type: "spring", stiffness: 420, damping: 36 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-t-3xl border-t border-studio-line bg-studio-card px-5 pb-8 pt-5"
      >
        <div className="flex items-center justify-between">
          <p className="font-serif text-xl font-semibold">{access.isNew ? "Compte créé" : "Nouveau code"}</p>
          <button type="button" onClick={onClose} aria-label="Fermer" className="grid h-10 w-10 place-items-center rounded-full text-studio-muted">
            <X size={20} />
          </button>
        </div>
        <p className="mt-1 text-sm text-studio-muted">
          {access.name} · <span className="font-mono">{formatPhone(access.phone)}</span>
        </p>
        <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-studio-muted">Code provisoire</p>
        <p className="mt-1 font-mono text-4xl font-semibold tracking-[0.3em] text-studio-text" data-testid="temp-pin">
          {access.pin}
        </p>
        <p className="mt-3 text-xs text-studio-muted">
          Il ne sera plus affiché après fermeture. Elle choisira son propre code à la première connexion.
        </p>
        <a
          href={accessWhatsappLink(access)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 flex items-center justify-center gap-2 rounded-full bg-whatsapp py-4 font-bold text-white"
        >
          <WhatsAppIcon size={18} /> Envoyer par WhatsApp
        </a>
      </motion.div>
    </motion.div>
  );
}
