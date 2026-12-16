import { notFound } from "next/navigation";
import { PRODUCTS, getProduct } from "@/lib/catalog";
import { fcfa } from "@/lib/format";
import { ProductView } from "./ProductView";

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: PageProps<"/produit/[slug]">) {
  const { slug } = await props.params;
  const p = getProduct(slug);
  if (!p) return {};
  return {
    title: p.name,
    description: `${p.name} · ${fcfa(p.price)} · ${p.fabric}. Code live ${p.liveCode}.`,
  };
}

export default async function Page(props: PageProps<"/produit/[slug]">) {
  const { slug } = await props.params;
  const product = getProduct(slug);
  if (!product) notFound();
  return <ProductView slug={product.slug} />;
}
