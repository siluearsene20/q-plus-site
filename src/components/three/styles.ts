import type { GarmentStyle } from "./GarmentModel";
import type { GarmentKind } from "./garmentGeometry";

/**
 * Coloris tirés des photos du shooting Q+ (polos noir et vert forêt,
 * chemises col mao rayée bleu/blanc et turquoise). Teintes estimées à l'œil
 * sur les photos : à recaler avec les références couleur exactes.
 * Le tricot n'a pas encore été photographié : coloris provisoire.
 */
export interface Colorway {
  id: string;
  label: string;
  swatch: string;
  style: GarmentStyle;
}

export const COLORWAYS: Record<GarmentKind, Colorway[]> = {
  polo: [
    { id: "noir", label: "Noir", swatch: "#141414", style: { color: "#161616", weave: "pique", repeat: 46, trim: "#181818", sheen: "#6b6b6b", button: "#1e1e1e" } },
    { id: "vert", label: "Vert forêt", swatch: "#1f3b2b", style: { color: "#1b3426", weave: "pique", repeat: 46, trim: "#1d3829", sheen: "#6f7d72", button: "#d9d6cc" } },
  ],
  shirt: [
    { id: "rayee", label: "Rayée bleu et blanc", swatch: "#a9bde3", style: { color: "#ffffff", weave: "poplin", repeat: 40, sheen: "#d9dfe9", stripe: "#8ea7d8", pocket: true } },
    { id: "turquoise", label: "Turquoise", swatch: "#5fd6c4", style: { color: "#5cd0bf", weave: "poplin", repeat: 40, trim: "#59cbba", sheen: "#c9f2ea" } },
  ],
  knit: [
    { id: "provisoire", label: "Coloris à venir", swatch: "#8a6f4c", style: { color: "#8a6f4c", weave: "jersey", repeat: 34, trim: "#7d6444", sheen: "#b89b70" } },
  ],
};

export const GARMENT_STYLES: Record<GarmentKind, GarmentStyle> = {
  polo: COLORWAYS.polo[0].style,
  shirt: COLORWAYS.shirt[0].style,
  knit: COLORWAYS.knit[0].style,
};
