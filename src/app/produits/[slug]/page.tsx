import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { brand } from "@/lib/brand";
import { fullName, getPiece, models, pieces } from "@/lib/pieces";
import { ProductView } from "@/components/shop/ProductView";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return pieces.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = getPiece((await params).slug);
  if (!p) return {};
  const m = models[p.model];
  const title = p.upcoming ? m.name : `${m.name} ${p.color}`;
  return {
    title,
    description: `${title} — ${m.story}`,
    alternates: { canonical: `/produits/${p.slug}` },
    openGraph: { title: `${title} — Q+`, images: [{ url: p.gallery[0].src, alt: p.gallery[0].alt }] },
  };
}

export default async function ProductPage({ params }: Params) {
  const p = getPiece((await params).slug);
  if (!p) notFound();
  const m = models[p.model];
  // Pas d'« offer » : aucun prix n'a été communiqué (on n'en invente pas).
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: fullName(p),
    brand: { "@type": "Brand", name: brand.name },
    category: m.type,
    color: p.upcoming ? undefined : p.color,
    description: m.story,
    image: p.gallery.map((g) => `${brand.siteUrl}${g.src.startsWith("/") ? "" : "/"}${g.src}`),
    url: `${brand.siteUrl}/produits/${p.slug}`,
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ProductView slug={p.slug} />
    </>
  );
}
