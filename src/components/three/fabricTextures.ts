import * as THREE from "three";

/**
 * Normal maps textiles procédurales (aucune image externe).
 * Chaque motif est d'abord une carte de hauteur, convertie en normales.
 * Ce sont des approximations visuelles de structures d'armure/maille,
 * pas des scans des tissus Q+ (qui n'ont pas encore été fournis).
 */
export type Weave = "pique" | "poplin" | "jersey" | "rib";

const TAU = Math.PI * 2;

function height(weave: Weave, u: number, v: number): number {
  switch (weave) {
    case "pique": {
      // Petites alvéoles en quinconce, typiques du piqué de polo.
      const n = 8;
      const row = Math.floor(v * n);
      const uu = u * n + (row % 2) * 0.5;
      const cx = uu - Math.floor(uu) - 0.5;
      const cy = v * n - row - 0.5;
      const r = Math.sqrt(cx * cx + cy * cy);
      return 1 - Math.min(1, r * 2.1) ** 2;
    }
    case "poplin": {
      // Armure toile serrée : trame et chaîne qui alternent.
      const n = 16;
      const a = Math.sin(u * n * TAU) * 0.5 + 0.5;
      const b = Math.sin(v * n * TAU) * 0.5 + 0.5;
      const checker = (Math.floor(u * n * 2) + Math.floor(v * n * 2)) % 2;
      return checker ? a : b;
    }
    case "jersey": {
      // Colonnes de mailles en V.
      const cols = 8;
      const rows = 10;
      const cu = u * cols;
      const lx = cu - Math.floor(cu);
      const side = Math.abs(lx - 0.5);
      const loop = Math.sin(Math.PI * lx);
      const vv = v * rows + side * 0.9;
      const ridge = 0.5 + 0.5 * Math.cos((vv - Math.floor(vv)) * TAU);
      return loop * (0.35 + 0.65 * ridge);
    }
    case "rib": {
      // Côtes verticales (bord-côte des cols, poignets et bas).
      const cols = 10;
      const lx = (u * cols) % 1;
      return Math.pow(Math.sin(Math.PI * lx), 0.7);
    }
  }
}

const cache = new Map<Weave, THREE.Texture>();

export function fabricNormalMap(weave: Weave, size = 256): THREE.Texture {
  const hit = cache.get(weave);
  if (hit) return hit;
  const h = new Float32Array(size * size);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) h[y * size + x] = height(weave, x / size, y / size);

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(size, size);
  const at = (x: number, y: number) => h[((y + size) % size) * size + ((x + size) % size)];
  const strength = 2.2;
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * strength;
      const dy = (at(x, y + 1) - at(x, y - 1)) * strength;
      const len = Math.hypot(dx, dy, 1);
      const i = (y * size + x) * 4;
      img.data[i] = ((-dx / len) * 0.5 + 0.5) * 255;
      img.data[i + 1] = ((dy / len) * 0.5 + 0.5) * 255;
      img.data[i + 2] = ((1 / len) * 0.5 + 0.5) * 255;
      img.data[i + 3] = 255;
    }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.NoColorSpace;
  tex.anisotropy = 8;
  cache.set(weave, tex);
  return tex;
}

const stripeCache = new Map<string, THREE.Texture>();

/** Rayure verticale fine (chemise rayée bleu/blanc du shooting). */
export function stripeMap(ink: string, ground = "#f6f5f1"): THREE.Texture {
  const hit = stripeCache.get(ink);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 4;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = ground;
  ctx.fillRect(0, 0, 64, 4);
  ctx.fillStyle = ink;
  ctx.fillRect(0, 0, 26, 4);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  stripeCache.set(ink, tex);
  return tex;
}
