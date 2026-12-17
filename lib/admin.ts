import { createHash, timingSafeEqual } from "crypto";

// Accès au dashboard /admin : un seul mot de passe, défini dans ADMIN_PASSWORD.
// En local sans ADMIN_PASSWORD, le mot de passe est "admin". En production sans
// ADMIN_PASSWORD, l'admin est désactivé.
export const ADMIN_COOKIE = "admin_session";

function password(): string | null {
  if (process.env.ADMIN_PASSWORD) return process.env.ADMIN_PASSWORD;
  return process.env.NODE_ENV === "production" ? null : "admin";
}

const token = (pw: string) => createHash("sha256").update(`facereport-admin:${pw}`).digest("hex");

function same(a: string, b: string) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function adminEnabled() {
  return password() !== null;
}

export function checkPassword(input: unknown): string | null {
  const pw = password();
  if (!pw || typeof input !== "string") return null;
  return same(token(input), token(pw)) ? token(pw) : null;
}

export function isAdmin(req: Request) {
  const pw = password();
  if (!pw) return false;
  const cookie = req.headers.get("cookie") ?? "";
  const m = cookie.match(new RegExp(`(?:^|;\\s*)${ADMIN_COOKIE}=([^;]+)`));
  return !!m && same(m[1], token(pw));
}
