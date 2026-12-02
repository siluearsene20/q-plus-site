"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { story } from "../experience/story";
import { GarmentModel } from "./GarmentModel";
import { GARMENT_STYLES as STYLES } from "@/components/three/styles";
import { createGarmentUniforms } from "./FabricMaterial";
import { track, track3, range, type Key } from "./keyframes";

/**
 * Le « réalisateur » de la scène : traduit la position dans le récit (t ∈ [0, 7])
 * en caméra, lumière, position des vêtements, transitions et mouvement du tissu.
 *  0→1 entrée · 1→2 polo · 2→3 détails · 3→4 chemise · 4→5 tricot · 5→6 mouvement · 6→7 mode × technologie
 */


type V3 = [number, number, number];

const CAM: Key<V3>[] = [
  [0, [0, 0.2, 9]],
  [1, [0, 0.1, 5.6]],
  [1.25, [0.1, 1.08, 2.4]],
  [1.45, [0.35, 0.95, 1.95]],
  [1.64, [1.5, 0.8, 2.3]],
  [1.85, [0, 0.2, 5.2]],
  [2.0, [0, 0.1, 5.4]],
  [2.25, [-0.3, 0.15, 1.0]],
  [2.75, [-0.05, -0.25, 0.8]],
  [3.0, [0, 0, 5.8]],
  [3.3, [0, 0, 5.6]],
  [3.47, [0.1, 1.25, 2.3]],
  [3.66, [2.7, -0.6, 2.4]],
  [3.83, [0.25, 0.2, 1.95]],
  [3.97, [0, 0, 5.2]],
  [4.1, [-0.4, -0.3, 0.75]],
  [4.36, [0, 0, 5.6]],
  [4.55, [0.2, 1.2, 2.3]],
  [4.72, [-0.3, 0.25, 0.95]],
  [4.88, [0, -1.0, 2.8]],
  [5.0, [0, 0, 6.2]],
  [5.3, [0, 0.1, 10.8]],
  [6.0, [0, 0.2, 10.2]],
  [6.25, [0, 0, 6.2]],
  [7.0, [0.4, 0, 5.4]],
];
const LOOK: Key<V3>[] = [
  [0, [0, 0, 0]],
  [1, [0, 0, 0]],
  [1.25, [0, 1.08, 0]],
  [1.45, [0.12, 0.95, 0]],
  [1.64, [0.55, 0.78, 0]],
  [1.85, [0, 0, 0]],
  [2.25, [-0.3, 0.15, 0]],
  [2.75, [-0.05, -0.25, 0]],
  [3.0, [0, 0, 0]],
  [3.3, [0, 0, 0]],
  [3.47, [0, 1.25, 0]],
  [3.66, [1.5, -0.9, 0]],
  [3.83, [0, 0.2, 0]],
  [3.97, [0, 0, 0]],
  [4.1, [-0.4, -0.3, 0]],
  [4.36, [0, 0, 0]],
  [4.55, [0, 1.25, 0]],
  [4.72, [-0.3, 0.25, 0]],
  [4.88, [0, -1.2, 0]],
  [5.0, [0, 0, 0]],
  [7.0, [0, 0, 0]],
];

const ROT = {
  polo: [[0, -0.7], [1, -0.5], [1.25, 0], [1.45, 0], [1.64, 0.3], [1.85, Math.PI], [2.0, Math.PI * 2], [5.3, Math.PI * 2 + 0.35], [6.0, Math.PI * 2 + 0.2]] as Key<number>[],
  shirt: [[3.0, -0.45], [3.3, -0.2], [3.47, 0], [3.66, -0.2], [3.83, 0], [5.3, 0], [6.25, 0], [7.0, 0.65]] as Key<number>[],
  knit: [[4.1, 0.1], [4.36, -0.35], [4.55, 0], [4.88, 0], [5.0, -0.15], [5.3, -0.3]] as Key<number>[],
};
const POS = {
  polo: [[0, [0, 0, 0]], [3.3, [0, 0, 0]], [3.31, [-9, 0, 0]], [5.0, [-9, 0, 0]], [5.3, [-3.5, 0, 0]], [6.0, [-3.5, 0, 0]], [6.25, [-10, 0, 0]]] as Key<V3>[],
  shirt: [[0, [0, 0, 0]], [4.17, [0, 0, 0]], [4.18, [0, -7, 0]], [5.0, [0, -7, 0]], [5.3, [0, 0, 0]], [7, [0, 0, 0]]] as Key<V3>[],
  knit: [[5.0, [0, 0, 0]], [5.3, [3.5, 0, 0]], [6.0, [3.5, 0, 0]], [6.25, [10, 0, 0]]] as Key<V3>[],
};

export function SceneManager({ detail }: { detail: "high" | "low" }) {
  const { camera, size } = useThree();
  const groups = {
    polo: useRef<THREE.Group>(null),
    shirt: useRef<THREE.Group>(null),
    knit: useRef<THREE.Group>(null),
  };
  const key = useRef<THREE.SpotLight>(null);
  const rim = useRef<THREE.PointLight>(null);
  const smooth = useRef(0);

  const uniforms = useMemo(
    () => ({ polo: createGarmentUniforms(), shirt: createGarmentUniforms(), knit: createGarmentUniforms() }),
    [],
  );
  const wireMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({ color: "#c9a45c", wireframe: true, transparent: true, opacity: 0, alphaTest: 0.01, depthWrite: false }),
    [],
  );
  const tmpCam = useMemo(() => new THREE.Vector3(), []);
  const tmpLook = useMemo(() => new THREE.Vector3(), []);
  const tmpPos = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, dt) => {
    const target = story.t;
    smooth.current += (target - smooth.current) * (1 - Math.exp(-Math.min(dt, 0.05) * 5));
    const t = smooth.current;
    const time = state.clock.elapsedTime;

    // Caméra — la distance est adaptée aux écrans verticaux.
    track3(CAM, t, tmpCam);
    track3(LOOK, t, tmpLook);
    const aspect = size.width / size.height;
    const k = aspect < 1 ? Math.min(2.4, 1.05 / aspect) : aspect < 1.3 ? 1.2 : 1;
    const zoomOut = range(t, 4.9, 5.3) * (1 - range(t, 6.0, 6.25));
    const kk = 1 + (k - 1) * (0.55 + 0.45 * zoomOut);
    camera.position.copy(tmpCam).sub(tmpLook).multiplyScalar(kk).add(tmpLook);
    camera.position.y += Math.sin(time * 0.35) * 0.02;
    camera.lookAt(tmpLook);

    // Lumière : révélation initiale, puis lumière rasante pendant les détails.
    if (key.current) {
      key.current.intensity = 220 * range(t, 0.05, 0.75);
      const sweep = range(t, 2.0, 3.0);
      key.current.position.set(-4 + 8 * sweep * (t < 3 ? 1 : 0) + (t >= 3 ? -3 : 0), 5, 4 - 2.5 * Math.sin(sweep * Math.PI));
    }
    if (rim.current) rim.current.intensity = 30 + 50 * range(t, 0.3, 1.0);

    // Transitions par ligne de lumière dorée.
    const scanShirt = range(t, 3.0, 3.3);
    const scanKnit = range(t, 4.08, 4.17);
    const lineShirt = 1.9 - 3.9 * scanShirt;
    const lineKnit = 1.9 - 3.9 * scanKnit;
    const lineup = t >= 5.0;
    const glow = (s: number) => Math.sin(Math.PI * s);

    const u = uniforms;
    u.polo.uCutSide.value = lineup ? 0 : 1;
    u.polo.uCut.value = lineShirt;
    u.polo.uGlowAmt.value = glow(scanShirt);
    u.shirt.uCutSide.value = lineup ? 0 : t < 4.08 ? -1 : 1;
    u.shirt.uCut.value = t < 4.08 ? lineShirt : lineKnit;
    u.shirt.uGlowAmt.value = t < 4.08 ? glow(scanShirt) : glow(scanKnit);
    u.knit.uCutSide.value = lineup ? 0 : -1;
    u.knit.uCut.value = lineKnit;
    u.knit.uGlowAmt.value = glow(scanKnit);

    const wave = range(t, 5.25, 5.75) * (1 - range(t, 5.9, 6.15));
    (["polo", "shirt", "knit"] as const).forEach((id, i) => {
      const g = groups[id].current;
      if (!g) return;
      u[id].uTime.value = time;
      u[id].uWave.value = wave;
      track3(POS[id], t, tmpPos);
      g.position.copy(tmpPos);
      g.position.y += Math.sin(time * 0.6 + i * 1.7) * 0.03 + Math.sin(time * 1.1 + i) * wave * 0.05;
      g.rotation.y = track(ROT[id], t) + Math.sin(time * 0.7 + i * 2) * wave * 0.18;
      g.rotation.z = Math.sin(time * 0.5 + i) * wave * 0.03;
      const hidden =
        (id === "polo" && !lineup && t > 3.3) ||
        (id === "shirt" && !lineup && (t < 3.0 || t > 4.17)) ||
        (id === "knit" && !lineup && t < 4.08) ||
        Math.abs(g.position.x) > 8.5 ||
        g.position.y < -6.5;
      g.visible = !hidden;
    });

    // Chapitre 08 : le patron numérique apparaît sur la chemise.
    wireMaterial.opacity = 0;
    const pattern = groups.shirt.current?.getObjectByName("pattern") as THREE.Mesh | undefined;
    if (pattern) (pattern.material as THREE.MeshBasicMaterial).opacity = 0.55 * range(t, 6.15, 6.45);
  });

  return (
    <>
      <color attach="background" args={["#0c0c0c"]} />
      <fog attach="fog" args={["#0c0c0c", 12, 40]} />
      <ambientLight intensity={0.12} />
      <spotLight ref={key} color="#f5efe4" position={[-4, 5, 4]} angle={0.55} penumbra={0.9} decay={2} distance={30} />
      <pointLight ref={rim} color="#c9a45c" position={[2.5, 2.5, -3.5]} decay={2} distance={20} />
      <directionalLight color="#9fb0c8" intensity={0.25} position={[4, -1, 3]} />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={0.9} color="#e5c78b" position={[-5, 3, 2]} scale={[4, 6, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={0.6} color="#f7f4ed" position={[5, 1, 3]} scale={[3, 5, 1]} target={[0, 0, 0]} />
        <Lightformer form="ring" intensity={0.8} color="#96743c" position={[0, 4, -5]} scale={3} target={[0, 0, 0]} />
      </Environment>

      <GarmentModel ref={groups.polo} kind="polo" style={STYLES.polo} uniforms={uniforms.polo} detail={detail} wireMaterial={wireMaterial} />
      <GarmentModel ref={groups.shirt} kind="shirt" style={STYLES.shirt} uniforms={uniforms.shirt} detail={detail} wireMaterial={wireMaterial} />
      <GarmentModel ref={groups.knit} kind="knit" style={STYLES.knit} uniforms={uniforms.knit} detail={detail} wireMaterial={wireMaterial} />
    </>
  );
}
