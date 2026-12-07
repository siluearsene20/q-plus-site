"use client";

import { useEffect, useId, useRef, useState } from "react";
import { asset } from "@/lib/asset";
import { QLink as Link } from "@/components/layout/QLink";
import { getPiece } from "@/lib/pieces";
import { useOrder } from "./Order";

/** fiche produit correspondant au produit et au coloris affichés */
const PIECE_FOR: Record<string, Record<string, string>> = {
  polo: { Noir: "polo-noir", "Vert forêt": "polo-vert-foret", Beige: "polo-beige", _: "polo-beige" },
  chemise: { _: "chemise-rayee" },
  tshirt: { _: "tshirt-noir" },
};

/**
 * Atelier couleur : les visuels sans mannequin (polo beige, chemise rayée,
 * t-shirt noir) sont reteintés dans le navigateur. La texture, les plis et les
 * ombres du visuel sont conservés (fusion « lumière dure » sur la luminance) ;
 * boutons et étiquettes ne changent pas. Les coloris de la collection sont
 * signalés comme tels ; toutes les autres teintes sont des SIMULATIONS.
 */

type Swatch = { name: string; hex: string; real?: boolean; original?: boolean };
type Side = "devant" | "dos";
type ProductKey = "polo" | "chemise" | "tshirt";

const PRODUCTS: Record<
  ProductKey,
  { label: string; noun: string; original: string; sides: Side[]; real: Swatch[] }
> = {
  polo: {
    label: "Polo",
    noun: "le polo",
    original: "beige",
    sides: ["devant", "dos"],
    real: [
      { name: "Noir", hex: "#161616", real: true },
      { name: "Vert forêt", hex: "#173222", real: true },
      { name: "Beige", hex: "#cdb79a", real: true, original: true },
    ],
  },
  chemise: {
    label: "Chemise",
    noun: "la chemise",
    original: "rayee",
    sides: ["devant"],
    real: [{ name: "Rayée bleu", hex: "#7f9cc4", real: true, original: true }],
  },
  tshirt: {
    label: "T-shirt",
    noun: "le t-shirt",
    original: "noir",
    sides: ["devant"],
    real: [{ name: "Noir", hex: "#141414", real: true, original: true }],
  },
};
const PRODUCT_KEYS = Object.keys(PRODUCTS) as ProductKey[];
const defaultSwatch = (p: ProductKey) => PRODUCTS[p].real.find((s) => s.original)!;

const SIMULATED: Swatch[] = [
  { name: "Marine", hex: "#1f2a44" },
  { name: "Bordeaux", hex: "#5a1e2a" },
  { name: "Ivoire", hex: "#e9e2d0" },
  { name: "Sable", hex: "#c2a77d" },
  { name: "Blanc", hex: "#f2f1ec" },
  { name: "Bleu ciel", hex: "#9dbbd8" },
  { name: "Terracotta", hex: "#9a4a32" },
];
const THREADS: Swatch[] = [
  { name: "Or (d'origine)", hex: "" },
  { name: "Ivoire", hex: "#efe8d6" },
  { name: "Argent", hex: "#c4c6c8" },
  { name: "Noir", hex: "#1a1a1a" },
];

const hexToRgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

interface Source {
  w: number;
  h: number;
  rgba: Uint8ClampedArray;
  lum: Float32Array;
  body: Float32Array;
  logo: Float32Array;
  meanBody: number;
  meanLogo: number;
  kBody: number;
  kLogo: number;
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((res, rej) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => res(img);
    img.onerror = rej;
    img.src = src;
  });
}

async function prepare(prod: ProductKey, side: Side): Promise<Source> {
  const [img, zones] = await Promise.all([
    loadImage(asset(`/mockup/${prod}-${PRODUCTS[prod].original}-${side}.webp`)),
    loadImage(asset(`/mockup/${prod}-${side}-zones.png`)),
  ]);
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0);
  const rgba = ctx.getImageData(0, 0, w, h).data;
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(zones, 0, 0, w, h);
  const z = ctx.getImageData(0, 0, w, h).data;
  const n = w * h;
  const lum = new Float32Array(n);
  const body = new Float32Array(n);
  const logo = new Float32Array(n);
  let sb = 0, sb2 = 0, nb = 0, sl = 0, sl2 = 0, nl = 0;
  for (let i = 0; i < n; i++) {
    const a = rgba[i * 4 + 3] > 8 ? 1 : 0;
    const L = (0.2126 * rgba[i * 4] + 0.7152 * rgba[i * 4 + 1] + 0.0722 * rgba[i * 4 + 2]) / 255;
    lum[i] = L;
    body[i] = (z[i * 4] / 255) * a;
    logo[i] = (z[i * 4 + 1] / 255) * a;
    if (body[i] > 0.5) { sb += L; sb2 += L * L; nb++; }
    if (logo[i] > 0.5) { sl += L; sl2 += L * L; nl++; }
  }
  const stats = (s1: number, s2: number, k: number) => {
    const m = s1 / Math.max(1, k);
    const sd = Math.sqrt(Math.max(1e-6, s2 / Math.max(1, k) - m * m));
    return [m, Math.min(4, Math.max(1, 0.11 / sd))];
  };
  const [meanBody, kBody] = stats(sb, sb2, nb);
  const [meanLogo, kLogo] = stats(sl, sl2, nl);
  return { w, h, rgba, lum, body, logo, meanBody, meanLogo, kBody, kLogo };
}

function paint(canvas: HTMLCanvasElement, s: Source, bodyHex: string, threadHex: string) {
  canvas.width = s.w;
  canvas.height = s.h;
  const ctx = canvas.getContext("2d")!;
  const out = ctx.createImageData(s.w, s.h);
  const d = out.data;
  const cb = hexToRgb(bodyHex);
  const ct = threadHex ? hexToRgb(threadHex) : null;
  const n = s.w * s.h;
  for (let i = 0; i < n; i++) {
    const p = i * 4;
    let r = s.rgba[p] / 255, g = s.rgba[p + 1] / 255, b = s.rgba[p + 2] / 255;
    const mix = (c: number[], w: number, mean: number, k: number) => {
      const L = Math.min(1, Math.max(0, 0.5 + (s.lum[i] - mean) * k));
      const hl = c.map((x) => (L < 0.5 ? 2 * L * x : 1 - 2 * (1 - L) * (1 - x)));
      r = r * (1 - w) + hl[0] * w;
      g = g * (1 - w) + hl[1] * w;
      b = b * (1 - w) + hl[2] * w;
    };
    if (s.body[i] > 0) mix(cb, s.body[i], s.meanBody, s.kBody);
    if (ct && s.logo[i] > 0) mix(ct, s.logo[i], s.meanLogo, s.kLogo);
    d[p] = r * 255;
    d[p + 1] = g * 255;
    d[p + 2] = b * 255;
    d[p + 3] = s.rgba[p + 3];
  }
  ctx.putImageData(out, 0, 0);
}

export function ColorStudio({ id = "atelier-couleur", initial = "polo" }: { id?: string; initial?: ProductKey }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const sources = useRef<Partial<Record<string, Source>>>({});
  const [prod, setProd] = useState<ProductKey>(initial);
  const [side, setSide] = useState<Side>("devant");
  const [ready, setReady] = useState<string | null>(null);
  const [body, setBody] = useState<Swatch>(defaultSwatch(initial));
  const [thread, setThread] = useState<Swatch>(THREADS[0]);
  const pickerId = useId();
  const P = PRODUCTS[prod];
  const key = `${prod}-${side}`;
  const showOriginal = !!body.original && !thread.hex;
  const simulated = !body.real;
  const status = showOriginal
    ? "Visuel du produit"
    : simulated
      ? "Simulation numérique, rendu indicatif"
      : body.original
        ? "Visuel du produit, broderie simulée"
        : "Coloris de la collection, rendu sur le visuel";
  const view = side === "devant" ? "de face" : "de dos";

  const choose = (p: ProductKey) => {
    setProd(p);
    if (!PRODUCTS[p].sides.includes(side)) setSide("devant");
    // garde la teinte de simulation choisie, sinon revient au coloris d'origine
    if (body.real) setBody(defaultSwatch(p));
  };

  useEffect(() => {
    let alive = true;
    if (sources.current[key]) {
      setReady(key);
      return;
    }
    setReady(null);
    prepare(prod, side)
      .then((s) => {
        if (!alive) return;
        sources.current[key] = s;
        setReady(key);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [key, prod, side]);

  useEffect(() => {
    const src = sources.current[key];
    if (ready !== key || !canvas.current || !src || showOriginal) return;
    paint(canvas.current, src, body.hex, thread.hex);
  }, [ready, key, body, thread, showOriginal]);

  const order = useOrder();
  const pieceSlug = (body.real && PIECE_FOR[prod][body.name]) || PIECE_FOR[prod]._;
  const piece = getPiece(pieceSlug)!;
  const threadName = thread.name.replace(" (d'origine)", "").toLowerCase();
  const askColor = () =>
    order({
      piece,
      customColor: simulated || thread.hex ? `${P.label} ${body.name.toLowerCase()}${simulated ? ` (${body.hex})` : ""}, broderie ${threadName}` : undefined,
    });

  const realSrc = asset(`/mockup/${prod}-${P.original}-${side}.webp`);

  return (
    <section id={id} aria-labelledby={`${id}-title`} className="relative z-10 bg-noir text-ivory">
      <div className="grid gap-12 px-[var(--gutter)] py-24 md:grid-cols-12 md:py-32">
        <div className="md:col-span-5 md:pt-10">
          <p className="label text-gold">L&apos;atelier couleur</p>
          <h2 id={`${id}-title`} className="display mt-6 text-[clamp(2.6rem,5.5vw,5rem)]">
            Votre pièce, <em className="text-champagne">votre teinte</em>
          </h2>
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-ivory/70">
            Polo, chemise ou t-shirt : changez la couleur du vêtement et celle de la broderie. La matière, les plis et la
            lumière du visuel sont conservés.
          </p>

          <div className="mt-10 flex flex-wrap gap-2" role="group" aria-label="Pièce">
            {PRODUCT_KEYS.map((p) => (
              <button
                key={p}
                type="button"
                aria-pressed={prod === p}
                onClick={() => choose(p)}
                className={`label border px-4 py-2 transition-colors ${
                  prod === p ? "border-gold bg-gold text-noir" : "border-ivory/20 text-ivory/70 hover:border-ivory/50"
                }`}
              >
                {PRODUCTS[p].label}
              </button>
            ))}
          </div>

          <div className="mt-4 flex gap-2" role="group" aria-label="Vue">
            {P.sides.map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={side === v}
                onClick={() => setSide(v)}
                className={`label border px-4 py-2 capitalize transition-colors ${
                  side === v ? "border-champagne text-champagne" : "border-ivory/20 text-ivory/70 hover:border-ivory/50"
                }`}
              >
                {v}
              </button>
            ))}
          </div>

          <fieldset className="mt-8">
            <legend className="label text-champagne/80">Coloris de la collection</legend>
            <div className="mt-4 flex flex-wrap gap-3">
              {P.real.map((s) => (
                <SwatchButton key={s.name} s={s} active={body.name === s.name} onClick={() => setBody(s)} />
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-8">
            <legend className="label text-champagne/80">Autres teintes, en simulation</legend>
            <p className="mt-2 text-xs leading-relaxed text-ivory/55">
              Rendus numériques : ces coloris ne sont pas forcément disponibles. Vous pouvez en faire la demande.
            </p>
            <div className="mt-4 flex flex-wrap items-start gap-3">
              {SIMULATED.map((s) => (
                <SwatchButton key={s.name} s={s} active={body.name === s.name && !body.real} onClick={() => setBody(s)} />
              ))}
              <label htmlFor={pickerId} className="label flex cursor-pointer items-center gap-3 border border-gold/40 px-3 py-2 text-ivory/80 hover:border-champagne">
                <input
                  id={pickerId}
                  type="color"
                  value={body.real ? "#3a5a8a" : body.hex}
                  onChange={(e) => setBody({ name: "Sur mesure", hex: e.target.value })}
                  className="h-6 w-6 cursor-pointer border-0 bg-transparent p-0"
                />
                Sur mesure
              </label>
            </div>
          </fieldset>

          <fieldset className="mt-8">
            <legend className="label text-champagne/80">Broderie Q+</legend>
            <div className="mt-4 flex flex-wrap gap-2">
              {THREADS.map((t) => (
                <button
                  key={t.name}
                  type="button"
                  aria-pressed={thread.name === t.name}
                  onClick={() => setThread(t)}
                  className={`label border px-3 py-2 transition-colors ${
                    thread.name === t.name ? "border-champagne text-champagne" : "border-ivory/20 text-ivory/70 hover:border-ivory/50"
                  }`}
                >
                  {t.name}
                </button>
              ))}
            </div>
          </fieldset>
        </div>

        <figure className="md:col-span-6 md:col-start-7">
          <div
            className="relative grid aspect-[4/5] place-items-center overflow-hidden"
            style={{ background: "radial-gradient(ellipse at 50% 42%, #2a2724 0%, #151413 55%, #0c0c0c 100%)" }}
          >
            {showOriginal ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={realSrc} alt={`${P.noun} Q+ ${body.name.toLowerCase()}, vu ${view}`} className="h-auto max-h-[82%] w-auto max-w-[88%] object-contain drop-shadow-[0_30px_40px_rgba(0,0,0,.6)]" />
            ) : (
              <canvas
                ref={canvas}
                role="img"
                aria-label={`${status} : ${P.noun} Q+ ${body.name.toLowerCase()}, vu ${view}`}
                className="h-auto max-h-[82%] w-auto max-w-[88%] drop-shadow-[0_30px_40px_rgba(0,0,0,.6)]"
              />
            )}
            {ready !== key && !showOriginal && (
              <p className="label absolute inset-[18%] grid animate-pulse place-items-center bg-ivory/5 text-ivory/50">Préparation de la teinte…</p>
            )}
            {(simulated || (!!thread.hex && !showOriginal)) && (
              <span className="label absolute left-4 top-4 border border-champagne/70 bg-noir/80 px-3 py-1.5 text-champagne">Simulation</span>
            )}
          </div>
          <figcaption className="mt-4 flex items-center justify-between gap-4 text-sm">
            <span className="text-ivory/85">
              {P.label} {body.name.toLowerCase()} · broderie {thread.name.replace(" (d'origine)", "").toLowerCase()}
            </span>
            <span className={`label text-right ${simulated ? "text-champagne" : "text-ivory/50"}`} aria-live="polite">
              {status}
            </span>
          </figcaption>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <button type="button" onClick={askColor} className="label min-h-12 bg-gold px-4 text-noir transition-colors hover:bg-champagne">
              {simulated || thread.hex ? "Demander ce coloris" : "Commander ce coloris"}
            </button>
            <Link
              href={`/produits/${pieceSlug}`}
              className="label inline-flex min-h-12 items-center justify-center border border-ivory/30 px-4 text-ivory/85 hover:border-champagne hover:text-champagne"
            >
              Voir la fiche produit
            </Link>
          </div>
        </figure>
      </div>
    </section>
  );
}

function SwatchButton({ s, active, onClick }: { s: Swatch; active: boolean; onClick: () => void }) {
  return (
    <button type="button" aria-pressed={active} onClick={onClick} className="group flex w-16 flex-col items-center gap-2">
      <span
        aria-hidden
        className={`block h-11 w-11 rounded-full border transition-transform ${
          active ? "scale-110 border-champagne ring-1 ring-champagne ring-offset-2 ring-offset-noir" : "border-ivory/25 group-hover:scale-105"
        }`}
        style={{ background: s.hex }}
      />
      <span className={`text-center text-[0.7rem] leading-tight ${active ? "text-champagne" : "text-ivory/65"}`}>{s.name}</span>
    </button>
  );
}
