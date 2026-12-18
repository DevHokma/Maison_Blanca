/**
 * Types et petites fonctions du catalogue.
 * Les données viennent de Supabase (`catalog-server.ts`) et arrivent aux composants
 * client par `useCatalog()` (`components/CatalogProvider.tsx`).
 */

export type Size = "S" | "M" | "L" | "XL" | "2XL" | "3XL" | "4XL";
export const SIZES: Size[] = ["S", "M", "L", "XL", "2XL", "3XL", "4XL"];

export type Category =
  | "combinaisons"
  | "robes-longues"
  | "ensembles";

export type Print = "wax" | "bogolan" | "tie-dye";

export const PRINTS: { id: Print; label: string }[] = [
  { id: "wax", label: "Wax" },
  { id: "bogolan", label: "Bogolan" },
  { id: "tie-dye", label: "Tie-dye" },
];

/** Couleurs du visuel de remplacement (tant qu'il n'y a pas de photo), selon le motif. */
export const PRINT_PALETTE: Record<Print, [string, string, string]> = {
  wax: ["#7a1e3a", "#f6e5de", "#c9a45c"],
  bogolan: ["#5b3a24", "#efe0c8", "#1f1712"],
  "tie-dye": ["#2f4d7a", "#e3ecf7", "#c9a45c"],
};

/** La base dit « robes », l'interface dit « robes-longues ». */
export const CATEGORY_TO_DB: Record<Category, string> = {
  combinaisons: "combinaisons",
  "robes-longues": "robes",
  ensembles: "ensembles",
};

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
  /** Photo d'origine prise par la vendeuse (buste, à plat) : affichée tant qu'il n'y a pas de photo IA */
  photo?: string;
  /** Slugs d'autres motifs du même modèle */
  variants?: string[];
};

/** Live en cours et prochain live, affichés sur l'accueil et le Live du jour. */
export type LiveInfo = {
  isOn: boolean;
  label: string;
  nextLive: string;
};

export type Catalog = { products: Product[]; live: LiveInfo };

export const CATEGORIES: { id: Category | "tout" | "nouveautes"; label: string }[] = [
  { id: "tout", label: "Tout" },
  { id: "combinaisons", label: "Combinaisons" },
  { id: "robes-longues", label: "Robes longues" },
  { id: "ensembles", label: "Ensembles" },
  { id: "nouveautes", label: "Nouveautés" },
];

export function findBySlug(products: Product[], slug: string) {
  return products.find((p) => p.slug === slug);
}

export function findByLiveCode(products: Product[], code: string) {
  const c = code.trim().toUpperCase().replace(/\s+/g, "");
  if (!c) return undefined;
  return products.find((p) => p.liveCode === c);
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

export function liveProducts(products: Product[]) {
  return products.filter((p) => p.inLive);
}

export function complementary(products: Product[], p: Product, count = 4) {
  return products.filter((x) => x.slug !== p.slug).slice(0, count);
}
