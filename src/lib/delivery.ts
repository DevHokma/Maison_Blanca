// Frais de livraison communiqués par la vendeuse (décembre 2026).
export type Zone = { name: string; fee: number; group: "abidjan" | "autour" | "expedition" };

/** Ville saisie à la main par la cliente pour une expédition. */
export const EXPEDITION = "Autre ville (expédition)";

export const ZONE_GROUPS: Record<Zone["group"], string> = {
  abidjan: "Communes d'Abidjan · 1 000 FCFA",
  autour: "Autour d'Abidjan · 2 000 FCFA",
  expedition: "Autres villes · 2 000 FCFA",
};

const ABIDJAN = ["Abobo", "Adjamé", "Attécoubé", "Cocody", "Koumassi", "Marcory", "Plateau", "Port-Bouët", "Treichville", "Yopougon"];
// À confirmer avec la vendeuse : Anyama est classée ici (2 000 F), comme Bingerville et Songon.
const AUTOUR = ["Anyama", "Azito", "Bingerville", "Grand-Bassam", "Songon"];

export const COMMUNES: Zone[] = [
  ...ABIDJAN.map((name) => ({ name, fee: 1000, group: "abidjan" as const })),
  ...AUTOUR.map((name) => ({ name, fee: 2000, group: "autour" as const })),
  { name: EXPEDITION, fee: 2000, group: "expedition" },
];

export function deliveryFee(commune: string) {
  return COMMUNES.find((c) => c.name === commune)?.fee ?? 0;
}

/** Libellé du lieu de livraison, avec la ville saisie pour une expédition. */
export function deliveryPlace(commune: string, city?: string) {
  return commune === EXPEDITION ? `Expédition vers ${city?.trim() || "une autre ville"}` : commune;
}

export const PICKUP_LABEL = "Retrait en boutique";
