import { asset } from "./asset";

/**
 * Catalogue Q+.
 * Volontairement VIDE : aucune pièce réelle (photo, prix, tailles, matières)
 * n'a encore été fournie. Ajoutez les produits ici ; toutes les pages
 * (collections, grilles, filtres, données structurées) se mettent à jour.
 */

export type CollectionSlug = "polos" | "chemises" | "t-shirts" | "tricots";

export interface ProductVariant {
  color: string; // nom commercial de la couleur
  hex: string; // nuance affichée dans le sélecteur
  images: { src: string; alt: string }[];
}

export interface Product {
  slug: string;
  name: string;
  collection: CollectionSlug;
  price: number; // en devise `currency`
  currency: string; // ex. "XOF", "EUR"
  sizes: string[];
  variants: ProductVariant[];
  description?: string; // texte fourni par la marque uniquement
  composition?: string; // uniquement si confirmée par la marque
  available: boolean;
}

export interface Photo {
  src: string;
  alt: string;
}

export interface Collection {
  slug: CollectionSlug;
  title: string;
  index: string;
  cover: Photo; // photo du shooting (ou label brodé si aucune photo)
  coverIsRender?: boolean; // true : pas encore de photo de la pièce
  intent: string; // intention éditoriale (pas une caractéristique produit)
  /** détails visibles sur les photos du shooting */
  details: string[];
  /** le vêtement seul, sans mannequin */
  packshots: Photo[];
  lookbook: Photo[];
}

/** Photos du shooting Q+ (décembre 2026). */
export const shoot = {
  poloNoir: { src: asset("/shoot/polo-noir.webp"), alt: "Homme portant le polo Q+ noir, Q+ brodé or côté cœur" },
  poloVert: { src: asset("/shoot/polo-vert.webp"), alt: "Homme portant le polo Q+ vert forêt, Q+ brodé or côté cœur" },
  chemiseRayee: { src: asset("/shoot/chemise-rayee.webp"), alt: "Homme portant la chemise Q+ col mao rayée bleu et blanc, avec poche poitrine" },
  chemiseRayeeCol: { src: asset("/shoot/chemise-rayee-col.webp"), alt: "Gros plan sur le col mao de la chemise Q+ rayée bleu et blanc" },
  chemiseTurquoise: { src: asset("/shoot/chemise-turquoise.webp"), alt: "Homme portant la chemise Q+ col mao turquoise" },
} satisfies Record<string, Photo>;

/**
 * Versions « studio sur fond noir » des mêmes photos : sujet détouré
 * automatiquement (rembg, modèle isnet-general-use), fond dégradé, contre-jour doré.
 * Ce ne sont PAS des rendus 3D : ce sont les photos du shooting retouchées.
 */
export const studio = {
  poloNoir: { src: asset("/shoot/studio-polo-noir.webp"), alt: "Le polo Q+ noir porté, sur fond noir de studio" },
  poloVert: { src: asset("/shoot/studio-polo-vert.webp"), alt: "Le polo Q+ vert forêt porté, sur fond noir de studio" },
  chemiseRayee: { src: asset("/shoot/studio-chemise-rayee.webp"), alt: "La chemise Q+ col mao rayée bleu et blanc, sur fond noir de studio" },
  chemiseTurquoise: { src: asset("/shoot/studio-chemise-turquoise.webp"), alt: "La chemise Q+ col mao turquoise, sur fond noir de studio" },
} satisfies Record<string, Photo>;

/**
 * Le polo, à partir du visuel de présentation fourni par la marque (polo beige,
 * devant et dos). Noir et vert forêt sont les coloris de la collection, reportés
 * sur ce visuel (script : scripts/mockups.py).
 */
/** Chemise col mao rayée et t-shirt noir : visuels de présentation fournis par la marque. */
export const chemise = {
  rayee: { src: asset("/mockup/studio-chemise-rayee-devant.webp"), alt: "La chemise Q+ col mao rayée bleu et blanc, vue de face, étiquette Q+ dans le col" },
} satisfies Record<string, Photo>;

export const tshirt = {
  noir: { src: asset("/mockup/studio-tshirt-noir-devant.webp"), alt: "Le t-shirt Q+ noir, col rond, Q+ brodé or côté cœur" },
} satisfies Record<string, Photo>;

export const polo = {
  beige: { src: asset("/mockup/studio-polo-beige-devant.webp"), alt: "Le polo Q+ beige, vu de face, Q+ brodé or côté cœur" },
  beigeDos: { src: asset("/mockup/studio-polo-beige-dos.webp"), alt: "Le polo Q+ beige, vu de dos" },
  noir: { src: asset("/mockup/studio-polo-noir-devant.webp"), alt: "Le polo Q+ noir, vu de face, Q+ brodé or côté cœur" },
  noirDos: { src: asset("/mockup/studio-polo-noir-dos.webp"), alt: "Le polo Q+ noir, vu de dos" },
  vert: { src: asset("/mockup/studio-polo-vert-devant.webp"), alt: "Le polo Q+ vert forêt, vu de face, Q+ brodé or côté cœur" },
  vertDos: { src: asset("/mockup/studio-polo-vert-dos.webp"), alt: "Le polo Q+ vert forêt, vu de dos" },
} satisfies Record<string, Photo>;

/**
 * Teintes SIMULÉES à partir du visuel du polo (même formule que l'atelier couleur).
 * Ce ne sont pas des coloris de la collection : toujours les présenter comme des simulations.
 */
export const simulations = {
  poloMarine: { src: asset("/mockup/studio-polo-marine-devant-simulation.webp"), alt: "Simulation numérique : le polo Q+ teinté bleu marine" },
  poloBordeaux: { src: asset("/mockup/studio-polo-bordeaux-devant-simulation.webp"), alt: "Simulation numérique : le polo Q+ teinté bordeaux" },
  poloIvoire: { src: asset("/mockup/studio-polo-ivoire-devant-simulation.webp"), alt: "Simulation numérique : le polo Q+ teinté ivoire" },
} satisfies Record<string, Photo>;

export const collections: Collection[] = [
  {
    slug: "polos",
    title: "Polos",
    index: "01",
    cover: shoot.poloNoir,
    intent: "Le classique du smart casual, signé d'un Q+ brodé or.",
    details: ["Maille piquée", "Patte trois boutons", "Q+ brodé or côté cœur", "Noir · Vert forêt · Beige"],
    packshots: [polo.noir, polo.noirDos, polo.vert, polo.beige],
    lookbook: [shoot.poloNoir, shoot.poloVert],
  },
  {
    slug: "chemises",
    title: "Chemises",
    index: "02",
    cover: shoot.chemiseRayee,
    intent: "Le col mao, la ligne nette, la précision d'une coupe.",
    details: ["Col mao", "Manches longues, poignets boutonnés", "Poche poitrine (modèle rayé)", "Rayé bleu et blanc · Turquoise"],
    packshots: [chemise.rayee],
    lookbook: [shoot.chemiseRayee, shoot.chemiseRayeeCol, shoot.chemiseTurquoise],
  },
  {
    slug: "t-shirts",
    title: "T-shirts",
    index: "03",
    cover: tshirt.noir,
    intent: "L'essentiel, col rond, signé du même Q+ brodé or.",
    details: ["Col rond", "Manches courtes", "Q+ brodé or côté cœur", "Noir"],
    packshots: [tshirt.noir],
    lookbook: [],
  },
  {
    slug: "tricots",
    title: "Tricots",
    index: "04",
    cover: { src: asset("/brand/label.webp"), alt: "Le label brodé Q+ que portera le tricot" },
    coverIsRender: true,
    intent: "La matière en premier : maille, relief et souplesse. Signé du même Q+ brodé.",
    details: ["Q+ brodé, comme sur les polos"],
    packshots: [],
    lookbook: [],
  },
];

export const products: Product[] = [];

/**
 * Pièces présentées en cartes sur l'accueil (visuels sans mannequin).
 * Prix et tailles disponibles : pas encore fournis par la marque, d'où
 * « Prix sur demande » ; la commande part en message vers la maison.
 */
export interface ShowcaseItem {
  id: string;
  name: string;
  collection: CollectionSlug;
  color: string;
  hex: string;
  front: Photo;
  back?: Photo;
  /** pièce annoncée sans visuel : précommande, absente de l'accueil */
  upcoming?: boolean;
}

const cut = (f: string, alt: string): Photo => ({ src: asset(`/mockup/${f}.webp`), alt });

export const showcase: ShowcaseItem[] = [
  { id: "polo-noir", name: "Polo Q+", collection: "polos", color: "Noir", hex: "#161616",
    front: cut("polo-noir-devant", "Le polo Q+ noir, vu de face"), back: cut("polo-noir-dos", "Le polo Q+ noir, vu de dos") },
  { id: "polo-vert", name: "Polo Q+", collection: "polos", color: "Vert forêt", hex: "#173222",
    front: cut("polo-vert-devant", "Le polo Q+ vert forêt, vu de face"), back: cut("polo-vert-dos", "Le polo Q+ vert forêt, vu de dos") },
  { id: "polo-beige", name: "Polo Q+", collection: "polos", color: "Beige", hex: "#cdb79a",
    front: cut("polo-beige-devant", "Le polo Q+ beige, vu de face"), back: cut("polo-beige-dos", "Le polo Q+ beige, vu de dos") },
  { id: "chemise-rayee", name: "Chemise col mao Q+", collection: "chemises", color: "Rayée bleu", hex: "#8fa9cf",
    front: cut("chemise-rayee-devant", "La chemise Q+ col mao rayée bleu et blanc, vue de face") },
  { id: "tshirt-noir", name: "T-shirt Q+", collection: "t-shirts", color: "Noir", hex: "#141414",
    front: cut("tshirt-noir-devant", "Le t-shirt Q+ noir, col rond, vu de face") },
  { id: "tricot", name: "Tricot Q+", collection: "tricots", color: "Coloris à venir", hex: "#c9a45c", upcoming: true,
    front: { src: asset("/brand/label.webp"), alt: "Le label brodé Q+ que portera le tricot" } },
];

export function getCollection(slug: string) {
  return collections.find((c) => c.slug === slug);
}

export function getProducts(slug?: CollectionSlug) {
  return slug ? products.filter((p) => p.collection === slug) : products;
}
