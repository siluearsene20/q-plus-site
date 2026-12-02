import type { Metadata } from "next";
import { CollectionShowcase } from "@/components/sections/EditorialSections";
import { ProductGrid } from "@/components/shop/ProductGrid";
import { CollectionEmptyState } from "@/components/shop/CollectionEmptyState";
import { getProducts } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Collections",
  description: "Les collections Q+ : polos, chemises, t-shirts et tricots. Smart casual premium.",
  alternates: { canonical: "/collections" },
};

export default function CollectionsPage() {
  const products = getProducts();
  return (
    <div className="bg-ivory pt-16 text-ink md:pt-20">
      <h1 className="sr-only">Collections Q+</h1>
      <CollectionShowcase />
      {products.length ? <ProductGrid products={products} /> : <CollectionEmptyState />}
    </div>
  );
}
