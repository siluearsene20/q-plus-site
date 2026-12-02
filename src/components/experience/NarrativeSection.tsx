"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { story, type ChapterId } from "./story";
import { useExperience } from "./ScrollytellingProvider";

interface Props {
  id: ChapterId;
  /** numéro et titre du chapitre, lus par les lecteurs d'écran */
  label: string;
  /** hauteur de la séquence en vh (desktop) — détermine la durée du scrub */
  length?: number;
  /** hauteur en vh sur mobile / appareils modestes */
  liteLength?: number;
  className?: string;
  children: ReactNode;
}

/**
 * Séquence narrative épinglée (position: sticky, sans pin JS) dont la
 * progression 0→1 est contrôlée par le scroll, dans les deux sens.
 * Les enfants marqués `data-beat="début,fin"` apparaissent sur cette plage.
 */
export function NarrativeSection({ id, label, length = 300, liteLength, className = "", children }: Props) {
  const ref = useRef<HTMLElement>(null);
  const { mode } = useExperience();
  const isStatic = mode === "static";
  const vh = mode === "lite" ? liteLength ?? Math.round(length * 0.7) : length;

  useEffect(() => {
    const el = ref.current;
    if (!el || mode === "pending") return;

    if (isStatic) {
      story.progress[id] = 1;
      return;
    }

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          story.progress[id] = self.progress;
        },
        onLeave: () => (story.progress[id] = 1),
        onLeaveBack: () => (story.progress[id] = 0),
      });

      const beats = el.querySelectorAll<HTMLElement>("[data-beat]");
      const draws = el.querySelectorAll<SVGGeometryElement>("[data-draw]");
      if (beats.length || draws.length) {
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.6 },
        });
        tl.set({}, {}, 1); // durée normalisée à 1 = longueur de la séquence
        beats.forEach((b) => {
          const [from, to] = (b.dataset.beat ?? "0,1").split(",").map(Number);
          const fade = Math.min(0.06, (to - from) / 3);
          gsap.set(b, { opacity: 0, y: 28 });
          tl.to(b, { opacity: 1, y: 0, duration: fade, ease: "power2.out" }, from);
          if (to < 1) tl.to(b, { opacity: 0, y: -28, duration: fade, ease: "power2.in" }, to - fade);
        });
        // Tracés SVG dessinés au scroll (cotes, filets).
        draws.forEach((d) => {
          const [from, to] = (d.dataset.draw ?? "0,1").split(",").map(Number);
          const len = d.getTotalLength();
          gsap.set(d, { strokeDasharray: len, strokeDashoffset: len });
          tl.to(d, { strokeDashoffset: 0, duration: to - from }, from);
        });
      }
    }, el);

    return () => ctx.revert();
  }, [id, isStatic, mode]);

  return (
    <section
      ref={ref}
      id={`chapitre-${id}`}
      aria-label={label}
      data-chapter={id}
      className={`relative ${className}`}
      style={isStatic ? undefined : { height: `${vh}vh` }}
    >
      <div className={isStatic ? "relative" : "sticky top-0 h-svh overflow-hidden"}>{children}</div>
    </section>
  );
}
