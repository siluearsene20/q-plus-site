# Q+ — Elevate your style

Site de la maison Q+ (polos, chemises, tricots) : film d'ouverture, récit en scrollytelling piloté par le défilement, vêtements en 3D temps réel, lookbook du shooting et pages collections avec vue 360°.

## Lancer le site

```bash
npm install
npm run dev          # http://localhost:3000
npm run build && npm start   # version de production
```

Aperçu statique autonome (dossier `preview/`, hébergeable n'importe où, même dans un sous-dossier) :

```bash
node scripts/build-preview.mjs
```

Déploiement conseillé : Vercel (zéro configuration pour Next.js). Définir `NEXT_PUBLIC_SITE_URL` (ex. `https://qplus.ci`) pour le sitemap, le robots.txt et les métadonnées.

## Stack

Next.js 15 (App Router) · React 19 · TypeScript strict · Tailwind CSS 4 · Three.js / React Three Fiber / Drei · GSAP ScrollTrigger · Lenis · FFmpeg (vidéos) · Playwright et Lighthouse (contrôle qualité).

## Le récit de la page d'accueil

| # | Chapitre | Ce qui se passe au défilement |
|---|---|---|
| 01 | La signature | Film plein écran : triptyque du shooting séparé par des filets dorés, puis le Q+ brodé. Le cadre se resserre au scroll. |
| 02 | Entrer | Fondu vers la scène 3D ; la lumière révèle le polo. |
| 03 | Le polo | Rotation et caméra pilotées par le scroll : col, patte trois boutons, Q+ brodé côté cœur, dos. |
| 04 | Les détails | Plan macro sur la maille piquée, lumière rasante qui balaie la matière. |
| 05 | La chemise | Transition par une ligne de lumière dorée (le filet du label) qui remplace le polo par la chemise col mao rayée ; col, poignet, poche poitrine. |
| 06 | Le tricot | Plongée macro dans la chemise, bascule sur la maille, encolure, Q+ brodé, bords-côtes. |
| 07 | Le mouvement | Les trois pièces réunies, le tissu ondule avec le scroll. |
| 08 | Mode × technologie | Le patron numérique (filaire doré) et des cotes de coupe dessinées au scroll. |
| — | Le vestiaire | Lookbook éditorial des 5 photos du shooting. |
| 09 | Les collections | Trois colonnes séparées par des filets dorés, accès direct aux catalogues. |
| 10 | La maison | Uniquement les faits confirmés : pièces, style, fondateur issu des TIC. |
| 11 | Votre style | Retour vers la boutique. |

Tout est réversible : remonter fait rejouer l'histoire à l'envers. Aucun blocage du scroll (sections `position: sticky`, pas de hijacking). Un lien d'évitement mène directement aux collections.

## Architecture

```
src/
  app/                      pages (accueil, collections, collections/[slug], studio, sitemap, robots)
  components/
    experience/             moteur narratif
      ScrollytellingProvider  détection des capacités (full / lite / static) + Lenis
      NarrativeSection        séquence épinglée, progression 0→1, beats texte et tracés SVG
      story.ts                état partagé DOM ↔ WebGL (sans re-rendu React)
      ExperienceStage         montage différé du canvas + ErrorBoundary
    video/CinematicVideoHero  film d'ouverture, pause accessible, version portrait
    three/                  moteur 3D
      SceneCanvas             canvas WebGL unique et persistant, rendu suspendu hors écran
      SceneManager            « réalisateur » : caméra, lumières, transitions par keyframes
      GarmentModel            vêtement complet (corps, col, patte, boutons, poignets, poche, logo)
      garmentGeometry         patrons 2D → géométrie gonflée, drapé
      FabricMaterial          tissu PBR (sheen), mouvement du tissu et révélation dorée en shader
      fabricTextures          normal maps procédurales (piqué, popeline, jersey, côtes) et rayures
      styles.ts               coloris issus du shooting
    shop/                   ProductViewer360, ProductGrid (filtres), état vide
    sections/               chapitres et sections éditoriales
  lib/
    brand.ts                faits de marque confirmés (rien d'autre)
    catalog.ts              collections, photos du shooting, produits (vide pour l'instant)
scripts/
  render-hero.sh            film du label brodé (FFmpeg)
  render-hero-shoot.sh      film d'ouverture à partir du shooting (FFmpeg)
  build-preview.mjs         export statique autonome
```

Modes d'expérience :
- **full** : desktop, 3D haute définition.
- **lite** : mobile ou appareil modeste (mémoire ≤ 4 Go, ≤ 4 cœurs, économie de données) : géométries allégées, DPR réduit, séquences plus courtes.
- **static** : sans WebGL ou avec `prefers-reduced-motion` : récit en flux normal, photos du shooting à la place de la 3D, film non lu automatiquement. Testable avec `?webgl=off` ou `?motion=reduce`.

## Ajouter les produits

Renseigner `products` dans `src/lib/catalog.ts` (nom, collection, prix, devise, tailles, coloris, photos). Les grilles, les filtres taille / couleur et les données structurées schema.org apparaissent automatiquement. Rien n'a été inventé : aucun prix, taille, composition ni histoire n'a encore été fourni.

## Mesures (2 décembre 2026)

Lighthouse 12.8, `next build` + `next start` en local, page d'accueil. Rapports JSON dans `docs/lighthouse/`.

| Profil | Performance | Accessibilité | Bonnes pratiques | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| Mobile (Moto G simulé, 4G lente, CPU ×4) | 93 | 100 | 100 | 100 | 3,0 s | 0 | 110 ms |
| Desktop | 100 | 100 | 100 | 100 | 0,7 s | 0 | 10 ms |

Objectif LCP ≤ 2,5 s atteint sur desktop, **pas encore sur mobile simulé (3,0 s)** : l'élément LCP est le texte de la bannière, qui attend les polices. Le FPS de la 3D n'a pas été mesuré : le conteneur de test n'a pas de GPU (rendu logiciel SwiftShader). L'INP n'est pas mesurable par Lighthouse en laboratoire.

## Outils réellement utilisés

- Disponibles et utilisés : Node, Next.js, Three.js, GSAP, FFmpeg, Playwright, Lighthouse.
- **Non disponibles** dans l'environnement de travail : Blender, Blender MCP, CLO 3D, Marvelous Designer. Il n'y a donc ni fichier `.blend` ni GLB : les vêtements sont modélisés en code (Three.js), à partir de patrons simplifiés.

## Limites connues

- Les modèles 3D sont **provisoires** : silhouettes « sur mannequin invisible », sans simulation textile réelle. Pour un rendu photoréaliste, il faudra des scans ou une modélisation Blender / CLO 3D des pièces, exportés en GLB (le composant `GarmentModel` est prévu pour être remplacé).
- Le col du polo est une bande simplifiée (pas encore les pointes de col rabattues).
- Les coloris 3D sont estimés à l'œil sur les photos.
- Aucun produit, prix ni taille : les pages collections affichent un état « bientôt » et le lookbook.
- Le tricot n'a pas de photo : il est montré en 3D (avec le Q+ brodé, selon l'indication du fondateur).
- Le benchmark détaillé des cinq sites de référence (Jacquemus, Saint Laurent, Loro Piana, Apple, Jacob & Co) n'a pas été mené en navigation réelle dans cette première passe ; aucune note comparative n'a donc été produite.
- Le film d'ouverture est un montage (mouvements de caméra et fondus) des photos du shooting, pas une vidéo tournée.
