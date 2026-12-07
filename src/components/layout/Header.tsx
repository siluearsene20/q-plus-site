"use client";

import { useEffect, useState } from "react";
import { QLink as Link } from "@/components/layout/QLink";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { collections } from "@/lib/catalog";
import { asset } from "@/lib/asset";

export function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(!isHome);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!isHome) return setScrolled(true);
    const on = () => setScrolled(window.scrollY > window.innerHeight * 0.6);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [isHome]);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${
        open ? "bg-noir" : scrolled ? "border-b border-gold/15 bg-noir/85 backdrop-blur-md" : "bg-gradient-to-b from-noir/70 to-transparent"
      }`}
    >
      <div className="grid h-16 grid-cols-3 items-center px-[var(--gutter)] md:h-20">
        <nav aria-label="Navigation principale" className="hidden items-center gap-8 md:flex">
          {collections.map((c) => (
            <Link key={c.slug} href={`/collections/${c.slug}`} className="link-couture label text-ivory/85 hover:text-champagne">
              {c.title}
            </Link>
          ))}
        </nav>
        <button
          type="button"
          className="label h-11 justify-self-start text-ivory md:hidden"
          aria-expanded={open}
          aria-controls="menu-mobile"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? "Fermer" : "Menu"}
        </button>

        <Link
          href="/"
          aria-label="Q+ — accueil"
          className={`justify-self-center transition-opacity duration-700 ${scrolled || open ? "opacity-100" : "opacity-0"}`}
        >
          <Image src={asset("/brand/mark.png")} alt="" width={400} height={320} priority className="h-9 w-auto md:h-11" />
        </Link>

        <nav aria-label="Navigation secondaire" className="flex items-center justify-self-end gap-8">
          <Link href="/#maison" className="link-couture label hidden text-ivory/85 hover:text-champagne lg:inline-flex">
            La maison
          </Link>
          <Link href="/contact" className="link-couture label hidden text-ivory/85 hover:text-champagne lg:inline-flex">
            Contact
          </Link>
          <Link
            href="/collections"
            aria-current={pathname === "/collections" ? "page" : undefined}
            className="label border border-gold/70 px-3 py-2.5 text-champagne transition-colors hover:bg-gold hover:text-noir md:px-4"
          >
            Boutique
          </Link>
        </nav>
      </div>

      <div
        id="menu-mobile"
        hidden={!open}
        className="h-[calc(100svh-4rem)] overflow-y-auto border-t border-gold/30 bg-noir px-[var(--gutter)] pb-10 pt-8 md:hidden"
      >
        <nav aria-label="Menu mobile">
          <Link href="/collections" className="label flex min-h-12 items-center justify-between border border-gold/60 px-4 text-champagne">
            Toute la boutique <span aria-hidden>→</span>
          </Link>
          <ul className="mt-8 divide-y divide-gold/15">
            {collections.map((c) => (
              <li key={c.slug}>
                <Link href={`/collections/${c.slug}`} className="flex items-baseline gap-4 py-4">
                  <span className="label w-6 text-gold">{c.index}</span>
                  <span className="display text-[2.6rem] leading-none text-ivory">{c.title}</span>
                </Link>
              </li>
            ))}
          </ul>
          <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-4">
            <li>
              <Link href="/#maison" className="label inline-flex min-h-11 items-center text-ivory/80">
                La maison
              </Link>
            </li>
            <li>
              <Link href="/#atelier-couleur" className="label inline-flex min-h-11 items-center text-ivory/80">
                Atelier couleur
              </Link>
            </li>
            <li>
              <Link href="/contact" className="label inline-flex min-h-11 items-center text-ivory/80">
                Contact
              </Link>
            </li>
          </ul>
          <p className="label mt-10 text-gold/70">Q+ — Elevate your style</p>
        </nav>
      </div>
    </header>
  );
}
