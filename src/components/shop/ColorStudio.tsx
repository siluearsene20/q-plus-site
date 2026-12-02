"use client";

import { useEffect, useId, useRef, useState } from "react";
import { asset } from "@/lib/asset";

/**
 * Atelier couleur : le vrai polo vert forêt (sans mannequin) est reteinté dans
 * le navigateur. La texture, les plis et les ombres de la photo sont conservés
 * (fusion « lumière dure » sur la luminance) ; les boutons ne changent pas.
 * Les deux coloris de la collection affichent la vraie photo ; toutes les
 * autres teintes sont des SIMULATIONS et sont signalées comme telles.
 */

type Swatch = { name: string; hex: string; real?: "noir" | "vert" };

const REAL: Swatch[] = [
  { name: "Noir", hex: "#141414", real: "noir" },
  { name: "Vert forêt", hex: "#1f3a2a", real: "vert" },
];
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

async function prepare(): Promise<Source> {
  const [img, zones] = await Promise.all([loadImage(asset("/ghost/polo-vert.webp")), loadImage(asset("/ghost/polo-vert-zones.png"))]);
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
  let sb = 0, nb = 0, sl = 0, nl = 0;
  for (let i = 0; i < n; i++) {
    const a = rgba[i * 4 + 3] > 8 ? 1 : 0;
    lum[i] = (0.2126 * rgba[i * 4] + 0.7152 * rgba[i * 4 + 1] + 0.0722 * rgba[i * 4 + 2]) / 255;
    body[i] = (z[i * 4] / 255) * a;
    logo[i] = (z[i * 4 + 1] / 255) * a;
    if (body[i] > 0.5) { sb += lum[i]; nb++; }
    if (logo[i] > 0.5) { sl += lum[i]; nl++; }
  }
  return { w, h, rgba, lum, body, logo, meanBody: sb / Math.max(1, nb), meanLogo: sl / Math.max(1, nl) };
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
    if (s.body[i] > 0) mix(cb, s.body[i], s.meanBody, 1.7);
    if (ct && s.logo[i] > 0) mix(ct, s.logo[i], s.meanLogo, 1.4);
    d[p] = r * 255;
    d[p + 1] = g * 255;
    d[p + 2] = b * 255;
    d[p + 3] = s.rgba[p + 3];
  }
  ctx.putImageData(out, 0, 0);
}

export function ColorStudio({ id = "atelier-couleur" }: { id?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const source = useRef<Source | null>(null);
  const [ready, setReady] = useState(false);
  const [body, setBody] = useState<Swatch>(REAL[1]);
  const [thread, setThread] = useState<Swatch>(THREADS[0]);
  const pickerId = useId();
  const showReal = !!body.real && !thread.hex;
  const simulated = !showReal;

  useEffect(() => {
    let alive = true;
    prepare()
      .then((s) => {
        if (!alive) return;
        source.current = s;
        setReady(true);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!ready || !canvas.current || !source.current || showReal) return;
    paint(canvas.current, source.current, body.hex, thread.hex);
  }, [ready, body, thread, showReal]);

  const realSrc = body.real === "noir" ? asset("/ghost/polo-noir.webp") : asset("/ghost/polo-vert.webp");

  return (
    <section id={id} aria-labelledby={`${id}-title`} className="relative z-10 bg-noir text-ivory">
      <div className="grid gap-12 px-[var(--gutter)] py-24 md:grid-cols-12 md:py-32">
        <div className="md:col-span-5 md:pt-10">
          <p className="label text-gold">L&apos;atelier couleur</p>
          <h2 id={`${id}-title`} className="display mt-6 text-[clamp(2.6rem,5.5vw,5rem)]">
            Votre polo, <em className="text-champagne">votre teinte</em>
          </h2>
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-ivory/70">
            Le vrai polo, photographié puis détouré. Changez sa couleur et celle de la broderie : la maille, les plis et
            la lumière restent ceux de la photo.
          </p>

          <fieldset className="mt-10">
            <legend className="label text-champagne/80">Coloris de la collection</legend>
            <div className="mt-4 flex flex-wrap gap-3">
              {REAL.map((s) => (
                <SwatchButton key={s.name} s={s} active={body.name === s.name && !!body.real} onClick={() => setBody(s)} />
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-8">
            <legend className="label text-champagne/80">Autres teintes, en simulation</legend>
            <div className="mt-4 flex flex-wrap items-center gap-3">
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
            {showReal ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={realSrc} alt={`Le polo Q+ ${body.name.toLowerCase()}, sans mannequin`} className="h-auto max-h-[82%] w-auto max-w-[88%] object-contain drop-shadow-[0_30px_40px_rgba(0,0,0,.6)]" />
            ) : (
              <canvas
                ref={canvas}
                role="img"
                aria-label={`Simulation : le polo Q+ en ${body.name.toLowerCase()}, broderie ${thread.name.toLowerCase()}`}
                className="h-auto max-h-[82%] w-auto max-w-[88%] drop-shadow-[0_30px_40px_rgba(0,0,0,.6)]"
              />
            )}
            {!ready && simulated && <p className="label absolute text-ivory/50">Préparation de la teinte…</p>}
          </div>
          <figcaption className="mt-4 flex items-center justify-between gap-4 text-sm">
            <span className="text-ivory/85">
              {body.name} · broderie {thread.name.replace(" (d'origine)", "").toLowerCase()}
            </span>
            <span className={`label ${simulated ? "text-champagne" : "text-ivory/50"}`} aria-live="polite">
              {simulated ? "Simulation numérique, rendu indicatif" : "Photo du produit"}
            </span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

function SwatchButton({ s, active, onClick }: { s: Swatch; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={s.name}
      title={s.name}
      onClick={onClick}
      className={`h-10 w-10 rounded-full border transition-transform ${
        active ? "scale-110 border-champagne ring-1 ring-champagne ring-offset-2 ring-offset-noir" : "border-ivory/25 hover:scale-105"
      }`}
      style={{ background: s.hex }}
    />
  );
}
