import type { Metadata } from "next";
import { BRAND } from "@/lib/brand";
import { LEGAL } from "@/lib/legal";

// Page non indexée par les moteurs de recherche.
export const metadata: Metadata = { title: `Mentions légales · ${BRAND}`, robots: { index: false, follow: true } };

// Mentions obligatoires (loi pour la confiance dans l'économie numérique, art. 6).
export default function MentionsLegales() {
  return (
    <div className="prose" style={{ maxWidth: 680, padding: "56px 0" }}>
      <p className="eyebrow">Informations légales</p>
      <h1 className="h2" style={{ marginTop: 12 }}>Mentions légales</h1>

      <h2>Éditeur du site</h2>
      <p>
        {LEGAL.editorName}
        <br />
        {LEGAL.editorStatus}
        <br />
        {LEGAL.siret}
        <br />
        Contact : {LEGAL.email}
        <br />
        {LEGAL.vatMention}
      </p>

      <h2>Directeur de la publication</h2>
      <p>{LEGAL.publicationDirector}</p>

      <h2>Hébergement</h2>
      <p>{LEGAL.host}</p>

      <h2>Propriété intellectuelle</h2>
      <p>
        Les textes, le design, le nom {BRAND} et le code du site sont protégés. Toute reproduction sans autorisation est
        interdite. Le rapport que tu obtiens est destiné à ton usage personnel ; tu peux le partager librement.
      </p>

      <h2>Nature du service</h2>
      <p>
        {BRAND} fournit une évaluation esthétique indicative générée par intelligence artificielle à partir d&apos;une
        photo. Elle ne constitue ni un avis médical, ni un diagnostic, ni une recommandation de procédure esthétique.
      </p>

      <h2>Contact</h2>
      <p>Pour toute question : {LEGAL.email}.</p>

      <h2>Adresse de l&apos;éditeur</h2>
      <p className="small">{LEGAL.address}</p>
    </div>
  );
}
