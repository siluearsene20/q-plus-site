/**
 * Faits de marque VÉRIFIÉS uniquement.
 * Ne rien ajouter ici (histoire, matières, origine, certifications…)
 * qui n'ait pas été fourni par le fondateur.
 */
export const brand = {
  name: "Q+",
  tagline: "Elevate your style",
  categories: ["Polos", "Chemises", "Tricots"] as const,
  positioning: "Smart casual premium",
  founder: "Fondée par un professionnel des technologies de l'information et de la communication.",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "https://qplus.example",
} as const;
