"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Bell, BellOff, ShoppingBag } from "lucide-react";
import { fcfa } from "@/lib/format";
import type { StudioOrder } from "@/lib/studio-server";

const SOUND_KEY = "blanca-studio-sound";

// Préférence « son activé », lue dans le navigateur (activé par défaut).
const listeners = new Set<() => void>();
const soundStore = {
  subscribe(cb: () => void) {
    listeners.add(cb);
    return () => listeners.delete(cb);
  },
  get: () => localStorage.getItem(SOUND_KEY) !== "off",
  set(on: boolean) {
    localStorage.setItem(SOUND_KEY, on ? "on" : "off");
    listeners.forEach((l) => l());
  },
};

let audio: AudioContext | null = null;
function getAudio() {
  if (!audio) {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return null;
    audio = new Ctx();
  }
  return audio;
}

/** Carillon court en deux notes, fabriqué par le navigateur (pas de fichier son à télécharger). */
function chime() {
  const ctx = getAudio();
  if (!ctx) return;
  if (ctx.state === "suspended") void ctx.resume();
  const t0 = ctx.currentTime;
  [
    [880, 0],
    [1318.5, 0.16],
    [1760, 0.32],
  ].forEach(([freq, at]) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, t0 + at);
    gain.gain.exponentialRampToValueAtTime(0.35, t0 + at + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + at + 0.55);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0 + at);
    osc.stop(t0 + at + 0.6);
  });
}

/**
 * Prévient la vendeuse à chaque nouvelle commande (le tableau se recharge toutes les 20 s) :
 * carillon, vibration, bannière en haut et compteur dans le titre de l'onglet.
 */
export function NewOrderAlert({ orders }: { orders: StudioOrder[] }) {
  const soundOn = useSyncExternalStore(soundStore.subscribe, soundStore.get, () => true);
  const seen = useRef<Set<string> | null>(null);
  const [fresh, setFresh] = useState<StudioOrder[]>([]);

  // Le navigateur n'autorise le son qu'après un premier toucher : on « réveille » l'audio à ce moment.
  useEffect(() => {
    const unlock = () => {
      const ctx = getAudio();
      if (ctx?.state === "suspended") void ctx.resume();
    };
    window.addEventListener("pointerdown", unlock, { once: true });
    return () => window.removeEventListener("pointerdown", unlock);
  }, []);

  useEffect(() => {
    const pending = orders.filter((o) => o.status === "envoyee");
    if (!seen.current) {
      seen.current = new Set(orders.map((o) => o.id)); // premier affichage : rien de « nouveau »
      return;
    }
    const added = pending.filter((o) => !seen.current!.has(o.id));
    orders.forEach((o) => seen.current!.add(o.id));
    if (!added.length) return;
    // Mise à jour d'état depuis un évènement externe (le rechargement des données).
    setFresh((f) => [...added, ...f].slice(0, 3));
    if (soundStore.get()) chime();
    navigator.vibrate?.([140, 70, 140]);
  }, [orders]);

  // Titre de l'onglet : « (2) BLANCA Studio » tant qu'il y a des commandes à confirmer.
  useEffect(() => {
    const n = orders.filter((o) => o.status === "envoyee").length;
    const base = document.title.replace(/^\(\d+\)\s*/, "");
    document.title = n ? `(${n}) ${base}` : base;
  }, [orders]);

  useEffect(() => {
    if (!fresh.length) return;
    const id = window.setTimeout(() => setFresh([]), 7000);
    return () => window.clearTimeout(id);
  }, [fresh]);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          const next = !soundOn;
          soundStore.set(next);
          if (next) chime(); // petit essai pour vérifier le volume
        }}
        aria-label={soundOn ? "Couper le son des nouvelles commandes" : "Activer le son des nouvelles commandes"}
        aria-pressed={soundOn}
        className="grid h-11 w-11 place-items-center rounded-full border border-studio-line text-studio-text"
      >
        {soundOn ? <Bell size={18} /> : <BellOff size={18} className="text-studio-muted" />}
      </button>

      <div className="pointer-events-none fixed inset-x-3 top-3 z-50 mx-auto flex max-w-md flex-col gap-2" aria-live="polite">
        <AnimatePresence>
          {fresh.map((o) => (
            <motion.button
              key={o.id}
              type="button"
              layout
              initial={{ opacity: 0, y: -40, scale: 0.9, rotateX: -50 }}
              animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 420, damping: 26 }}
              style={{ transformPerspective: 600 }}
              onClick={() => setFresh((f) => f.filter((x) => x.id !== o.id))}
              className="pointer-events-auto flex items-center gap-3 rounded-2xl bg-studio-accent px-4 py-3 text-left text-studio-on-accent shadow-xl"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-whatsapp">
                <ShoppingBag size={18} className="text-white" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold">Nouvelle commande · {o.code}</span>
                <span className="block truncate text-xs opacity-80">
                  {o.customerName} · {fcfa(o.total)} · {o.place}
                </span>
              </span>
            </motion.button>
          ))}
        </AnimatePresence>
      </div>
    </>
  );
}
