import type { MetadataRoute } from "next";
import { collections } from "@/lib/catalog";
import { brand } from "@/lib/brand";
import { pieces } from "@/lib/pieces";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${brand.siteUrl}/`, priority: 1 },
    { url: `${brand.siteUrl}/collections`, priority: 0.9 },
    ...collections.map((c) => ({ url: `${brand.siteUrl}/collections/${c.slug}`, priority: 0.8 })),
    ...pieces.map((p) => ({ url: `${brand.siteUrl}/produits/${p.slug}`, priority: 0.7 })),
    ...["contact", "conditions-de-commande", "confidentialite"].map((x) => ({ url: `${brand.siteUrl}/${x}`, priority: 0.3 })),
  ];
}
