"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import gsap from "gsap";
import { story } from "../experience/story";
import { SceneManager } from "./SceneManager";
import { range } from "./keyframes";

/**
 * Canvas WebGL unique et persistant, fixé derrière les chapitres 02 à 08.
 * Le rendu est suspendu (frameloop « never ») dès qu'il n'est plus visible.
 */
export default function SceneCanvas({ detail }: { detail: "high" | "low" }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [dpr, setDpr] = useState(detail === "high" ? 1.75 : 1.25);

  useEffect(() => {
    let last = false;
    const tick = () => {
      const p = story.progress;
      const o = range(p.enter, 0.0, 0.55) * (1 - range(p.tech, 0.86, 1));
      if (wrap.current) wrap.current.style.opacity = String(o);
      const on = o > 0.001;
      if (on !== last) {
        last = on;
        setActive(on);
      }
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, []);

  return (
    <div ref={wrap} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0" style={{ opacity: 0 }}>
      <Canvas
        frameloop={active ? "always" : "never"}
        dpr={[1, dpr]}
        gl={{ antialias: detail === "high", powerPreference: "high-performance", alpha: false }}
        camera={{ fov: 32, near: 0.1, far: 60, position: [0, 0.2, 9] }}
      >
        <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(detail === "high" ? 1.75 : 1.25)} />
        <Suspense fallback={null}>
          <SceneManager detail={detail} />
        </Suspense>
      </Canvas>
    </div>
  );
}
