import "server-only";

import { generateText } from "ai";
import sharp from "sharp";
import type { BodyType } from "./catalog";

/**
 * Essayage IA : habille un mannequin de la boutique avec la tenue photographiée par la vendeuse.
 *
 * Modèle : Gemini « Nano Banana 3 » par la passerelle IA de Vercel (≈ 0,034 $ l'image en 1K).
 * Choisi après essai sur une robe wax portée par le mannequin grande taille : motif, coupe et
 * volants respectés, tombé naturel. Authentification : `AI_GATEWAY_API_KEY` en local,
 * jeton OIDC de Vercel une fois déployé.
 */
const MODEL = "google/gemini-nano-banana-3";

/**
 * Interrupteur : l'essayage n'apparaît dans le Studio qu'avec `TRYON_ENABLED=1`
 * (une fois la passerelle IA activée et créditée dans Vercel, service payant).
 */
export function tryOnEnabled() {
  return process.env.TRYON_ENABLED === "1";
}

/** Photos des mannequins (générées une fois, dans `public/mannequins/`). */
export const MANNEQUIN_PATH: Record<BodyType, string> = {
  fine: "/mannequins/fine.webp",
  moyenne: "/mannequins/moyenne.webp",
  ronde: "/mannequins/ronde.webp",
  grande: "/mannequins/grande.webp",
};

const PROMPT = `Virtual try-on for a fashion shop catalogue.
The first image is the model. The next image(s) show one outfit photographed by the shop (on a dress form, a hanger or laid flat).
Dress the model from the first image in exactly this outfit: same fabric print, colours, pattern scale, cut, neckline, sleeves, length and finishing details.
The outfit must fit her real body shape naturally, with realistic folds, drape and fabric weight.
If the outfit is only a top or only a bottom, keep the rest of her plain beige base outfit.
Do not add accessories, bags or jewellery that are not in the outfit photos.
Keep her face, skin tone, hair, body shape, pose, bare feet, studio background and lighting exactly as in the first image.
Full body from head to feet, vertical 3:4 framing. Real photograph, no text, no watermark.`;

export class TryOnError extends Error {}

async function download(url: string) {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new TryOnError(`Image introuvable (${res.status})`);
  return new Uint8Array(await res.arrayBuffer());
}

/** Renvoie la photo générée, en WebP 1080 × 1440. */
export async function dressMannequin(options: { origin: string; bodyType: BodyType; outfitUrls: string[] }) {
  const [model, ...outfit] = await Promise.all([
    download(new URL(MANNEQUIN_PATH[options.bodyType], options.origin).toString()),
    ...options.outfitUrls.map(download),
  ]);

  const result = await generateText({
    model: MODEL,
    providerOptions: { google: { imageConfig: { aspectRatio: "3:4" } } },
    messages: [
      {
        role: "user",
        content: [
          { type: "text", text: PROMPT },
          { type: "file", mediaType: "image", data: model },
          ...outfit.map((data) => ({ type: "file" as const, mediaType: "image", data })),
        ],
      },
    ],
  });

  const image = result.files.find((f) => f.mediaType.startsWith("image/"));
  if (!image) throw new TryOnError("Le modèle n'a pas renvoyé d'image");

  return sharp(image.uint8Array).resize(1080, 1440, { fit: "cover", position: "top" }).webp({ quality: 82 }).toBuffer();
}
