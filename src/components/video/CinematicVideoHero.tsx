"use client";

import { useEffect, useRef, useState } from "react";
import { QLink as Link } from "@/components/layout/QLink";
import gsap from "gsap";
import { useExperience } from "../experience/ScrollytellingProvider";
import { collections } from "@/lib/catalog";
import { brand } from "@/lib/brand";
import { asset } from "@/lib/asset";

/**
 * Chapitre 01 — La signature.
 * Film plein écran (version paysage ou portrait selon l'écran), lecture muette
 * automatique quand le mouvement est autorisé, bouton pause accessible,
 * puis le cadre se resserre au scroll pour ouvrir sur la scène 3D.
 */
export function CinematicVideoHero() {
  const section = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const { mode, reducedMotion } = useExperience();
  const [playing, setPlaying] = useState(false);
  const [portrait, setPortrait] = useState(false);

  useEffect(() => {
    setPortrait(window.matchMedia("(max-aspect-ratio: 4/5)").matches);
  }, []);

  useEffect(() => {
    const v = video.current;
    if (!v || mode === "pending") return;
    if (reducedMotion) {
      v.pause();
      return;
    }
    v.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  }, [mode, reducedMotion, portrait]);

  useEffect(() => {
    if (!section.current || mode === "pending" || mode === "static") return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: section.current, start: "top top", end: "bottom bottom", scrub: 0.5 },
      });
      tl.to(frame.current, { clipPath: "inset(9% 7% 9% 7%)", duration: 0.7 }, 0)
        .to(".hero-video", { scale: 1.08, filter: "brightness(0.55)", duration: 0.7 }, 0)
        .to(".hero-ui", { opacity: 0, y: -30, duration: 0.25 }, 0)
        .fromTo(".hero-frame-line", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.35)
        .fromTo(".hero-handoff", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.25 }, 0.45)
        .to(frame.current, { opacity: 0, duration: 0.3 }, 0.7);
    }, section);
    return () => ctx.revert();
  }, [mode]);

  // Économie : pause hors écran.
  useEffect(() => {
    const v = video.current;
    if (!v || !section.current) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) v.pause();
      else if (playing) v.play().catch(() => {});
    });
    io.observe(section.current);
    return () => io.disconnect();
  }, [playing]);

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) v.play().then(() => setPlaying(true)).catch(() => {});
    else {
      v.pause();
      setPlaying(false);
    }
  };

  const base = asset(portrait ? "/media/hero-mobile" : "/media/hero");
  const isStatic = mode === "static";

  return (
    <section
      ref={section}
      aria-label="Chapitre 01 — La signature"
      className="relative z-10"
      style={{ height: isStatic ? "100svh" : "190vh" }}
    >
      <div className="sticky top-0 h-svh overflow-hidden bg-noir">
        <div ref={frame} className="absolute inset-0" style={{ clipPath: "inset(0% 0% 0% 0%)" }}>
          {/* Image d'ouverture servie dans le HTML (LCP rapide), version portrait sur mobile */}
          <picture>
            <source media="(max-aspect-ratio: 4/5)" srcSet={asset("/media/hero-mobile-poster.webp")} type="image/webp" />
            <img
              src={asset("/media/hero-poster.webp")}
              alt=""
              fetchPriority="high"
              decoding="async"
              className="hero-video absolute inset-0 h-full w-full object-cover"
            />
          </picture>
          <video
            key={base}
            ref={video}
            className="hero-video absolute inset-0 h-full w-full object-cover"
            muted
            loop
            playsInline
            preload="metadata"
            aria-label="Film d'ouverture : polos et chemises Q+ portés, puis le label brodé Q+"
          >
            <source src={`${base}.webm`} type="video/webm" />
            <source src={`${base}.mp4`} type="video/mp4" />
          </video>
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(12,12,12,0.75)_100%)]" />
        </div>
        <div className="hero-frame-line pointer-events-none absolute inset-[9%_7%] border border-gold/40 opacity-0" />

        <h1 className="sr-only">
          {brand.name} — {brand.tagline}. Polos, chemises, t-shirts et tricots, smart casual premium.
        </h1>

        <div className="hero-ui absolute inset-x-0 bottom-0 bg-[linear-gradient(to_top,#0c0c0c_58%,rgba(12,12,12,.7)_82%,transparent)] px-[var(--gutter)] pb-7 pt-32 md:bg-[linear-gradient(to_top,rgba(12,12,12,.9),rgba(12,12,12,.45)_55%,transparent)] md:pb-10 md:pt-24">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="label text-gold">Q+ — Elevate your style</p>
              <p className="display mt-3 max-w-xl text-[clamp(2rem,4.6vw,3.6rem)] leading-[1.02] text-ivory">
                Le smart casual, <em className="text-champagne">signé d&apos;or</em>.
              </p>
              <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1" aria-label="Catégories">
                {collections.map((c) => (
                  <li key={c.slug}>
                    <Link href={`/collections/${c.slug}`} className="label inline-flex min-h-10 items-center text-ivory/80 hover:text-champagne">
                      {c.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link href="/collections" className="label inline-flex min-h-12 items-center justify-center bg-gold px-6 text-noir transition-colors hover:bg-champagne">
                Découvrir la collection
              </Link>
              <a href="#pieces" className="label inline-flex min-h-12 items-center justify-center border border-ivory/40 px-6 text-ivory transition-colors hover:border-champagne hover:text-champagne">
                Voir les pièces
              </a>
              <button
                type="button"
                onClick={toggle}
                className="label inline-flex h-12 min-w-12 items-center justify-center gap-2 self-start text-ivory/75 hover:text-champagne sm:self-auto"
                aria-pressed={!playing}
                aria-label={playing ? "Mettre le film en pause" : "Lire le film"}
              >
                <span aria-hidden="true" className="inline-block w-3 text-center">{playing ? "❙❙" : "▶"}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="hero-handoff pointer-events-none absolute inset-0 grid place-items-center px-6 text-center opacity-0">
          <div>
            <p className="label mb-5 text-gold">La boutique</p>
            <p className="display text-[clamp(2.6rem,7vw,6.5rem)] text-ivory">
              Entrer dans <em className="text-champagne">la maison</em>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
