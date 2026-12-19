import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { LEGAL } from "@/lib/legal";
import { priceCents } from "@/lib/public";

// Recalculée régulièrement pour que le prix affiché suive la fin de l'offre de Noël.
export const revalidate = 600;

export const metadata: Metadata = { title: `Conditions générales de vente · ${BRAND}`, robots: { index: false, follow: true } };

// Modèle de CGV pour la vente d'un contenu numérique à des particuliers.
// À faire relire avant le lancement.
export default function CGV() {
  const price = (priceCents() / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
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
        Après l&apos;envoi d&apos;une photo, un rapport partiel est affiché gratuitement. Le rapport complet (toutes les
        catégories notées et toutes les recommandations) est un contenu numérique payant, livré en ligne. Il s&apos;agit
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
