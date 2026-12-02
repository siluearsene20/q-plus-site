import { NarrativeSection } from "../experience/NarrativeSection";
import { Beat, ChapterMark } from "../experience/Beat";
import { PhotoStage, type Frame } from "../experience/PhotoStage";
import { ParallaxTriptych } from "../experience/ParallaxTriptych";
import { ghost, polo, shoot, simulations, studio } from "@/lib/catalog";

/**
 * Le récit de la page d'accueil, entièrement construit sur les VRAIES photos
 * du shooting : le scroll pilote une « caméra » qui cadre les détails.
 */

// Cadre photo : à droite sur desktop, centré sur mobile.
const frame =
  "stage-frame absolute top-1/2 -translate-y-1/2 right-[max(var(--gutter),7vw)] h-[min(84svh,118vw)] " +
  "max-md:right-auto max-md:left-1/2 max-md:-translate-x-1/2 max-md:top-[42%]";
// Texte : à gauche sur desktop ; en bas, sur fond, sur mobile.
const text =
  "left-[var(--gutter)] right-[var(--gutter)] bottom-[4svh] md:right-auto md:bottom-auto md:top-1/2 md:-translate-y-1/2 md:max-w-[min(34vw,30rem)] " +
  "max-md:bg-noir/80 max-md:p-5 max-md:backdrop-blur-sm";
const title = "display text-[clamp(3rem,7.5vw,7rem)] text-ivory";
const body = "mt-5 text-[0.95rem] leading-relaxed text-ivory/75";
const lede = "lede mt-3 text-ivory";

const POLO: Frame[] = [
  { at: 0, shot: 0, s: 1, x: 50, y: 50 },
  { at: 0.18, shot: 0, s: 1, x: 50, y: 50 },
  { at: 0.3, shot: 0, s: 1.9, x: 50, y: 35 },
  { at: 0.42, shot: 0, s: 1.9, x: 50, y: 36 },
  { at: 0.52, shot: 0, s: 1.9, x: 48, y: 45 },
  { at: 0.6, shot: 0, s: 1.9, x: 48, y: 46 },
  { at: 0.7, shot: 0, s: 2.1, x: 61, y: 51 },
  { at: 0.8, shot: 0, s: 2.1, x: 61, y: 51 },
  { at: 0.88, shot: 0, s: 1, x: 50, y: 50 },
  { at: 1, shot: 1, s: 1, x: 50, y: 50, via: "fade" },
];

const DETAILS: Frame[] = [
  { at: 0, shot: 0, s: 1.3, x: 42, y: 62 },
  { at: 1, shot: 0, s: 1, x: 50, y: 50 },
];

const SHIRT: Frame[] = [
  { at: 0, shot: 0, s: 1, x: 50, y: 50 },
  { at: 0.2, shot: 1, s: 1, x: 50, y: 50, via: "line" },
  { at: 0.34, shot: 1, s: 1.85, x: 45, y: 30 },
  { at: 0.46, shot: 1, s: 1.85, x: 45, y: 31 },
  { at: 0.56, shot: 1, s: 1.9, x: 38, y: 47 },
  { at: 0.64, shot: 1, s: 1.9, x: 38, y: 48 },
  { at: 0.74, shot: 1, s: 1.9, x: 58, y: 77 },
  { at: 0.82, shot: 1, s: 1.9, x: 58, y: 77 },
  { at: 0.9, shot: 1, s: 1, x: 50, y: 50 },
  { at: 1, shot: 2, s: 1, x: 50, y: 50, via: "line" },
];

const KNIT: Frame[] = [
  { at: 0, shot: 0, s: 2.3, x: 50, y: 40 },
  { at: 1, shot: 0, s: 1, x: 50, y: 50 },
];

const TECH: Frame[] = [
  { at: 0, shot: 0, s: 1.05, x: 50, y: 50 },
  { at: 1, shot: 0, s: 1, x: 50, y: 50 },
];

const WARDROBE: Frame[] = [
  { at: 0, shot: 0, s: 1.08, x: 50, y: 45 },
  { at: 0.1, shot: 0, s: 1, x: 50, y: 50 },
  { at: 0.16, shot: 1, s: 1, x: 50, y: 50, via: "fade" },
  { at: 0.24, shot: 1, s: 1, x: 50, y: 50 },
  { at: 0.3, shot: 2, s: 1, x: 50, y: 50, via: "fade" },
  { at: 0.38, shot: 2, s: 1.04, x: 50, y: 48 },
  { at: 0.44, shot: 3, s: 1, x: 50, y: 50, via: "line" },
  { at: 0.54, shot: 3, s: 1.04, x: 50, y: 46 },
  { at: 0.6, shot: 4, s: 1, x: 50, y: 50, via: "fade" },
  { at: 0.7, shot: 4, s: 1.04, x: 50, y: 46 },
  { at: 0.76, shot: 5, s: 1, x: 50, y: 50, via: "fade" },
  { at: 0.8, shot: 5, s: 1, x: 50, y: 50 },
  { at: 0.86, shot: 6, s: 1, x: 50, y: 50, via: "fade" },
  { at: 0.9, shot: 6, s: 1, x: 50, y: 50 },
  { at: 0.96, shot: 7, s: 1, x: 50, y: 50, via: "fade" },
  { at: 1, shot: 7, s: 1, x: 50, y: 50 },
];

const label = { src: "/brand/label.webp", alt: "Le label tissé Q+ : Q+ brodé or sur fond noir" };

export function StoryChapters() {
  return (
    <div className="relative z-10">
      {/* 02 — L'art du mouvement : les trois photos du shooting, en premier : trois photos en parallaxe */}
      <NarrativeSection id="movement" label="Chapitre 02 — L'art du mouvement" length={260} liteLength={200}>
        <ParallaxTriptych shots={[studio.poloVert, studio.chemiseTurquoise, studio.poloNoir]} />
        <Beat at={[0.1, 0.9]} className="inset-x-0 top-[9svh] px-[var(--gutter)] text-center">
          <ChapterMark n="02" title="Le mouvement" />
          <h2 className="display text-[clamp(2.6rem,6.5vw,6rem)] text-ivory [text-shadow:0_2px_30px_rgba(0,0,0,.6)]">
            L&apos;art du <em className="text-champagne">mouvement</em>
          </h2>
        </Beat>
      </NarrativeSection>

      {/* 03 — Entrer : la lumière révèle le polo */}
      <NarrativeSection id="enter" label="Chapitre 03 — Entrer dans l'expérience" length={160} liteLength={130}>
        <PhotoStage
          className={frame}
          shots={[polo.noir]}
          frames={[
            { at: 0, shot: 0, s: 1.15, x: 50, y: 42 },
            { at: 1, shot: 0, s: 1, x: 50, y: 50 },
          ]}
          reveal={[0, 0.7]}
        />
        <Beat at={[0.4, 1]} className={text}>
          <p className="lede text-ivory/85">La lumière se pose. Le vêtement apparaît.</p>
        </Beat>
      </NarrativeSection>

      {/* 04 — Le polo */}
      <NarrativeSection id="polo" label="Chapitre 04 — Le polo" length={460} liteLength={340}>
        <PhotoStage className={frame} shots={[studio.poloNoir, studio.poloVert]} frames={POLO} />
        <Beat at={[0, 0.22]} className={text}>
          <ChapterMark n="04" title="Le polo" />
          <h2 className={title}>Le polo</h2>
          <p className={body}>Maille piquée, coupe nette. Une pièce du quotidien, traitée comme une pièce d&apos;exception.</p>
        </Beat>
        <Beat at={[0.24, 0.44]} className={text}>
          <p className="label text-gold">Le col</p>
          <p className={lede}>Le premier détail que l&apos;on regarde. Le dernier que l&apos;on oublie.</p>
        </Beat>
        <Beat at={[0.46, 0.62]} className={text}>
          <p className="label text-gold">La patte de boutonnage</p>
          <p className={lede}>Trois boutons, une ligne droite qui structure le buste.</p>
        </Beat>
        <Beat at={[0.64, 0.82]} className={text}>
          <p className="label text-gold">La signature</p>
          <p className={lede}>Le Q+ brodé or, discret, côté cœur.</p>
        </Beat>
        <Beat at={[0.86, 1]} className={text}>
          <p className="label text-gold">Deux coloris</p>
          <p className={lede}>Noir profond. Vert forêt. Beige.</p>
        </Beat>
      </NarrativeSection>

      {/* 05 — Les détails : gros plan matière, lumière rasante */}
      <NarrativeSection id="details" label="Chapitre 05 — Les détails" length={260} liteLength={200}>
        <PhotoStage className={frame} shots={[shoot.chemiseRayeeCol]} frames={DETAILS} light={[0.1, 0.9]} />
        <Beat at={[0.06, 0.5]} className={text}>
          <ChapterMark n="05" title="Les détails" />
          <h2 className={title}>La matière</h2>
        </Beat>
        <Beat at={[0.52, 0.96]} className={text}>
          <p className={lede}>Une rayure fine, un col droit, une couture tenue. La lumière rasante les révèle un à un.</p>
        </Beat>
      </NarrativeSection>

      {/* 06 — La chemise */}
      <NarrativeSection id="shirt" label="Chapitre 06 — La chemise" length={460} liteLength={340}>
        <PhotoStage
          className={frame}
          shots={[shoot.chemiseRayeeCol, studio.chemiseRayee, studio.chemiseTurquoise]}
          frames={SHIRT}
        />
        <Beat at={[0.02, 0.3]} className={text}>
          <ChapterMark n="06" title="La chemise" />
          <h2 className={title}>La chemise</h2>
          <p className={body}>Col mao, manches longues. Révélée par un trait de lumière dorée, comme le filet de notre label.</p>
        </Beat>
        <Beat at={[0.32, 0.48]} className={text}>
          <p className="label text-gold">Le col mao</p>
          <p className={lede}>Droit, sans pointes. Il tient la ligne et encadre le visage.</p>
        </Beat>
        <Beat at={[0.5, 0.66]} className={text}>
          <p className="label text-gold">La poche poitrine</p>
          <p className={lede}>Côté cœur, dans l&apos;alignement des boutons.</p>
        </Beat>
        <Beat at={[0.68, 0.84]} className={text}>
          <p className="label text-gold">Le poignet</p>
          <p className={lede}>Boutonné, net. Le détail qui se dévoile à chaque geste.</p>
        </Beat>
        <Beat at={[0.88, 1]} className={text}>
          <p className="label text-gold">Deux variations</p>
          <p className={lede}>Rayée bleu et blanc. Turquoise.</p>
        </Beat>
      </NarrativeSection>

      {/* 07 — Le tricot : pas encore de photo, on montre le label brodé qu'il portera */}
      <NarrativeSection id="knit" label="Chapitre 07 — Le tricot" length={220} liteLength={170}>
        <PhotoStage className={frame} shots={[label]} frames={KNIT} light={[0.2, 0.8]} />
        <Beat at={[0.08, 0.55]} className={text}>
          <ChapterMark n="07" title="Le tricot" />
          <h2 className={title}>Le tricot</h2>
          <p className={body}>La maille en premier. Et le même Q+ brodé que nos polos.</p>
        </Beat>
        <Beat at={[0.58, 1]} className={text}>
          <p className="label text-gold">Bientôt</p>
          <p className={lede}>Les premières images du tricot arrivent.</p>
        </Beat>
      </NarrativeSection>

      {/* 08 — Mode × technologie : le patron tracé sur la vraie chemise */}
      <NarrativeSection id="tech" label="Chapitre 08 — La mode rencontre la technologie" length={300} liteLength={220}>
        <PhotoStage className={frame} shots={[studio.chemiseRayee]} frames={TECH}>
          <svg aria-hidden="true" className="motion-only pointer-events-none absolute inset-0 h-full w-full text-champagne" viewBox="0 0 400 500" preserveAspectRatio="none">
            <g fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke">
              <path data-draw="0.1,0.35" d="M120 150 H300" />
              <path data-draw="0.1,0.35" d="M120 143 V157 M300 143 V157" />
              <path data-draw="0.2,0.45" d="M350 150 V470" />
              <path data-draw="0.2,0.45" d="M343 150 H357 M343 470 H357" />
              <path data-draw="0.3,0.55" d="M200 95 V470" strokeDasharray="3 5" />
              <path data-draw="0.38,0.62" d="M75 330 L115 470" />
            </g>
            <g fill="currentColor" fontFamily="var(--font-manrope)" fontSize="9" letterSpacing="2">
              <text data-beat="0.3,1" x="168" y="138" style={{ opacity: 0 }}>CARRURE</text>
              <text data-beat="0.4,1" x="262" y="315" style={{ opacity: 0 }}>LONGUEUR</text>
              <text data-beat="0.5,1" x="206" y="118" style={{ opacity: 0 }}>AXE</text>
              <text data-beat="0.58,1" x="38" y="410" style={{ opacity: 0 }}>MANCHE</text>
            </g>
          </svg>
        </PhotoStage>
        <Beat at={[0.04, 0.96]} className={text}>
          <ChapterMark n="08" title="Mode × technologie" />
          <h2 className="display text-[clamp(2.4rem,5vw,4.6rem)] text-ivory">
            Le patron, <em className="text-champagne">en lumière</em>
          </h2>
          <p className={body}>
            Q+ est portée par un professionnel des technologies de l&apos;information et de la communication. De cet
            univers, la maison retient une exigence : la précision. Ici, la technologie ne se montre pas. Elle sert
            le vêtement.
          </p>
        </Beat>
      </NarrativeSection>

      {/* 09 — Les pièces, sans mannequin, puis les teintes simulées */}
      <NarrativeSection id="wardrobe" label="Chapitre 09 — Les pièces, sans mannequin" length={520} liteLength={380}>
        <PhotoStage
          className={frame}
          shots={[
            polo.noir,
            polo.vert,
            polo.beige,
            ghost.chemiseRayee,
            ghost.chemiseTurquoise,
            simulations.poloMarine,
            simulations.poloBordeaux,
            simulations.poloIvoire,
          ]}
          frames={WARDROBE}
          light={[0.02, 0.2]}
        />
        <Beat at={[0, 0.13]} className={text}>
          <ChapterMark n="09" title="Sans mannequin" />
          <h2 className={title}>La pièce, seule</h2>
          <p className={body}>Le volume, le tombé, la broderie. Rien d&apos;autre que la pièce.</p>
        </Beat>
        <Beat at={[0.15, 0.4]} className={text}>
          <p className="label text-gold">Le polo</p>
          <p className={lede}>Noir profond. Vert forêt. Beige.</p>
        </Beat>
        <Beat at={[0.42, 0.57]} className={text}>
          <p className="label text-gold">La chemise col mao</p>
          <p className={lede}>Rayée bleu et blanc.</p>
        </Beat>
        <Beat at={[0.59, 0.73]} className={text}>
          <p className="label text-gold">La chemise col mao</p>
          <p className={lede}>Turquoise.</p>
        </Beat>
        <Beat at={[0.75, 1]} className={text}>
          <p className="label text-gold">Et demain ?</p>
          <p className={lede}>Votre couleur.</p>
          <p className="mt-4 text-xs text-ivory/60">Marine, bordeaux, ivoire : teintes simulées numériquement, hors collection.</p>
          <a href="#atelier-couleur" className="link-couture label mt-6 inline-block text-champagne">
            Essayer l&apos;atelier couleur
          </a>
        </Beat>
      </NarrativeSection>
    </div>
  );
}
