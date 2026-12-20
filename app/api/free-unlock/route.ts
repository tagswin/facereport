import { NextResponse } from "next/server";
import { apiMsg, isLang, langFromRequest } from "@/lib/i18n";
import { claimFreeUnlock, releaseFreeUnlock, vipFromRequest } from "@/lib/affiliates";
import { markPaid, saveReport, getReport } from "@/lib/store";
import { siteUrl } from "@/lib/stripe";

export const runtime = "nodejs";

// Déblocage gratuit d'un rapport par un influenceur reconnu (cookie de son lien secret).
// Aucune vente ni commission n'est comptée.
export async function POST(req: Request) {
  const { reportId, adult, lang: bodyLang } = (await req.json().catch(() => ({}))) as {
    reportId?: string;
    adult?: boolean;
    lang?: string;
  };
  const lang = isLang(bodyLang) ? bodyLang : langFromRequest(req);
  const fail = (m: string, status: number) => NextResponse.json({ error: apiMsg(m, lang) }, { status });
  if (!reportId) return fail("Rapport manquant.", 400);
  if (!adult) return fail("Réservé aux 18 ans et plus.", 400);

  const vip = await vipFromRequest(req);
  if (!vip) return fail("Accès gratuit non reconnu sur cet appareil.", 403);

  const report = await getReport(reportId);
  if (!report) return fail("Rapport introuvable ou expiré.", 404);
  const url = `${siteUrl()}/report/${reportId}`;
  if (report.paid) return NextResponse.json({ url });

  if (!(await claimFreeUnlock(vip))) return fail("Tu as utilisé tous tes rapports gratuits.", 403);
  const r = await markPaid(reportId);
  if (!r) {
    await releaseFreeUnlock(vip.code); // déjà débloqué entre-temps : on rend le crédit
    return NextResponse.json({ url });
  }
  r.freeBy = vip.code;
  await saveReport(r);
  return NextResponse.json({ url });
}
