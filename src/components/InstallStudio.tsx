"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Download, Share, X } from "lucide-react";

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

const DISMISS_KEY = "blanca-studio-install-dismissed";

/**
 * Enregistre le service worker du Studio et propose « Installer l'app » :
 * bouton direct sur Android (Chrome), mode d'emploi sur iPhone (Safari).
 * Masqué quand l'app est déjà installée ou si la vendeuse a fermé le bandeau.
 */
export function InstallStudio() {
  const [event, setEvent] = useState<InstallEvent | null>(null);
  const [ios, setIos] = useState(false);
  const [open, setOpen] = useState(false);
  const [help, setHelp] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/studio-sw.js", { scope: "/studio" }).catch(() => {});
    }
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (standalone || localStorage.getItem(DISMISS_KEY)) return;

    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvent(e as InstallEvent);
      setOpen(true);
    };
    const onInstalled = () => setOpen(false);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    // Safari iOS n'a pas d'évènement d'installation : on montre le mode d'emploi.
    const id = isIos
      ? window.setTimeout(() => {
          setIos(true);
          setOpen(true);
        }, 0)
      : undefined;
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
      window.clearTimeout(id);
    };
  }, []);

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, "1");
    setOpen(false);
  };

  const install = async () => {
    if (ios) return setHelp(true);
    if (!event) return;
    await event.prompt();
    const { outcome } = await event.userChoice;
    setEvent(null);
    if (outcome === "accepted") setOpen(false);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          aria-label="Installer l'application"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          className="rounded-2xl border border-studio-text/40 bg-studio-card p-4"
        >
          <div className="flex items-start gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/studio-icons/blanca-studio-clair-192.png" alt="" width={44} height={44} className="rounded-xl" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">Installe le Studio sur ton téléphone</p>
              <p className="mt-0.5 text-sm text-studio-muted">Une icône sur l&apos;écran d&apos;accueil, comme une vraie app.</p>
            </div>
            <button type="button" onClick={dismiss} aria-label="Plus tard" className="-m-1 p-1 text-studio-muted">
              <X size={18} />
            </button>
          </div>
          {help ? (
            <ol className="mt-3 flex flex-col gap-1.5 rounded-xl bg-studio-high px-4 py-3 text-sm">
              <li>
                1. Appuie sur <Share size={14} className="inline align-[-2px]" /> <b>Partager</b> en bas de Safari
              </li>
              <li>
                2. Choisis <b>« Sur l&apos;écran d&apos;accueil »</b>
              </li>
              <li>
                3. Appuie sur <b>Ajouter</b>
              </li>
            </ol>
          ) : (
            <button
              type="button"
              onClick={install}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-studio-accent py-3 font-bold text-studio-on-accent"
            >
              <Download size={16} /> Installer l&apos;app
            </button>
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
