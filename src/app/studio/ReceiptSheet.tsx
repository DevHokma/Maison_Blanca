"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion } from "motion/react";
import { Download, Loader2, MessageSquareText, X } from "lucide-react";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { receiptImage } from "@/lib/receipt-image";
import { receiptWhatsappLink } from "@/lib/studio-messages";
import type { StudioOrder } from "@/lib/studio-server";

const firstName = (name: string) => name.trim().split(/\s+/)[0] || name;

/**
 * Reçu d'une commande : image créée sur le téléphone, à partager dans WhatsApp,
 * ou reçu en texte envoyé directement à la cliente.
 */
export function ReceiptSheet({ order: o, onClose }: { order: StudioOrder; onClose: () => void }) {
  const [image, setImage] = useState<{ blob: Blob; url: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileName = `recu-blanca-${o.code}.png`;

  useEffect(() => {
    let url: string | null = null;
    let cancelled = false;
    receiptImage(o)
      .then((blob) => {
        if (cancelled) return;
        url = URL.createObjectURL(blob);
        setImage({ blob, url });
      })
      .catch((e: Error) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [o]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const download = () => {
    if (!image) return;
    const a = document.createElement("a");
    a.href = image.url;
    a.download = fileName;
    a.click();
  };

  // Android et iPhone : la feuille de partage s'ouvre, on choisit WhatsApp puis la cliente.
  // Ailleurs (ordinateur) : l'image est téléchargée et WhatsApp s'ouvre avec le reçu en texte.
  const share = async () => {
    if (!image) return;
    const file = new File([image.blob], fileName, { type: "image/png" });
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], text: `Reçu de ta commande #${o.code} · BLANCA Collection` });
      } catch (e) {
        if ((e as Error).name !== "AbortError") setError("Partage impossible. Envoie le reçu en texte.");
      }
      return;
    }
    download();
    window.open(receiptWhatsappLink(o), "_blank", "noopener");
  };

  // Portail : la carte commande est animée (transform), ce qui décalerait une fenêtre « fixed » placée dedans.
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center" role="dialog" aria-modal="true" aria-label={`Reçu de la commande ${o.code}`}>
      <motion.button
        type="button"
        aria-label="Fermer"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="absolute inset-0 bg-black/60"
      />
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        transition={{ type: "spring", stiffness: 380, damping: 38 }}
        className="relative flex max-h-[92dvh] w-full max-w-md flex-col gap-4 overflow-y-auto rounded-t-3xl border-t border-studio-line/60 bg-studio px-4 pb-[calc(env(safe-area-inset-bottom)+1rem)] pt-4"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="font-serif text-xl font-bold">Reçu #{o.code}</p>
            <p className="text-xs text-studio-muted">Pour {o.customerName}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="grid h-11 w-11 place-items-center rounded-full border border-studio-line text-studio-muted"
          >
            <X size={18} />
          </button>
        </div>

        <div className="grid min-h-64 place-items-center overflow-hidden rounded-2xl bg-studio-card">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image.url} alt={`Reçu de la commande ${o.code}`} className="w-full" />
          ) : error ? (
            <p className="p-6 text-center text-sm text-studio-error">{error}</p>
          ) : (
            <Loader2 size={24} className="animate-spin text-studio-muted" />
          )}
        </div>

        <div className="flex flex-col gap-2">
          <button
            type="button"
            disabled={!image}
            onClick={share}
            className="flex items-center justify-center gap-2 rounded-full bg-whatsapp py-3.5 text-[15px] font-bold text-white disabled:opacity-60"
          >
            <WhatsAppIcon size={18} /> Envoyer l&apos;image
          </button>
          <p className="text-center text-xs text-studio-muted">Choisis WhatsApp, puis la discussion avec {firstName(o.customerName)}.</p>
          <div className="mt-1 grid grid-cols-2 gap-2">
            <a
              href={receiptWhatsappLink(o)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 rounded-full border border-studio-line bg-studio-high py-3 text-sm font-semibold text-studio-text"
            >
              <MessageSquareText size={16} /> En texte
            </a>
            <button
              type="button"
              disabled={!image}
              onClick={download}
              className="flex items-center justify-center gap-1.5 rounded-full border border-studio-line bg-studio-high py-3 text-sm font-semibold text-studio-text disabled:opacity-60"
            >
              <Download size={16} /> Enregistrer
            </button>
          </div>
        </div>
      </motion.div>
    </div>,
    document.body,
  );
}
