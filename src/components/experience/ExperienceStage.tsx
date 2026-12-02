"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useState, type ReactNode } from "react";
import { useExperience } from "./ScrollytellingProvider";

const SceneCanvas = dynamic(() => import("../three/SceneCanvas"), { ssr: false });

/** Si WebGL échoue en cours de route, le récit reste lisible sans la scène. */
class ExperienceErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn("[Q+] Scène 3D désactivée :", error);
    document.documentElement.dataset.experience = "static";
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** Monte le canvas WebGL persistant uniquement quand l'appareil le permet. */
export function ExperienceStage() {
  const { mode } = useExperience();
  // La scène 3D (et ses géométries) n'est préparée qu'au premier défilement :
  // la bannière vidéo s'affiche sans attendre le WebGL.
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (armed) return;
    const arm = () => setArmed(true);
    if (window.scrollY > 40) arm();
    window.addEventListener("scroll", arm, { once: true, passive: true });
    window.addEventListener("keydown", arm, { once: true });
    return () => {
      window.removeEventListener("scroll", arm);
      window.removeEventListener("keydown", arm);
    };
  }, [armed]);
  if (!armed || (mode !== "full" && mode !== "lite")) return null;
  return (
    <ExperienceErrorBoundary>
      <SceneCanvas detail={mode === "full" ? "high" : "low"} />
    </ExperienceErrorBoundary>
  );
}
