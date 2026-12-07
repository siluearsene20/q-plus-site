import type { Metadata } from "next";
import { TextPage } from "@/components/layout/TextPage";

export const metadata: Metadata = { title: "Conditions de commande", alternates: { canonical: "/conditions-de-commande" } };

export default function ConditionsPage() {
  return (
    <TextPage eyebrow="Conditions de commande" title="Conditions de commande">
      <h2>Une demande, pas un paiement</h2>
      <p>
        Le site Q+ ne propose pas encore de paiement en ligne. Le bouton « Commander » prépare une demande : la pièce, le
        coloris, la taille, la quantité et vos coordonnées. Rien n&apos;est débité.
      </p>
      <h2>Confirmation par la maison</h2>
      <p>
        Après réception de votre demande, la maison Q+ revient vers vous pour confirmer le prix, la disponibilité, la
        taille et les modalités de livraison et de paiement. La commande n&apos;est ferme qu&apos;après votre accord sur ces
        éléments.
      </p>
      <h2>Prix et tailles</h2>
      <p>
        Les prix sont communiqués sur demande. La grille de tailles affichée (S à XXL) est indicative tant que la maison
        n&apos;a pas publié ses mesures.
      </p>
      <h2>Coloris simulés</h2>
      <p>
        Dans l&apos;atelier couleur, les teintes marquées « Simulation » sont des rendus numériques : elles ne sont pas
        forcément disponibles. Une demande dans un de ces coloris est étudiée au cas par cas.
      </p>
      <p className="pt-4 text-sm text-ivory/50">Ces conditions seront complétées par la maison Q+ (livraison, retours, délais).</p>
    </TextPage>
  );
}
