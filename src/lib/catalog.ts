/**
 * Catalogue de démonstration.
 * À remplacer par les données Supabase saisies dans le Studio vendeuse.
 */

export type Size = "S" | "M" | "L" | "XL" | "2XL" | "3XL" | "4XL";
export const SIZES: Size[] = ["S", "M", "L", "XL", "2XL", "3XL", "4XL"];

export type Category =
  | "combinaisons"
  | "robes-longues"
  | "ensembles";

export type Print = "wax" | "bogolan" | "tie-dye";

export type BodyType = "fine" | "moyenne" | "ronde" | "grande";

export const BODY_TYPES: { id: BodyType; label: string; model: string }[] = [
  { id: "fine", label: "Fine", model: "Awa" },
  { id: "moyenne", label: "Moyenne", model: "Fatou" },
  { id: "ronde", label: "Ronde", model: "Mariam" },
  { id: "grande", label: "Grande taille", model: "Adjoua" },
];

export type Product = {
  slug: string;
  name: string;
  price: number;
  category: Category;
  print: Print;
  liveCode: string;
  fabric: string;
  description: string;
  /** Couleurs du motif : fond, motif, accent */
  palette: [string, string, string];
  stock: Partial<Record<Size, number>>;
  uniquePiece?: boolean;
  inLive?: boolean;
  isNew?: boolean;
  /** Lien de la vidéo TikTok où la vendeuse porte la tenue */
  tiktokUrl?: string;
  /** Photos IA par morphologie (renseignées depuis le Studio) */
  images?: Partial<Record<BodyType, string>>;
  /** Slugs d'autres motifs du même modèle */
  variants?: string[];
};

export const CATEGORIES: { id: Category | "tout" | "nouveautes"; label: string }[] = [
  { id: "tout", label: "Tout" },
  { id: "combinaisons", label: "Combinaisons" },
  { id: "robes-longues", label: "Robes longues" },
  { id: "ensembles", label: "Ensembles" },
  { id: "nouveautes", label: "Nouveautés" },
];

// Lien de démonstration : chaque article aura le lien de SA vidéo.
const TIKTOK_DEMO = "https://www.tiktok.com/@blanca_collection";

export const PRODUCTS: Product[] = [
  {
    slug: "robe-maxi-wax-saphir",
    name: "Robe Maxi Wax Saphir",
    price: 14000,
    category: "robes-longues",
    print: "wax",
    liveCode: "R12",
    fabric: "Wax hollandais 100 % coton",
    description:
      "Robe longue fluide à manches bouffantes, taille marquée et décolleté en V. Se porte du bureau au mariage.",
    palette: ["#1f3a6b", "#e9d8b4", "#c9a45c"],
    stock: { S: 1, M: 2, L: 2, XL: 1, "3XL": 1 },
    inLive: true,
    isNew: true,
    tiktokUrl: TIKTOK_DEMO,
    variants: ["robe-bordeaux-imperiale", "robe-longue-soleil-or"],
  },
  {
    slug: "combinaison-bogolan-terre",
    name: "Combinaison Bogolan Terre",
    price: 15000,
    category: "combinaisons",
    print: "bogolan",
    liveCode: "R08",
    fabric: "Viscose imprimée bogolan",
    description:
      "Combinaison pantalon large, col drapé et manches ballon. Poches côté. La pièce signature BLANCA.",
    palette: ["#b4532a", "#f4e3cf", "#6b2a12"],
    stock: { XL: 1 },
    uniquePiece: true,
    inLive: true,
    tiktokUrl: TIKTOK_DEMO,
  },
  {
    slug: "ensemble-tie-dye-indigo",
    name: "Ensemble Tie-Dye Indigo",
    price: 14000,
    category: "ensembles",
    print: "tie-dye",
    liveCode: "R15",
    fabric: "Coton teint à la main",
    description:
      "Chemise oversize et pantalon palazzo assortis, teinture artisanale. Chaque pièce est légèrement différente.",
    palette: ["#21454f", "#c4552d", "#e8a25a"],
    stock: { S: 2, M: 3, L: 3, XL: 2, "2XL": 2, "3XL": 1, "4XL": 1 },
    inLive: true,
    isNew: true,
    tiktokUrl: TIKTOK_DEMO,
  },
  {
    slug: "robe-longue-soleil-or",
    name: "Robe Longue Soleil Or",
    price: 14500,
    category: "robes-longues",
    print: "wax",
    liveCode: "R04",
    fabric: "Wax brillant",
    description:
      "Robe portefeuille longue nouée à la taille. Lumineuse, parfaite pour les cérémonies.",
    palette: ["#c9a45c", "#3a2800", "#fff1d6"],
    stock: { M: 1 },
    uniquePiece: true,
    tiktokUrl: TIKTOK_DEMO,
    variants: ["robe-maxi-wax-saphir"],
  },
  {
    slug: "combinaison-emeraude",
    name: "Combinaison Émeraude",
    price: 14000,
    category: "combinaisons",
    print: "wax",
    liveCode: "R10",
    fabric: "Wax 100 % coton",
    description:
      "Combinaison cintrée à jambes larges, manches longues évasées. Confort et allure.",
    palette: ["#0f5a45", "#f2e6c9", "#c4552d"],
    stock: { L: 1, XL: 2, "2XL": 0, "3XL": 2 },
    inLive: true,
    tiktokUrl: TIKTOK_DEMO,
  },
  {
    slug: "robe-bordeaux-imperiale",
    name: "Robe Bordeaux Impériale",
    price: 14000,
    category: "robes-longues",
    print: "bogolan",
    liveCode: "R02",
    fabric: "Jersey imprimé bogolan",
    description:
      "Robe sirène drapée, encolure croisée. Elle sculpte la silhouette : « la robe qui redonne confiance ».",
    palette: ["#7a1e3a", "#f6e5de", "#221a16"],
    stock: { S: 1, M: 2, L: 2, XL: 2, "2XL": 1, "3XL": 1, "4XL": 1 },
    tiktokUrl: TIKTOK_DEMO,
    variants: ["robe-maxi-wax-saphir"],
  },
  {
    slug: "combinaison-sable-geometrique",
    name: "Combinaison Sable Géométrique",
    price: 14000,
    category: "combinaisons",
    print: "bogolan",
    liveCode: "R16",
    fabric: "Viscose imprimée",
    description:
      "Combinaison col V à manches bouffantes, ceinture intégrée. Motifs géométriques bordeaux sur fond sable.",
    palette: ["#ead6c4", "#8a2a24", "#5c0325"],
    stock: { S: 2, M: 4, L: 3, XL: 2, "2XL": 1, "3XL": 2, "4XL": 1 },
    isNew: true,
    tiktokUrl: TIKTOK_DEMO,
  },
  {
    slug: "ensemble-wax-corail",
    name: "Ensemble Wax Corail",
    price: 13500,
    category: "ensembles",
    print: "wax",
    liveCode: "R18",
    fabric: "Wax 100 % coton",
    description: "Top court noué et jupe longue fendue. Léger et coloré pour les sorties.",
    palette: ["#e36b4a", "#fff1eb", "#1e3a5f"],
    stock: { S: 1, M: 2, L: 1, XL: 1 },
    tiktokUrl: TIKTOK_DEMO,
  },
];

export const LIVE = {
  isOn: true,
  label: "Live du 15 déc.",
  nextLive: "Samedi · 20h",
};

export function getProduct(slug: string) {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function findByLiveCode(code: string) {
  const c = code.trim().toUpperCase().replace(/\s+/g, "");
  if (!c) return undefined;
  return PRODUCTS.find((p) => p.liveCode === c);
}

export function totalStock(p: Product) {
  return Object.values(p.stock).reduce((a, b) => a + (b ?? 0), 0);
}

export function stockLabel(p: Product): string | null {
  if (p.uniquePiece) return "Pièce unique";
  const t = totalStock(p);
  if (t === 0) return "Épuisée";
  if (t <= 3) return `Plus que ${t}`;
  return null;
}

export function sizeRange(p: Product) {
  const available = SIZES.filter((s) => (p.stock[s] ?? 0) > 0);
  if (available.length === 0) return "";
  if (available.length === 1) return available[0];
  return `${available[0]}–${available[available.length - 1]}`;
}

export function liveProducts() {
  return PRODUCTS.filter((p) => p.inLive);
}

export function complementary(p: Product, count = 4) {
  return PRODUCTS.filter((x) => x.slug !== p.slug).slice(0, count);
}
