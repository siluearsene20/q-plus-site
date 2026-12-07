import type { Metadata } from "next";
import { TextPage } from "@/components/layout/TextPage";

export const metadata: Metadata = { title: "Confidentialité", alternates: { canonical: "/confidentialite" } };

export default function PrivacyPage() {
  return (
    <TextPage eyebrow="Confidentialité" title="Confidentialité">
      <h2>Ce que le site collecte</h2>
      <p>
        Le site ne crée pas de compte et ne dépose pas de cookie publicitaire. Le formulaire de commande ne stocke rien sur
        un serveur : il prépare un message que vous envoyez vous-même à la maison (WhatsApp ou e-mail).
      </p>
      <h2>Utilisation de vos coordonnées</h2>
      <p>
        Les coordonnées que vous transmettez (nom, e-mail, téléphone) servent uniquement à répondre à votre demande de
        commande. Elles ne sont ni vendues ni cédées.
      </p>
      <h2>Vos droits</h2>
      <p>Vous pouvez demander à tout moment l&apos;accès à vos données ou leur suppression en écrivant à la maison Q+.</p>
      <p className="pt-4 text-sm text-ivory/50">Cette page sera complétée par la maison Q+ (responsable du traitement, contact).</p>
    </TextPage>
  );
}
