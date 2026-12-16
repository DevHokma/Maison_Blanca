/** Numéro de commande court et lisible (ex : A4821). À remplacer par la séquence Supabase. */
export function newOrderMeta() {
  return { id: `A${Math.floor(1000 + Math.random() * 9000)}`, createdAt: Date.now() };
}
