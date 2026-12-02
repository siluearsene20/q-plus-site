"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { GarmentModel } from "@/components/three/GarmentModel";
import { COLORWAYS } from "@/components/three/styles";
import { createGarmentUniforms } from "@/components/three/FabricMaterial";
import type { GarmentKind } from "@/components/three/garmentGeometry";


export function StudioScene() {
  const [kind, setKind] = useState<GarmentKind | null>(null);
  const [rot, setRot] = useState(0);
  const [cw, setCw] = useState(0);
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    setKind((q.get("g") as GarmentKind) ?? "polo");
    setRot(Number(q.get("r") ?? -0.35));
    setCw(Number(q.get("c") ?? 0));
  }, []);
  const uniforms = useMemo(() => createGarmentUniforms(), []);
  const wire = useMemo(() => new THREE.MeshBasicMaterial({ wireframe: true, transparent: true, opacity: 0, alphaTest: 0.01 }), []);
  if (!kind) return null;
  return (
    <div className="fixed inset-0 z-[100] bg-noir">
      <Canvas dpr={2} camera={{ fov: 30, position: [0, 0.05, 7.6] }} gl={{ preserveDrawingBuffer: true }}>
        <color attach="background" args={["#0c0c0c"]} />
        <ambientLight intensity={0.12} />
        <spotLight color="#f5efe4" position={[-4, 5, 4]} angle={0.55} penumbra={0.9} decay={2} distance={30} intensity={220} />
        <pointLight color="#c9a45c" position={[2.5, 2.5, -3.5]} decay={2} distance={20} intensity={80} />
        <directionalLight color="#9fb0c8" intensity={0.25} position={[4, -1, 3]} />
        <Environment resolution={128} frames={1}>
          <Lightformer form="rect" intensity={0.9} color="#e5c78b" position={[-5, 3, 2]} scale={[4, 6, 1]} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={0.6} color="#f7f4ed" position={[5, 1, 3]} scale={[3, 5, 1]} target={[0, 0, 0]} />
        </Environment>
        <Suspense fallback={null}>
          <group rotation-y={rot}>
            <GarmentModel kind={kind} style={COLORWAYS[kind][cw]?.style ?? COLORWAYS[kind][0].style} uniforms={uniforms} detail="high" wireMaterial={wire} />
          </group>
        </Suspense>
      </Canvas>
    </div>
  );
}
