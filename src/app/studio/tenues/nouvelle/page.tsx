import type { Metadata } from "next";
import { Suspense } from "react";
import { listStudioCategories } from "@/lib/studio-settings-server";
import { suggestLiveCode } from "@/lib/studio-products-server";
import { ProductForm } from "../ProductForm";

export const metadata: Metadata = { title: "Nouvelle tenue" };

export default function NewProductPage() {
  return (
    <Suspense fallback={<div className="m-4 h-[70dvh] animate-pulse rounded-2xl bg-studio-card" />}>
      <New />
    </Suspense>
  );
}

// Lit la session (cookies) : derrière le Suspense.
async function New() {
  const [categories, liveCode] = await Promise.all([listStudioCategories(), suggestLiveCode()]);
  return <ProductForm categories={categories} suggestedCode={liveCode} />;
}
