import * as THREE from "three";
import { fabricNormalMap, stripeMap, type Weave } from "./fabricTextures";

/** Uniforms partagés par toutes les pièces d'un même vêtement. */
export function createGarmentUniforms() {
  return {
    uCut: { value: 10 }, // hauteur (monde) de la ligne de lumière
    uCutSide: { value: 0 }, // 0 : visible ; 1 : visible sous la ligne ; -1 : visible au-dessus
    uGlow: { value: new THREE.Color("#e5c78b") },
    uGlowAmt: { value: 0 },
    uWave: { value: 0 }, // amplitude du mouvement de tissu
    uTime: { value: 0 },
  };
}
export type GarmentUniforms = ReturnType<typeof createGarmentUniforms>;

/**
 * Injecte dans un matériau standard/physique :
 * - le mouvement de tissu (déplacement en espace monde, cohérent entre les pièces),
 * - la révélation par une ligne de lumière dorée (découpe + lisière lumineuse).
 */
export function patchGarmentMaterial<T extends THREE.MeshStandardMaterial>(mat: T, u: GarmentUniforms): T {
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, u);
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
        uniform float uWave; uniform float uTime; varying float vWY;`,
      )
      .replace(
        "#include <project_vertex>",
        `vec4 wp = modelMatrix * vec4(transformed, 1.0);
        vWY = wp.y;
        float hang = smoothstep(1.3, -1.7, wp.y);
        wp.z += uWave * 0.075 * hang * sin(wp.y * 2.3 - uTime * 1.25 + wp.x * 0.8);
        wp.x += uWave * 0.035 * hang * sin(uTime * 0.85 + wp.y * 1.6);
        vec4 mvPosition = viewMatrix * wp;
        gl_Position = projectionMatrix * mvPosition;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        uniform float uCut; uniform float uCutSide; uniform vec3 uGlow; uniform float uGlowAmt; varying float vWY;`,
      )
      .replace(
        "void main() {",
        `void main() {
        if (uCutSide * (vWY - uCut) > 0.0) discard;`,
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        float edge = 1.0 - smoothstep(0.0, 0.07, abs(vWY - uCut));
        totalEmissiveRadiance += uGlow * edge * uGlowAmt * 2.5;`,
      );
  };
  mat.customProgramCacheKey = () => "qplus-garment";
  return mat;
}

export function createFabricMaterial(opts: {
  color: string;
  weave: Weave;
  repeat: number;
  mask?: THREE.Texture;
  uniforms: GarmentUniforms;
  sheen?: string;
  stripe?: string;
  stripeRepeat?: number;
}) {
  const normalMap = fabricNormalMap(opts.weave).clone();
  normalMap.needsUpdate = true;
  normalMap.repeat.set(opts.repeat, opts.repeat * 1.1);
  const mat = new THREE.MeshPhysicalMaterial({
    color: opts.color,
    roughness: 0.86,
    metalness: 0,
    sheen: 1,
    sheenRoughness: 0.55,
    sheenColor: new THREE.Color(opts.sheen ?? "#e5c78b"),
    normalMap,
    normalScale: new THREE.Vector2(0.55, 0.55),
    side: THREE.FrontSide,
  });
  if (opts.stripe) {
    const map = stripeMap(opts.stripe).clone();
    map.needsUpdate = true;
    map.repeat.set(opts.stripeRepeat ?? 60, 1);
    mat.map = map;
  }
  if (opts.mask) {
    mat.alphaMap = opts.mask;
    mat.alphaTest = 0.5;
  }
  return patchGarmentMaterial(mat, opts.uniforms);
}
