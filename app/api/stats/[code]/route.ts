import { NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { getAffiliate, getStats, normalizeCode } from "@/lib/affiliates";
import { siteUrl } from "@/lib/stripe";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Page de stats privée d'un influenceur : <site>/stats/<code>?k=<clé secrète>.
export async function GET(req: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code: raw } = await params;
  const code = normalizeCode(raw);
  const k = new URL(req.url).searchParams.get("k") ?? "";
  const a = code ? await getAffiliate(code) : null;
  const ok = !!a && k.length === a.statsKey.length && timingSafeEqual(Buffer.from(k), Buffer.from(a.statsKey));
  if (!a || !ok) return NextResponse.json({ error: "Lien invalide." }, { status: 404 });
  const s = await getStats(a.code);
  return NextResponse.json({
    name: a.name,
    code: a.code,
    link: `${siteUrl()}/r/${a.code}`,
    commissionPct: a.commissionPct,
    clicks: s.clicks,
    analyses: s.analyses,
    sales: s.sales,
    commissionCents: s.commissionCents,
    paidOutCents: s.paidOutCents,
  });
}
