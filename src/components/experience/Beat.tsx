import type { ReactNode } from "react";

/** Bloc de texte synchronisé avec une plage de progression du chapitre. */
export function Beat({ at, className = "", children }: { at: [number, number]; className?: string; children: ReactNode }) {
  return (
    <div data-beat={`${at[0]},${at[1]}`} className={`absolute ${className}`}>
      {children}
    </div>
  );
}

export function ChapterMark({ n, title }: { n: string; title: string }) {
  return (
    <p className="label mb-6 flex items-center gap-4 text-gold">
      <span>{n}</span>
      <span aria-hidden="true" className="h-px w-10 bg-gold/60" />
      <span className="text-champagne/80">{title}</span>
    </p>
  );
}
