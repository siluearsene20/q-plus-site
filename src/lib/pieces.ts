import { asset } from "./asset";
import type { CollectionSlug, Photo } from "./catalog";

/**
 * Les pièces Q+ présentées sur le site (une fiche par coloris).
 *
 * Règle : seules les informations VISIBLES sur les visuels ou fournies par la
 * marque sont écrites. Ce qui n'a pas été communiqué (prix, composition
 * exacte, entretien, coupe, stock) vaut `null` et s'affiche « à confirmer ».
 */

export type PieceType = "Polo" | "Chemise" | "T-shirt" | "Tricot";

/** zone de détail : recadrage du visuel (pourcentages) pour le zoom */
export interface DetailSpot {
  label: string;
  image: Photo;
  /** centre du recadrage, en % de l'image */
  x: number;
  y: number;
  /** facteur d'agrandissement */
  zoom: number;
}

export interface Model {
  key: "polo" | "chemise" | "tshirt" | "tricot";
  name: string;
  type: PieceType;
  collection: CollectionSlug;
  /** une phrase, ton éditorial (pas une caractéristique technique) */
  story: string;
  /** caractéristiques visibles sur les visuels */
  features: string[];
  fit: string | null;
  material: string | null;
  care: string | null;
}

export interface Piece {
  slug: string;
  model: Model["key"];
  color: string;
  hex: string;
  /** courte caractéristique affichée sur la carte */
  highlight: string;
  gallery: Photo[];
  details: DetailSpot[];
  /** ordre de mise en ligne (plus grand = plus récent) */
  added: number;
  upcoming?: boolean;
}

/** Grille indicative : la marque n'a pas encore communiqué ses tailles. */
export const SIZES = ["S", "M", "L", "XL", "XXL"] as const;
export const SIZES_CONFIRMED = false;

/** Prix : non communiqués. Quand ils le seront, remplir ce champ par pièce. */
export const PRICE_LABEL = "Prix sur demande";

export const AVAILABILITY = "Sur demande, confirmée par la maison";

export const models: Record<Model["key"], Model> = {
  polo: {
    key: "polo",
    name: "Polo Q+",
    type: "Polo",
    collection: "polos",
    story: "Le classique du smart casual, signé d'un Q+ brodé or. Une pièce nette, qui se porte du bureau au week-end.",
    features: ["Maille piquée", "Col polo", "Patte trois boutons", "Manches courtes", "Q+ brodé or côté cœur"],
    fit: null,
    material: "Maille piquée (composition à confirmer)",
    care: null,
  },
  chemise: {
    key: "chemise",
    name: "Chemise col mao Q+",
    type: "Chemise",
    collection: "chemises",
    story: "Le col mao, la ligne nette, la précision d'une coupe. Une chemise qui se passe de cravate.",
    features: ["Col mao", "Manches longues", "Poignets boutonnés", "Patte boutonnée", "Étiquette Q+ tissée au col"],
    fit: null,
    material: null,
    care: null,
  },
  tshirt: {
    key: "tshirt",
    name: "T-shirt Q+",
    type: "T-shirt",
    collection: "t-shirts",
    story: "L'essentiel, col rond, signé du même Q+ brodé or. La base d'un vestiaire soigné.",
    features: ["Col rond", "Manches courtes", "Q+ brodé or côté cœur", "Étiquette Q+ tissée au col"],
    fit: null,
    material: null,
    care: null,
  },
  tricot: {
    key: "tricot",
    name: "Tricot Q+",
    type: "Tricot",
    collection: "tricots",
    story: "La matière en premier : maille, relief et souplesse. Signé du même Q+ brodé.",
    features: ["Q+ brodé, comme sur les polos"],
    fit: null,
    material: null,
    care: null,
  },
};

const m = (f: string, alt: string): Photo => ({ src: asset(`/mockup/${f}.webp`), alt });
const s = (f: string, alt: string): Photo => ({ src: asset(`/shoot/${f}.webp`), alt });

function poloSpots(front: Photo): DetailSpot[] {
  return [
    { label: "Broderie Q+", image: front, x: 71, y: 33, zoom: 5 },
    { label: "Col et patte", image: front, x: 47, y: 16, zoom: 2.6 },
    { label: "Maille piquée", image: front, x: 40, y: 62, zoom: 3 },
  ];
}

const poloNoir = m("polo-noir-devant", "Le polo Q+ noir, vu de face : col polo, patte trois boutons, Q+ brodé or côté cœur");
const poloVert = m("polo-vert-devant", "Le polo Q+ vert forêt, vu de face : col polo, patte trois boutons, Q+ brodé or côté cœur");
const poloBeige = m("polo-beige-devant", "Le polo Q+ beige, vu de face : col polo, patte trois boutons, Q+ brodé or côté cœur");
const chemise = m("chemise-rayee-devant", "La chemise Q+ col mao rayée bleu et blanc, vue de face, étiquette Q+ tissée au col");
const tshirt = m("tshirt-noir-devant", "Le t-shirt Q+ noir, col rond, vu de face, Q+ brodé or côté cœur");

export const pieces: Piece[] = [
  {
    slug: "polo-noir",
    model: "polo",
    color: "Noir",
    hex: "#161616",
    highlight: "Q+ brodé or côté cœur",
    gallery: [
      poloNoir,
      m("polo-noir-dos", "Le polo Q+ noir, vu de dos"),
      s("polo-noir", "Le polo Q+ noir porté"),
    ],
    details: poloSpots(poloNoir),
    added: 1,
  },
  {
    slug: "polo-vert-foret",
    model: "polo",
    color: "Vert forêt",
    hex: "#173222",
    highlight: "Q+ brodé or côté cœur",
    gallery: [
      poloVert,
      m("polo-vert-dos", "Le polo Q+ vert forêt, vu de dos"),
      s("polo-vert", "Le polo Q+ vert forêt porté"),
    ],
    details: poloSpots(poloVert),
    added: 2,
  },
  {
    slug: "polo-beige",
    model: "polo",
    color: "Beige",
    hex: "#cdb79a",
    highlight: "Q+ brodé or côté cœur",
    gallery: [poloBeige, m("polo-beige-dos", "Le polo Q+ beige, vu de dos")],
    details: poloSpots(poloBeige),
    added: 5,
  },
  {
    slug: "chemise-rayee",
    model: "chemise",
    color: "Rayée bleu et blanc",
    hex: "#8fa9cf",
    highlight: "Col mao, poche poitrine",
    gallery: [
      chemise,
      s("chemise-rayee", "La chemise Q+ rayée bleu et blanc portée, avec poche poitrine"),
      s("chemise-rayee-col", "Gros plan sur le col mao de la chemise Q+ rayée bleu et blanc"),
    ],
    details: [
      { label: "Col mao et étiquette", image: chemise, x: 50, y: 8, zoom: 3 },
      { label: "Rayure et boutons", image: chemise, x: 50, y: 45, zoom: 3 },
      { label: "Poignet boutonné", image: chemise, x: 86, y: 88, zoom: 3 },
    ],
    added: 3,
  },
  {
    slug: "chemise-turquoise",
    model: "chemise",
    color: "Turquoise",
    hex: "#3a9aa6",
    highlight: "Col mao, manches longues",
    gallery: [
      s("studio-chemise-turquoise", "La chemise Q+ col mao turquoise portée, sur fond noir de studio"),
      s("chemise-turquoise", "La chemise Q+ col mao turquoise portée, en extérieur"),
    ],
    details: [],
    added: 4,
  },
  {
    slug: "tshirt-noir",
    model: "tshirt",
    color: "Noir",
    hex: "#141414",
    highlight: "Col rond, Q+ brodé or",
    gallery: [tshirt],
    details: [
      { label: "Broderie Q+", image: tshirt, x: 64, y: 30, zoom: 3.4 },
      { label: "Encolure et étiquette", image: tshirt, x: 50, y: 7, zoom: 3 },
    ],
    added: 6,
  },
  {
    slug: "tricot",
    model: "tricot",
    color: "Coloris à venir",
    hex: "#c9a45c",
    highlight: "Bientôt disponible",
    gallery: [{ src: asset("/brand/label.webp"), alt: "Le label brodé Q+ que portera le tricot" }],
    details: [],
    added: 0,
    upcoming: true,
  },
];

export const getPiece = (slug: string) => pieces.find((p) => p.slug === slug);
export const modelOf = (p: Piece) => models[p.model];
export const siblings = (p: Piece) => pieces.filter((x) => x.model === p.model);
export const similar = (p: Piece, n = 3) =>
  [
    ...pieces.filter((x) => x.model === p.model && x.slug !== p.slug),
    ...pieces.filter((x) => x.model !== p.model && !x.upcoming),
  ].slice(0, n);
export const fullName = (p: Piece) => `${models[p.model].name} ${p.upcoming ? "" : p.color.toLowerCase()}`.trim();
