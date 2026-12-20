import { NextResponse } from "next/server";
import { getReport } from "@/lib/store";
import { toPublic, priceCents } from "@/lib/public";
import { unlockReport } from "@/lib/sales";
import { stripe } from "@/lib/stripe";
import { freeLeft, getStats, vipFromRequest } from "@/lib/affiliates";

export const runtime = "nodejs";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let report = await getReport(id);
  if (!report) return NextResponse.json({ error: "Rapport introuvable ou expiré." }, { status: 404 });

  // Au retour de Stripe, on vérifie directement la session (le webhook peut arriver après).
  const sessionId = new URL(req.url).searchParams.get("session_id");
  if (!report.paid && sessionId) {
    try {
      const s = await stripe().checkout.sessions.retrieve(sessionId);
      if (s.payment_status === "paid" && s.metadata?.reportId === id) {
        await unlockReport(id, s.amount_total ?? priceCents());
        report = (await getReport(id)) ?? report;
      }
    } catch (e) {
      console.error("Stripe verify error", e);
    }
  }

  const pub = toPublic(report);
  // Influenceur passé par son lien secret : on lui propose le déblocage gratuit.
  if (!report.paid) {
    const vip = await vipFromRequest(req);
    if (vip) pub.freeAccess = { left: freeLeft(vip, await getStats(vip.code)) };
  }
  return NextResponse.json(pub);
}
