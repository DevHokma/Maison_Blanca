import { BLANCA_PATH, BLANCA_WIDTH, MAISON_PATH, MAISON_WIDTH } from "./brand-paths";

const WINE = "#6b0f2e";
const GOLD = "#c9a45c";

/**
 * Monogramme : un « B » fait d'une barre et de deux « yeux » de wax
 * (cercles concentriques, le motif des tissus de la marque). Repère 100 × 120.
 */
export function MarkShapes({ fill = WINE, ring = "#fff", dot = GOLD }: { fill?: string; ring?: string; dot?: string }) {
  return (
    <>
      <rect x="6" y="6" width="26" height="108" rx="3" fill={fill} />
      <rect x="28" y="28" width="24" height="64" fill={fill} />
      <circle cx="52" cy="34" r="28" fill={fill} />
      <circle cx="56" cy="83" r="31" fill={fill} />
      <circle cx="52" cy="34" r="16" fill="none" stroke={ring} strokeWidth="5" />
      <circle cx="52" cy="34" r="6" fill={dot} />
      <circle cx="56" cy="83" r="18" fill="none" stroke={ring} strokeWidth="5" />
      <circle cx="56" cy="83" r="7" fill={dot} />
    </>
  );
}

type Tone = "ink" | "light";

/** Le monogramme seul (icônes, chargement, sac). */
export function BrandMark({ className, tone = "ink", title }: { className?: string; tone?: Tone; title?: string }) {
  return (
    <svg viewBox="0 0 100 120" className={className} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      {tone === "light" ? <MarkShapes fill="#fff" ring={WINE} /> : <MarkShapes />}
    </svg>
  );
}

/**
 * Logo complet.
 * - `horizontal` : monogramme à gauche, « Maison » au-dessus de BLANCA (en-têtes).
 * - `stacked` : monogramme au-dessus, centré (ouverture, pages d'erreur).
 */
export function BrandLogo({
  variant = "horizontal",
  tone = "ink",
  className,
}: {
  variant?: "horizontal" | "stacked";
  tone?: Tone;
  className?: string;
}) {
  const ink = tone === "light" ? "#fff" : "#1b1612";
  const muted = tone === "light" ? "rgba(255,255,255,0.72)" : "#6f6862";
  const mark = tone === "light" ? <MarkShapes fill="#fff" ring={WINE} /> : <MarkShapes />;

  if (variant === "stacked") {
    const s = 1.3;
    const m = 0.36;
    return (
      <svg viewBox={`0 0 ${BLANCA_WIDTH} 300`} className={className} role="img" aria-label="Maison Blanca">
        <g transform={`translate(${(BLANCA_WIDTH - 100 * s) / 2} 0) scale(${s})`}>{mark}</g>
        <path d={MAISON_PATH} fill={muted} transform={`translate(${(BLANCA_WIDTH - MAISON_WIDTH * m) / 2} 200) scale(${m})`} />
        <path d={BLANCA_PATH} fill={ink} transform="translate(0 296)" />
      </svg>
    );
  }

  return (
    <svg viewBox={`0 0 ${124 + BLANCA_WIDTH} 120`} className={className} role="img" aria-label="Maison Blanca">
      {mark}
      <path d={MAISON_PATH} fill={muted} transform="translate(126 32) scale(0.34)" />
      <path d={BLANCA_PATH} fill={ink} transform="translate(124 114)" />
    </svg>
  );
}
