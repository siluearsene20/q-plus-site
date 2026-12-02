"use client";

import { forwardRef, useEffect, useMemo } from "react";
import * as THREE from "three";
import { useTexture } from "@react-three/drei";
import { buildGarment, type GarmentKind } from "./garmentGeometry";
import { createFabricMaterial, patchGarmentMaterial, type GarmentUniforms } from "./FabricMaterial";
import type { Weave } from "./fabricTextures";
import { asset } from "@/lib/asset";

export interface GarmentStyle {
  color: string;
  weave: Weave;
  repeat: number;
  trim?: string; // couleur des bords-côtes / poignets
  sheen?: string; // reflet du tissu en lumière rasante
  stripe?: string; // couleur de rayure (chemise rayée)
  button?: string; // couleur des boutons
  pocket?: boolean; // poche poitrine
}

interface Props {
  kind: GarmentKind;
  style: GarmentStyle;
  uniforms: GarmentUniforms;
  detail: "high" | "low";
  wireMaterial: THREE.Material;
}

/** Vêtement procédural complet : corps, col, patte, boutons, poignets, logo. */
export const GarmentModel = forwardRef<THREE.Group, Props>(function GarmentModel(
  { kind, style, uniforms, detail, wireMaterial },
  ref,
) {
  const logo = useTexture(asset("/brand/mark.png"));

  const built = useMemo(() => {
    const g = buildGarment(kind, detail);
    const body = createFabricMaterial({ color: style.color, weave: style.weave, repeat: style.repeat, mask: g.mask, uniforms, sheen: style.sheen, stripe: style.stripe, stripeRepeat: 64 });
    const trim = createFabricMaterial({ color: style.trim ?? style.color, weave: kind === "knit" || kind === "polo" ? "rib" : style.weave, repeat: 6, uniforms, sheen: style.sheen, stripe: style.stripe, stripeRepeat: 22 });
    const button = patchGarmentMaterial(
      new THREE.MeshPhysicalMaterial({ color: style.button ?? "#efe9dc", roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.15, sheen: 0.4 }),
      uniforms,
    );
    const collar = trim.clone();
    collar.side = THREE.DoubleSide;
    collar.onBeforeCompile = trim.onBeforeCompile;
    collar.customProgramCacheKey = trim.customProgramCacheKey;
    const wire = wireMaterial.clone() as THREE.MeshBasicMaterial;
    wire.alphaMap = g.mask;
    const pocket = createFabricMaterial({ color: style.color, weave: style.weave, repeat: 4, uniforms, sheen: style.sheen, stripe: style.stripe, stripeRepeat: 6 });
    return { g, body, trim, collar, button, wire, pocket };
  }, [kind, detail, style, uniforms, wireMaterial]);

  const logoMat = useMemo(() => {
    logo.colorSpace = THREE.SRGBColorSpace;
    logo.anisotropy = 8;
    return patchGarmentMaterial(
      new THREE.MeshStandardMaterial({ map: logo, transparent: true, alphaTest: 0.08, roughness: 0.4, metalness: 0.55, depthWrite: false }),
      uniforms,
    );
  }, [logo, uniforms]);

  useEffect(
    () => () => {
      const { g, body, trim, collar, button, wire, pocket } = built;
      [g.front, g.back, g.wire].forEach((x) => x.dispose());
      g.mask.dispose();
      [body, trim, collar, button, wire, pocket].forEach((m) => m.dispose());
    },
    [built],
  );

  const { g, body, trim, collar, button, wire, pocket } = built;
  const z = g.surfaceZ;

  return (
    <group ref={ref}>
      <mesh geometry={g.front} material={body} />
      <mesh geometry={g.back} material={body} />
      <mesh geometry={g.wire} material={wire} name="pattern" position-z={0.012} />

      {kind === "polo" && (
        <>
          {/* Col polo : bande rabattue, ouverte devant */}
          <mesh material={collar} position={[0, 1.4, 0.04]} rotation-x={0.32}>
            <cylinderGeometry args={[0.31, 0.43, 0.17, 64, 1, true, 0.14 * Math.PI, 1.72 * Math.PI]} />
          </mesh>
          {/* Patte de boutonnage */}
          <mesh material={body} position={[0, 1.02, z(0, 1.02) + 0.01]} rotation-x={-0.12}>
            <boxGeometry args={[0.15, 0.5, 0.03]} />
          </mesh>
          {[1.16, 1.0, 0.84].map((y) => (
            <mesh key={y} material={button} position={[0, y, Math.max(z(0, y), z(0, 1.02)) + 0.04]} rotation-x={Math.PI / 2}>
              <cylinderGeometry args={[0.03, 0.03, 0.014, 28]} />
            </mesh>
          ))}
          {/* Q+ brodé or côté cœur, comme sur les photos du shooting */}
          <mesh material={logoMat} position={[0.5, 0.78, Math.max(z(0.38, 0.78), z(0.62, 0.78)) + 0.012]}>
            <planeGeometry args={[0.24, 0.19]} />
          </mesh>
        </>
      )}

      {kind === "shirt" && (
        <>
          {/* Col mao : pied de col droit, ouvert devant */}
          <mesh material={collar} position={[0, 1.45, 0.03]} rotation-x={0.22}>
            <cylinderGeometry args={[0.3, 0.32, 0.17, 64, 1, true, 0.07 * Math.PI, 1.86 * Math.PI]} />
          </mesh>
          {/* Poche poitrine, côté cœur (vue sur la chemise rayée du shooting) */}
          {style.pocket && (
            <mesh material={pocket} position={[0.52, 0.58, Math.max(z(0.36, 0.58), z(0.68, 0.58)) + 0.01]}>
              <boxGeometry args={[0.36, 0.42, 0.012]} />
            </mesh>
          )}
          <mesh material={body} position={[0, -0.15, z(0, -0.15) + 0.01]}>
            <boxGeometry args={[0.16, 2.75, 0.016]} />
          </mesh>
          {[1.12, 0.78, 0.44, 0.1, -0.24, -0.58, -0.92, -1.26].map((y) => (
            <mesh key={y} material={button} position={[0, y, z(0, y) + 0.026]} rotation-x={Math.PI / 2}>
              <cylinderGeometry args={[0.026, 0.026, 0.012, 28]} />
            </mesh>
          ))}
          {/* Poignets */}
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 1.66, -0.96, 0.06]} rotation-z={s * 0.23}>
              <mesh material={trim}>
                <cylinderGeometry args={[0.17, 0.17, 0.3, 32, 1, true]} />
              </mesh>
              <mesh material={button} position={[s * 0.05, 0, 0.17]} rotation-x={Math.PI / 2}>
                <cylinderGeometry args={[0.022, 0.022, 0.01, 24]} />
              </mesh>
            </group>
          ))}
        </>
      )}

      {kind === "knit" && (
        <>
          {/* Encolure ronde en bord-côte */}
          <mesh material={collar} position={[0, 1.42, 0.05]} rotation-x={0.42}>
            <cylinderGeometry args={[0.31, 0.36, 0.13, 72, 1, true]} />
          </mesh>
          {/* Poignets bord-côte */}
          {[-1, 1].map((s) => (
            <mesh key={s} material={trim} position={[s * 1.68, -1.0, 0.06]} rotation-z={s * 0.22}>
              <cylinderGeometry args={[0.18, 0.17, 0.32, 40, 1]} />
            </mesh>
          ))}
          {/* Q+ brodé, comme sur les polos (indication du fondateur) */}
          <mesh material={logoMat} position={[0.5, 0.74, Math.max(z(0.38, 0.74), z(0.62, 0.74)) + 0.014]}>
            <planeGeometry args={[0.24, 0.19]} />
          </mesh>
          {/* Bas bord-côte */}
          <mesh material={trim} position={[0, -1.28, 0.06]} scale={[1, 1, 0.42]}>
            <cylinderGeometry args={[1.02, 1.0, 0.24, 72, 1]} />
          </mesh>
        </>
      )}
    </group>
  );
});
