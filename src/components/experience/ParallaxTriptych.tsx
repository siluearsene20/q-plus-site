"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { asset } from "@/lib/asset";
import { useExperience } from "./ScrollytellingProvider";
import type { Shot } from "./PhotoStage";

/** Trois photos en colonnes, séparées par des filets dorés, qui glissent à des vitesses différentes. */
export function ParallaxTriptych({ shots }: { shots: Shot[] }) {
  const root = useRef<HTMLDivElement>(null);
  const { mode } = useExperience();

  useEffect(() => {
    const el = root.current;
    const section = el?.closest<HTMLElement>("[data-chapter]");
    if (!el || !section || mode === "pending" || mode === "static") return;
    const ctx = gsap.context(() => {
      const cols = el.querySelectorAll<HTMLElement>("[data-col]");
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: section, start: "top top", end: "bottom bottom", scrub: 0.4 },
      });
      const speeds = [-14, 10, -22];
      cols.forEach((c, i) => {
        tl.fromTo(c, { yPercent: -speeds[i] / 2 }, { yPercent: speeds[i] / 2, duration: 1 }, 0);
        tl.fromTo(c.querySelector("img"), { scale: 1.18 }, { scale: 1.04, duration: 1 }, 0);
      });
      tl.fromTo(el, { clipPath: "inset(12% 8% 12% 8%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.35 }, 0);
    }, el);
    return () => ctx.revert();
  }, [mode]);

  return (
    <div ref={root} className="stage-frame absolute inset-0 grid grid-cols-3 gap-px bg-gold/60">
      {shots.map((s, i) => (
        <div key={s.src} data-col className="relative overflow-hidden bg-noir">
          <img
            src={asset(s.src)}
            alt={s.alt}
            loading="lazy"
            decoding="async"
            className={`absolute inset-0 h-full w-full object-cover ${i === 1 ? "object-[60%_50%]" : ""}`}
          />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-noir/55 via-transparent to-noir/40" />
        </div>
      ))}
    </div>
  );
}
