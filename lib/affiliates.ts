import { randomBytes } from "crypto";
import { redis } from "./store";

// Affiliation influenceurs.
// Chaque influenceur a un code (ex. "lucas") et un lien <site>/r/lucas à mettre en bio.
// Le code suit le visiteur (cookie 30 jours), est rattaché au rapport dès l'analyse,
// puis la vente est comptée quand le paiement est confirmé.

export const REF_COOKIE = "ref";
export const REF_COOKIE_DAYS = 30;

export type Affiliate = {
  code: string;
  name: string;
  commissionPct: number; // ex. 30 = 30 % de chaque vente
  statsKey: string; // clé secrète de la page de stats de l'influenceur
  createdAt: number;
};

export type AffiliateStats = {
  clicks: number;
  analyses: number;
  sales: number;
  revenueCents: number;
  commissionCents: number;
  paidOutCents: number;
};

const EMPTY: AffiliateStats = { clicks: 0, analyses: 0, sales: 0, revenueCents: 0, commissionCents: 0, paidOutCents: 0 };

const g = globalThis as unknown as {
  __aff?: Map<string, Affiliate>;
  __affStats?: Map<string, AffiliateStats>;
};
const memAff = (g.__aff ??= new Map());
const memStats = (g.__affStats ??= new Map());

const affKey = (code: string) => `aff:${code}`;
const statsKey = (code: string) => `affstats:${code}`;
const LIST = "aff:list";

// Code : lettres minuscules, chiffres, tiret ou underscore, 2 à 32 caractères.
export function normalizeCode(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const c = raw.trim().toLowerCase();
  return /^[a-z0-9_-]{2,32}$/.test(c) ? c : null;
}

export async function getAffiliate(code: string): Promise<Affiliate | null> {
  if (redis) return (await redis.get<Affiliate>(affKey(code))) ?? null;
  return memAff.get(code) ?? null;
}

export async function listAffiliates(): Promise<Affiliate[]> {
  let all: Affiliate[];
  if (redis) {
    const codes = await redis.smembers(LIST);
    const rows = await Promise.all(codes.map((c) => getAffiliate(c)));
    all = rows.filter((a): a is Affiliate => !!a);
  } else {
    all = [...memAff.values()];
  }
  return all.sort((a, b) => a.createdAt - b.createdAt);
}

export async function createAffiliate(input: { code: string; name: string; commissionPct: number }) {
  if (await getAffiliate(input.code)) throw new Error("Ce code existe déjà.");
  const a: Affiliate = {
    code: input.code,
    name: input.name,
    commissionPct: input.commissionPct,
    statsKey: randomBytes(12).toString("hex"),
    createdAt: Date.now(),
  };
  if (redis) {
    await redis.set(affKey(a.code), a);
    await redis.sadd(LIST, a.code);
  } else {
    memAff.set(a.code, a);
  }
  return a;
}

export async function updateCommission(code: string, commissionPct: number) {
  const a = await getAffiliate(code);
  if (!a) throw new Error("Influenceur introuvable.");
  a.commissionPct = commissionPct;
  if (redis) await redis.set(affKey(code), a);
  else memAff.set(code, a);
  return a;
}

export async function deleteAffiliate(code: string) {
  if (redis) {
    await redis.del(affKey(code));
    await redis.srem(LIST, code);
  } else {
    memAff.delete(code);
  }
  // Les statistiques sont gardées : si le code est recréé, l'historique revient.
}

export async function getStats(code: string): Promise<AffiliateStats> {
  if (redis) {
    const h = await redis.hgetall<Record<string, number | string>>(statsKey(code));
    const out = { ...EMPTY };
    if (h) for (const k of Object.keys(EMPTY) as (keyof AffiliateStats)[]) out[k] = Number(h[k] ?? 0) || 0;
    return out;
  }
  return { ...(memStats.get(code) ?? EMPTY) };
}

async function incr(code: string, field: keyof AffiliateStats, by = 1) {
  if (redis) {
    await redis.hincrby(statsKey(code), field, by);
    return;
  }
  const s = memStats.get(code) ?? { ...EMPTY };
  s[field] += by;
  memStats.set(code, s);
}

export const recordClick = (code: string) => incr(code, "clicks");
export const recordAnalysis = (code: string) => incr(code, "analyses");

// Appelé une seule fois par rapport payé (voir markPaid).
export async function recordSale(code: string, amountCents: number) {
  const a = await getAffiliate(code);
  const pct = a?.commissionPct ?? 0;
  await incr(code, "sales");
  await incr(code, "revenueCents", amountCents);
  await incr(code, "commissionCents", Math.round((amountCents * pct) / 100));
}

// Enregistre que tout ce qui était dû a été versé à l'influenceur.
export async function markPaidOut(code: string) {
  const s = await getStats(code);
  const due = s.commissionCents - s.paidOutCents;
  if (due > 0) await incr(code, "paidOutCents", due);
  return due;
}

// Lit le code d'affiliation dans le cookie de la requête, s'il correspond à un influenceur existant.
export async function refFromRequest(req: Request): Promise<string | null> {
  const cookie = req.headers.get("cookie") ?? "";
  const m = cookie.match(new RegExp(`(?:^|;\\s*)${REF_COOKIE}=([^;]+)`));
  const code = normalizeCode(m ? decodeURIComponent(m[1]) : null);
  if (!code) return null;
  return (await getAffiliate(code)) ? code : null;
}
