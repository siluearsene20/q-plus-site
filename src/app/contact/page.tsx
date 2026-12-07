import type { Metadata } from "next";
import { TextPage } from "@/components/layout/TextPage";
import { QLink as Link } from "@/components/layout/QLink";
import { brand } from "@/lib/brand";

export const metadata: Metadata = { title: "Contact", alternates: { canonical: "/contact" } };

export default function ContactPage() {
  const { whatsapp, email } = brand.order;
  return (
    <TextPage
      eyebrow="Contact"
      title={
        <>
          Écrire à <em className="text-champagne">la maison</em>
        </>
      }
    >
      <p>Une question sur une pièce, une taille ou un coloris ? La maison Q+ vous répond personnellement.</p>
      {(whatsapp || email) ? (
        <ul className="space-y-4 pt-4">
          {whatsapp && (
            <li>
              <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" className="label inline-flex min-h-12 items-center bg-gold px-6 text-noir hover:bg-champagne">
                Écrire sur WhatsApp
              </a>
            </li>
          )}
          {email && (
            <li>
              <a href={`mailto:${email}`} className="label inline-flex min-h-12 items-center border border-gold px-6 text-champagne hover:bg-gold hover:text-noir">
                {email}
              </a>
            </li>
          )}
        </ul>
      ) : (
        <p className="border border-gold/30 p-5 text-ivory/70">
          Les coordonnées de la maison seront publiées ici très prochainement. En attendant, ouvrez une fiche produit et
          préparez votre demande avec le bouton « Commander » : vous pourrez la copier et nous la transmettre.
        </p>
      )}
      <p className="pt-6">
        <Link href="/collections" className="link-couture label text-champagne">
          Parcourir la boutique
        </Link>
      </p>
    </TextPage>
  );
}
