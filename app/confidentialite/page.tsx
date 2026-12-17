import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = { title: `Confidentialité · ${BRAND}` };

// Modèle de base, à faire relire. Les infos de l'éditeur se complètent dans lib/legal.ts.
export default function Confidentialite() {
  return (
    <div className="prose" style={{ maxWidth: 680, padding: "56px 0" }}>
      <p className="eyebrow">Données personnelles · mise à jour : {LEGAL.lastUpdate}</p>
      <h1 className="h2" style={{ marginTop: 12 }}>Politique de confidentialité</h1>

      <h2>Responsable du traitement</h2>
      <p>
        {LEGAL.editorName} (coordonnées complètes dans les <Link href="/mentions-legales">mentions légales</Link>).
        Contact : {LEGAL.email}.
      </p>

      <h2>Ce que nous traitons</h2>
      <p>
        Pour produire ton rapport, {BRAND} traite la photo que tu choisis d&apos;envoyer. La détection des repères du
        visage se fait directement dans ton navigateur. Une version recadrée de la photo est ensuite transmise à notre
        prestataire d&apos;IA (Anthropic) pour générer l&apos;évaluation. Le service n&apos;identifie pas les personnes.
      </p>

      <h2>Ce que nous conservons</h2>
      <ul>
        <li>La photo n&apos;est pas enregistrée sur nos serveurs. Le diagramme reste dans ton navigateur.</li>
        <li>
          Le texte du rapport et les mesures chiffrées sont conservés 30 jours pour que tu puisses y accéder, puis
          supprimés automatiquement.
        </li>
        <li>Le paiement est traité par Stripe ; nous ne voyons jamais tes données bancaires.</li>
        <li>
          Si tu arrives par le lien d&apos;un partenaire, un cookie retient son code pendant 30 jours, uniquement pour lui
          attribuer sa commission. Il ne contient aucune donnée sur toi.
        </li>
      </ul>

      <h2>Prestataires et transferts hors de l&apos;Union européenne</h2>
      <ul>
        <li>Anthropic (analyse par IA), États-Unis.</li>
        <li>Stripe (paiement), Irlande et États-Unis.</li>
        <li>Vercel (hébergement), États-Unis.</li>
        <li>Upstash (stockage des rapports pendant 30 jours).</li>
      </ul>
      <p>
        Les transferts vers les États-Unis sont encadrés par le Data Privacy Framework ou par les clauses contractuelles
        types de la Commission européenne, selon le prestataire.
      </p>

      <h2>Base légale et âge</h2>
      <p>
        L&apos;analyse de la photo repose sur ton consentement explicite, donné avant l&apos;analyse. Le paiement repose
        sur l&apos;exécution du contrat (voir les <Link href="/cgv">CGV</Link>). Le service est réservé aux personnes de
        18 ans et plus, pour leur propre photo uniquement.
      </p>

      <h2>Tes droits</h2>
      <p>
        Tu peux demander l&apos;accès, la rectification ou la suppression de ton rapport à tout moment en écrivant à{" "}
        {LEGAL.email}, en indiquant le numéro du rapport. Tu peux aussi saisir la CNIL (cnil.fr).
      </p>
    </div>
  );
}
