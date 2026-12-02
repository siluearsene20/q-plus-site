/**
 * État narratif partagé entre le DOM (GSAP ScrollTrigger) et les scènes photo.
 * Objet mutable volontairement : il est écrit à chaque événement de scroll
 * et lu à chaque frame, sans provoquer de rendu React.
 */
export const CHAPTERS = [
  "enter",
  "polo",
  "details",
  "shirt",
  "knit",
  "movement",
  "tech",
  "wardrobe",
] as const;

export type ChapterId = (typeof CHAPTERS)[number];

export const story = {
  /** progression 0→1 de chaque chapitre 3D */
  progress: Object.fromEntries(CHAPTERS.map((c) => [c, 0])) as Record<ChapterId, number>,
  /** opacité cible du canvas (0 hors de la zone 3D) */
  canvasOpacity: 0,
  /** position globale dans le récit : somme des progressions (0 → 7) */
  get t() {
    let sum = 0;
    for (const c of CHAPTERS) sum += this.progress[c];
    return sum;
  },
};
