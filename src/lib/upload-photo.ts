"use client";

import { createClient } from "./supabase/client";

const BUCKET = "product-images";
const MAX_SIDE = 1600;

/**
 * Réduit la photo sur le téléphone (1600 px max, WebP, ou JPEG si le navigateur ne sait pas)
 * puis l'envoie dans Supabase Storage avec la session de la vendeuse (règle « vendeuse : envoyer des photos »).
 * Une photo de 5 Mo devient ~200 Ko : rapide même en 3G.
 */
export async function uploadProductPhoto(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Ce fichier n'est pas une photo.");
  if (file.size > 25 * 1024 * 1024) throw new Error("Photo trop lourde (25 Mo maximum).");

  const blob = await shrink(file);
  const ext = blob.type === "image/webp" ? "webp" : "jpg";
  const path = `products/${crypto.randomUUID()}.${ext}`;

  const supabase = createClient();
  const { error } = await supabase.storage.from(BUCKET).upload(path, blob, {
    contentType: blob.type,
    cacheControl: "31536000",
    upsert: false,
  });
  if (error) throw new Error("Envoi de la photo impossible. Vérifie ta connexion et réessaie.");
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

async function shrink(file: File): Promise<Blob> {
  // imageOrientation : redresse les photos prises en portrait (données EXIF).
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const toBlob = (type: string, quality: number) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
  const webp = await toBlob("image/webp", 0.82);
  if (webp && webp.type === "image/webp") return webp;
  const jpeg = await toBlob("image/jpeg", 0.85);
  if (!jpeg) throw new Error("Photo illisible.");
  return jpeg;
}
