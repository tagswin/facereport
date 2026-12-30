import { NextResponse } from "next/server";
import { apiMsg, isLang, langFromRequest } from "@/lib/i18n";
import { getReport } from "@/lib/store";
import { unlockReport } from "@/lib/sales";
import { isDemoPayment } from "@/lib/demo";
import { priceCents } from "@/lib/public";
import { siteUrl, stripe } from "@/lib/stripe";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const { reportId, adult, waiver, lang: bodyLang } = (await req.json().catch(() => ({}))) as {
    reportId?: string;
    adult?: boolean;
    waiver?: boolean;
    lang?: string;
  };
  const lang = isLang(bodyLang) ? bodyLang : langFromRequest(req);
  const fail = (m: string, status: number) => NextResponse.json({ error: apiMsg(m, lang) }, { status });
  const en = lang === "en";
  if (!reportId) return fail("Rapport manquant.", 400);
  if (!adult) return fail("Réservé aux 18 ans et plus.", 400);
  // Renoncement exprès au droit de rétractation (art. L221-28, 13° du Code de la consommation).
  if (!waiver) {
    return fail("Coche la case d'accès immédiat pour débloquer le rapport.", 400);
  }

  const report = await getReport(reportId);
  if (!report) return fail("Rapport introuvable ou expiré.", 404);
  if (report.paid) return NextResponse.json({ url: `${siteUrl()}/report/${reportId}` });
  if (isDemoPayment()) {
    await unlockReport(reportId, priceCents());
    return NextResponse.json({ url: `${siteUrl()}/report/${reportId}` });
  }

  // Apple Pay / Google Pay / CB sont proposés automatiquement par Checkout
  // selon les moyens de paiement activés dans le dashboard Stripe.
  const session = await stripe().checkout.sessions.create({
    mode: "payment",
    locale: en ? "en" : "fr",
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "eur",
          unit_amount: priceCents(),
          product_data: {
            name: en ? "Full face report" : "Rapport esthétique complet",
            description: en
              ? "Your score out of 10, your tier, all traits rated and the detailed glow-up plan."
              : "Ta note sur 10, ton tier, toutes les catégories notées et le plan d'amélioration détaillé.",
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
        message: en
          ? "By paying, you request immediate access to the full report and waive your right of withdrawal once it is unlocked (art. L221-28, 13° of the French Consumer Code)."
          : "En payant, tu demandes l'accès immédiat au rapport complet et tu renonces à ton droit de rétractation dès son déblocage (art. L221-28, 13° du Code de la consommation).",
      },
    },
    client_reference_id: reportId,
    success_url: `${siteUrl()}/report/${reportId}?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${siteUrl()}/report/${reportId}`,
  });

  return NextResponse.json({ url: session.url });
}
