// Les zones et leurs frais sont en base (`delivery_zones`), réglables depuis le Studio.
// Le serveur revérifie toujours les frais au moment de la commande (fonction SQL place_order).
export type ZoneGroup = "abidjan" | "autour" | "expedition";
export type Zone = { name: string; fee: number; group: ZoneGroup };

/** Zone « ville saisie à la main » pour une expédition : son nom ne change pas. */
export const EXPEDITION = "Autre ville (expédition)";

export const ZONE_GROUPS: Record<ZoneGroup, string> = {
  abidjan: "Communes d'Abidjan",
  autour: "Autour d'Abidjan",
  expedition: "Autres villes",
};

export function deliveryFee(zones: Zone[], commune: string) {
  return zones.find((c) => c.name === commune)?.fee ?? 0;
}

/** Libellé du lieu de livraison, avec la ville saisie pour une expédition. */
export function deliveryPlace(commune: string, city?: string) {
  return commune === EXPEDITION ? `Expédition vers ${city?.trim() || "une autre ville"}` : commune;
}

export const PICKUP_LABEL = "Retrait en boutique";
