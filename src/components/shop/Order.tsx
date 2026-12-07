"use client";

import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { QLink as Link } from "@/components/layout/QLink";
import { brand } from "@/lib/brand";
import { PRICE_LABEL, SIZES, SIZES_CONFIRMED, fullName, models, pieces, siblings, type Piece } from "@/lib/pieces";

/**
 * Demande de commande (pas de paiement en ligne : il n'existe pas encore).
 * Le formulaire prépare la demande et l'ouvre dans WhatsApp ou la messagerie
 * de la maison, ou la copie si aucun canal n'est encore configuré.
 */

export interface OrderRequest {
  piece: Piece;
  size?: string;
  /** coloris demandé hors collection (atelier couleur) */
  customColor?: string;
}

const Ctx = createContext<(r: OrderRequest) => void>(() => {});
export const useOrder = () => useContext(Ctx);

export function OrderProvider({ children }: { children: ReactNode }) {
  const [req, setReq] = useState<OrderRequest | null>(null);
  const open = useCallback((r: OrderRequest) => setReq(r), []);
  return (
    <Ctx.Provider value={open}>
      {children}
      <OrderDialog req={req} onClose={() => setReq(null)} />
    </Ctx.Provider>
  );
}

/** Lien de contact direct de la maison, s'il est configuré. */
export function contactHref(text = "Bonjour Q+, ") {
  const { whatsapp, email } = brand.order;
  if (whatsapp) return `https://wa.me/${whatsapp}?text=${encodeURIComponent(text)}`;
  if (email) return `mailto:${email}`;
  return "/contact";
}

type Status = "edit" | "sent";

function OrderDialog({ req, onClose }: { req: OrderRequest | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [piece, setPiece] = useState<Piece | null>(null);
  const [size, setSize] = useState("");
  const [qty, setQty] = useState(1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>("edit");
  const [channel, setChannel] = useState<"whatsapp" | "email" | "copie">("copie");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (req) {
      setPiece(req.piece);
      setSize(req.size ?? "");
      setQty(1);
      setNote(req.customColor ? `Coloris souhaité : ${req.customColor} (vu dans l'atelier couleur, en simulation).` : "");
      setErrors({});
      setStatus("edit");
      setCopied(false);
      if (!d.open) d.showModal();
    } else if (d.open) d.close();
  }, [req]);

  if (!piece) return <dialog ref={ref} className="hidden" />;
  const model = models[piece.model];
  const colors = siblings(piece);

  const summary = [
    piece.upcoming ? "Bonjour Q+, je souhaite précommander :" : "Bonjour Q+, je souhaite commander :",
    `• Pièce : ${fullName(piece)}`,
    !piece.upcoming ? `• Coloris : ${piece.color}` : "",
    `• Taille : ${size || "à définir"}`,
    `• Quantité : ${qty}`,
    `• Nom : ${name}`,
    `• E-mail : ${email}`,
    phone ? `• Téléphone : ${phone}` : "",
    note ? `• Message : ${note}` : "",
    "Merci de me confirmer le prix, la disponibilité et la livraison.",
  ]
    .filter(Boolean)
    .join("\n");

  const validate = () => {
    const e: Record<string, string> = {};
    if (!size) e.size = "Choisissez une taille.";
    if (name.trim().split(/\s+/).length < 2) e.name = "Indiquez votre prénom et votre nom.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) e.email = "Adresse e-mail invalide.";
    if (phone && !/^[+\d][\d\s().-]{6,}$/.test(phone.trim())) e.phone = "Numéro de téléphone invalide.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const copy = () =>
    navigator.clipboard?.writeText(summary).then(
      () => setCopied(true),
      () => setCopied(false),
    );

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) {
      ref.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
      return;
    }
    const { whatsapp, email: houseEmail } = brand.order;
    if (whatsapp) {
      window.open(`https://wa.me/${whatsapp}?text=${encodeURIComponent(summary)}`, "_blank", "noopener");
      setChannel("whatsapp");
    } else if (houseEmail) {
      window.location.href = `mailto:${houseEmail}?subject=${encodeURIComponent(`Demande de commande — ${fullName(piece)}`)}&body=${encodeURIComponent(summary)}`;
      setChannel("email");
    } else {
      copy();
      setChannel("copie");
    }
    setStatus("sent");
  };

  const field = "mt-2 w-full border bg-transparent px-3 py-3 text-base text-ivory placeholder:text-ivory/35 focus:border-champagne focus:outline-none";
  const err = (k: string) => (errors[k] ? "border-red-400/80" : "border-ivory/25");

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-0 ml-auto h-dvh max-h-none w-full max-w-xl overflow-y-auto border-l border-gold/40 bg-noir p-0 text-ivory backdrop:bg-noir/75 backdrop:backdrop-blur-sm sm:w-[min(36rem,100vw)]"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gold/25 bg-noir px-6 py-4 md:px-8">
        <p className="label text-gold">{status === "sent" ? "Demande préparée" : "Demande de commande"}</p>
        <button type="button" onClick={onClose} className="label h-11 px-2 text-ivory/70 hover:text-ivory">
          Fermer <span aria-hidden>✕</span>
        </button>
      </div>

      {status === "sent" ? (
        <div className="px-6 py-12 md:px-8" role="status">
          <div className="rule-diamond max-w-[10rem] text-gold/70">
            <i />
          </div>
          <h2 id={titleId} className="display mt-8 text-4xl">
            Merci, {name.split(" ")[0]}.
          </h2>
          <p className="lede mt-4 text-ivory/85">
            Votre demande a bien été préparée. La maison Q+ reviendra vers vous rapidement.
          </p>
          <p className="mt-6 text-sm leading-relaxed text-ivory/60">
            {channel === "whatsapp" && "WhatsApp s'est ouvert avec votre demande : il ne reste qu'à l'envoyer."}
            {channel === "email" && "Votre messagerie s'est ouverte avec votre demande : il ne reste qu'à l'envoyer."}
            {channel === "copie" &&
              (copied
                ? "Votre demande est copiée. Collez-la dans votre message à la maison Q+."
                : "Copiez votre demande ci-dessous pour l'envoyer à la maison Q+.")}{" "}
            Aucun paiement n&apos;est demandé en ligne.
          </p>
          <pre className="mt-8 whitespace-pre-wrap border border-gold/25 bg-graphite/50 p-4 font-sans text-sm leading-relaxed text-ivory/80">
            {summary}
          </pre>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button type="button" onClick={copy} className="label flex-1 border border-gold px-4 py-3 text-champagne hover:bg-gold hover:text-noir">
              {copied ? "Copiée ✓" : "Copier ma commande"}
            </button>
            <button type="button" onClick={onClose} className="label flex-1 bg-gold px-4 py-3 text-noir hover:bg-champagne">
              Continuer la visite
            </button>
          </div>
        </div>
      ) : (
        <form noValidate onSubmit={submit} className="px-6 pb-10 pt-6 md:px-8">
          <div className="flex gap-5">
            <div className="h-32 w-28 shrink-0 bg-ivory">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={piece.gallery[0].src} alt="" className={`h-full w-full ${piece.upcoming ? "object-cover" : "object-contain p-2"}`} />
            </div>
            <div className="min-w-0">
              <p className="label text-ivory/55">{model.type}</p>
              <h2 id={titleId} className="display mt-1 text-3xl leading-tight">
                {model.name}
              </h2>
              <p className="mt-1 text-sm text-ivory/70">
                {piece.color} · {PRICE_LABEL}
              </p>
            </div>
          </div>

          {colors.length > 1 && (
            <fieldset className="mt-8">
              <legend className="label text-champagne/85">Coloris · {piece.color}</legend>
              <div className="mt-3 flex flex-wrap gap-3">
                {colors.map((c) => (
                  <button
                    key={c.slug}
                    type="button"
                    aria-pressed={c.slug === piece.slug}
                    aria-label={c.color}
                    title={c.color}
                    onClick={() => setPiece(c)}
                    className={`h-10 w-10 rounded-full border ${c.slug === piece.slug ? "border-champagne ring-1 ring-champagne ring-offset-2 ring-offset-noir" : "border-ivory/30"}`}
                    style={{ background: c.hex }}
                  />
                ))}
              </div>
            </fieldset>
          )}

          <fieldset className="mt-8" aria-describedby={errors.size ? "err-size" : undefined}>
            <legend className="label text-champagne/85">Taille *</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {SIZES.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  aria-pressed={size === sz}
                  aria-invalid={!!errors.size && !size}
                  onClick={() => setSize(sz)}
                  className={`label h-11 min-w-12 border px-3 ${size === sz ? "border-champagne bg-champagne text-noir" : "border-ivory/25 hover:border-ivory/60"}`}
                >
                  {sz}
                </button>
              ))}
            </div>
            {!SIZES_CONFIRMED && <p className="mt-2 text-xs text-ivory/50">Grille indicative, confirmée par la maison avec votre commande.</p>}
            {errors.size && (
              <p id="err-size" className="mt-2 text-sm text-red-300">
                {errors.size}
              </p>
            )}
          </fieldset>

          <div className="mt-6 grid grid-cols-[7rem_1fr] gap-4">
            <label className="label block text-champagne/85">
              Quantité
              <input
                type="number"
                inputMode="numeric"
                min={1}
                max={20}
                value={qty}
                onChange={(e) => setQty(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
                className={`${field} border-ivory/25`}
              />
            </label>
            <label className="label block text-champagne/85">
              Prénom et nom *
              <input
                type="text"
                autoComplete="name"
                value={name}
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? "err-name" : undefined}
                onChange={(e) => setName(e.target.value)}
                className={`${field} ${err("name")} normal-case tracking-normal`}
              />
              {errors.name && <span id="err-name" className="mt-2 block text-sm normal-case tracking-normal text-red-300">{errors.name}</span>}
            </label>
          </div>

          <label className="label mt-5 block text-champagne/85">
            Adresse e-mail *
            <input
              type="email"
              autoComplete="email"
              value={email}
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? "err-email" : undefined}
              onChange={(e) => setEmail(e.target.value)}
              className={`${field} ${err("email")} normal-case tracking-normal`}
            />
            {errors.email && <span id="err-email" className="mt-2 block text-sm normal-case tracking-normal text-red-300">{errors.email}</span>}
          </label>

          <label className="label mt-5 block text-champagne/85">
            Téléphone (facultatif)
            <input
              type="tel"
              autoComplete="tel"
              value={phone}
              aria-invalid={!!errors.phone}
              onChange={(e) => setPhone(e.target.value)}
              className={`${field} ${err("phone")} normal-case tracking-normal`}
            />
            {errors.phone && <span className="mt-2 block text-sm normal-case tracking-normal text-red-300">{errors.phone}</span>}
          </label>

          <label className="label mt-5 block text-champagne/85">
            Commentaire ou demande particulière
            <textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className={`${field} border-ivory/25 resize-y normal-case tracking-normal`}
            />
          </label>

          <section aria-label="Résumé de la commande" className="mt-8 border-y border-gold/30 py-5">
            <p className="label text-gold">Résumé</p>
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-sm">
              <dt className="text-ivory/55">Pièce</dt>
              <dd>{fullName(piece)}</dd>
              <dt className="text-ivory/55">Taille</dt>
              <dd>{size || "—"}</dd>
              <dt className="text-ivory/55">Quantité</dt>
              <dd>{qty}</dd>
              <dt className="text-ivory/55">Prix</dt>
              <dd>{PRICE_LABEL}</dd>
            </dl>
          </section>

          <button type="submit" className="label mt-8 w-full bg-gold px-4 py-4 text-noir transition-colors hover:bg-champagne">
            Envoyer ma demande
          </button>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <button type="button" onClick={copy} className="label border border-ivory/25 px-3 py-3 text-ivory/80 hover:border-champagne hover:text-champagne">
              {copied ? "Copiée ✓" : "Copier ma commande"}
            </button>
            <Link
              href={contactHref()}
              onClick={onClose}
              className="label border border-ivory/25 px-3 py-3 text-center text-ivory/80 hover:border-champagne hover:text-champagne"
            >
              Contacter Q+
            </Link>
          </div>
          <p className="mt-5 text-xs leading-relaxed text-ivory/50">
            Pas de paiement en ligne : la maison vous confirme prix, disponibilité et livraison avant toute commande.{" "}
            <Link href="/conditions-de-commande" onClick={onClose} className="underline hover:text-champagne">
              Conditions de commande
            </Link>
          </p>
        </form>
      )}
    </dialog>
  );
}

/** Bouton « Commander » réutilisable. */
export function OrderButton({ piece, className, children }: { piece: Piece; className?: string; children?: ReactNode }) {
  const open = useOrder();
  return (
    <button type="button" onClick={() => open({ piece })} className={className}>
      {children ?? (piece.upcoming ? "Précommander" : "Commander")}
    </button>
  );
}

export { pieces };
