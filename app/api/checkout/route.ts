import { NextResponse } from "next/server";
import { getReport } from "@/lib/store";
import { unlockReport } from "@/lib/sales";
import { isDemoPayment } from "@/lib/demo";
import { priceCents } from "@/lib/public";
import { siteUrl, stripe } from "@/lib/stripe";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const { reportId, adult, waiver } = (await req.json().catch(() => ({}))) as {
    reportId?: string;
    adult?: boolean;
    waiver?: boolean;
  };
  if (!reportId) return NextResponse.json({ error: "Rapport manquant." }, { status: 400 });
  if (!adult) return NextResponse.json({ error: "Réservé aux 18 ans et plus." }, { status: 400 });
  // Renoncement exprès au droit de rétractation (art. L221-28, 13° du Code de la consommation).
  if (!waiver) {
    return NextResponse.json(
      { error: "Coche la case d'accès immédiat pour débloquer le rapport." },
      { status: 400 }
    );
  }

  const report = await getReport(reportId);
  if (!report) return NextResponse.json({ error: "Rapport introuvable ou expiré." }, { status: 404 });
  if (report.paid) return NextResponse.json({ url: `${siteUrl()}/report/${reportId}` });
  if (isDemoPayment()) {
    await unlockReport(reportId, priceCents());
    return NextResponse.json({ url: `${siteUrl()}/report/${reportId}` });
  }

  // Apple Pay / Google Pay / CB sont proposés automatiquement par Checkout
  // selon les moyens de paiement activés dans le dashboard Stripe.
  const session = await stripe().checkout.sessions.create({
    mode: "payment",
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "eur",
          unit_amount: priceCents(),
          product_data: {
            name: "Rapport esthétique complet",
            description: "Toutes les catégories notées et le plan d'amélioration détaillé.",
          },
        },
      },
    ],
    metadata: {
      reportId,
      ...(report.ref ? { ref: report.ref } : {}),
      // Preuve de l'accord exprès : horodatage de la case cochée.
      withdrawal_waiver_at: new Date().toISOString(),
    },
    custom_text: {
      submit: {
        message:
          "En payant, tu demandes l'accès immédiat au rapport complet et tu renonces à ton droit de rétractation dès son déblocage (art. L221-28, 13° du Code de la consommation).",
      },
    },
    client_reference_id: reportId,
    success_url: `${siteUrl()}/report/${reportId}?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${siteUrl()}/report/${reportId}`,
  });

  return NextResponse.json({ url: session.url });
}
