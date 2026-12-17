import { NextResponse } from "next/server";
import { ADMIN_COOKIE, adminEnabled, checkPassword } from "@/lib/admin";
import { checkLoginLimit, clientIp } from "@/lib/limits";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!adminEnabled()) return NextResponse.json({ error: "Admin désactivé : définis ADMIN_PASSWORD." }, { status: 503 });
  if (!(await checkLoginLimit(clientIp(req)))) {
    return NextResponse.json({ error: "Trop d'essais. Réessaie dans 15 minutes." }, { status: 429 });
  }
  const { password } = (await req.json().catch(() => ({}))) as { password?: string };
  const token = checkPassword(password);
  if (!token) return NextResponse.json({ error: "Mot de passe incorrect." }, { status: 401 });

  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, token, {
    maxAge: 7 * 86400,
    path: "/",
    sameSite: "strict",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(ADMIN_COOKIE);
  return res;
}
