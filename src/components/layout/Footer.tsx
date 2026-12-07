import { QLink as Link } from "@/components/layout/QLink";
import Image from "next/image";
import { collections } from "@/lib/catalog";
import { brand } from "@/lib/brand";
import { asset } from "@/lib/asset";

export function Footer() {
  const { whatsapp, email } = brand.order;
  return (
    <footer className="relative z-10 border-t border-gold/30 bg-noir px-[var(--gutter)] pb-10 pt-20">
      <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Image src={asset("/brand/lockup.png")} alt="Q+ — Elevate your style" width={560} height={520} className="h-auto w-36" />
          <p className="mt-6 max-w-xs text-sm leading-relaxed text-ivory/60">{brand.founder}</p>
        </div>
        <nav aria-label="Boutique" className="lg:col-span-2">
          <p className="label mb-5 text-gold">Boutique</p>
          <ul className="space-y-3 text-ivory/75">
            <li>
              <Link className="hover:text-champagne" href="/collections">
                Toutes les pièces
              </Link>
            </li>
            {collections.map((c) => (
              <li key={c.slug}>
                <Link className="hover:text-champagne" href={`/collections/${c.slug}`}>
                  {c.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="La maison" className="lg:col-span-2">
          <p className="label mb-5 text-gold">La maison</p>
          <ul className="space-y-3 text-ivory/75">
            <li>
              <Link className="hover:text-champagne" href="/#maison">
                Notre histoire
              </Link>
            </li>
            <li>
              <Link className="hover:text-champagne" href="/#atelier-couleur">
                Atelier couleur
              </Link>
            </li>
            <li>
              <Link className="hover:text-champagne" href="/conditions-de-commande">
                Conditions de commande
              </Link>
            </li>
            <li>
              <Link className="hover:text-champagne" href="/confidentialite">
                Confidentialité
              </Link>
            </li>
          </ul>
        </nav>
        <div className="lg:col-span-4">
          <p className="label mb-5 text-gold">Contact</p>
          <ul className="space-y-3 text-ivory/75">
            {whatsapp && (
              <li>
                <a className="hover:text-champagne" href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer">
                  WhatsApp
                </a>
              </li>
            )}
            {email && (
              <li>
                <a className="hover:text-champagne" href={`mailto:${email}`}>
                  {email}
                </a>
              </li>
            )}
            <li>
              <Link className="hover:text-champagne" href="/contact">
                Nous écrire
              </Link>
            </li>
          </ul>
          {brand.social.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-5">
              {brand.social.map((s) => (
                <li key={s.name}>
                  <a className="label text-ivory/70 hover:text-champagne" href={s.url} target="_blank" rel="noopener noreferrer">
                    {s.name}
                  </a>
                </li>
              ))}
            </ul>
          )}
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
