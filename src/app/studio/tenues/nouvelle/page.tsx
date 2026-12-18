import type { Metadata } from "next";
import { ProductForm } from "../ProductForm";

export const metadata: Metadata = { title: "Nouvelle tenue" };

// Formulaire vide : la vendeuse est vérifiée par le proxy, puis par l'action d'enregistrement.
export default function NewProductPage() {
  return <ProductForm />;
}
