"use client";

import { useActionState } from "react";
import { changePin, type PinState } from "@/lib/studio-actions";
import { PinInput, StudioAlert, SubmitButton } from "../connexion/LoginForm";

type State = PinState & { n?: number };

export function PinForm() {
  const [state, action, pending] = useActionState<State, FormData>(
    async (prev, formData) => ({ ...(await changePin(prev, formData)), n: (prev.n ?? 0) + 1 }),
    {},
  );
  return (
    <form action={action} className="mt-8 flex flex-col gap-5">
      <PinInput
        name="pin"
        label="Nouveau code"
        autoComplete="new-password"
        autoFocus
        errorKey={state.n ?? 0}
        pending={pending}
        onComplete={(input) => (input.form?.elements.namedItem("confirm") as HTMLInputElement | null)?.focus()}
      />
      <PinInput name="confirm" label="Confirme le code" autoComplete="new-password" errorKey={0} pending={pending} />
      <p className="text-xs text-studio-muted/80">Évite 123456, 000000 ou ta date de naissance. Ne le donne à personne.</p>
      <StudioAlert message={pending ? undefined : state.error} />
      <SubmitButton pending={pending} label="Enregistrer mon code" pendingLabel="Enregistrement…" />
    </form>
  );
}
