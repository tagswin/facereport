import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { LEGAL } from "@/lib/legal";
import { getLang } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const en = (await getLang()) === "en";
  return { title: `${en ? "Privacy" : "Confidentialité"} · ${BRAND}` };
}

// Modèle de base, à faire relire. Les infos de l'éditeur se complètent dans lib/legal.ts.
export default async function Confidentialite() {
  if ((await getLang()) === "en") return <PrivacyEn />;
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
        <li>
          Tes réponses aux questions posées après le scan restent dans ton navigateur : elles ne nous sont pas envoyées.
        </li>
        <li>Le paiement est traité par Stripe ; nous ne voyons jamais tes données bancaires.</li>
        <li>
          Si tu arrives par le lien d&apos;un partenaire, un cookie retient son code pendant 30 jours, uniquement pour lui
          attribuer sa commission. Il ne contient aucune donnée sur toi.
        </li>
        <li>Un cookie retient ton choix de langue (FR ou EN) pendant un an.</li>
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

// Traduction anglaise. La version française fait foi.
function PrivacyEn() {
  return (
    <div className="prose" style={{ maxWidth: 680, padding: "56px 0" }}>
      <p className="eyebrow">Personal data · last updated: {LEGAL.lastUpdateEn}</p>
      <h1 className="h2" style={{ marginTop: 12 }}>Privacy policy</h1>
      <p className="small">This is a translation for convenience. The French version is the legally binding one.</p>

      <h2>Data controller</h2>
      <p>
        {LEGAL.editorName} (full details in the <Link href="/mentions-legales">legal notice</Link>). Contact: {LEGAL.email}.
      </p>

      <h2>What we process</h2>
      <p>
        To produce your report, {BRAND} processes the photo you choose to upload. Facial landmark detection runs directly
        in your browser. A cropped version of the photo is then sent to our AI provider (Anthropic) to generate the
        assessment. The service does not identify people.
      </p>

      <h2>What we keep</h2>
      <ul>
        <li>The photo is not saved on our servers. The diagram stays in your browser.</li>
        <li>The report text and the measurements are kept for 30 days so you can access them, then deleted automatically.</li>
        <li>Your answers to the questions asked after the scan stay in your browser: they are not sent to us.</li>
        <li>Payment is handled by Stripe; we never see your bank details.</li>
        <li>
          If you arrive through a partner&apos;s link, a cookie remembers their code for 30 days, only to credit their
          commission. It contains no data about you.
        </li>
        <li>A cookie remembers your language choice (FR or EN) for one year.</li>
      </ul>

      <h2>Providers and transfers outside the European Union</h2>
      <ul>
        <li>Anthropic (AI analysis), United States.</li>
        <li>Stripe (payment), Ireland and United States.</li>
        <li>Vercel (hosting), United States.</li>
        <li>Upstash (report storage for 30 days).</li>
      </ul>
      <p>
        Transfers to the United States are covered by the Data Privacy Framework or by the European Commission&apos;s
        standard contractual clauses, depending on the provider.
      </p>

      <h2>Legal basis and age</h2>
      <p>
        Photo analysis is based on your explicit consent, given before the analysis. Payment is based on performance of
        the contract (see the <Link href="/cgv">terms of sale</Link>). The service is for people aged 18 or over, for their
        own photo only.
      </p>

      <h2>Your rights</h2>
      <p>
        You can request access to, correction or deletion of your report at any time by emailing {LEGAL.email} with the
        report number. You can also complain to the French data protection authority, the CNIL (cnil.fr).
      </p>
    </div>
  );
}
