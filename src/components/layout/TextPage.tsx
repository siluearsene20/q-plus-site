import type { ReactNode } from "react";
import { Breadcrumb } from "./Breadcrumb";

/** Gabarit sobre pour les pages de texte (contact, conditions, confidentialité). */
export function TextPage({ eyebrow, title, children }: { eyebrow: string; title: ReactNode; children: ReactNode }) {
  return (
    <div className="bg-noir px-[var(--gutter)] pb-28 pt-28 text-ivory md:pt-36">
      <div className="mx-auto max-w-2xl">
        <Breadcrumb items={[{ href: "/", label: "Accueil" }, { label: eyebrow }]} />
        <h1 className="display mt-8 text-[clamp(2.6rem,6vw,4.6rem)]">{title}</h1>
        <div className="mt-10 space-y-5 text-[1rem] leading-relaxed text-ivory/80 [&_h2]:label [&_h2]:pt-6 [&_h2]:text-gold">{children}</div>
      </div>
    </div>
  );
}
