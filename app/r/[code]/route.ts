import { NextResponse } from "next/server";
import { getAffiliate, normalizeCode, recordClick, REF_COOKIE, REF_COOKIE_DAYS } from "@/lib/affiliates";
import { siteUrl } from "@/lib/stripe";

export const runtime = "nodejs";

// Lien d'affiliation : <site>/r/<code>. Retient le code 30 jours puis renvoie vers l'accueil.
// Le dernier lien cliqué l'emporte.
export async function GET(_req: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code: raw } = await params;
  const code = normalizeCode(raw);
  const res = NextResponse.redirect(`${siteUrl()}/`, 302);
  if (code && (await getAffiliate(code))) {
    await recordClick(code);
    res.cookies.set(REF_COOKIE, code, {
      maxAge: REF_COOKIE_DAYS * 86400,
      path: "/",
      sameSite: "lax",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
    });
  }
  return res;
}
