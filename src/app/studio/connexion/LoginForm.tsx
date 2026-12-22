"use client";

import { useActionState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Loader2 } from "lucide-react";
import { signIn, type SignInState } from "@/lib/studio-actions";
import { normalizeStudioPhone } from "@/lib/pin";

export const studioField =
  "mt-1.5 w-full rounded-xl border border-studio-line bg-studio-card px-4 py-3.5 text-base text-studio-text outline-none transition-colors placeholder:text-studio-muted/50 focus:border-studio-text";

export function StudioAlert({ message }: { message?: string }) {
  return (
    <AnimatePresence>
      {message && (
        <motion.p
          key={message}
          role="alert"
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="rounded-xl bg-studio-error/15 px-4 py-3 text-sm font-semibold text-studio-error"
        >
          {message}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

export function SubmitButton({ pending, label, pendingLabel }: { pending: boolean; label: string; pendingLabel: string }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="mt-2 flex items-center justify-center gap-2 rounded-full bg-studio-accent px-6 py-4 font-bold text-studio-on-accent transition-opacity disabled:opacity-70"
    >
      {pending && <Loader2 size={18} className="animate-spin" />}
      {pending ? pendingLabel : label}
    </button>
  );
}

/**
 * Champ PIN à 6 chiffres : le formulaire part tout seul au 6e chiffre.
 * `errorKey` change à chaque refus : le champ tremble, se vide et reprend le focus.
 */
export function PinInput({
  name,
  label,
  autoComplete,
  errorKey,
  pending,
  autoFocus,
  onComplete,
}: {
  name: string;
  label: string;
  autoComplete: string;
  errorKey: number;
  pending: boolean;
  autoFocus?: boolean;
  /** Par défaut : envoie le formulaire. */
  onComplete?: (input: HTMLInputElement) => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (errorKey) ref.current?.focus();
  }, [errorKey]);

  return (
    <label className="block text-sm font-semibold text-studio-muted">
      {label}
      <motion.div
        key={errorKey}
        animate={errorKey ? { x: [0, -10, 10, -7, 7, -3, 0] } : undefined}
        transition={{ duration: 0.4 }}
      >
        <input
          ref={ref}
          name={name}
          type="password"
          inputMode="numeric"
          pattern="\d{6}"
          maxLength={6}
          autoComplete={autoComplete}
          autoFocus={autoFocus}
          required
          readOnly={pending}
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, "").slice(0, 6);
            if (digits !== e.target.value) e.target.value = digits;
            if (digits.length !== 6) return;
            if (onComplete) onComplete(e.target);
            else e.target.form?.requestSubmit();
          }}
          className={`${studioField} font-mono tracking-[0.5em] ${pending ? "opacity-60" : ""}`}
        />
      </motion.div>
    </label>
  );
}

type LoginState = SignInState & { n?: number };

export function LoginForm() {
  // n : nombre de refus, pour rejouer l'animation même si le message ne change pas.
  const [state, action, pending] = useActionState<LoginState, FormData>(
    async (prev, formData) => ({ ...(await signIn(prev, formData)), n: (prev.n ?? 0) + 1 }),
    {},
  );

  return (
    <form action={action} className="mt-10 flex flex-col gap-5">
      <label className="block text-sm font-semibold text-studio-muted">
        Numéro de téléphone
        <input
          name="phone"
          type="tel"
          inputMode="numeric"
          autoComplete="username"
          placeholder="07 00 00 00 00"
          required
          defaultValue={state.phone}
          onChange={(e) => {
            // Numéro complet : on passe directement au code.
            if (normalizeStudioPhone(e.target.value)) {
              (e.target.form?.elements.namedItem("pin") as HTMLInputElement | null)?.focus();
            }
          }}
          className={studioField}
        />
      </label>
      <PinInput name="pin" label="Code à 6 chiffres" autoComplete="current-password" errorKey={state.n ?? 0} pending={pending} />

      <StudioAlert message={pending ? undefined : state.error} />
      <SubmitButton pending={pending} label="Entrer dans le Studio" pendingLabel="Connexion…" />
      <p className="text-center text-xs text-studio-muted/80">Code oublié ? Demande un nouveau code à HokmaLabs.</p>
    </form>
  );
}
