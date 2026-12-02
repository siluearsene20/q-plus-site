import Image from "next/image";
import { NarrativeSection } from "../experience/NarrativeSection";
import { Beat, ChapterMark } from "../experience/Beat";
import { asset } from "@/lib/asset";

/** Visuel affiché uniquement sans WebGL / avec mouvement réduit. */
function StaticVisual({ src, alt, caption }: { src: string; alt: string; caption: string }) {
  return (
    <figure className="static-only mx-auto mb-10 max-w-md">
      <Image src={asset(src)} alt={alt} width={1024} height={1280} className="h-auto w-full" />
      <figcaption className="label mt-3 text-center text-mute">{caption}</figcaption>
    </figure>
  );
}

const panel = "max-w-[26rem]";
const title = "display text-[clamp(3rem,8vw,7.5rem)] text-ivory";
const body = "mt-5 text-[0.95rem] leading-relaxed text-ivory/70";

export function StoryChapters() {
  return (
    <div className="relative z-10">
      {/* 02 — Entrer : la lumière révèle le premier vêtement */}
      <NarrativeSection id="enter" label="Chapitre 02 — Entrer dans l'expérience" length={130} liteLength={110}>
        <Beat at={[0.45, 1]} className="bottom-[12vh] left-[var(--gutter)] right-[var(--gutter)] text-center">
          <p className="lede mx-auto max-w-xl text-ivory/80">La lumière se pose. Le vêtement apparaît.</p>
        </Beat>
      </NarrativeSection>

      {/* 03 — Le polo */}
      <NarrativeSection id="polo" label="Chapitre 03 — Le polo" length={420} liteLength={300}>
        <StaticVisual src="/shoot/polo-noir.webp" alt="Homme portant le polo Q+ noir" caption="Le polo noir" />
        <Beat at={[0, 0.2]} className={`left-[var(--gutter)] top-[16vh] ${panel}`}>
          <ChapterMark n="03" title="Le polo" />
          <h2 className={title}>Le polo</h2>
          <p className={body}>Maille piquée, noir profond ou vert forêt. Une pièce du quotidien, traitée comme une pièce d&apos;exception.</p>
        </Beat>
        <Beat at={[0.2, 0.4]} className={`bottom-[14vh] left-[var(--gutter)] ${panel}`}>
          <p className="label text-gold">Le col</p>
          <p className="lede mt-3 text-ivory">Le premier détail que l&apos;on regarde. Le dernier que l&apos;on oublie.</p>
        </Beat>
        <Beat at={[0.4, 0.58]} className={`right-[var(--gutter)] top-[18vh] ${panel} text-right`}>
          <p className="label text-gold">La patte de boutonnage</p>
          <p className="lede mt-3 text-ivory">Trois boutons, une ligne nette qui structure le buste.</p>
        </Beat>
        <Beat at={[0.58, 0.78]} className={`bottom-[14vh] left-[var(--gutter)] ${panel}`}>
          <p className="label text-gold">La signature</p>
          <p className="lede mt-3 text-ivory">Le Q+ brodé or, discret, côté cœur.</p>
        </Beat>
        <Beat at={[0.8, 1]} className={`right-[var(--gutter)] bottom-[14vh] ${panel} text-right`}>
          <p className="label text-gold">La silhouette</p>
          <p className="lede mt-3 text-ivory">De face, de dos : une coupe pensée en volume.</p>
        </Beat>
      </NarrativeSection>

      {/* 04 — Les détails */}
      <NarrativeSection id="details" label="Chapitre 04 — Les détails" length={260} liteLength={200}>
        <Beat at={[0.12, 0.5]} className={`left-[var(--gutter)] top-[18vh] ${panel}`}>
          <ChapterMark n="04" title="Les détails" />
          <h2 className={title}>La matière</h2>
        </Beat>
        <Beat at={[0.5, 0.92]} className={`bottom-[14vh] right-[var(--gutter)] ${panel} text-right`}>
          <p className="lede text-ivory">Une lumière rasante, et la matière se raconte : relief, armure, tenue.</p>
        </Beat>
      </NarrativeSection>

      {/* 05 — La chemise */}
      <NarrativeSection id="shirt" label="Chapitre 05 — La chemise" length={420} liteLength={300}>
        <StaticVisual src="/shoot/chemise-rayee.webp" alt="Homme portant la chemise Q+ col mao rayée" caption="La chemise col mao" />
        <Beat at={[0.02, 0.34]} className={`right-[var(--gutter)] top-[16vh] ${panel} text-right`}>
          <ChapterMark n="05" title="La chemise" />
          <h2 className={title}>La chemise</h2>
          <p className={body}>Col mao, rayée bleu et blanc ou turquoise. Révélée par un trait de lumière dorée, comme le filet de notre label.</p>
        </Beat>
        <Beat at={[0.38, 0.56]} className={`bottom-[14vh] left-[var(--gutter)] ${panel}`}>
          <p className="label text-gold">Le col mao</p>
          <p className="lede mt-3 text-ivory">Droit, sans pointes. Il tient la ligne et encadre le visage.</p>
        </Beat>
        <Beat at={[0.57, 0.73]} className={`left-[var(--gutter)] top-[18vh] ${panel}`}>
          <p className="label text-gold">Le poignet</p>
          <p className="lede mt-3 text-ivory">Le détail qui se dévoile à chaque geste.</p>
        </Beat>
        <Beat at={[0.74, 0.92]} className={`bottom-[14vh] right-[var(--gutter)] ${panel} text-right`}>
          <p className="label text-gold">La poche poitrine</p>
          <p className="lede mt-3 text-ivory">Côté cœur, dans l&apos;alignement des boutons.</p>
        </Beat>
      </NarrativeSection>

      {/* 06 — Le tricot */}
      <NarrativeSection id="knit" label="Chapitre 06 — Le tricot" length={420} liteLength={300}>
        <StaticVisual src="/renders/knit.webp" alt="Rendu 3D provisoire d'un tricot Q+" caption="Rendu 3D provisoire" />
        <Beat at={[0.2, 0.44]} className={`left-[var(--gutter)] top-[16vh] ${panel}`}>
          <ChapterMark n="06" title="Le tricot" />
          <h2 className={title}>Le tricot</h2>
          <p className={body}>Tout commence par la maille. Et le même Q+ brodé que nos polos.</p>
        </Beat>
        <Beat at={[0.47, 0.64]} className={`bottom-[14vh] right-[var(--gutter)] ${panel} text-right`}>
          <p className="label text-gold">L&apos;encolure</p>
          <p className="lede mt-3 text-ivory">Un bord-côte qui épouse le mouvement.</p>
        </Beat>
        <Beat at={[0.65, 0.8]} className={`left-[var(--gutter)] bottom-[14vh] ${panel}`}>
          <p className="label text-gold">La maille</p>
          <p className="lede mt-3 text-ivory">Densité, relief, souplesse.</p>
        </Beat>
        <Beat at={[0.82, 1]} className={`right-[var(--gutter)] top-[18vh] ${panel} text-right`}>
          <p className="label text-gold">Les finitions</p>
          <p className="lede mt-3 text-ivory">Poignets et bas, tenus sans contrainte.</p>
        </Beat>
      </NarrativeSection>

      {/* 07 — L'art du mouvement */}
      <NarrativeSection id="movement" label="Chapitre 07 — L'art du mouvement" length={260} liteLength={200}>
        <Beat at={[0.25, 0.85]} className="inset-x-0 top-[10vh] px-[var(--gutter)] text-center">
          <ChapterMark n="07" title="Le mouvement" />
          <h2 className="display text-[clamp(2.6rem,6.5vw,6rem)] text-ivory">
            L&apos;art du <em className="text-champagne">mouvement</em>
          </h2>
        </Beat>
        <Beat at={[0.4, 0.85]} className="inset-x-0 bottom-[8vh] px-[var(--gutter)] text-center">
          <p className="label text-ivory/70">
            Polo <span className="text-gold">·</span> Chemise <span className="text-gold">·</span> Tricot
          </p>
        </Beat>
      </NarrativeSection>

      {/* 08 — Mode × technologie : le patron numérique */}
      <NarrativeSection id="tech" label="Chapitre 08 — La mode rencontre la technologie" length={300} liteLength={220}>
        <svg
          aria-hidden="true"
          className="motion-only pointer-events-none absolute inset-0 h-full w-full text-gold"
          viewBox="0 0 1000 1000"
          preserveAspectRatio="xMidYMid meet"
        >
          <g fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke">
            <path data-draw="0.12,0.4" d="M300 150 H700" strokeDasharray="4 6" />
            <path data-draw="0.12,0.4" d="M300 140 V160 M700 140 V160" />
            <path data-draw="0.2,0.5" d="M800 250 V780" />
            <path data-draw="0.2,0.5" d="M790 250 H810 M790 780 H810" />
            <path data-draw="0.28,0.58" d="M200 860 H800" strokeDasharray="4 6" />
          </g>
          <g fill="currentColor" fontFamily="var(--font-manrope)" fontSize="15" letterSpacing="3">
            <text data-beat="0.3,0.98" x="470" y="132" style={{ opacity: 0 }}>EMMANCHURE</text>
            <text data-beat="0.4,0.98" x="818" y="520" style={{ opacity: 0 }}>LONGUEUR</text>
            <text data-beat="0.48,0.98" x="450" y="890" style={{ opacity: 0 }}>TOUR DE BAS</text>
          </g>
        </svg>
        <Beat at={[0.05, 0.95]} className={`left-[var(--gutter)] top-[14vh] ${panel}`}>
          <ChapterMark n="08" title="Mode × technologie" />
          <h2 className="display text-[clamp(2.4rem,5.5vw,5rem)] text-ivory">
            Le patron, <em className="text-champagne">en lumière</em>
          </h2>
        </Beat>
        <Beat at={[0.35, 0.95]} className={`bottom-[12vh] left-[var(--gutter)] ${panel}`}>
          <p className="text-[0.95rem] leading-relaxed text-ivory/75">
            Q+ est portée par un professionnel des technologies de l&apos;information et de la communication. De cet
            univers, la maison retient une exigence : la précision. Ici, la technologie ne se montre pas. Elle sert
            le vêtement.
          </p>
        </Beat>
      </NarrativeSection>
    </div>
  );
}
