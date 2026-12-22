import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { SHOP_NAME, SITE_URL } from "@/lib/shop-info";
import { BLANCA_PATH, MAISON_PATH } from "@/components/brand-paths";

/** Aperçus de liens (WhatsApp, TikTok, Facebook…) : 1200 × 630, aux couleurs de Maison Blanca. */
export const OG_SIZE = { width: 1200, height: 630 };

const INK = "#1b1612";
const MUTED = "#6f6862";
const WINE = "#6b0f2e";

/** Logo horizontal (monogramme + Maison BLANCA) en SVG, pour le générateur d'aperçus. */
const LOGO = `data:image/svg+xml;base64,${Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 673 120"><g fill="${WINE}"><rect x="6" y="6" width="26" height="108" rx="3"/><rect x="28" y="28" width="24" height="64"/><circle cx="52" cy="34" r="28"/><circle cx="56" cy="83" r="31"/></g><g fill="none" stroke="#fff" stroke-width="5"><circle cx="52" cy="34" r="16"/><circle cx="56" cy="83" r="18"/></g><g fill="#c9a45c"><circle cx="52" cy="34" r="6"/><circle cx="56" cy="83" r="7"/></g><path d="${MAISON_PATH}" fill="${MUTED}" transform="translate(126 32) scale(0.34)"/><path d="${BLANCA_PATH}" fill="${INK}" transform="translate(124 114)"/></svg>`,
).toString("base64")}`;

export async function ogFonts() {
  const dir = join(process.cwd(), "src/assets/fonts");
  const [wide, text] = await Promise.all([
    readFile(join(dir, "Archivo-ExpandedExtraBold.woff")),
    readFile(join(dir, "Archivo-Medium.woff")),
  ]);
  return [
    { name: "ArchivoWide", data: wide, weight: 800 as const, style: "normal" as const },
    { name: "Archivo", data: text, weight: 500 as const, style: "normal" as const },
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
    <div style={{ display: "flex", width: "100%", height: "100%", background: "#ffffff", fontFamily: "Archivo", color: INK }}>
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
              background: "#ffffff",
              color: INK,
              fontSize: 26,
            }}
          >
            {badge}
          </div>
        )}
      </div>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1, padding: "56px 64px" }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- rendu d'image côté serveur */}
        <img src={LOGO} width={404} height={72} alt="" />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 26, color: WINE }}>{kicker}</div>
          <div style={{ fontFamily: "ArchivoWide", fontSize: title.length > 22 ? 50 : 60, lineHeight: 1.05, marginTop: 12, letterSpacing: -1 }}>
            {title}
          </div>
          <div style={{ fontSize: 32, color: MUTED, marginTop: 20 }}>{subtitle}</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, color: MUTED }}>
          <span>Commande sur WhatsApp</span>
          <span>{host}</span>
        </div>
      </div>
    </div>
  );
}

export const OG_ALT = `${SHOP_NAME} : tenues en wax, bogolan et tie-dye, du S au 4XL`;
