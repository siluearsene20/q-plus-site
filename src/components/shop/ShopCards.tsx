"use client";

import { useMemo, useState } from "react";
import { QLink as Link } from "@/components/layout/QLink";
import { collections, type Photo } from "@/lib/catalog";
import { PRICE_LABEL, SIZES, models, pieces as allPieces, type Piece, type PieceType } from "@/lib/pieces";
import { OrderButton } from "./Order";

/** Visuel détouré (fond ivoire, pièce entière) ou photo (cadrage plein). */
export const isCutout = (p: Photo) => p.src.includes("mockup/");

/** Image avec squelette de chargement. */
export function PieceImage({
  photo,
  className = "",
  priority = false,
  decorative = false,
}: {
  photo: Photo;
  className?: string;
  priority?: boolean;
  decorative?: boolean;
}) {
  const [loaded, setLoaded] = useState(false);
  const cut = isCutout(photo);
  return (
    <span className={`absolute inset-0 block ${cut ? "bg-ivory" : "bg-graphite"} ${loaded ? "" : "animate-pulse"}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photo.src}
        alt={decorative ? "" : photo.alt}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        ref={(el) => {
          if (el?.complete && el.naturalWidth) setLoaded(true);
        }}
        onLoad={() => setLoaded(true)}
        className={`absolute inset-0 h-full w-full transition-[opacity,transform] duration-700 ${
          cut ? "object-contain p-[9%]" : "object-cover object-top"
        } ${loaded ? "opacity-100" : "opacity-0"} ${className}`}
      />
    </span>
  );
}

export function CategoryCards({ shop }: { shop?: boolean }) {
  const H = shop ? "h1" : "h2";
  return (
    <section
      aria-labelledby="categories-title"
      className={`relative z-10 bg-noir px-[var(--gutter)] pb-6 text-ivory ${shop ? "pt-28 md:pt-36" : "pt-20 md:pt-28"}`}
    >
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="label text-gold">{shop ? "Q+ · Elevate your style" : "La boutique"}</p>
          <H id="categories-title" className="display mt-4 text-[clamp(2.4rem,5vw,4.2rem)]">
            {shop ? (
              <>
                La <em className="text-champagne">boutique</em>
              </>
            ) : (
              <>
                Nos <em className="text-champagne">catégories</em>
              </>
            )}
          </H>
          {shop && (
            <p className="mt-4 max-w-md text-[0.95rem] leading-relaxed text-ivory/70">
              Choisissez une catégorie, ouvrez une fiche pour découvrir la pièce, puis envoyez votre demande de commande.
            </p>
          )}
        </div>
        {!shop && (
          <Link href="/collections" className="link-couture label text-champagne">
            Toute la boutique
          </Link>
        )}
      </div>

      <ul className="mt-10 grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
        {collections.map((c) => {
          const img = c.packshots[0] ?? c.cover;
          const soon = c.packshots.length === 0;
          const n = allPieces.filter((p) => models[p.model].collection === c.slug && !p.upcoming).length;
          return (
            <li key={c.slug}>
              <Link
                href={`/collections/${c.slug}`}
                className="group relative block aspect-[4/5] overflow-hidden border border-gold/25 bg-graphite transition-colors duration-500 hover:border-champagne focus-visible:border-champagne"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img.src}
                  alt=""
                  loading="lazy"
                  className={`absolute inset-0 h-full w-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.04] ${soon ? "opacity-60" : ""}`}
                />
                <span className="absolute inset-0 bg-gradient-to-t from-noir via-noir/20 to-transparent" aria-hidden />
                <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 md:p-6">
                  <span>
                    <span className="label block text-gold">
                      {c.index} · {soon ? "Bientôt" : `${n} ${n > 1 ? "pièces" : "pièce"}`}
                    </span>
                    <span className="display mt-1 block text-[1.7rem] leading-none md:text-4xl">{c.title}</span>
                  </span>
                  <span aria-hidden className="label shrink-0 text-champagne transition-transform duration-500 group-hover:translate-x-1">
                    →
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function PieceCard({ piece, priority }: { piece: Piece; priority?: boolean }) {
  const model = models[piece.model];
  const [front, back] = piece.gallery;
  const href = `/produits/${piece.slug}`;
  return (
    <article className="group flex h-full flex-col" aria-labelledby={`t-${piece.slug}`}>
      <Link href={href} className="relative block aspect-[4/5] overflow-hidden" tabIndex={-1} aria-hidden>
        <PieceImage photo={front} priority={priority} decorative className={back ? "group-hover:opacity-0" : "group-hover:scale-[1.03]"} />
        {back && (
          <span className="absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100">
            <PieceImage photo={back} decorative />
          </span>
        )}
        <span className="label absolute left-3 top-3 bg-noir/90 px-2 py-1 text-[0.62rem] text-champagne">
          {piece.upcoming ? "Bientôt" : model.type}
        </span>
      </Link>

      <div className="flex flex-1 flex-col pt-5">
        <div className="flex items-baseline justify-between gap-4">
          <h3 id={`t-${piece.slug}`} className="display text-[1.65rem] leading-tight">
            <Link href={href} className="hover:text-champagne focus-visible:text-champagne">
              {model.name}
            </Link>
          </h3>
          <p className="label shrink-0 text-champagne">{PRICE_LABEL}</p>
        </div>
        <p className="mt-2 flex items-center gap-2 text-[0.95rem] text-ivory/85">
          <span className="inline-block h-3 w-3 shrink-0 rounded-full border border-ivory/30" style={{ background: piece.hex }} aria-hidden />
          {piece.color}
        </p>
        <p className="mt-1 text-sm text-ivory/60">{piece.highlight}</p>

        <div className="mt-auto grid grid-cols-[1.4fr_1fr] gap-2 pt-6">
          <Link href={href} className="label bg-gold px-3 py-3.5 text-center text-noir transition-colors hover:bg-champagne">
            Voir le produit
          </Link>
          <OrderButton
            piece={piece}
            className="label border border-ivory/30 px-3 py-3.5 text-ivory/90 transition-colors hover:border-champagne hover:text-champagne"
          />
        </div>
      </div>
    </article>
  );
}

type Sort = "nouveaute" | "couleur" | "disponibilite";

/** Grille de pièces avec filtres (type, couleur, taille), tri et nombre de résultats. */
export function PieceGrid({
  pieces = allPieces,
  title = "Les pièces",
  eyebrow = "Commander",
  showType = true,
}: {
  pieces?: Piece[];
  title?: string;
  eyebrow?: string;
  showType?: boolean;
}) {
  const [type, setType] = useState<PieceType | null>(null);
  const [color, setColor] = useState<string | null>(null);
  const [size, setSize] = useState<string | null>(null);
  const [sort, setSort] = useState<Sort>("nouveaute");
  const [showFilters, setShowFilters] = useState(false);

  const types = useMemo(() => [...new Set(pieces.map((p) => models[p.model].type))], [pieces]);
  const colors = useMemo(() => [...new Map(pieces.filter((p) => !p.upcoming).map((p) => [p.color, p.hex])).entries()], [pieces]);

  const list = useMemo(() => {
    const l = pieces.filter(
      (p) =>
        (!type || models[p.model].type === type) &&
        (!color || p.color === color) &&
        // la grille de tailles est commune ; une pièce à venir n'a pas encore de taille
        (!size || !p.upcoming),
    );
    const by: Record<Sort, (a: Piece, b: Piece) => number> = {
      nouveaute: (a, b) => b.added - a.added,
      couleur: (a, b) => a.color.localeCompare(b.color, "fr"),
      disponibilite: (a, b) => Number(!!a.upcoming) - Number(!!b.upcoming) || b.added - a.added,
    };
    return [...l].sort(by[sort]);
  }, [pieces, type, color, size, sort]);

  const active = type || color || size;
  const reset = () => {
    setType(null);
    setColor(null);
    setSize(null);
  };
  const chip = (on: boolean) =>
    `label min-h-11 border px-4 py-2 transition-colors ${on ? "border-gold bg-gold text-noir" : "border-ivory/20 text-ivory/80 hover:border-champagne"}`;
  const legend = "label mb-2 w-full text-ivory/50 md:float-left md:mb-0 md:mr-4 md:w-20 md:pt-3.5";

  return (
    <section aria-labelledby="pieces-title" className="relative z-10 bg-noir px-[var(--gutter)] pb-24 pt-16 text-ivory md:pb-32">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-gold/30 pb-6">
        <div>
          <p className="label text-gold">{eyebrow}</p>
          <h2 id="pieces-title" className="display mt-4 text-[clamp(2.4rem,5vw,4.2rem)]">
            {title}
          </h2>
        </div>
        <label className="label flex items-center gap-3 text-ivory/70">
          Trier
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            className="min-h-11 border border-ivory/25 bg-noir px-3 py-2 text-ivory focus:border-champagne"
          >
            <option value="nouveaute">Nouveautés</option>
            <option value="couleur">Couleur</option>
            <option value="disponibilite">Disponibilité</option>
          </select>
        </label>
      </div>

      <button
        type="button"
        aria-expanded={showFilters}
        aria-controls="filtres"
        onClick={() => setShowFilters((v) => !v)}
        className="label mt-6 flex min-h-12 w-full items-center justify-between border border-ivory/25 px-4 text-ivory md:hidden"
      >
        Filtres{active ? " · actifs" : ""} <span aria-hidden>{showFilters ? "−" : "+"}</span>
      </button>
      <div id="filtres" className={`mt-6 space-y-4 ${showFilters ? "" : "hidden md:block"}`} role="group" aria-label="Filtres">
        {showType && types.length > 1 && (
          <fieldset className="flex flex-wrap items-center gap-2">
            <legend className={legend}>Type</legend>
            <button type="button" aria-pressed={!type} onClick={() => setType(null)} className={chip(!type)}>
              Tout
            </button>
            {types.map((t) => (
              <button key={t} type="button" aria-pressed={type === t} onClick={() => setType(type === t ? null : t)} className={chip(type === t)}>
                {t}s
              </button>
            ))}
          </fieldset>
        )}
        {colors.length > 1 && (
          <fieldset className="flex flex-wrap items-center gap-2">
            <legend className={legend}>Couleur</legend>
            {colors.map(([c, hex]) => (
              <button
                key={c}
                type="button"
                aria-pressed={color === c}
                onClick={() => setColor(color === c ? null : c)}
                className={`${chip(color === c)} flex items-center gap-2`}
              >
                <span className="inline-block h-3 w-3 rounded-full border border-ivory/40" style={{ background: hex }} aria-hidden />
                {c}
              </button>
            ))}
          </fieldset>
        )}
        <fieldset className="flex flex-wrap items-center gap-2">
          <legend className={legend}>Taille</legend>
          {SIZES.map((s) => (
            <button key={s} type="button" aria-pressed={size === s} onClick={() => setSize(size === s ? null : s)} className={`${chip(size === s)} min-w-12`}>
              {s}
            </button>
          ))}
        </fieldset>
        <div className="flex min-h-11 items-center justify-between gap-4 pt-2">
          <p className="label hidden text-ivory/60 md:block" aria-live="polite">
            {list.length} {list.length > 1 ? "résultats" : "résultat"}
          </p>
          {active && (
            <button type="button" onClick={reset} className="label min-h-11 text-champagne underline-offset-4 hover:underline">
              Effacer les filtres
            </button>
          )}
        </div>
      </div>

      <p className="label mt-4 text-ivory/60 md:hidden">
        {list.length} {list.length > 1 ? "résultats" : "résultat"}
      </p>
      {list.length ? (
        <ul className="mt-10 grid grid-cols-1 gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((p, i) => (
            <li key={p.slug}>
              <PieceCard piece={p} priority={i < 3} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mx-auto max-w-md py-24 text-center">
          <div className="rule-diamond mx-auto max-w-[10rem] text-gold/60">
            <i />
          </div>
          <p className="lede mt-8">Aucune pièce ne correspond à ces filtres.</p>
          <button type="button" onClick={reset} className="label mt-6 border border-gold px-5 py-3 text-champagne hover:bg-gold hover:text-noir">
            Voir toutes les pièces
          </button>
        </div>
      )}
    </section>
  );
}

/** Sélection courte pour l'accueil : les dernières pièces, sans filtres. */
export function FeaturedPieces() {
  const list = [...allPieces].filter((p) => !p.upcoming).sort((a, b) => b.added - a.added).slice(0, 6);
  return (
    <section id="pieces" aria-labelledby="featured-title" className="relative z-10 scroll-mt-20 bg-noir px-[var(--gutter)] pb-24 pt-16 text-ivory md:pb-32">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-gold/30 pb-6">
        <div>
          <p className="label text-gold">Les pièces</p>
          <h2 id="featured-title" className="display mt-4 text-[clamp(2.4rem,5vw,4.2rem)]">
            Choisir, <em className="text-champagne">commander</em>
          </h2>
        </div>
        <Link href="/collections" className="link-couture label text-champagne">
          Voir toute la boutique
        </Link>
      </div>
      <ul className="mt-10 grid grid-cols-1 gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((p) => (
          <li key={p.slug}>
            <PieceCard piece={p} />
          </li>
        ))}
      </ul>
    </section>
  );
}
