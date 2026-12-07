import type { Metadata } from "next";
import { ProductGrid } from "@/components/shop/ProductGrid";
import { CategoryCards, ProductCards } from "@/components/shop/ShopCards";
import { getProducts } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Boutique",
  description: "Les collections Q+ : polos, chemises, t-shirts et tricots. Smart casual premium.",
  alternates: { canonical: "/collections" },
};

export default function CollectionsPage() {
  const products = getProducts();
  return (
    <div className="bg-noir text-ivory">
      <CategoryCards shop />
      {products.length ? <ProductGrid products={products} /> : <ProductCards shop />}
    </div>
  );
}
