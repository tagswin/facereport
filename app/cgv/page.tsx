import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { LEGAL } from "@/lib/legal";
import { priceCents } from "@/lib/public";
import { formatPrice } from "@/lib/i18n";
import { getLang } from "@/lib/i18n-server";

// Page rendue à chaque visite : langue du visiteur et prix du moment (offre de Noël puis prix normal).
export async function generateMetadata(): Promise<Metadata> {
  const en = (await getLang()) === "en";
  return { title: `${en ? "Terms of sale" : "Conditions générales de vente"} · ${BRAND}`, robots: { index: false, follow: true } };
}

// Modèle de CGV pour la vente d'un contenu numérique à des particuliers.
// À faire relire avant le lancement.
export default async function CGV() {
  if ((await getLang()) === "en") return <TermsEn />;
  const price = formatPrice(priceCents(), "fr");
  return (
    <div className="prose" style={{ maxWidth: 680, padding: "56px 0" }}>
      <p className="eyebrow">Dernière mise à jour : {LEGAL.lastUpdate}</p>
      <h1 className="h2" style={{ marginTop: 12 }}>Conditions générales de vente</h1>

      <h2>1. Objet</h2>
      <p>
        Les présentes conditions régissent la vente du rapport esthétique complet proposé sur le site {BRAND}, édité par{" "}
        {LEGAL.editorName} (voir les <Link href="/mentions-legales">mentions légales</Link>). Toute commande implique
        leur acceptation.
      </p>

      <h2>2. Service</h2>
      <p>
        Après l&apos;envoi d&apos;une photo, un rapport partiel, sans note ni tier, est affiché gratuitement. Le rapport complet
        (note globale, tier, toutes les catégories notées et toutes les recommandations) est un contenu numérique payant, livré en ligne. Il s&apos;agit
        d&apos;une évaluation indicative générée par intelligence artificielle à partir d&apos;une seule photo : elle
        n&apos;a aucune valeur médicale et ne garantit aucun résultat.
      </p>

      <h2>3. Conditions d&apos;accès</h2>
      <p>
        Le service est réservé aux personnes âgées de 18 ans ou plus, pour l&apos;analyse de leur propre photo
        uniquement. Il est interdit d&apos;envoyer la photo d&apos;une autre personne.
      </p>

      <h2>4. Prix</h2>
      <p>
        Le rapport complet coûte {price} TTC, en paiement unique, sans abonnement. {LEGAL.vatMention}. Le prix applicable
        est celui affiché au moment de la commande.
      </p>

      <h2>5. Paiement</h2>
      <p>
        Le paiement s&apos;effectue en ligne par carte bancaire, Apple Pay ou Google Pay, via notre prestataire Stripe.
        Nous n&apos;avons jamais accès à tes données bancaires. Un reçu est envoyé par e-mail par Stripe.
      </p>

      <h2>6. Livraison</h2>
      <p>
        Le rapport complet est débloqué immédiatement après la confirmation du paiement, sur la page de ton rapport. Il
        reste accessible pendant 30 jours via son lien et peut être enregistré en PDF.
      </p>

      <h2>7. Droit de rétractation</h2>
      <p>
        Conformément à l&apos;article L221-28, 13° du Code de la consommation, le droit de rétractation ne peut pas être
        exercé pour la fourniture d&apos;un contenu numérique non fourni sur un support matériel dont l&apos;exécution a
        commencé après accord préalable exprès du consommateur et renoncement exprès à son droit de rétractation.
      </p>
      <p>
        Avant de payer, tu demandes expressément l&apos;accès immédiat au rapport complet et tu reconnais perdre ton
        droit de rétractation dès son déblocage, en cochant la case prévue à cet effet. Sans cette case cochée, la
        commande n&apos;est pas possible. La confirmation de cet accord figure sur la page de paiement et dans le reçu.
      </p>

      <h2>8. Problème technique</h2>
      <p>
        Si le rapport complet ne s&apos;affiche pas après un paiement réussi, écris-nous à {LEGAL.email} avec le numéro
        du rapport : nous le débloquons ou te remboursons.
      </p>

      <h2>9. Responsabilité</h2>
      <p>
        Le rapport dépend de la qualité de la photo (lumière, angle, objectif). Les notes et conseils sont donnés à
        titre indicatif. Pour toute procédure esthétique ou question de santé, consulte un professionnel qualifié.
      </p>

      <h2>10. Données personnelles</h2>
      <p>
        Le traitement de tes données est décrit dans la <Link href="/confidentialite">politique de confidentialité</Link>.
      </p>

      <h2>11. Réclamations et médiation</h2>
      <p>
        Pour toute réclamation, contacte-nous d&apos;abord à {LEGAL.email}. En l&apos;absence de solution, tu peux
        recourir gratuitement au médiateur de la consommation : {LEGAL.mediatorName} ({LEGAL.mediatorUrl}).
      </p>

      <h2>12. Droit applicable</h2>
      <p>
        Les présentes conditions sont soumises au droit français. En cas de litige, les tribunaux compétents sont ceux
        prévus par la loi, notamment ceux du lieu de ton domicile.
      </p>
    </div>
  );
}

// Traduction anglaise. La version française fait foi.
function TermsEn() {
  const price = formatPrice(priceCents(), "en");
  return (
    <div className="prose" style={{ maxWidth: 680, padding: "56px 0" }}>
      <p className="eyebrow">Last updated: {LEGAL.lastUpdateEn}</p>
      <h1 className="h2" style={{ marginTop: 12 }}>Terms of sale</h1>
      <p className="small">This is a translation for convenience. The French version is the legally binding one.</p>

      <h2>1. Purpose</h2>
      <p>
        These terms govern the sale of the full face report offered on {BRAND}, published by {LEGAL.editorName} (see the{" "}
        <Link href="/mentions-legales">legal notice</Link>). Placing an order means you accept them.
      </p>

      <h2>2. Service</h2>
      <p>
        After you upload a photo, a partial report, without any score or tier, is shown for free. The full report
        (overall score, tier, all rated traits and all recommendations) is paid digital content delivered online. It is an indicative assessment generated by
        artificial intelligence from a single photo: it has no medical value and guarantees no result.
      </p>

      <h2>3. Access</h2>
      <p>The service is for people aged 18 or over, to analyse their own photo only. Uploading someone else&apos;s photo is forbidden.</p>

      <h2>4. Price</h2>
      <p>
        The full report costs {price} including all taxes, as a one-time payment with no subscription. {LEGAL.vatMention}. The
        applicable price is the one shown when you order.
      </p>

      <h2>5. Payment</h2>
      <p>
        Payment is made online by card, Apple Pay or Google Pay through our provider Stripe. We never see your bank
        details. Stripe emails you a receipt.
      </p>

      <h2>6. Delivery</h2>
      <p>
        The full report is unlocked right after payment is confirmed, on your report page. It stays available for 30
        days through its link and can be saved as a PDF.
      </p>

      <h2>7. Right of withdrawal</h2>
      <p>
        Under article L221-28, 13° of the French Consumer Code, the right of withdrawal does not apply to digital content
        not supplied on a physical medium whose performance has begun with the consumer&apos;s prior express consent and
        express waiver of the right of withdrawal.
      </p>
      <p>
        Before paying, you expressly request immediate access to the full report and acknowledge that you lose your
        right of withdrawal once it is unlocked, by ticking the dedicated box. Without that box ticked, the order cannot
        be placed. Confirmation of this agreement appears on the payment page and in the receipt.
      </p>

      <h2>8. Technical problem</h2>
      <p>If the full report does not appear after a successful payment, email {LEGAL.email} with the report number: we will unlock it or refund you.</p>

      <h2>9. Liability</h2>
      <p>
        The report depends on the photo quality (light, angle, lens). Ratings and advice are indicative. For any cosmetic
        procedure or health question, consult a qualified professional.
      </p>

      <h2>10. Personal data</h2>
      <p>How your data is processed is described in the <Link href="/confidentialite">privacy policy</Link>.</p>

      <h2>11. Complaints and mediation</h2>
      <p>
        For any complaint, contact us first at {LEGAL.email}. If no solution is found, you can refer the matter free of
        charge to the consumer mediator: {LEGAL.mediatorName} ({LEGAL.mediatorUrl}).
      </p>

      <h2>12. Governing law</h2>
      <p>These terms are governed by French law. Disputes go to the courts provided for by law, including those of your place of residence.</p>
    </div>
  );
}
