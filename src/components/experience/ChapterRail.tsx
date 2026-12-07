"use client";

import { useEffect, useState } from "react";

/**
 * Repère de progression dans le récit (desktop) : la liste des chapitres,
 * le chapitre en cours en or, un clic pour y aller. Invisible hors du récit.
 */
export function ChapterRail() {
  const [chapters, setChapters] = useState<{ id: string; label: string }[]>([]);
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>("section[data-chapter]")];
    setChapters(els.map((el) => ({ id: el.id, label: el.getAttribute("aria-label") ?? "" })));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
        if (entries.every((e) => !e.isIntersecting)) {
          const any = els.some((el) => {
            const r = el.getBoundingClientRect();
            return r.top < innerHeight / 2 && r.bottom > innerHeight / 2;
          });
          if (!any) setActive(null);
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  if (!chapters.length) return null;
  return (
    <nav
      aria-label="Chapitres du récit"
      className={`fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 transition-opacity duration-700 lg:block ${active ? "opacity-100" : "pointer-events-none opacity-0"}`}
    >
      <ol className="flex flex-col items-end gap-3">
        {chapters.map((c) => {
          const [num, title] = c.label.split(" — ");
          const on = c.id === active;
          return (
            <li key={c.id}>
              <a href={`#${c.id}`} aria-current={on ? "step" : undefined} className="group flex items-center gap-3 py-1">
                <span className={`label whitespace-nowrap text-[0.62rem] transition-opacity duration-500 ${on ? "text-champagne opacity-100" : "text-ivory/70 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"}`}>
                  {num?.replace("Chapitre ", "")} · {title}
                </span>
                <span aria-hidden className={`block h-px transition-all duration-500 ${on ? "w-10 bg-gold" : "w-5 bg-ivory/35 group-hover:bg-ivory/70"}`} />
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
