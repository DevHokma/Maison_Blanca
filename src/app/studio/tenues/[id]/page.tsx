import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getStudioProduct } from "@/lib/studio-products-server";
import { listStudioCategories } from "@/lib/studio-settings-server";
import { ProductForm } from "../ProductForm";
import { tryOnEnabled } from "@/lib/tryon";

export const metadata: Metadata = { title: "Modifier la tenue" };

export default function EditProductPage({ params }: PageProps<"/studio/tenues/[id]">) {
  return (
    <Suspense fallback={<div className="m-4 h-[70dvh] animate-pulse rounded-2xl bg-studio-card" />}>
      {params.then(({ id }) => (
        <Edit id={id} />
      ))}
    </Suspense>
  );
}

// Lit la session (cookies) : derrière le Suspense.
async function Edit({ id }: { id: string }) {
  const [product, categories] = await Promise.all([getStudioProduct(id), listStudioCategories()]);
  if (!product) notFound();
  return <ProductForm product={product} categories={categories} tryOn={tryOnEnabled()} />;
}
