# Q+ — Elevate your style

Site de la maison Q+ (polos, chemises, tricots) : film d'ouverture, récit en scrollytelling piloté par le défilement à partir des vraies photos du shooting, lookbook et pages collections.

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

Hébergement : Render, en site statique (fichier `render.yaml` : build `NEXT_OUTPUT=export npm run build`, dossier publié `out/`). Dans Render : New → Blueprint → choisir le dépôt GitHub. Vercel fonctionne aussi sans configuration. Définir `NEXT_PUBLIC_SITE_URL` (ex. `https://qplus.ci`) pour le sitemap, le robots.txt et les métadonnées.

## Stack

Next.js 15 (App Router) · React 19 · TypeScript strict · Tailwind CSS 4 · GSAP ScrollTrigger · Lenis · FFmpeg (vidéos) · Playwright et Lighthouse (contrôle qualité).

## Le récit de la page d'accueil

| # | Chapitre | Ce qui se passe au défilement |
|---|---|---|
| 01 | La signature | Film plein écran : triptyque du shooting séparé par des filets dorés, puis le Q+ brodé. Le cadre se resserre au scroll. |
| 02 | Le mouvement | Triptyque de photos en parallaxe, séparé par des filets dorés. |
| 03 | Entrer | Le polo noir sort du noir, en version « studio ». |
| 04 | Le polo | Une caméra pilotée par le scroll cadre la vraie photo : col, patte trois boutons, Q+ brodé, puis fondu vers le vert forêt. |
| 05 | Les détails | Gros plan réel sur le col mao rayé, balayé par une lumière rasante. |
| 06 | La chemise | Une ligne de lumière dorée (le filet du label) révèle la chemise rayée ; col, poche poitrine, poignet ; puis la turquoise. |
| 07 | Le tricot | Pas encore de photo : gros plan sur le Q+ brodé qu'il portera, mention « bientôt ». |
| 08 | Mode × technologie | Cotes de patronage tracées au scroll sur la vraie chemise. |
| 09 | Sans mannequin | Les pièces seules sur fond noir défilent (polo noir, vert forêt, chemises), puis trois teintes simulées. |
| — | L'atelier couleur | Le vrai polo reteinté dans le navigateur : 2 coloris réels, 7 teintes simulées, couleur sur mesure, couleur de la broderie. |
| — | Le vestiaire | Lookbook éditorial des 5 photos du shooting. |
| 10 | Les collections | Trois colonnes séparées par des filets dorés, accès direct aux catalogues. |
| 11 | La maison | Uniquement les faits confirmés : pièces, style, fondateur issu des TIC. |
| 12 | Votre style | Retour vers la boutique. |

Tout est réversible : remonter fait rejouer l'histoire à l'envers. Aucun blocage du scroll (sections `position: sticky`, pas de hijacking). Un lien d'évitement mène directement aux collections.

## Architecture

```
src/
  app/                      pages (accueil, collections, collections/[slug], sitemap, robots)
  components/
    experience/             moteur narratif
      ScrollytellingProvider  détection des capacités (full / lite / static) + Lenis
      NarrativeSection        séquence épinglée, progression 0→1, beats texte et tracés SVG
      PhotoStage              « caméra » sur photo : zooms et cadrages par keyframes, fondu,
                              ligne de lumière dorée, lumière rasante — piloté par le scroll
      ParallaxTriptych        trois photos en parallaxe
    video/CinematicVideoHero  film d'ouverture, pause accessible, version portrait
    shop/                   ColorStudio (atelier couleur), ProductGrid (filtres), état vide
    sections/               chapitres et sections éditoriales
  lib/
    brand.ts                faits de marque confirmés (rien d'autre)
    catalog.ts              collections, photos du shooting, produits (vide pour l'instant)
scripts/
  render-hero.sh            film du label brodé (FFmpeg)
  render-hero-shoot.sh      film d'ouverture à partir du shooting (FFmpeg)
  build-preview.mjs         export statique autonome
  ghost-packshots.py        vêtements sans mannequin + teintes simulées
  studio-packshots.py       visuels « studio sur fond noir » à partir des détourages
```

Modes d'expérience :
- **full** : desktop.
- **lite** : mobile ou appareil modeste : séquences plus courtes.
- **static** : `prefers-reduced-motion` : récit en flux normal, photos fixes, film non lu automatiquement. Testable avec `?motion=reduce`.

## Ajouter les produits

Renseigner `products` dans `src/lib/catalog.ts` (nom, collection, prix, devise, tailles, coloris, photos). Les grilles, les filtres taille / couleur et les données structurées schema.org apparaissent automatiquement. Rien n'a été inventé : aucun prix, taille, composition ni histoire n'a encore été fourni.

## Mesures (2 décembre 2026)

Lighthouse 12.8, `next build` + `next start` en local, page d'accueil. Rapports JSON dans `docs/lighthouse/`.

| Profil | Performance | Accessibilité | Bonnes pratiques | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| Mobile (Moto G simulé, 4G lente, CPU ×4) | 95 | 100 | 100 | 100 | 0,8 s | 0 | 260 ms |
| Desktop | 100 | 100 | 100 | 100 | 0,2 s | 0 | 10 ms |

Trois passes mobiles : performance 88 à 98 selon la passe (TBT 170 à 480 ms) ; le tableau donne la passe médiane. L'INP n'est pas mesurable par Lighthouse en laboratoire. Les fluidités réelles (FPS) restent à vérifier sur de vrais téléphones.

## Pourquoi il n'y a plus de vêtements 3D

Une première version modélisait les vêtements en code (Three.js). Le rendu était trop géométrique (« carré ») pour une marque premium. Un rendu 3D crédible demande Blender (simulation textile), CLO 3D ou Marvelous Designer, qui ne sont pas disponibles dans l'environnement de travail. Ces modèles ont donc été retirés : le récit utilise désormais les vraies photos du shooting, animées au scroll.

Les visuels « studio sur fond noir » (`public/shoot/studio-*.webp`) sont les photos du shooting dont le sujet a été détouré automatiquement (rembg, modèle isnet-general-use), posé sur un fond dégradé avec un léger contre-jour doré. Ce sont des retouches photo, pas des rendus 3D. Script : `scripts/studio-packshots.py`.

Le **polo** vient du visuel de présentation fourni par la marque (polo beige, devant et dos, `assets/mockup/`), détouré puis reporté en noir et vert forêt par `scripts/mockup-polo.py` (`public/mockup/`).

Les chemises **sans mannequin** (`public/ghost/`) sont extraits des mêmes photos par `scripts/ghost-packshots.py` : segmentation des vêtements (rembg, modèle u2net_cloth_seg), suppression de la peau, côté du polo noir caché par le bras reconstruit par symétrie, intérieur du col dessiné pour l'effet « mannequin invisible » (contour relevé à la main pour les chemises), puis mise en scène sur fond noir. Les chemises sont présentées en buste, fondues vers le noir : les mains croisées du mannequin cachaient le bas. Les teintes marine, bordeaux, ivoire, etc. sont des **simulations** calculées à partir du polo vert forêt ; le site les signale toujours comme telles.

Pour aller vers de vrais visuels « ghost mannequin » ou des modèles 3D photoréalistes : faire photographier les pièces sur mannequin invisible (packshot studio), ou confier la modélisation à un artiste 3D (CLO 3D / Marvelous Designer → GLB). Le composant `PhotoStage` accepte n'importe quelle image : il suffit de remplacer les fichiers.

## Outils réellement utilisés

- Disponibles et utilisés : Node, Next.js, GSAP, FFmpeg, Python + rembg (détourage), Playwright, Lighthouse.
- **Non disponibles** : Blender, Blender MCP, CLO 3D, Marvelous Designer. Aucun fichier `.blend` ni GLB n'est livré.

## Limites connues

- Les photos d'origine font 1024 × 1280 px (compression WhatsApp) : les zooms restent volontairement modérés. Les fichiers originaux de l'appareil photo donneraient des gros plans plus nets.
- Le détourage automatique peut laisser un léger liseré sur les contours.
- Aucun produit, prix ni taille : les pages collections affichent un état « bientôt » et le lookbook.
- Le tricot n'a pas de photo.
- Le benchmark détaillé des cinq sites de référence n'a pas été mené en navigation réelle ; aucune note comparative n'a été produite.
- Le film d'ouverture est un montage (mouvements de caméra et fondus) des photos du shooting, pas une vidéo tournée.
