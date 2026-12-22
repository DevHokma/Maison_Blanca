import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { SHOP_NAME, SITE_URL } from "@/lib/shop-info";

/** Aperçus de liens (WhatsApp, TikTok, Facebook…) : 1200 × 630, aux couleurs de Maison Blanca. */
export const OG_SIZE = { width: 1200, height: 630 };

const WINE = "#5c0325";
const GOLD = "#c9a45c";
const IVORY = "#fff8f6";

export async function ogFonts() {
  const dir = join(process.cwd(), "src/assets/fonts");
  const [serif, sans] = await Promise.all([
    readFile(join(dir, "PlayfairDisplay-Bold.ttf")),
    readFile(join(dir, "Raleway-SemiBold.ttf")),
  ]);
  return [
    { name: "Playfair", data: serif, weight: 700 as const, style: "normal" as const },
    { name: "Raleway", data: sans, weight: 600 as const, style: "normal" as const },
  ];
}

/**
 * Photo de la tenue en PNG (le générateur d'aperçus ne lit pas le WebP envoyé par le Studio).
 * Renvoie null si la photo est absente ou illisible : on affiche alors le motif.
 */
export async function photoAsPng(url: string | undefined, width: number, height: number) {
  if (!url) return null;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return null;
    const png = await sharp(Buffer.from(await res.arrayBuffer()))
      .resize(width, height, { fit: "cover", position: "attention" })
      .png()
      .toBuffer();
    return `data:image/png;base64,${png.toString("base64")}`;
  } catch {
    return null;
  }
}

/** Motif wax (cercles concentriques) aux couleurs de la tenue, en SVG. */
export function waxPattern([bg, motif, accent]: [string, string, string], width: number, height: number) {
  const cells: string[] = [];
  for (let y = 0; y < height + 90; y += 90) {
    for (let x = 0; x < width + 90; x += 90) {
      const ox = (y / 90) % 2 ? 45 : 0;
      cells.push(
        `<circle cx="${x + ox}" cy="${y}" r="38" fill="${motif}"/><circle cx="${x + ox}" cy="${y}" r="26" fill="${bg}"/><circle cx="${x + ox}" cy="${y}" r="12" fill="${accent}"/>`,
      );
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="${bg}"/>${cells.join("")}</svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

/** Mise en page commune : visuel à gauche, marque et texte à droite. */
export function OgCard({
  visual,
  kicker,
  title,
  subtitle,
  badge,
}: {
  visual: string;
  kicker: string;
  title: string;
  subtitle: string;
  badge?: string;
}) {
  const host = SITE_URL.replace(/^https?:\/\//, "");
  return (
    <div style={{ display: "flex", width: "100%", height: "100%", background: IVORY, fontFamily: "Raleway" }}>
      <div style={{ display: "flex", width: 470, height: "100%", position: "relative" }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- rendu d'image côté serveur */}
        <img src={visual} width={470} height={630} alt="" style={{ objectFit: "cover" }} />
        {badge && (
          <div
            style={{
              position: "absolute",
              left: 28,
              bottom: 28,
              display: "flex",
              padding: "10px 20px",
              borderRadius: 999,
              background: "rgba(25,18,14,0.8)",
              color: "#fff",
              fontSize: 26,
              letterSpacing: 2,
            }}
          >
            {badge}
          </div>
        )}
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          flex: 1,
          padding: "56px 64px",
          background: `linear-gradient(160deg, ${IVORY} 0%, #fbeae3 100%)`,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 22, letterSpacing: 12, color: GOLD }}>MAISON</div>
          <div style={{ fontFamily: "Playfair", fontSize: 64, letterSpacing: 6, color: WINE, lineHeight: 1 }}>BLANCA</div>
          <div style={{ display: "flex", width: 90, height: 3, background: GOLD, marginTop: 18 }} />
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 24, color: "#a33d17", letterSpacing: 3, textTransform: "uppercase" }}>{kicker}</div>
          <div style={{ fontFamily: "Playfair", fontSize: title.length > 26 ? 52 : 62, color: "#221a16", lineHeight: 1.1, marginTop: 10 }}>
            {title}
          </div>
          <div style={{ fontSize: 34, color: WINE, marginTop: 18 }}>{subtitle}</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, color: "#554245" }}>
          <span>Commande sur WhatsApp</span>
          <span>{host}</span>
        </div>
      </div>
    </div>
  );
}

export const OG_ALT = `${SHOP_NAME} : tenues en wax, bogolan et tie-dye, du S au 4XL`;
