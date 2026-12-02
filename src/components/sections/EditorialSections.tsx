import Image from "next/image";
import { QLink as Link } from "@/components/layout/QLink";
import { collections, shoot } from "@/lib/catalog";
import { brand } from "@/lib/brand";
import { asset } from "@/lib/asset";

/** Chapitre 10 — Les collections : trois colonnes séparées par des filets dorés. */
export function CollectionShowcase() {
  return (
    <section aria-labelledby="collections-title" className="relative z-10 bg-ivory text-ink">
      <div className="px-[var(--gutter)] pb-10 pt-28 md:pt-36">
        <div className="grid gap-8 md:grid-cols-12">
          <p className="label text-bronze md:col-span-3">10 — Les collections</p>
          <h2 id="collections-title" className="display text-[clamp(2.8rem,7vw,6.5rem)] md:col-span-9">
            Quatre pièces, <em className="text-bronze">une même exigence</em>.
          </h2>
        </div>
      </div>
      <ul className="grid border-y border-gold/50 md:grid-cols-2 xl:grid-cols-4">
        {collections.map((c, i) => (
          <li key={c.slug} className={`group relative border-gold/50 ${i > 0 ? "border-t xl:border-l xl:border-t-0" : ""} ${i % 2 ? "md:border-l" : ""} ${i < 2 ? "md:border-t-0" : ""}`}>
            <Link href={`/collections/${c.slug}`} className="block focus-visible:outline-offset-[-6px]">
              <div className="relative aspect-[4/5] overflow-hidden bg-noir">
                <Image
                  src={c.cover.src}
                  alt={c.cover.alt}
                  fill
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="object-cover object-top transition-transform duration-[1400ms] ease-[var(--ease-couture)] group-hover:scale-[1.04]"
                />
                <span className="label absolute left-5 top-5 text-champagne/80">{c.index}</span>
                {c.coverIsRender && <span className="label absolute bottom-5 right-5 text-ivory/60">Photos à venir</span>}
              </div>
              <div className="flex items-end justify-between gap-6 px-[var(--gutter)] py-8 md:px-8">
                <div>
                  <h3 className="display text-[clamp(2.2rem,3.6vw,3.4rem)]">{c.title}</h3>
                  <p className="mt-2 max-w-xs text-sm text-ink/65">{c.intent}</p>
                </div>
                <span className="link-couture label shrink-0 text-ink">Découvrir</span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Le vestiaire : les photos du shooting, en composition éditoriale asymétrique. */
export function LookbookSection() {
  const { poloNoir, chemiseRayeeCol, chemiseTurquoise, poloVert, chemiseRayee } = shoot;
  return (
    <section aria-labelledby="lookbook-title" className="relative z-10 bg-noir px-[var(--gutter)] py-28 md:py-40">
      <div className="grid gap-6 md:grid-cols-12 md:gap-8">
        <div className="md:col-span-4 md:pt-24">
          <p className="label text-gold">Le vestiaire</p>
          <h2 id="lookbook-title" className="display mt-6 text-[clamp(2.8rem,6vw,5.5rem)]">
            Porté, <em className="text-champagne">vécu</em>.
          </h2>
          <p className="mt-6 max-w-xs text-sm leading-relaxed text-ivory/65">
            Polos piqués noir et vert forêt, chemises col mao rayée et turquoise.
          </p>
        </div>
        <figure className="md:col-span-5 md:col-start-6">
          <Image src={chemiseRayeeCol.src} alt={chemiseRayeeCol.alt} width={1024} height={1280} sizes="(min-width:768px) 42vw, 100vw" className="h-auto w-full" />
          <figcaption className="label mt-3 text-ivory/60">Le col mao</figcaption>
        </figure>
        <figure className="md:col-span-2 md:col-start-11 md:mt-64">
          <Image src={poloVert.src} alt={poloVert.alt} width={1024} height={1280} sizes="(min-width:768px) 17vw, 100vw" className="h-auto w-full" />
          <figcaption className="label mt-3 text-ivory/60">Vert forêt</figcaption>
        </figure>
        <figure className="md:col-span-3 md:-mt-24">
          <Image src={poloNoir.src} alt={poloNoir.alt} width={1024} height={1280} sizes="(min-width:768px) 25vw, 100vw" className="h-auto w-full" />
          <figcaption className="label mt-3 text-ivory/60">Le polo noir</figcaption>
        </figure>
        <figure className="md:col-span-4 md:col-start-5 md:mt-16">
          <Image src={chemiseTurquoise.src} alt={chemiseTurquoise.alt} width={1024} height={1280} sizes="(min-width:768px) 33vw, 100vw" className="h-auto w-full" />
          <figcaption className="label mt-3 text-ivory/60">Turquoise</figcaption>
        </figure>
        <figure className="md:col-span-3 md:col-start-10 md:mt-40">
          <Image src={chemiseRayee.src} alt={chemiseRayee.alt} width={1024} height={1280} sizes="(min-width:768px) 25vw, 100vw" className="h-auto w-full" />
          <figcaption className="label mt-3 text-ivory/60">Rayée bleu et blanc</figcaption>
        </figure>
      </div>
    </section>
  );
}

/** Chapitre 11 — La maison. Uniquement des informations confirmées. */
export function HouseSection() {
  return (
    <section id="maison" aria-labelledby="house-title" className="relative z-10 overflow-hidden bg-noir">
      <div className="grid gap-14 px-[var(--gutter)] py-28 md:grid-cols-12 md:py-40">
        <div className="md:col-span-5">
          <Image
            src={asset("/brand/label.webp")}
            alt="Le label tissé Q+ : un Q+ brodé or sur fond noir, avec la mention Elevate your style"
            width={646}
            height={822}
            className="h-auto w-full max-w-md"
          />
        </div>
        <div className="flex flex-col justify-center md:col-span-6 md:col-start-7">
          <p className="label text-gold">11 — La maison</p>
          <h2 id="house-title" className="display mt-6 text-[clamp(2.8rem,6vw,5.5rem)]">
            Elevate <em className="text-champagne">your style</em>
          </h2>
          <div className="rule-diamond my-10 max-w-xs">
            <i />
          </div>
          <dl className="grid gap-6 text-ivory/80 sm:grid-cols-2">
            <div>
              <dt className="label text-champagne/80">Les pièces</dt>
              <dd className="mt-2">Polos, chemises, t-shirts et tricots.</dd>
            </div>
            <div>
              <dt className="label text-champagne/80">Le style</dt>
              <dd className="mt-2">Smart casual premium, élégance contemporaine.</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="label text-champagne/80">Le fondateur</dt>
              <dd className="mt-2">{brand.founder}</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}

/** Chapitre 12 — Vers la boutique. */
export function DiscoverSection() {
  return (
    <section aria-labelledby="discover-title" className="relative z-10 bg-linen text-ink">
      <div className="mx-auto flex max-w-5xl flex-col items-center px-[var(--gutter)] py-28 text-center md:py-36">
        <p className="label text-bronze">12 — Votre style</p>
        <h2 id="discover-title" className="display mt-6 text-[clamp(2.8rem,7vw,6rem)]">
          Trouvez <em className="text-bronze">votre pièce</em>.
        </h2>
        <div className="mt-12 flex flex-wrap justify-center gap-4">
          {collections.map((c) => (
            <Link key={c.slug} href={`/collections/${c.slug}`} className="btn-gold btn-gold--ink">
              {c.title}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
