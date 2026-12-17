"use client";

import { useActionState } from "react";
import { changePin, type PinState } from "@/lib/studio-actions";
import { StudioAlert, SubmitButton, studioField } from "../connexion/LoginForm";

const pinField = `${studioField} font-mono tracking-[0.5em]`;

export function PinForm() {
  const [state, action, pending] = useActionState<PinState, FormData>(changePin, {});
  return (
    <form action={action} className="mt-8 flex flex-col gap-5">
      <label className="block text-sm font-semibold text-studio-muted">
        Nouveau code
        <input name="pin" type="password" inputMode="numeric" pattern="\d{6}" maxLength={6} autoComplete="new-password" required className={pinField} />
      </label>
      <label className="block text-sm font-semibold text-studio-muted">
        Confirme le code
        <input name="confirm" type="password" inputMode="numeric" pattern="\d{6}" maxLength={6} autoComplete="new-password" required className={pinField} />
      </label>
      <p className="text-xs text-studio-muted/80">Évite 123456, 000000 ou ta date de naissance. Ne le donne à personne.</p>
      <StudioAlert message={state.error} />
      <SubmitButton pending={pending} label="Enregistrer mon code" pendingLabel="Enregistrement…" />
    </form>
  );
}
