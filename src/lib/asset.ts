/**
 * Chemins des ressources statiques.
 * En production : chemins absolus classiques (« /shoot/x.webp »).
 * En aperçu statique (NEXT_PUBLIC_PREVIEW=1) : chemins relatifs, résolus par
 * une balise <base> calculée au chargement, pour pouvoir héberger le site
 * dans un sous-dossier quelconque.
 */
const PREVIEW = process.env.NEXT_PUBLIC_PREVIEW === "1";

export function asset(path: string) {
  return PREVIEW ? path.replace(/^\//, "") : path;
}

/** Lien interne : en aperçu statique, pointe vers le fichier HTML exporté. */
export function route(href: string) {
  if (!PREVIEW || !href.startsWith("/")) return href;
  const [path, hash] = href.split("#");
  const clean = path.replace(/^\/|\/$/g, "");
  return `${clean ? `${clean}/` : ""}index.html${hash ? `#${hash}` : ""}`;
}

export const isPreview = PREVIEW;
