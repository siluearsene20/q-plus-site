import type { Metadata } from "next";
import Image from "next/image";
import { QLink as Link } from "@/components/layout/QLink";
import { notFound } from "next/navigation";
import { collections, getCollection } from "@/lib/catalog";
import { fullName, models, pieces } from "@/lib/pieces";
import { brand } from "@/lib/brand";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { PieceGrid } from "@/components/shop/ShopCards";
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
  const list = pieces.filter((p) => models[p.model].collection === c.slug);
  const others = collections.filter((x) => x.slug !== c.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${c.title} — ${brand.name}`,
    url: `${brand.siteUrl}/collections/${c.slug}`,
    hasPart: list.map((p) => ({ "@type": "Product", name: fullName(p), url: `${brand.siteUrl}/produits/${p.slug}`, brand: { "@type": "Brand", name: brand.name } })),
  };

  return (
    <div className="bg-noir text-ivory">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Hero compact : histoire + caractéristiques, les pièces suivent tout de suite */}
      <header className="grid gap-8 px-[var(--gutter)] pb-6 pt-24 md:grid-cols-12 md:pt-32">
        <div className="md:col-span-7 lg:col-span-6">
          <Breadcrumb
            items={[
              { href: "/", label: "Accueil" },
              { href: "/collections", label: "Boutique" },
              { label: c.title },
            ]}
          />
          <p className="label mt-8 text-gold">Collection {c.index}</p>
          <h1 className="display mt-3 text-[clamp(3rem,8vw,6.5rem)] leading-[0.95]">{c.title}</h1>
          <p className="lede mt-5 max-w-md text-ivory/80">{c.intent}</p>
          <ul className="mt-6 flex max-w-xl flex-wrap gap-x-6 gap-y-2 border-t border-gold/35 pt-5">
            {c.details.map((d) => (
              <li key={d} className="label flex items-center gap-2 text-ivory/80">
                <span aria-hidden="true" className="h-1.5 w-1.5 rotate-45 bg-gold" />
                {d}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative hidden aspect-[16/10] overflow-hidden md:col-span-5 md:block lg:col-span-6">
          <Image src={c.cover.src} alt={c.cover.alt} fill priority sizes="(min-width:768px) 45vw, 100vw" className="object-cover object-[50%_25%]" />
          {c.coverIsRender && <span className="label absolute bottom-4 right-4 bg-noir/70 px-2 py-1 text-ivory/70">Photos à venir</span>}
        </div>
      </header>

      {/* Accès permanent aux autres collections */}
      <nav aria-label="Autres collections" className="sticky top-16 z-30 border-y border-gold/20 bg-noir/90 px-[var(--gutter)] backdrop-blur md:top-20">
        <ul className="flex gap-6 overflow-x-auto py-3">
          <li>
            <Link href="/collections" className="label inline-flex min-h-11 items-center whitespace-nowrap text-ivory/70 hover:text-champagne">
              Toute la boutique
            </Link>
          </li>
          {collections.map((x) => (
            <li key={x.slug}>
              <Link
                href={`/collections/${x.slug}`}
                aria-current={x.slug === c.slug ? "page" : undefined}
                className={`label inline-flex min-h-11 items-center whitespace-nowrap ${x.slug === c.slug ? "text-champagne" : "text-ivory/70 hover:text-champagne"}`}
              >
                {x.title}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <PieceGrid pieces={list} title={`Les ${c.title.toLowerCase()}`} eyebrow={`${list.length} ${list.length > 1 ? "pièces" : "pièce"} à découvrir`} showType={false} />

      {STUDIO[c.slug] && <ColorStudio initial={STUDIO[c.slug]} />}

      {c.lookbook.length > 1 && (
        <section aria-label={`Lookbook ${c.title}`} className={`grid gap-px bg-gold/40 ${c.lookbook.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3"}`}>
          {c.lookbook.map((p) => (
            <figure key={p.src} className="relative aspect-[4/5] bg-noir">
              <Image src={p.src} alt={p.alt} fill sizes="(min-width:768px) 33vw, 100vw" className="object-cover" loading="lazy" />
            </figure>
          ))}
        </section>
      )}

      {/* Appel à l'action final */}
      <section aria-labelledby="suite" className="border-t border-gold/25 px-[var(--gutter)] py-20 text-center md:py-28">
        <div className="rule-diamond mx-auto max-w-[10rem] text-gold/60">
          <i />
        </div>
        <h2 id="suite" className="display mx-auto mt-8 max-w-2xl text-[clamp(2.2rem,4.5vw,3.6rem)]">
          Poursuivre <em className="text-champagne">la visite</em>
        </h2>
        <ul className="mx-auto mt-10 flex max-w-3xl flex-wrap justify-center gap-3">
          {others.map((x) => (
            <li key={x.slug}>
              <Link href={`/collections/${x.slug}`} className="label inline-flex min-h-12 items-center border border-ivory/25 px-6 text-ivory/85 hover:border-champagne hover:text-champagne">
                {x.title}
              </Link>
            </li>
          ))}
          <li>
            <Link href="/collections" className="label inline-flex min-h-12 items-center bg-gold px-6 text-noir hover:bg-champagne">
              Toute la boutique
            </Link>
          </li>
        </ul>
      </section>
    </div>
  );
}
