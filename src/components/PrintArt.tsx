import { useId } from "react";
import type { BodyType, Product } from "@/lib/catalog";

/**
 * Visuel de remplacement tant que les photos IA ne sont pas générées :
 * une silhouette habillée du motif de la tenue, plus ou moins large selon la morphologie.
 * Dès qu'une photo existe pour la morphologie, elle est affichée à la place.
 */
const WIDTH: Record<BodyType, number> = { fine: 0.86, moyenne: 1, ronde: 1.14, grande: 1.26 };

export function PrintArt({
  product,
  bodyType = "moyenne",
  className = "",
  showFigure = true,
}: {
  product: Pick<Product, "palette" | "print" | "name" | "images" | "photo">;
  bodyType?: BodyType;
  className?: string;
  showFigure?: boolean;
}) {
  const uid = useId().replace(/:/g, "");
  const photo = product.images?.[bodyType] ?? product.photo;
  if (photo) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={photo} alt={product.name} className={`h-full w-full object-cover ${className}`} />
    );
  }

  const [bg, motif, accent] = product.palette;
  const pid = `p-${uid}`;
  const sx = WIDTH[bodyType];

  return (
    <svg
      viewBox="0 0 300 400"
      preserveAspectRatio="xMidYMid slice"
      className={`h-full w-full ${className}`}
      role="img"
      aria-label={`${product.name}, motif ${product.print}`}
    >
      <defs>
        <radialGradient id={`studio-${uid}`} cx="50%" cy="35%" r="75%">
          <stop offset="0%" stopColor="#fff8f3" />
          <stop offset="70%" stopColor="#f3e2d9" />
          <stop offset="100%" stopColor="#e5cfc4" />
        </radialGradient>
        <Pattern id={pid} print={product.print} bg={bg} motif={motif} accent={accent} />
        <linearGradient id={`shade-${uid}`} x1="0" x2="1">
          <stop offset="0%" stopColor="#000" stopOpacity="0.28" />
          <stop offset="35%" stopColor="#000" stopOpacity="0" />
          <stop offset="70%" stopColor="#fff" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.25" />
        </linearGradient>
      </defs>

      {showFigure ? (
        <>
          <rect width="300" height="400" fill={`url(#studio-${uid})`} />
          <ellipse cx="150" cy="394" rx={92 * sx} ry="8" fill="#000" opacity="0.12" />
          {/* Tête & cou */}
          <path d="M141 76 h18 v22 h-18z" fill="#6b4431" />
          <ellipse cx="150" cy="58" rx="21" ry="25" fill="#6b4431" />
          <path
            d="M128 58 Q126 28 152 30 Q178 30 173 60 Q176 44 160 40 Q140 38 132 52 Z"
            fill="#1e1410"
          />
          <g transform={`translate(150 0) scale(${sx} 1) translate(-150 0)`}>
            <path
              d="M118 98 Q150 90 182 98 L198 112 Q216 172 208 238 L196 236 Q197 184 186 152 L181 190 Q232 300 240 392 L60 392 Q68 300 119 190 L114 152 Q103 184 104 236 L92 238 Q84 172 102 112 Z"
              fill={`url(#${pid})`}
            />
            <path
              d="M118 98 Q150 90 182 98 L198 112 Q216 172 208 238 L196 236 Q197 184 186 152 L181 190 Q232 300 240 392 L60 392 Q68 300 119 190 L114 152 Q103 184 104 236 L92 238 Q84 172 102 112 Z"
              fill={`url(#shade-${uid})`}
            />
            <path d="M119 190 Q150 198 181 190" stroke={accent} strokeWidth="5" fill="none" opacity="0.9" />
          </g>
          {/* Mains */}
          <circle cx={150 - 52 * sx} cy="244" r="7" fill="#6b4431" />
          <circle cx={150 + 52 * sx} cy="244" r="7" fill="#6b4431" />
        </>
      ) : (
        <rect width="300" height="400" fill={`url(#${pid})`} />
      )}
    </svg>
  );
}

function Pattern({
  id,
  print,
  bg,
  motif,
  accent,
}: {
  id: string;
  print: Product["print"];
  bg: string;
  motif: string;
  accent: string;
}) {
  if (print === "wax") {
    return (
      <pattern id={id} width="34" height="34" patternUnits="userSpaceOnUse" patternTransform="rotate(12)">
        <rect width="34" height="34" fill={bg} />
        <circle cx="17" cy="17" r="11" fill="none" stroke={motif} strokeWidth="3.5" />
        <circle cx="17" cy="17" r="4.5" fill={accent} />
        <circle cx="0" cy="0" r="3" fill={motif} />
        <circle cx="34" cy="34" r="3" fill={motif} />
      </pattern>
    );
  }
  if (print === "bogolan") {
    return (
      <pattern id={id} width="32" height="40" patternUnits="userSpaceOnUse">
        <rect width="32" height="40" fill={bg} />
        <polyline points="0,8 8,2 16,8 24,2 32,8" fill="none" stroke={motif} strokeWidth="2.5" />
        <path d="M4 18h6M14 18h6M24 18h6" stroke={motif} strokeWidth="2.5" />
        <rect x="11" y="25" width="10" height="10" fill="none" stroke={accent} strokeWidth="2" transform="rotate(45 16 30)" />
        <circle cx="16" cy="30" r="1.6" fill={motif} />
      </pattern>
    );
  }
  return (
    <pattern id={id} width="90" height="90" patternUnits="userSpaceOnUse">
      <rect width="90" height="90" fill={bg} />
      <ellipse cx="45" cy="45" rx="30" ry="24" fill={motif} opacity="0.55" />
      <ellipse cx="45" cy="45" rx="20" ry="15" fill="none" stroke={accent} strokeWidth="5" opacity="0.9" />
      <ellipse cx="45" cy="45" rx="9" ry="6" fill={bg} />
      <ellipse cx="0" cy="0" rx="16" ry="12" fill={accent} opacity="0.5" />
      <ellipse cx="90" cy="90" rx="16" ry="12" fill={accent} opacity="0.5" />
    </pattern>
  );
}
