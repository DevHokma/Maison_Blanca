// Comptes Studio : téléphone ivoirien à 10 chiffres + PIN à 6 chiffres.

/** « 07 79 67 68 70 », « +225 0779676870 » → « 0779676870 » (ou null si invalide). */
export function normalizeStudioPhone(input: string) {
  let digits = input.replace(/\D/g, "");
  if (digits.length === 13 && digits.startsWith("225")) digits = digits.slice(3);
  return /^\d{10}$/.test(digits) ? digits : null;
}

/** Identifiant technique Supabase Auth : jamais utilisé pour envoyer un e-mail (domaine .invalid). */
export function studioLoginEmail(phone: string) {
  return `${phone}@studio.blanca.invalid`;
}

export const PIN_RE = /^\d{6}$/;

/** Refuse les codes trop faciles à deviner : 000000, 123456, 654321, 121212… */
export function isWeakPin(pin: string) {
  if (/^(\d)\1{5}$/.test(pin)) return true;
  if ("0123456789012345".includes(pin) || "9876543210987654".includes(pin)) return true;
  if (/^(\d\d)\1\1$/.test(pin) || /^(\d{3})\1$/.test(pin)) return true;
  return false;
}

export function formatPhone(phone: string) {
  return phone.replace(/(\d{2})(?=\d)/g, "$1 ");
}
