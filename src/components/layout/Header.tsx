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
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${
        scrolled ? (isHome ? "bg-gradient-to-b from-noir/90 via-noir/50 to-transparent" : "bg-noir/85 backdrop-blur-md") : "bg-transparent"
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
          <Link href="/#maison" className="link-couture label hidden text-ivory/85 hover:text-champagne md:inline-flex">
            La maison
          </Link>
          <Link href="/collections" className="link-couture label text-ivory/85 hover:text-champagne">
            Boutique
          </Link>
        </nav>
      </div>

      <div
        id="menu-mobile"
        hidden={!open}
        className="h-[calc(100svh-4rem)] border-t border-gold/30 bg-noir px-[var(--gutter)] pt-10 md:hidden"
      >
        <ul className="space-y-6">
          {collections.map((c) => (
            <li key={c.slug}>
              <Link href={`/collections/${c.slug}`} className="display flex items-baseline gap-4 text-5xl text-ivory">
                <span className="label text-gold">{c.index}</span>
                {c.title}
              </Link>
            </li>
          ))}
          <li className="pt-6">
            <Link href="/#maison" className="label text-champagne">
              La maison
            </Link>
          </li>
        </ul>
      </div>
    </header>
  );
}
