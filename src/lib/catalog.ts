import { asset } from "./asset";

/**
 * Catalogue Q+.
 * Volontairement VIDE : aucune pièce réelle (photo, prix, tailles, matières)
 * n'a encore été fournie. Ajoutez les produits ici ; toutes les pages
 * (collections, grilles, filtres, données structurées) se mettent à jour.
 */

export type CollectionSlug = "polos" | "chemises" | "tricots";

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
 * Les vêtements SEULS, sans mannequin (présentation « mannequin invisible »),
 * extraits des photos du shooting : segmentation des vêtements (rembg,
 * u2net_cloth_seg), retouches et mise en scène sur fond noir.
 * Script : scripts/ghost-packshots.py. Ce sont des retouches photo, pas de la 3D.
 * Les chemises sont présentées en buste : les mains du mannequin cachaient le bas.
 */
export const ghost = {
  chemiseRayee: { src: asset("/ghost/studio-chemise-rayee.webp"), alt: "La chemise Q+ col mao rayée bleu et blanc seule, sans mannequin" },
  chemiseTurquoise: { src: asset("/ghost/studio-chemise-turquoise.webp"), alt: "La chemise Q+ col mao turquoise seule, sans mannequin" },
} satisfies Record<string, Photo>;

/**
 * Le polo, à partir du visuel de présentation fourni par la marque (polo beige,
 * devant et dos). Noir et vert forêt sont les coloris de la collection, reportés
 * sur ce visuel (script : scripts/mockup-polo.py).
 */
export const polo = {
  beige: { src: asset("/mockup/studio-polo-beige-devant.webp"), alt: "Le polo Q+ beige, vu de face, Q+ brodé or côté cœur" },
  beigeDos: { src: asset("/mockup/studio-polo-beige-dos.webp"), alt: "Le polo Q+ beige, vu de dos" },
  noir: { src: asset("/mockup/studio-polo-noir-devant.webp"), alt: "Le polo Q+ noir, vu de face, Q+ brodé or côté cœur" },
  noirDos: { src: asset("/mockup/studio-polo-noir-dos.webp"), alt: "Le polo Q+ noir, vu de dos" },
  vert: { src: asset("/mockup/studio-polo-vert-devant.webp"), alt: "Le polo Q+ vert forêt, vu de face, Q+ brodé or côté cœur" },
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
    packshots: [ghost.chemiseRayee, ghost.chemiseTurquoise],
    lookbook: [shoot.chemiseRayee, shoot.chemiseRayeeCol, shoot.chemiseTurquoise],
  },
  {
    slug: "tricots",
    title: "Tricots",
    index: "03",
    cover: { src: asset("/brand/label.webp"), alt: "Le label brodé Q+ que portera le tricot" },
    coverIsRender: true,
    intent: "La matière en premier : maille, relief et souplesse. Signé du même Q+ brodé.",
    details: ["Q+ brodé, comme sur les polos"],
    packshots: [],
    lookbook: [],
  },
];

export const products: Product[] = [];

export function getCollection(slug: string) {
  return collections.find((c) => c.slug === slug);
}

export function getProducts(slug?: CollectionSlug) {
  return slug ? products.filter((p) => p.collection === slug) : products;
}
