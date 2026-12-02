import type { MetadataRoute } from "next";
import { collections } from "@/lib/catalog";
import { brand } from "@/lib/brand";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${brand.siteUrl}/`, priority: 1 },
    { url: `${brand.siteUrl}/collections`, priority: 0.9 },
    ...collections.map((c) => ({ url: `${brand.siteUrl}/collections/${c.slug}`, priority: 0.8 })),
  ];
}
