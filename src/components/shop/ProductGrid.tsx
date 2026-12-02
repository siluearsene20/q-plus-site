"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import type { Product } from "@/lib/catalog";

const fmt = (p: Product) => new Intl.NumberFormat("fr-FR", { style: "currency", currency: p.currency, maximumFractionDigits: 0 }).format(p.price);

/** Grille produits avec filtres taille / couleur. Rien n'est affiché sans produit réel. */
export function ProductGrid({ products }: { products: Product[] }) {
  const [size, setSize] = useState<string | null>(null);
  const [color, setColor] = useState<string | null>(null);
  const sizes = useMemo(() => [...new Set(products.flatMap((p) => p.sizes))], [products]);
  const colors = useMemo(() => [...new Set(products.flatMap((p) => p.variants.map((v) => v.color)))], [products]);
  const list = products.filter(
    (p) => (!size || p.sizes.includes(size)) && (!color || p.variants.some((v) => v.color === color)),
  );

  return (
    <div>
      <div role="group" aria-label="Filtres" className="flex flex-wrap gap-x-10 gap-y-4 border-b border-gold/40 px-[var(--gutter)] py-5">
        <fieldset className="flex flex-wrap items-center gap-2">
          <legend className="label mr-3 text-bronze">Taille</legend>
          {sizes.map((s) => (
            <button key={s} type="button" aria-pressed={size === s} onClick={() => setSize(size === s ? null : s)}
              className={`label h-10 min-w-10 border px-3 ${size === s ? "border-ink bg-ink text-ivory" : "border-ink/25"}`}>
              {s}
            </button>
          ))}
        </fieldset>
        <fieldset className="flex flex-wrap items-center gap-2">
          <legend className="label mr-3 text-bronze">Couleur</legend>
          {colors.map((c) => (
            <button key={c} type="button" aria-pressed={color === c} onClick={() => setColor(color === c ? null : c)}
              className={`label h-10 border px-3 ${color === c ? "border-ink bg-ink text-ivory" : "border-ink/25"}`}>
              {c}
            </button>
          ))}
        </fieldset>
        <p className="label ml-auto self-center text-ink/60" aria-live="polite">{list.length} pièce(s)</p>
      </div>
      <ul className="grid grid-cols-2 lg:grid-cols-4">
        {list.map((p) => {
          const img = p.variants[0]?.images[0];
          return (
            <li key={p.slug} className="border-b border-r border-gold/30 p-4 md:p-6">
              {img && (
                <div className="relative aspect-[3/4] bg-linen">
                  <Image src={img.src} alt={img.alt} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover" />
                </div>
              )}
              <h3 className="mt-4 font-serif text-xl">{p.name}</h3>
              <p className="mt-1 text-sm text-ink/70">{fmt(p)}</p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
