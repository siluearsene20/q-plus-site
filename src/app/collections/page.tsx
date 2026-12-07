import type { Metadata } from "next";
import { CategoryCards, PieceGrid } from "@/components/shop/ShopCards";

export const metadata: Metadata = {
  title: "Boutique",
  description: "La boutique Q+ : polos, chemises, t-shirts et tricots. Smart casual premium.",
  alternates: { canonical: "/collections" },
};

export default function CollectionsPage() {
  return (
    <div className="bg-noir text-ivory">
      <CategoryCards shop />
      <PieceGrid title="Toutes les pièces" />
    </div>
  );
}
