/**
 * Faits de marque VÉRIFIÉS uniquement.
 * Ne rien ajouter ici (histoire, matières, origine, certifications…)
 * qui n'ait pas été fourni par le fondateur.
 */
export const brand = {
  name: "Q+",
  tagline: "Elevate your style",
  categories: ["Polos", "Chemises", "T-shirts", "Tricots"] as const,
  /**
   * Où partent les commandes. À renseigner (variables d'environnement sur
   * Render) : numéro WhatsApp au format international sans « + » ni espaces,
   * et/ou adresse e-mail. Sans valeur, le bouton propose de copier la commande.
   */
  order: {
    whatsapp: process.env.NEXT_PUBLIC_ORDER_WHATSAPP ?? "",
    email: process.env.NEXT_PUBLIC_ORDER_EMAIL ?? "",
  },
  /** Réseaux sociaux : affichés seulement s'ils sont renseignés (URL complètes). */
  social: [
    { name: "Instagram", url: process.env.NEXT_PUBLIC_INSTAGRAM_URL ?? "" },
    { name: "TikTok", url: process.env.NEXT_PUBLIC_TIKTOK_URL ?? "" },
    { name: "Facebook", url: process.env.NEXT_PUBLIC_FACEBOOK_URL ?? "" },
  ].filter((s) => s.url),
  positioning: "Smart casual premium",
  founder: "Fondée par un professionnel des technologies de l'information et de la communication.",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "https://qplus.example",
} as const;
