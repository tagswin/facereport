import { NextResponse } from "next/server";
import { checkFreeKey, normalizeCode, VIP_COOKIE, VIP_COOKIE_DAYS } from "@/lib/affiliates";
import { siteUrl } from "@/lib/stripe";

export const runtime = "nodejs";

// Lien secret d'accès gratuit d'un influenceur : <site>/vip/<code>?k=<clé>.
// À ne PAS mettre en bio : il retient sur l'appareil que c'est l'influenceur lui-même,
// qui peut alors débloquer ses rapports sans payer. Son lien public reste /r/<code>.
export async function GET(req: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code: raw } = await params;
  const code = normalizeCode(raw);
  const key = new URL(req.url).searchParams.get("k") ?? "";
  const a = await checkFreeKey(code, key);
  const res = NextResponse.redirect(`${siteUrl()}/${a ? "?vip=1" : ""}`, 302);
  if (a) {
    res.cookies.set(VIP_COOKIE, `${a.code}.${key}`, {
      maxAge: VIP_COOKIE_DAYS * 86400,
      path: "/",
      sameSite: "lax",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
    });
  }
  return res;
}
