/** 14000 → « 14 000 FCFA » (espace insécable fine) */
export function fcfa(amount: number) {
  const n = Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return `${n} FCFA`;
}

/** Normalise un numéro ivoirien saisi par la cliente. */
export function normalizePhoneCI(input: string) {
  const digits = input.replace(/\D/g, "");
  if (digits.startsWith("225")) return digits;
  return `225${digits}`;
}

export function isValidPhoneCI(input: string) {
  const digits = input.replace(/\D/g, "").replace(/^225/, "");
  return digits.length === 10;
}

/** Heure actuelle en ms. À appeler dans un gestionnaire d'évènement, jamais pendant le rendu. */
export function nowMs() {
  return Date.now();
}
