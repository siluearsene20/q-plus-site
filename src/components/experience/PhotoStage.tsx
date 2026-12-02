"use client";

import { useEffect, useRef } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { asset } from "@/lib/asset";
import { useExperience } from "./ScrollytellingProvider";

export interface Shot {
  src: string;
  alt: string;
}

/**
 * Cadrage à un instant du chapitre :
 * at   progression 0→1 du chapitre
 * shot index de la photo
 * s    zoom (1 = photo entière)
 * x, y point de la photo (en %) placé au centre du cadre
 * via  transition vers cette clé quand la photo change : fondu ou ligne de lumière dorée
 */
export interface Frame {
  at: number;
  shot: number;
  s: number;
  x: number;
  y: number;
  via?: "fade" | "line";
}

interface Props {
  shots: Shot[];
  frames: Frame[];
  /** balayage de lumière rasante sur cette plage de progression */
  light?: [number, number];
  /** révélation initiale depuis le noir */
  reveal?: [number, number];
  className?: string;
  children?: React.ReactNode;
}

const ease = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Position de la photo pour que le point (x, y) soit au centre, sans montrer les bords. */
function transform(f: { s: number; x: number; y: number }) {
  const lim = 50 - 50 / f.s;
  const tx = Math.max(-lim, Math.min(lim, 50 - f.x));
  const ty = Math.max(-lim, Math.min(lim, 50 - f.y));
  return `scale(${f.s}) translate(${tx}%, ${ty}%)`;
}

/**
 * Scène photographique pilotée par le scroll : les vraies photos du shooting
 * sont cadrées comme par une caméra (zooms sur le col, les boutons, le logo…),
 * enchaînées par fondu ou par une ligne de lumière dorée. Réversible.
 */
export function PhotoStage({ shots, frames, light, reveal, className = "", children }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const { mode } = useExperience();

  useEffect(() => {
    const el = root.current;
    const section = el?.closest<HTMLElement>("[data-chapter]");
    if (!el || !section || mode === "pending") return;
    const layers = [...el.querySelectorAll<HTMLElement>("[data-shot]")];
    const line = el.querySelector<HTMLElement>("[data-line]")!;
    const sheen = el.querySelector<HTMLElement>("[data-sheen]")!;
    const veil = el.querySelector<HTMLElement>("[data-veil]")!;

    const render = (p: number) => {
      let i = frames.findIndex((f, k) => k < frames.length - 1 && p >= f.at && p <= frames[k + 1].at);
      if (i < 0) i = p < frames[0].at ? 0 : frames.length - 1;
      const a = frames[i];
      const b = frames[Math.min(i + 1, frames.length - 1)];
      const t = b === a ? 0 : ease(Math.min(1, Math.max(0, (p - a.at) / (b.at - a.at))));
      line.style.opacity = "0";
      layers.forEach((l) => {
        l.style.opacity = "0";
        l.style.clipPath = "none";
      });
      if (a.shot === b.shot) {
        const l = layers[a.shot];
        l.style.opacity = "1";
        l.style.transform = transform({ s: lerp(a.s, b.s, t), x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) });
      } else {
        const from = layers[a.shot];
        const to = layers[b.shot];
        from.style.opacity = "1";
        from.style.transform = transform(a);
        to.style.transform = transform(b);
        if (b.via === "line") {
          to.style.opacity = "1";
          to.style.clipPath = `inset(0 0 ${(1 - t) * 100}% 0)`;
          line.style.opacity = t > 0 && t < 1 ? "1" : "0";
          line.style.top = `${t * 100}%`;
        } else {
          to.style.opacity = String(t);
        }
      }
      if (light) {
        const lt = Math.min(1, Math.max(0, (p - light[0]) / (light[1] - light[0])));
        sheen.style.opacity = String(Math.sin(lt * Math.PI) * 0.9);
        sheen.style.transform = `translateX(${lerp(-60, 60, lt)}%)`;
      }
      if (reveal) {
        const rt = Math.min(1, Math.max(0, (p - reveal[0]) / (reveal[1] - reveal[0])));
        veil.style.opacity = String(1 - ease(rt));
      }
    };

    if (mode === "static") {
      render(frames[0].at);
      veil.style.opacity = "0";
      return;
    }
    render(0);
    const st = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => render(self.progress),
      onRefresh: (self) => render(self.progress),
    });
    return () => st.kill();
  }, [frames, light, reveal, mode]);

  return (
    <div
      ref={root}
      className={`aspect-[4/5] overflow-hidden bg-graphite ${className || "relative"}`}
    >
      {shots.map((s, i) => (
        <img
          key={s.src}
          data-shot={i}
          src={asset(s.src)}
          alt={s.alt}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover will-change-transform"
          style={{ opacity: i === frames[0].shot ? 1 : 0, transform: transform(frames[0]) }}
        />
      ))}
      {/* Lumière rasante */}
      <div
        data-sheen
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 -inset-x-1/2 opacity-0 mix-blend-soft-light"
        style={{ background: "linear-gradient(100deg, transparent 35%, rgba(255,240,210,.9) 50%, transparent 65%)" }}
      />
      {/* Ligne de lumière dorée, comme le filet du label */}
      <div
        data-line
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 h-px opacity-0"
        style={{ background: "#e5c78b", boxShadow: "0 0 18px 4px rgba(229,199,139,.55)" }}
      />
      <div data-veil aria-hidden="true" className="pointer-events-none absolute inset-0 bg-noir" style={{ opacity: reveal ? 1 : 0 }} />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 shadow-[inset_0_0_120px_40px_rgba(12,12,12,.55)]" />
      {children}
    </div>
  );
}
