import * as THREE from "three";

/**
 * Construction procédurale des vêtements, sans Blender :
 * 1. une silhouette 2D (patron simplifié, demi-pièce symétrisée),
 * 2. une grille fine découpée par un masque alpha,
 * 3. un « gonflage » selon la distance au bord (vêtement porté sur mannequin invisible),
 * 4. une légère courbure de buste et des plis de drapé.
 * Ces modèles sont PROVISOIRES : à remplacer par des GLB issus des vraies pièces.
 */
export type GarmentKind = "polo" | "shirt" | "knit";

type P = [number, number];

// Demi-silhouettes (côté droit), du milieu de l'encolure au milieu de l'ourlet.
const HALF: Record<GarmentKind, P[]> = {
  polo: [
    [0, 1.3], [0.2, 1.37], [0.36, 1.48], [0.72, 1.4], [1.04, 1.3], [1.3, 1.08], [1.56, 0.74],
    [1.6, 0.66], [1.34, 0.46], [1.0, 0.74], [0.98, 0.2], [0.99, -0.6], [1.0, -1.34],
    [0.6, -1.4], [0, -1.42],
  ],
  shirt: [
    [0, 1.26], [0.18, 1.36], [0.33, 1.46], [0.7, 1.39], [1.07, 1.3], [1.3, 1.02], [1.5, 0.35],
    [1.7, -0.6], [1.82, -1.02], [1.5, -1.1], [1.36, -0.4], [1.18, 0.25], [1.0, 0.66],
    [0.97, 0.0], [0.98, -0.9], [1.0, -1.42], [0.75, -1.58], [0.35, -1.66], [0, -1.68],
  ],
  knit: [
    [0, 1.33], [0.2, 1.39], [0.37, 1.47], [0.74, 1.4], [1.1, 1.28], [1.34, 0.98], [1.55, 0.3],
    [1.74, -0.6], [1.84, -1.06], [1.52, -1.12], [1.38, -0.45], [1.2, 0.2], [1.03, 0.62],
    [1.02, 0.0], [1.03, -0.9], [1.02, -1.36], [0.6, -1.4], [0, -1.42],
  ],
};

export function outline(kind: GarmentKind): P[] {
  const right = HALF[kind];
  const left = right.slice(1, -1).reverse().map(([x, y]) => [-x, y] as P);
  return [...right, ...left];
}

function inside(pts: P[], x: number, y: number) {
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

function edgeDistance(pts: P[], x: number, y: number) {
  let d = Infinity;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [ax, ay] = pts[j];
    const [bx, by] = pts[i];
    const vx = bx - ax, vy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy)));
    d = Math.min(d, Math.hypot(x - ax - t * vx, y - ay - t * vy));
  }
  return d;
}

const PROFILE: Record<GarmentKind, { depth: number; reach: number; folds: number }> = {
  polo: { depth: 0.36, reach: 0.5, folds: 0.018 },
  shirt: { depth: 0.32, reach: 0.46, folds: 0.024 },
  knit: { depth: 0.42, reach: 0.55, folds: 0.03 },
};

export interface GarmentGeometry {
  front: THREE.BufferGeometry;
  back: THREE.BufferGeometry;
  wire: THREE.BufferGeometry;
  mask: THREE.Texture;
  /** hauteur de la face avant en (x, y) — pour poser col, boutons, logo */
  surfaceZ: (x: number, y: number) => number;
}

export function buildGarment(kind: GarmentKind, detail: "high" | "low" = "high"): GarmentGeometry {
  const pts = outline(kind);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const minX = Math.min(...xs) - 0.04, maxX = Math.max(...xs) + 0.04;
  const minY = Math.min(...ys) - 0.04, maxY = Math.max(...ys) + 0.04;
  const w = maxX - minX, h = maxY - minY;
  const { depth, reach, folds } = PROFILE[kind];

  const bodyCurve = (x: number) => 0.06 - 0.075 * x * x;
  const inflate = (x: number, y: number) => {
    if (!inside(pts, x, y)) return 0;
    const s = Math.min(edgeDistance(pts, x, y) / reach, 1);
    const round = Math.sqrt(1 - (1 - s) * (1 - s));
    const drape =
      folds * s * (Math.sin(x * 7.3 + y * 2.1) + 0.6 * Math.sin(y * 11.0 - x * 3.7) + 0.4 * Math.sin(x * 17 + y * 9));
    // L'ourlet est ouvert : le volume s'affine vers le bas du vêtement.
    const hem = 0.72 + 0.28 * Math.min(1, Math.max(0, (y + 1.5) / 0.9));
    return depth * round * hem + drape;
  };
  const surfaceZ = (x: number, y: number) => bodyCurve(x) + inflate(x, y);

  const make = (sx: number, sy: number, sign: 1 | -1) => {
    const g = new THREE.PlaneGeometry(w, h, sx, sy);
    g.translate(minX + w / 2, minY + h / 2, 0);
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i);
      pos.setZ(i, bodyCurve(x) + sign * inflate(x, y));
    }
    if (sign < 0) {
      const idx = g.index!;
      for (let i = 0; i < idx.count; i += 3) {
        const a = idx.getX(i);
        idx.setX(i, idx.getX(i + 2));
        idx.setX(i + 2, a);
      }
    }
    g.computeVertexNormals();
    return g;
  };

  const seg = detail === "high" ? 1 : 0.6;
  const sx = Math.round(150 * seg), sy = Math.round(180 * seg);
  const front = make(sx, sy, 1);
  const back = make(sx, sy, -1);
  const wire = make(34, 42, 1);

  const S = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, S, S);
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  pts.forEach(([x, y], i) => {
    const px = ((x - minX) / w) * S;
    const py = (1 - (y - minY) / h) * S;
    if (i) ctx.lineTo(px, py);
    else ctx.moveTo(px, py);
  });
  ctx.closePath();
  ctx.fill();
  const mask = new THREE.CanvasTexture(canvas);
  mask.colorSpace = THREE.NoColorSpace;

  return { front, back, wire, mask, surfaceZ };
}
