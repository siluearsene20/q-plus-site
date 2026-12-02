import type { Metadata } from "next";
import Image from "next/image";
import { QLink as Link } from "@/components/layout/QLink";
import { notFound } from "next/navigation";
import { collections, getCollection, getProducts } from "@/lib/catalog";
import { ProductGrid } from "@/components/shop/ProductGrid";
import { CollectionEmptyState } from "@/components/shop/CollectionEmptyState";
import { brand } from "@/lib/brand";
import { ColorStudio } from "@/components/shop/ColorStudio";

const STUDIO: Partial<Record<string, "polo" | "chemise" | "tshirt">> = {
  polos: "polo",
  chemises: "chemise",
  "t-shirts": "tshirt",
};

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return collections.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const c = getCollection((await params).slug);
  if (!c) return {};
  return {
    title: c.title,
    description: `${c.title} Q+ — ${c.intent}`,
    alternates: { canonical: `/collections/${c.slug}` },
  };
}

export default async function CollectionPage({ params }: Params) {
  const c = getCollection((await params).slug);
  if (!c) notFound();
  const products = getProducts(c.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${c.title} — ${brand.name}`,
    url: `${brand.siteUrl}/collections/${c.slug}`,
    hasPart: products.map((p) => ({
      "@type": "Product",
      name: p.name,
      brand: { "@type": "Brand", name: brand.name },
      offers: { "@type": "Offer", price: p.price, priceCurrency: p.currency, availability: p.available ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" },
    })),
  };

  return (
    <div className="bg-ivory text-ink">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="grid bg-noir pt-16 text-ivory md:grid-cols-2 md:pt-20">
        <div className="flex flex-col justify-end px-[var(--gutter)] py-14 md:py-20">
          <nav aria-label="Fil d'Ariane" className="label mb-10 text-ivory/50">
            <Link href="/" className="hover:text-champagne">Accueil</Link> <span className="text-gold">/</span>{" "}
            <Link href="/collections" className="hover:text-champagne">Collections</Link>
          </nav>
          <p className="label text-gold">{c.index}</p>
          <h1 className="display mt-4 text-[clamp(3.5rem,10vw,9rem)]">{c.title}</h1>
          <p className="lede mt-6 max-w-md text-ivory/75">{c.intent}</p>
          <ul className="mt-10 grid max-w-md gap-3 border-t border-gold/40 pt-6">
            {c.details.map((d) => (
              <li key={d} className="label flex items-center gap-3 text-ivory/80">
                <span aria-hidden="true" className="h-1.5 w-1.5 rotate-45 bg-gold" />
                {d}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative aspect-[4/5] md:aspect-auto md:min-h-[80vh]">
          <Image src={c.cover.src} alt={c.cover.alt} fill priority sizes="(min-width:768px) 50vw, 100vw" className="object-cover object-top" />
          {c.coverIsRender && <span className="label absolute bottom-5 right-5 text-ivory/60">Photos à venir</span>}
        </div>
      </header>
      {c.packshots.length > 0 && (
        <section aria-labelledby="pieces-title" className="bg-noir px-[var(--gutter)] pb-20 pt-16 text-ivory">
          <h2 id="pieces-title" className="label text-gold">Les pièces, sans mannequin</h2>
          <div className="mt-8 grid gap-px bg-gold/40 sm:grid-cols-2">
            {c.packshots.map((p) => (
              <figure key={p.src} className="relative aspect-[4/5] bg-noir">
                <Image src={p.src} alt={p.alt} fill sizes="(min-width:640px) 50vw, 100vw" className="object-cover" />
              </figure>
            ))}
          </div>
        </section>
      )}
      {STUDIO[c.slug] && <ColorStudio initial={STUDIO[c.slug]} />}
      {c.lookbook.length > 1 && (
        <section aria-label={`Lookbook ${c.title}`} className={`grid gap-px bg-gold/40 ${c.lookbook.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3"}`}>
          {c.lookbook.map((p) => (
            <figure key={p.src} className="relative aspect-[4/5] bg-noir">
              <Image src={p.src} alt={p.alt} fill sizes="(min-width:768px) 33vw, 100vw" className="object-cover" />
            </figure>
          ))}
        </section>
      )}
      {products.length ? <ProductGrid products={products} /> : <CollectionEmptyState current={c.slug} />}
    </div>
  );
}
