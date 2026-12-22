import { ImageResponse } from "next/og";
import { findBySlug } from "@/lib/catalog";
import { getCatalog } from "@/lib/catalog-server";
import { fcfa } from "@/lib/format";
import { OG_ALT, OG_SIZE, OgCard, ogFonts, photoAsPng, waxPattern } from "@/lib/og";

export const alt = OG_ALT;
export const size = OG_SIZE;
export const contentType = "image/png";

export async function generateStaticParams() {
  const { products } = await getCatalog();
  return products.length ? products.map((p) => ({ slug: p.slug })) : [{ slug: "__aucune-tenue__" }];
}

// Aperçu d'une tenue quand on partage sa fiche sur WhatsApp : photo, nom, prix et code du live.
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { products } = await getCatalog();
  const p = findBySlug(products, slug);
  const visual = p
    ? ((await photoAsPng(p.photo ?? p.images?.moyenne, 470, 630)) ?? waxPattern(p.palette, 470, 630))
    : waxPattern(["#5c0325", "#c9a45c", "#fff8f6"], 470, 630);
  // Espaces fines insécables du prix → espaces simples (la police de l'aperçu n'a pas ce caractère).
  const price = p ? fcfa(p.price).replace(/[\u202f\u00a0]/g, " ") : "";
  return new ImageResponse(
    p ? (
      <OgCard visual={visual} kicker={p.fabric} title={p.name} subtitle={`${price} · du S au 4XL`} badge={`CODE ${p.liveCode}`} />
    ) : (
      <OgCard visual={visual} kicker="Maison Blanca" title="Tenue introuvable" subtitle="Découvre les autres tenues" />
    ),
    { ...size, fonts: await ogFonts() },
  );
}
