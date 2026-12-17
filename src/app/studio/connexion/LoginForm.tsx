"use client";

import { useActionState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Loader2 } from "lucide-react";
import { signIn, type SignInState } from "@/lib/studio-actions";

const field =
  "mt-1.5 w-full rounded-xl border border-studio-line bg-studio-card px-4 py-3.5 text-base text-studio-text outline-none transition-colors placeholder:text-studio-muted/50 focus:border-gold";

export function LoginForm() {
  const [state, action, pending] = useActionState<SignInState, FormData>(signIn, {});

  return (
    <form action={action} className="mt-10 flex flex-col gap-5">
      <label className="block text-sm font-semibold text-studio-muted">
        E-mail
        <input
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          defaultValue={state.email}
          className={field}
        />
      </label>
      <label className="block text-sm font-semibold text-studio-muted">
        Mot de passe
        <input name="password" type="password" autoComplete="current-password" required className={field} />
      </label>

      <AnimatePresence>
        {state.error && (
          <motion.p
            key={state.error}
            role="alert"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="rounded-xl bg-studio-error/15 px-4 py-3 text-sm font-semibold text-studio-error"
          >
            {state.error}
          </motion.p>
        )}
      </AnimatePresence>

      <button
        type="submit"
        disabled={pending}
        className="mt-2 flex items-center justify-center gap-2 rounded-full bg-wine px-6 py-4 font-bold text-white transition-opacity disabled:opacity-70"
      >
        {pending && <Loader2 size={18} className="animate-spin" />}
        {pending ? "Connexion…" : "Entrer dans le Studio"}
      </button>
    </form>
  );
}
