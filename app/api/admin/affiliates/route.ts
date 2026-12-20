import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin";
import {
  createAffiliate,
  deleteAffiliate,
  ensureFreeKey,
  quotaOf,
  regenerateFreeKey,
  resetFreeUnlocks,
  updateFreeQuota,
  getStats,
  listAffiliates,
  markPaidOut,
  normalizeCode,
  updateCommission,
} from "@/lib/affiliates";
import { priceCents } from "@/lib/public";
import { siteUrl } from "@/lib/stripe";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const deny = () => NextResponse.json({ error: "Non connecté." }, { status: 401 });
const bad = (error: string) => NextResponse.json({ error }, { status: 400 });

function pct(v: unknown) {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 && n <= 100 ? Math.round(n * 10) / 10 : null;
}

// Liste des influenceurs avec leurs chiffres.
export async function GET(req: Request) {
  if (!isAdmin(req)) return deny();
  const list = await listAffiliates();
  const rows = await Promise.all(
    list.map(ensureFreeKey).map(async (p) => {
      const a = await p;
      return {
      ...a,
      freeQuota: quotaOf(a),
      freeLink: `${siteUrl()}/vip/${a.code}?k=${a.freeKey}`,
      link: `${siteUrl()}/r/${a.code}`,
      statsLink: `${siteUrl()}/stats/${a.code}?k=${a.statsKey}`,
      stats: await getStats(a.code),
      };
    })
  );
  return NextResponse.json({ affiliates: rows, priceCents: priceCents() });
}

// Créer un influenceur.
export async function POST(req: Request) {
  if (!isAdmin(req)) return deny();
  const body = (await req.json().catch(() => ({}))) as { code?: string; name?: string; commissionPct?: number };
  const code = normalizeCode(body.code);
  if (!code) return bad("Code invalide : 2 à 32 caractères, lettres minuscules, chiffres, - ou _.");
  const name = typeof body.name === "string" ? body.name.trim().slice(0, 80) : "";
  if (!name) return bad("Nom manquant.");
  const commissionPct = pct(body.commissionPct);
  if (commissionPct === null) return bad("Commission invalide (0 à 100 %).");
  try {
    const a = await createAffiliate({ code, name, commissionPct });
    return NextResponse.json({ affiliate: a });
  } catch (e) {
    return bad(e instanceof Error ? e.message : "Erreur.");
  }
}

// Modifier la commission, ou marquer la commission due comme versée.
export async function PATCH(req: Request) {
  if (!isAdmin(req)) return deny();
  const body = (await req.json().catch(() => ({}))) as {
    code?: string;
    commissionPct?: number;
    markPaidOut?: boolean;
    regenerateFreeKey?: boolean;
    resetFreeUnlocks?: boolean;
    freeQuota?: number | null;
  };
  const code = normalizeCode(body.code);
  if (!code) return bad("Code invalide.");
  try {
    if (body.markPaidOut) return NextResponse.json({ paidCents: await markPaidOut(code) });
    if (body.regenerateFreeKey) return NextResponse.json({ affiliate: await regenerateFreeKey(code) });
    if (body.resetFreeUnlocks) {
      await resetFreeUnlocks(code);
      return NextResponse.json({ ok: true });
    }
    if ("freeQuota" in body) {
      const q = body.freeQuota;
      if (q !== null && !(Number.isInteger(q) && (q as number) >= 0 && (q as number) <= 10000))
        return bad("Quota invalide : nombre entier, ou vide pour illimité.");
      return NextResponse.json({ affiliate: await updateFreeQuota(code, q ?? null) });
    }
    const commissionPct = pct(body.commissionPct);
    if (commissionPct === null) return bad("Commission invalide (0 à 100 %).");
    return NextResponse.json({ affiliate: await updateCommission(code, commissionPct) });
  } catch (e) {
    return bad(e instanceof Error ? e.message : "Erreur.");
  }
}

// Supprimer un influenceur (son lien cesse de fonctionner, l'historique est gardé).
export async function DELETE(req: Request) {
  if (!isAdmin(req)) return deny();
  const code = normalizeCode(new URL(req.url).searchParams.get("code"));
  if (!code) return bad("Code invalide.");
  await deleteAffiliate(code);
  return NextResponse.json({ ok: true });
}
