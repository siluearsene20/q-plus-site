import { QLink as Link } from "./QLink";
import { brand } from "@/lib/brand";

type Crumb = { href?: string; label: string };

/** Fil d'Ariane accessible, avec données structurées BreadcrumbList. */
export function Breadcrumb({ items, tone = "light" }: { items: Crumb[]; tone?: "light" | "dark" }) {
  const ld = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.label,
      ...(c.href ? { item: `${brand.siteUrl}${c.href === "/" ? "" : c.href}` } : {}),
    })),
  };
  const base = tone === "light" ? "text-ivory/55" : "text-ink/55";
  return (
    <nav aria-label="Fil d'Ariane" className={`label ${base}`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {items.map((c, i) => (
          <li key={c.label} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden className="text-gold">/</span>}
            {c.href ? (
              <Link href={c.href} className="hover:text-champagne">
                {c.label}
              </Link>
            ) : (
              <span aria-current="page" className={tone === "light" ? "text-ivory/90" : "text-ink"}>
                {c.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
