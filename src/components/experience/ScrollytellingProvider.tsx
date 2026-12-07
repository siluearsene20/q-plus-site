"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

export type ExperienceMode = "pending" | "full" | "lite" | "static";

interface Capabilities {
  /** full : desktop ; lite : mobile/peu de ressources (séquences plus courtes) ; static : mouvement réduit */
  mode: ExperienceMode;
  reducedMotion: boolean;
  webgl: boolean;
}

const Ctx = createContext<Capabilities>({ mode: "pending", reducedMotion: false, webgl: false });
export const useExperience = () => useContext(Ctx);

function detectWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export function ScrollytellingProvider({ children }: { children: ReactNode }) {
  const [caps, setCaps] = useState<Capabilities>({ mode: "pending", reducedMotion: false, webgl: false });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const reducedMotion =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches || params.get("motion") === "reduce";
    const webgl = detectWebGL() && params.get("webgl") !== "off";
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    const small = window.matchMedia("(max-width: 820px)").matches;
    const weak = (nav.deviceMemory ?? 8) <= 4 || (navigator.hardwareConcurrency ?? 8) <= 4 || !!nav.connection?.saveData;
    const mode: ExperienceMode = reducedMotion ? "static" : small || weak ? "lite" : "full";
    setCaps({ mode, reducedMotion, webgl });
    document.documentElement.dataset.experience = mode;
  }, []);

  useEffect(() => {
    if (caps.mode === "pending" || caps.reducedMotion) return;
    // Défilement inertiel, synchronisé avec ScrollTrigger. Pas de hijacking :
    // la molette, le clavier et la barre de défilement gardent la main.
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true, touchMultiplier: 1.2, anchors: { offset: -64 } });
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, [caps.mode, caps.reducedMotion]);

  return <Ctx.Provider value={caps}>{children}</Ctx.Provider>;
}
