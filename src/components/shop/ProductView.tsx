"use client";

import { useEffect, useRef, useState } from "react";
import { QLink as Link } from "@/components/layout/QLink";
import { collections } from "@/lib/catalog";
import {
  AVAILABILITY,
  PRICE_LABEL,
  SIZES,
  SIZES_CONFIRMED,
  getPiece,
  models,
  siblings,
  similar,
  type DetailSpot,
} from "@/lib/pieces";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { contactHref, useOrder } from "./Order";
import { PieceCard, PieceImage, isCutout } from "./ShopCards";

const STUDIO_KEYS = new Set(["polo", "chemise", "tshirt"]);
const TBC = "À confirmer par la maison";

export function ProductView({ slug }: { slug: string }) {
  const piece = getPiece(slug)!;
  const model = models[piece.model];
  const collection = collections.find((c) => c.slug === model.collection)!;
  const order = useOrder();
  const [index, setIndex] = useState(0);
  const [size, setSize] = useState<string | undefined>();
  const [zoom, setZoom] = useState<DetailSpot | null>(null);
  const photo = piece.gallery[index];
  const n = piece.gallery.length;
  const go = (d: number) => setIndex((i) => (i + d + n) % n);

  const info: [string, string][] = [
    ["Coupe", model.fit ?? TBC],
    ["Matière", model.material ?? TBC],
    ["Entretien", model.care ?? TBC],
    ["Disponibilité", piece.upcoming ? "Bientôt, en précommande" : AVAILABILITY],
  ];

  return (
    <div className="bg-noir pt-20 text-ivory md:pt-24">
      <div className="px-[var(--gutter)] pt-4">
        <Breadcrumb
          items={[
            { href: "/", label: "Accueil" },
            { href: "/collections", label: "Boutique" },
            { href: `/collections/${collection.slug}`, label: collection.title },
            { label: piece.upcoming ? model.name : `${model.name} ${piece.color}` },
          ]}
        />
      </div>

      <div className="grid gap-10 px-[var(--gutter)] pb-20 pt-6 lg:grid-cols-12 lg:gap-14">
        {/* Galerie */}
        <div className="lg:col-span-7">
          <div className="grid gap-3 md:grid-cols-[5rem_1fr]">
            {n > 1 && (
              <ul className="order-2 flex gap-3 overflow-x-auto md:order-1 md:flex-col" aria-label="Vues">
                {piece.gallery.map((g, i) => (
                  <li key={g.src} className="shrink-0">
                    <button
                      type="button"
                      aria-label={`Vue ${i + 1} : ${g.alt}`}
                      aria-current={i === index}
                      onClick={() => setIndex(i)}
                      className={`relative block h-24 w-20 overflow-hidden border transition-colors ${i === index ? "border-champagne" : "border-ivory/15 hover:border-ivory/50"}`}
                    >
                      <PieceImage photo={g} decorative />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <div className={`relative order-1 md:order-2 ${n > 1 ? "" : "md:col-span-2"}`}>
              <Magnifier key={photo.src} photo={photo} />
              {n > 1 && (
                <div className="pointer-events-none absolute inset-x-3 bottom-3 flex justify-between">
                  <button type="button" onClick={() => go(-1)} aria-label="Vue précédente" className="pointer-events-auto grid h-11 w-11 place-items-center bg-noir/80 text-ivory hover:text-champagne">
                    ←
                  </button>
                  <p className="label self-center bg-noir/80 px-3 py-2 text-ivory/80" aria-live="polite">
                    {index + 1} / {n}
                  </p>
                  <button type="button" onClick={() => go(1)} aria-label="Vue suivante" className="pointer-events-auto grid h-11 w-11 place-items-center bg-noir/80 text-ivory hover:text-champagne">
                    →
                  </button>
                </div>
              )}
            </div>
          </div>

          {piece.details.length > 0 && (
            <div className="mt-10">
              <h2 className="label text-gold">Les détails, de près</h2>
              <ul className="mt-4 grid grid-cols-3 gap-3">
                {piece.details.map((d) => (
                  <li key={d.label}>
                    <button
                      type="button"
                      onClick={() => setZoom(d)}
                      className="group block w-full text-left"
                      aria-label={`Agrandir : ${d.label}`}
                    >
                      <span className="relative block aspect-square overflow-hidden border border-ivory/15 bg-ivory transition-colors group-hover:border-champagne">
                        <Crop spot={d} />
                      </span>
                      <span className="label mt-2 block text-ivory/75 group-hover:text-champagne">{d.label}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Informations */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <p className="label text-gold">
              {model.type} · {collection.title}
            </p>
            <h1 className="display mt-3 text-[clamp(2.6rem,5vw,4.4rem)] leading-[1.02]">{model.name}</h1>
            <p className="mt-2 text-lg text-ivory/85">{piece.upcoming ? "Coloris à venir" : piece.color}</p>
            <p className="label mt-5 text-champagne">{PRICE_LABEL}</p>

            <p className="lede mt-6 max-w-md text-ivory/80">{model.story}</p>

            {siblings(piece).length > 1 && (
              <div className="mt-8">
                <p className="label text-ivory/60">Coloris · <span className="text-ivory">{piece.color}</span></p>
                <ul className="mt-3 flex flex-wrap gap-3">
                  {siblings(piece).map((s) => (
                    <li key={s.slug}>
                      <Link
                        href={`/produits/${s.slug}`}
                        aria-label={`${model.name} ${s.color}`}
                        aria-current={s.slug === piece.slug ? "page" : undefined}
                        title={s.color}
                        className={`block h-11 w-11 rounded-full border transition-transform hover:scale-105 ${s.slug === piece.slug ? "border-champagne ring-1 ring-champagne ring-offset-2 ring-offset-noir" : "border-ivory/30"}`}
                        style={{ background: s.hex }}
                      />
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {!piece.upcoming && (
              <fieldset className="mt-8">
                <legend className="label flex w-full items-center justify-between text-ivory/60">
                  <span>Taille</span>
                </legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {SIZES.map((s) => (
                    <button
                      key={s}
                      type="button"
                      aria-pressed={size === s}
                      onClick={() => setSize(size === s ? undefined : s)}
                      className={`label h-12 min-w-14 border px-3 transition-colors ${size === s ? "border-champagne bg-champagne text-noir" : "border-ivory/25 hover:border-ivory/60"}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                <details className="group mt-4">
                  <summary className="label cursor-pointer list-none text-champagne underline-offset-4 hover:underline">
                    Guide des tailles <span className="inline-block transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <div className="mt-3 border border-gold/25 p-4 text-sm leading-relaxed text-ivory/70">
                    {SIZES_CONFIRMED
                      ? "Mesures fournies par la maison."
                      : "La maison Q+ n'a pas encore publié son tableau de mesures. Indiquez votre taille habituelle et, si besoin, votre tour de poitrine dans le commentaire : la taille est confirmée avec vous avant toute commande."}
                  </div>
                </details>
              </fieldset>
            )}

            <div className="mt-8 grid gap-3">
              <button
                type="button"
                onClick={() => order({ piece, size })}
                className="label bg-gold px-5 py-4 text-noir transition-colors hover:bg-champagne"
              >
                {piece.upcoming ? "Précommander cette pièce" : "Commander cette pièce"}
              </button>
              <div className="grid grid-cols-2 gap-3">
                <Link href={contactHref(`Bonjour Q+, une question sur ${model.name} ${piece.color} : `)} className="label border border-ivory/25 px-3 py-3 text-center text-ivory/85 hover:border-champagne hover:text-champagne">
                  Contacter Q+
                </Link>
                {STUDIO_KEYS.has(piece.model) ? (
                  <Link href={`/collections/${collection.slug}#atelier-couleur`} className="label border border-ivory/25 px-3 py-3 text-center text-ivory/85 hover:border-champagne hover:text-champagne">
                    Atelier couleur
                  </Link>
                ) : (
                  <Link href={`/collections/${collection.slug}`} className="label border border-ivory/25 px-3 py-3 text-center text-ivory/85 hover:border-champagne hover:text-champagne">
                    La collection
                  </Link>
                )}
              </div>
              <p className="text-xs leading-relaxed text-ivory/50">Pas de paiement en ligne : la maison confirme prix, taille et livraison avec vous.</p>
            </div>

            <div className="mt-10 border-t border-gold/30">
              <details open className="group border-b border-gold/20 py-4">
                <summary className="label flex cursor-pointer list-none items-center justify-between text-ivory">
                  Caractéristiques <span aria-hidden className="text-gold transition-transform group-open:rotate-45">+</span>
                </summary>
                <ul className="mt-4 space-y-2">
                  {model.features.map((f) => (
                    <li key={f} className="flex items-center gap-3 text-sm text-ivory/80">
                      <span aria-hidden className="h-1.5 w-1.5 rotate-45 bg-gold" />
                      {f}
                    </li>
                  ))}
                </ul>
              </details>
              {info.map(([k, v]) => (
                <details key={k} className="group border-b border-gold/20 py-4">
                  <summary className="label flex cursor-pointer list-none items-center justify-between text-ivory">
                    {k} <span aria-hidden className="text-gold transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className={`mt-3 text-sm ${v === TBC ? "text-ivory/50" : "text-ivory/80"}`}>{v}</p>
                </details>
              ))}
            </div>

            <Link href={`/collections/${collection.slug}`} className="link-couture label mt-8 inline-flex text-champagne">
              Toute la collection {collection.title}
            </Link>
          </div>
        </div>
      </div>

      <section aria-labelledby="similaires" className="border-t border-gold/25 px-[var(--gutter)] py-20 md:py-28">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="similaires" className="display text-[clamp(2.2rem,4.5vw,3.6rem)]">
            Vous pourriez <em className="text-champagne">aussi aimer</em>
          </h2>
          <Link href="/collections" className="link-couture label text-champagne">
            Toute la boutique
          </Link>
        </div>
        <ul className="mt-10 grid grid-cols-1 gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
          {similar(piece).map((p) => (
            <li key={p.slug}>
              <PieceCard piece={p} />
            </li>
          ))}
        </ul>
      </section>

      <ZoomDialog spot={zoom} onClose={() => setZoom(null)} />
    </div>
  );
}

/** Image principale : clic (ou Entrée) pour zoomer, le zoom suit le pointeur. */
function Magnifier({ photo }: { photo: { src: string; alt: string } }) {
  const [on, setOn] = useState(false);
  const [pos, setPos] = useState({ x: 50, y: 40 });
  const cut = isCutout(photo);
  const move = (e: React.PointerEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setPos({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  };
  return (
    <button
      type="button"
      onClick={() => setOn((v) => !v)}
      onPointerMove={on ? move : undefined}
      onPointerLeave={() => setOn(false)}
      aria-pressed={on}
      aria-label={on ? "Quitter le zoom" : "Zoomer sur l'image"}
      className={`relative block aspect-[4/5] w-full overflow-hidden ${on ? "cursor-zoom-out" : "cursor-zoom-in"}`}
    >
      <PieceImage photo={photo} priority />
      {on && (
        <span
          aria-hidden
          className={`absolute inset-0 ${cut ? "bg-ivory" : "bg-graphite"}`}
          style={{
            backgroundImage: `url(${photo.src})`,
            backgroundRepeat: "no-repeat",
            backgroundSize: cut ? "170%" : "220%",
            backgroundPosition: `${pos.x}% ${pos.y}%`,
          }}
        />
      )}
      <span className="label pointer-events-none absolute right-3 top-3 bg-noir/80 px-2 py-1 text-[0.62rem] text-ivory/80">
        {on ? "Zoom" : "Cliquer pour zoomer"}
      </span>
    </button>
  );
}

/** Recadrage d'une zone de détail du visuel. */
function Crop({ spot }: { spot: DetailSpot }) {
  return (
    <span
      aria-hidden
      className="absolute inset-0"
      style={{
        backgroundImage: `url(${spot.image.src})`,
        backgroundRepeat: "no-repeat",
        backgroundSize: `${spot.zoom * 100}%`,
        backgroundPosition: `${spot.x}% ${spot.y}%`,
      }}
    />
  );
}

function ZoomDialog({ spot, onClose }: { spot: DetailSpot | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (spot && !d.open) d.showModal();
    else if (!spot && d.open) d.close();
  }, [spot]);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-label={spot ? `Détail : ${spot.label}` : "Détail"}
      className="m-auto w-[min(40rem,calc(100vw-2rem))] border border-gold/40 bg-noir p-0 text-ivory backdrop:bg-noir/85"
    >
      {spot && (
        <div>
          <div className="relative aspect-square bg-ivory">
            <Crop spot={spot} />
          </div>
          <div className="flex items-center justify-between px-5 py-4">
            <p className="label text-champagne">{spot.label}</p>
            <button type="button" onClick={onClose} className="label h-11 px-2 text-ivory/70 hover:text-ivory">
              Fermer ✕
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
