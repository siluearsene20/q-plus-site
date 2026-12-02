"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import { GarmentModel } from "../three/GarmentModel";
import { createGarmentUniforms } from "../three/FabricMaterial";
import { COLORWAYS } from "../three/styles";
import type { GarmentKind } from "../three/garmentGeometry";
import { useExperience } from "../experience/ScrollytellingProvider";

/**
 * Visualisation 360° : rotation à la souris / au doigt / au clavier,
 * zoom sur les détails, changement de coloris. Sans WebGL : rien n'est monté
 * et la page garde ses photographies.
 */
export function ProductViewer360({ kind, title }: { kind: GarmentKind; title: string }) {
  const { webgl, reducedMotion, mode } = useExperience();
  const colorways = COLORWAYS[kind];
  const [cw, setCw] = useState(0);
  const [visible, setVisible] = useState(false);
  const [inView, setInView] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const controls = useRef<OrbitControlsImpl>(null);
  const uniforms = useMemo(() => createGarmentUniforms(), []);
  const wire = useMemo(() => new THREE.MeshBasicMaterial({ wireframe: true, transparent: true, opacity: 0, alphaTest: 0.01 }), []);

  // Chargement paresseux : la scène n'est créée qu'à l'approche du viewer.
  useEffect(() => {
    if (!box.current) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setVisible(true);
        setInView(e.isIntersecting); // rendu suspendu hors écran
      },
      { rootMargin: "300px" },
    );
    io.observe(box.current);
    return () => io.disconnect();
  }, [mode, webgl]); // le conteneur n'existe qu'une fois les capacités détectées

  const zoom = (f: number) => {
    const c = controls.current;
    if (!c) return;
    const cam = c.object as THREE.PerspectiveCamera;
    const d = THREE.MathUtils.clamp(cam.position.distanceTo(c.target) * f, 2.2, 9);
    cam.position.sub(c.target).setLength(d).add(c.target);
    c.update();
  };
  const rotate = (a: number) => {
    const c = controls.current;
    if (!c) return;
    c.setAzimuthalAngle(c.getAzimuthalAngle() + a);
    c.update();
  };

  if (mode === "pending" || !webgl) return null;

  return (
    <section aria-labelledby={`viewer-${kind}`} className="border-y border-gold/40 bg-noir text-ivory">
      <div className="grid md:grid-cols-12">
        <div className="flex flex-col justify-between gap-10 px-[var(--gutter)] py-12 md:col-span-4 md:py-16">
          <div>
            <p className="label text-gold">Vue 360°</p>
            <h2 id={`viewer-${kind}`} className="display mt-4 text-[clamp(2.2rem,4vw,3.6rem)]">
              {title}, <em className="text-champagne">sous tous les angles</em>
            </h2>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-ivory/65">
              Faites pivoter la pièce, rapprochez-vous des détails, changez de coloris.
            </p>
          </div>
          <fieldset>
            <legend className="label mb-4 text-champagne/80">Coloris — {colorways[cw].label}</legend>
            <div className="flex gap-3">
              {colorways.map((c, i) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCw(i)}
                  aria-pressed={cw === i}
                  aria-label={c.label}
                  className={`h-11 w-11 rounded-full border p-1 transition-colors ${cw === i ? "border-champagne" : "border-ivory/20 hover:border-ivory/50"}`}
                >
                  <span className="block h-full w-full rounded-full" style={{ background: c.swatch }} />
                </button>
              ))}
            </div>
          </fieldset>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Contrôles de la vue 3D">
            {[
              ["↺", "Tourner à gauche", () => rotate(-Math.PI / 6)],
              ["↻", "Tourner à droite", () => rotate(Math.PI / 6)],
              ["+", "Zoomer", () => zoom(0.8)],
              ["−", "Dézoomer", () => zoom(1.25)],
            ].map(([sym, label, fn]) => (
              <button
                key={label as string}
                type="button"
                onClick={fn as () => void}
                aria-label={label as string}
                className="h-11 w-11 border border-ivory/25 text-lg text-ivory/85 hover:border-champagne hover:text-champagne"
              >
                {sym as string}
              </button>
            ))}
          </div>
        </div>
        <div ref={box} className="relative h-[70svh] min-h-[420px] cursor-grab active:cursor-grabbing md:col-span-8">
          {visible && (
            <Canvas dpr={[1, 1.75]} camera={{ fov: 30, position: [0, 0.1, 7] }} frameloop={inView ? "always" : "never"} aria-hidden="true">
              <color attach="background" args={["#0c0c0c"]} />
              <ambientLight intensity={0.25} />
              <spotLight color="#f5efe4" position={[-4, 5, 4]} angle={0.6} penumbra={0.9} decay={2} distance={30} intensity={230} />
              <pointLight color="#c9a45c" position={[2.5, 2.5, -3.5]} decay={2} distance={20} intensity={80} />
              <directionalLight color="#9fb0c8" intensity={0.35} position={[4, -1, 3]} />
              <Environment resolution={128} frames={1}>
                <Lightformer form="rect" intensity={0.9} color="#e5c78b" position={[-5, 3, 2]} scale={[4, 6, 1]} target={[0, 0, 0]} />
                <Lightformer form="rect" intensity={0.8} color="#f7f4ed" position={[5, 1, 3]} scale={[3, 5, 1]} target={[0, 0, 0]} />
              </Environment>
              <Suspense fallback={null}>
                <GarmentModel kind={kind} style={colorways[cw].style} uniforms={uniforms} detail="high" wireMaterial={wire} />
              </Suspense>
              <OrbitControls
                ref={controls}
                enablePan={false}
                minDistance={2.2}
                maxDistance={9}
                minPolarAngle={Math.PI / 4}
                maxPolarAngle={(3 * Math.PI) / 4}
                autoRotate={!reducedMotion}
                autoRotateSpeed={0.6}
                enableDamping
              />
            </Canvas>
          )}
          <p className="label pointer-events-none absolute bottom-4 right-5 text-ivory/60">Modèle 3D provisoire</p>
        </div>
      </div>
    </section>
  );
}
