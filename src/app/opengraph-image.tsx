import { ImageResponse } from "next/og";
import { getCatalog } from "@/lib/catalog-server";
import { OG_ALT, OG_SIZE, OgCard, ogFonts, photoAsPng, waxPattern } from "@/lib/og";

export const alt = OG_ALT;
export const size = OG_SIZE;
export const contentType = "image/png";

// Aperçu de la boutique : la première tenue du catalogue (photo ou motif).
export default async function Image() {
  const { products } = await getCatalog();
  const first = products[0];
  const visual =
    (await photoAsPng(first?.photo ?? first?.images?.moyenne, 470, 630)) ??
    waxPattern(first?.palette ?? ["#5c0325", "#c9a45c", "#fff8f6"], 470, 630);
  return new ImageResponse(
    <OgCard visual={visual} kicker="Vu en live sur TikTok" title="Tenues wax, bogolan et tie-dye" subtitle="Du S au 4XL · livraison à Abidjan" />,
    { ...size, fonts: await ogFonts() },
  );
}
