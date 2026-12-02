import { QLink as Link } from "@/components/layout/QLink";
import Image from "next/image";
import { collections } from "@/lib/catalog";
import { brand } from "@/lib/brand";
import { asset } from "@/lib/asset";

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-gold/30 bg-noir px-[var(--gutter)] pb-10 pt-20">
      <div className="grid gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <Image src={asset("/brand/lockup.png")} alt="Q+ — Elevate your style" width={560} height={520} className="h-auto w-40" />
        </div>
        <nav aria-label="Collections" className="md:col-span-3">
          <p className="label mb-5 text-gold">Collections</p>
          <ul className="space-y-3 text-ivory/75">
            {collections.map((c) => (
              <li key={c.slug}>
                <Link className="hover:text-champagne" href={`/collections/${c.slug}`}>
                  {c.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="md:col-span-4">
          <p className="label mb-5 text-gold">La maison</p>
          <p className="max-w-xs text-sm leading-relaxed text-ivory/60">{brand.founder}</p>
        </div>
      </div>
      <div className="rule-diamond mt-16 text-gold/60">
        <i />
      </div>
      <p className="label mt-6 text-center text-ivory/60">
        © {new Date().getFullYear()} {brand.name} — {brand.tagline}
      </p>
    </footer>
  );
}
