import { QLink as Link } from "@/components/layout/QLink";
import { collections, type CollectionSlug } from "@/lib/catalog";

export function CollectionEmptyState({ current }: { current?: CollectionSlug }) {
  return (
    <div className="mx-auto max-w-2xl px-[var(--gutter)] py-24 text-center">
      <div className="rule-diamond mx-auto mb-10 max-w-[12rem]"><i /></div>
      <p className="lede text-ink">Les pièces arrivent bientôt.</p>
      <p className="mt-4 text-sm leading-relaxed text-ink/65">
        Cette collection sera présentée ici dès la mise en ligne des premières pièces.
      </p>
      <div className="mt-10 flex flex-wrap justify-center gap-4">
        {collections.filter((c) => c.slug !== current).map((c) => (
          <Link key={c.slug} href={`/collections/${c.slug}`} className="btn-gold btn-gold--ink">{c.title}</Link>
        ))}
      </div>
    </div>
  );
}
