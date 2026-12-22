"use client";

import { useState, useTransition } from "react";
import { Check, Loader2, RefreshCw, Sparkles, Trash2, X } from "lucide-react";
import { BODY_TYPES, type BodyType } from "@/lib/catalog";
import { generateTryOns, keepTryOn, removeTryOn, type TryOnPhoto } from "@/lib/studio-tryon-actions";

type Slot = { kept?: TryOnPhoto; proposal?: TryOnPhoto; error?: string };

function initialSlots(photos: TryOnPhoto[]) {
  const slots = Object.fromEntries(BODY_TYPES.map((b) => [b.id, {}])) as Record<BodyType, Slot>;
  for (const p of photos) {
    if (p.validated) slots[p.bodyType].kept = p;
    else slots[p.bodyType].proposal = p;
  }
  return slots;
}

/**
 * Essayage IA dans la fiche tenue : l'IA habille les 4 mannequins de la boutique avec la tenue.
 * Chaque photo est d'abord une proposition ; la boutique ne l'affiche qu'une fois gardée.
 */
export function TryOnPanel({
  productId,
  photos,
  hasSavedPhotos,
  photosChanged,
}: {
  productId: string;
  photos: TryOnPhoto[];
  hasSavedPhotos: boolean;
  /** Photos modifiées dans le formulaire mais pas encore enregistrées. */
  photosChanged: boolean;
}) {
  const [slots, setSlots] = useState(() => initialSlots(photos));
  const [busy, setBusy] = useState<Set<BodyType>>(new Set());
  const [pending, start] = useTransition();

  const generating = busy.size > 0;
  const ready = hasSavedPhotos && !photosChanged;

  function dress(bodyTypes: BodyType[]) {
    if (!ready || generating) return;
    setBusy(new Set(bodyTypes));
    setSlots((s) => {
      const next = { ...s };
      for (const b of bodyTypes) next[b] = { ...next[b], error: undefined };
      return next;
    });
    start(async () => {
      try {
        const results = await generateTryOns(productId, bodyTypes);
        setSlots((s) => {
          const next = { ...s };
          for (const b of bodyTypes) {
            const r = results[b];
            if (!r) next[b] = { ...next[b], error: "Habillage impossible. Réessaie." };
            else if (r.ok) next[b] = { ...next[b], proposal: r.photo, error: undefined };
            else next[b] = { ...next[b], error: r.error };
          }
          return next;
        });
      } catch {
        setSlots((s) => {
          const next = { ...s };
          for (const b of bodyTypes) next[b] = { ...next[b], error: "Connexion perdue. Réessaie." };
          return next;
        });
      } finally {
        setBusy(new Set());
      }
    });
  }

  function keep(b: BodyType) {
    const proposal = slots[b].proposal;
    if (!proposal) return;
    start(async () => {
      const r = await keepTryOn(proposal.id);
      setSlots((s) => ({
        ...s,
        [b]: r.ok ? { kept: { ...proposal, validated: true } } : { ...s[b], error: r.error },
      }));
    });
  }

  function remove(b: BodyType, photo: TryOnPhoto) {
    start(async () => {
      const r = await removeTryOn(photo.id);
      setSlots((s) => {
        if (!r.ok) return { ...s, [b]: { ...s[b], error: r.error } };
        const slot = { ...s[b] };
        if (slot.kept?.id === photo.id) delete slot.kept;
        if (slot.proposal?.id === photo.id) delete slot.proposal;
        return { ...s, [b]: slot };
      });
    });
  }

  return (
    <section aria-label="Essayage sur les mannequins" className="flex flex-col gap-3">
      <div>
        <h2 className="font-serif text-lg font-semibold">Sur les mannequins</h2>
        <p className="mt-0.5 text-sm text-studio-muted">L&apos;IA habille les 4 mannequins avec ta tenue. Tu gardes les photos qui te plaisent.</p>
      </div>

      <button
        type="button"
        onClick={() => dress(BODY_TYPES.map((b) => b.id))}
        disabled={!ready || generating || pending}
        className="flex items-center justify-center gap-2 rounded-full bg-studio-text py-3.5 font-bold text-studio disabled:opacity-40"
      >
        {generating ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
        {generating ? "Habillage en cours…" : "Habiller les 4 mannequins"}
      </button>
      {!hasSavedPhotos && <p className="text-xs text-studio-muted">Ajoute une photo de la tenue et enregistre d&apos;abord.</p>}
      {hasSavedPhotos && photosChanged && <p className="text-xs text-studio-muted">Enregistre d&apos;abord tes nouvelles photos.</p>}
      {generating && <p className="text-xs text-studio-muted">Environ 20 secondes. Reste sur cette page.</p>}

      <div className="grid grid-cols-2 gap-3">
        {BODY_TYPES.map((b) => {
          const slot = slots[b.id];
          const shown = slot.proposal ?? slot.kept;
          const isBusy = busy.has(b.id);
          return (
            <figure key={b.id} className="flex flex-col gap-2">
              <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-studio-high">
                {/* eslint-disable-next-line @next/next/no-img-element -- photos de Supabase Storage, déjà en WebP */}
                <img
                  src={shown?.url ?? `/mannequins/${b.id}.webp`}
                  alt={shown ? `${b.model} habillée avec la tenue` : `${b.model}, mannequin ${b.label.toLowerCase()}`}
                  className={`h-full w-full object-cover transition-opacity duration-300 ${shown ? "" : "opacity-45"} ${isBusy ? "opacity-30" : ""}`}
                  loading="lazy"
                />
                {isBusy && (
                  <span className="absolute inset-0 grid place-items-center">
                    <span className="flex flex-col items-center gap-2 text-xs font-semibold text-studio-text">
                      <Loader2 size={26} className="animate-spin" />
                      Habillage…
                    </span>
                  </span>
                )}
                {!isBusy && slot.proposal && (
                  <span className="absolute left-1.5 top-1.5 rounded-full bg-studio-card px-2 py-0.5 text-[10px] font-bold text-studio-text">
                    Proposition
                  </span>
                )}
                {!isBusy && !slot.proposal && slot.kept && (
                  <span className="absolute left-1.5 top-1.5 flex items-center gap-1 rounded-full bg-studio-accent px-2 py-0.5 text-[10px] font-bold text-studio-on-accent">
                    <Check size={11} strokeWidth={3} /> En boutique
                  </span>
                )}
                {!isBusy && slot.proposal && (
                  <button
                    type="button"
                    aria-label="Écarter cette proposition"
                    onClick={() => remove(b.id, slot.proposal!)}
                    disabled={pending}
                    className="absolute right-1 top-1 grid h-8 w-8 place-items-center rounded-full bg-black/60 text-white"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              <figcaption className="flex items-baseline justify-between text-sm">
                <span className="font-semibold">{b.model}</span>
                <span className="text-xs text-studio-muted">{b.label}</span>
              </figcaption>

              {slot.error && <p className="text-xs font-semibold text-studio-error">{slot.error}</p>}

              {!isBusy && (
                <div className="flex gap-1.5">
                  {slot.proposal ? (
                    <>
                      <button
                        type="button"
                        onClick={() => keep(b.id)}
                        disabled={pending}
                        className="flex flex-1 items-center justify-center gap-1 rounded-full bg-studio-accent py-2 text-xs font-bold text-studio-on-accent disabled:opacity-50"
                      >
                        <Check size={14} /> Garder
                      </button>
                      <SmallButton label="Refaire" onClick={() => dress([b.id])} disabled={!ready || generating || pending}>
                        <RefreshCw size={14} />
                      </SmallButton>
                    </>
                  ) : slot.kept ? (
                    <>
                      <SmallButton label="Refaire" wide onClick={() => dress([b.id])} disabled={!ready || generating || pending}>
                        <RefreshCw size={14} /> Refaire
                      </SmallButton>
                      <SmallButton label="Retirer de la boutique" onClick={() => remove(b.id, slot.kept!)} disabled={pending}>
                        <Trash2 size={14} />
                      </SmallButton>
                    </>
                  ) : (
                    <SmallButton label="Habiller" wide onClick={() => dress([b.id])} disabled={!ready || generating || pending}>
                      <Sparkles size={14} /> Habiller
                    </SmallButton>
                  )}
                </div>
              )}
            </figure>
          );
        })}
      </div>
    </section>
  );
}

function SmallButton({
  label,
  wide,
  children,
  ...props
}: { label: string; wide?: boolean; children: React.ReactNode } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-label={label}
      {...props}
      className={`flex items-center justify-center gap-1 rounded-full border border-studio-line py-2 text-xs font-bold disabled:opacity-40 ${wide ? "flex-1" : "w-10"}`}
    >
      {children}
    </button>
  );
}
