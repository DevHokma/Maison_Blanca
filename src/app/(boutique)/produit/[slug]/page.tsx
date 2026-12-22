import { notFound } from "next/navigation";
import { findBySlug } from "@/lib/catalog";
import { getCatalog } from "@/lib/catalog-server";
import { fcfa } from "@/lib/format";
import { ProductView } from "./ProductView";
import { PageTransition } from "@/components/PageTransition";

export async function generateStaticParams() {
  const { products } = await getCatalog();
  // Cache Components exige au moins un paramètre : un faux slug (→ 404) si la base est vide.
  return products.length ? products.map((p) => ({ slug: p.slug })) : [{ slug: "__aucune-tenue__" }];
}

export async function generateMetadata(props: PageProps<"/produit/[slug]">) {
  const { slug } = await props.params;
  const p = findBySlug((await getCatalog()).products, slug);
  if (!p) return {};
  return {
    title: p.name,
    description: `${p.name} · ${fcfa(p.price)} · ${p.fabric}. Code live ${p.liveCode}.`,
  };
}

export default async function Page(props: PageProps<"/produit/[slug]">) {
  const { slug } = await props.params;
  const product = findBySlug((await getCatalog()).products, slug);
  if (!product) notFound();
  return (
    <PageTransition>
      <ProductView slug={product.slug} />
    </PageTransition>
  );
}
