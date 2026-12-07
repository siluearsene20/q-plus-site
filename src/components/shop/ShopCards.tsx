"use client";

import { useEffect, useId, useRef, useState } from "react";
import { QLink as Link } from "@/components/layout/QLink";
import { brand } from "@/lib/brand";
import {
  collections,
  showcase,
  type CollectionSlug,
  type ShowcaseItem,
} from "@/lib/catalog";

/**
 * Juste après la bannière : les catégories en cartes, puis les pièces en
 * cartes avec un bouton « Commander ». Aucun prix n'a été fourni par la
 * marque : la carte affiche « Prix sur demande » et la commande part en
 * message (WhatsApp ou e-mail) vers la maison.
 */

// Tailles courantes du prêt-à-porter homme : la grille réelle reste à confirmer par la marque.
const SIZES = ["S", "M", "L", "XL", "XXL"];

export function CategoryCards({ shop }: { shop?: boolean }) {
  const H = shop ? "h1" : "h2";
  return (
    <section
      aria-labelledby="categories-title"
      className={`relative z-10 bg-noir px-[var(--gutter)] pb-6 text-ivory ${shop ? "pt-32 md:pt-40" : "pt-20 md:pt-28"}`}
    >
      <div className="flex items-end justify-between gap-6">
        <div>
          <p className="label text-gold">{shop ? "Q+ · Elevate your style" : "La boutique"}</p>
          <H id="categories-title" className="display mt-4 text-[clamp(2.2rem,4.5vw,3.8rem)]">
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
            <p className="mt-4 max-w-md text-sm leading-relaxed text-ivory/65">
              Choisissez une catégorie ou commandez directement une pièce ci-dessous.
            </p>
          )}
        </div>
        {!shop && (
          <Link
            href="/collections"
            className="label hidden border-b border-gold/60 pb-1 text-champagne hover:text-ivory md:inline"
          >
            Toutes les collections
          </Link>
        )}
      </div>

      <ul className="mt-10 grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
        {collections.map((c) => {
          const img = c.packshots[0] ?? c.cover;
          const soon = c.packshots.length === 0;
          return (
            <li key={c.slug}>
              <Link
                href={`/collections/${c.slug}`}
                className="group relative block aspect-[4/5] overflow-hidden border border-gold/25 bg-graphite transition-colors hover:border-champagne"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img.src}
                  alt=""
                  loading="lazy"
                  className={`absolute inset-0 h-full w-full transition-transform duration-700 group-hover:scale-105 ${
                    soon ? "object-cover opacity-60" : "object-cover"
                  }`}
                />
                <span
                  className="absolute inset-0 bg-gradient-to-t from-noir via-noir/10 to-transparent"
                  aria-hidden
                />
                <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 md:p-6">
                  <span>
                    <span className="label block text-gold">{c.index}</span>
                    <span className="display mt-1 block text-2xl md:text-4xl">
                      {c.title}
                    </span>
                  </span>
                  <span className="label shrink-0 text-champagne transition-transform group-hover:translate-x-1">
                    {soon ? "Bientôt" : "Découvrir →"}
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

export function ProductCards({ collection, shop }: { collection?: CollectionSlug; shop?: boolean }) {
  const [order, setOrder] = useState<ShowcaseItem | null>(null);
  const [filter, setFilter] = useState<CollectionSlug | null>(null);
  const items = collection
    ? showcase.filter((p) => p.collection === collection)
    : shop
      ? showcase.filter((p) => !filter || p.collection === filter)
      : showcase.filter((p) => !p.upcoming);
  if (!items.length && !shop) return null;
  return (
    <section
      aria-labelledby="pieces-title"
      className="relative z-10 bg-noir px-[var(--gutter)] pb-24 pt-16 text-ivory md:pb-32"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-gold/30 pb-6">
        <div>
          <p className="label text-gold">Commander</p>
          <h2
            id="pieces-title"
            className="display mt-4 text-[clamp(2.2rem,4.5vw,3.8rem)]"
          >
            Les <em className="text-champagne">pièces</em>
          </h2>
        </div>
        <p className="label text-ivory/55" aria-live="polite">
          {items.length} {items.length > 1 ? "pièces" : "pièce"}
        </p>
      </div>

      {shop && (
        <div role="group" aria-label="Filtrer par catégorie" className="mt-6 flex flex-wrap gap-2">
          {[null, ...collections.map((c) => c.slug)].map((slug) => {
            const c = collections.find((x) => x.slug === slug);
            const n = showcase.filter((p) => !slug || p.collection === slug).length;
            return (
              <button
                key={slug ?? "tout"}
                type="button"
                aria-pressed={filter === slug}
                onClick={() => setFilter(slug)}
                className={`label border px-4 py-2 transition-colors ${
                  filter === slug ? "border-gold bg-gold text-noir" : "border-ivory/20 text-ivory/75 hover:border-champagne"
                }`}
              >
                {c ? c.title : "Tout"} <span className="opacity-60">({n})</span>
              </button>
            );
          })}
        </div>
      )}

      <ul className={`mt-8 grid grid-cols-2 gap-x-3 gap-y-10 md:grid-cols-3 md:gap-x-5 ${collection ? "xl:gap-x-8" : shop ? "xl:grid-cols-4" : "xl:grid-cols-5"}`}>
        {items.map((p) => (
          <li key={p.id} className="group flex flex-col">
            <div className="relative aspect-[4/5] overflow-hidden bg-ivory">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.front.src}
                alt={p.front.alt}
                loading="lazy"
                className={`absolute inset-0 h-full w-full transition-all duration-500 ${
                  p.upcoming ? "object-cover" : "object-contain p-[8%]"
                } ${p.back ? "group-hover:opacity-0" : "group-hover:scale-105"}`}
              />
              {p.back && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={p.back.src}
                  alt=""
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-contain p-[8%] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                />
              )}
              <span className="label absolute left-3 top-3 bg-noir px-2 py-1 text-[0.6rem] text-champagne">
                {p.upcoming ? "Bientôt" : "Q+ brodé or"}
              </span>
            </div>
            <h3 className="mt-4 text-sm font-medium uppercase tracking-[0.14em]">
              {p.name} <span className="text-ivory/60">· {p.color}</span>
            </h3>
            <p className="mt-2 flex items-center gap-2 text-sm text-ivory/65">
              <span
                className="inline-block h-3 w-3 rounded-full border border-ivory/30"
                style={{ background: p.hex }}
                aria-hidden
              />
              Prix sur demande
            </p>
            <div className="mt-auto flex gap-2 pt-4">
              <button
                type="button"
                onClick={() => setOrder(p)}
                className="label flex-1 bg-gold px-3 py-3 text-noir transition-colors hover:bg-champagne"
              >
                {p.upcoming ? "Précommander" : "Commander"}
              </button>
              {!collection && !p.upcoming && (
                <Link
                  href={`/collections/${p.collection}`}
                  aria-label={`Voir la collection ${p.collection}`}
                  className="label border border-ivory/25 px-3 py-3 text-ivory/80 hover:border-champagne hover:text-champagne"
                >
                  Voir
                </Link>
              )}
            </div>
          </li>
        ))}
      </ul>

      <OrderDialog item={order} onClose={() => setOrder(null)} />
    </section>
  );
}

function OrderDialog({
  item,
  onClose,
}: {
  item: ShowcaseItem | null;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [size, setSize] = useState("M");
  const [qty, setQty] = useState(1);
  const [copied, setCopied] = useState(false);
  const titleId = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (item && !d.open) {
      setCopied(false);
      d.showModal();
    } else if (!item && d.open) d.close();
  }, [item]);

  const message = item
    ? [
        item.upcoming
          ? "Bonjour Q+, je souhaite précommander :"
          : "Bonjour Q+, je souhaite commander :",
        item.upcoming
          ? `• ${item.name}`
          : `• ${item.name}, coloris ${item.color}`,
        `• Taille : ${size}`,
        `• Quantité : ${qty}`,
        "Merci de me confirmer le prix et la disponibilité.",
      ]
        .filter(Boolean)
        .join("\n")
    : "";
  const { whatsapp, email } = brand.order;

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-auto w-[min(32rem,calc(100vw-2rem))] border border-gold/40 bg-noir p-0 text-ivory backdrop:bg-noir/80 backdrop:backdrop-blur-sm"
    >
      {item && (
        <form
          method="dialog"
          className="p-6 md:p-8"
          onSubmit={(e) => e.preventDefault()}
        >
          <div className="flex gap-5">
            <div className="h-28 w-24 shrink-0 bg-ivory">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.front.src}
                alt=""
                className={`h-full w-full ${item.upcoming ? "object-cover" : "object-contain p-2"}`}
              />
            </div>
            <div>
              <p className="label text-gold">Commande</p>
              <h3 id={titleId} className="display mt-2 text-2xl">
                {item.name}
              </h3>
              <p className="mt-1 text-sm text-ivory/70">
                {item.color} · Prix sur demande
              </p>
            </div>
          </div>

          <fieldset className="mt-6">
            <legend className="label text-champagne/80">Taille</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {SIZES.map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={size === s}
                  onClick={() => setSize(s)}
                  className={`label h-10 min-w-12 border px-3 ${size === s ? "border-champagne bg-champagne text-noir" : "border-ivory/25 hover:border-ivory/60"}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="mt-6">
            <label className="label flex flex-col gap-2 text-champagne/80">
              Quantité
              <input
                type="number"
                min={1}
                max={20}
                value={qty}
                onChange={(e) =>
                  setQty(Math.max(1, Math.min(20, Number(e.target.value) || 1)))
                }
                className="w-20 border border-ivory/25 bg-transparent px-3 py-2 text-base text-ivory"
              />
            </label>
          </div>

          <div className="mt-8 flex flex-col gap-3">
            {whatsapp && (
              <a
                href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="label bg-gold px-4 py-3 text-center text-noir hover:bg-champagne"
              >
                Commander sur WhatsApp
              </a>
            )}
            {email && (
              <a
                href={`mailto:${email}?subject=${encodeURIComponent(`Commande ${item.name} ${item.color}`)}&body=${encodeURIComponent(message)}`}
                className="label border border-gold px-4 py-3 text-center text-champagne hover:bg-gold hover:text-noir"
              >
                Commander par e-mail
              </a>
            )}
            {!whatsapp && !email && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    navigator.clipboard?.writeText(message).then(
                      () => setCopied(true),
                      () => {},
                    )
                  }
                  className="label bg-gold px-4 py-3 text-noir hover:bg-champagne"
                >
                  {copied ? "Commande copiée" : "Copier ma commande"}
                </button>
                <p className="text-xs text-ivory/55">
                  La commande en ligne ouvre bientôt. Copiez votre demande pour
                  l&apos;envoyer à la maison Q+.
                </p>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              className="label py-2 text-ivory/60 hover:text-ivory"
            >
              Fermer
            </button>
          </div>
        </form>
      )}
    </dialog>
  );
}
