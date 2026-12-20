import { randomBytes, timingSafeEqual } from "crypto";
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
  // Accès gratuit personnel (lien secret /vip/<code>?k=<freeKey>), réservé à l'influenceur.
  freeKey?: string;
  freeQuota?: number | null; // nombre de rapports gratuits ; null = illimité ; absent = FREE_QUOTA_DEFAULT (illimité)
};

export type AffiliateStats = {
  clicks: number;
  analyses: number;
  sales: number;
  revenueCents: number;
  commissionCents: number;
  paidOutCents: number;
  freeUnlocks: number; // rapports débloqués gratuitement par l'influenceur lui-même (jamais comptés en vente)
};

const EMPTY: AffiliateStats = {
  clicks: 0,
  analyses: 0,
  sales: 0,
  revenueCents: 0,
  commissionCents: 0,
  paidOutCents: 0,
  freeUnlocks: 0,
};

export const FREE_QUOTA_DEFAULT: number | null = null; // illimité (choix d'Enzo), réglable par influenceur dans /admin
export const VIP_COOKIE = "vip";
export const VIP_COOKIE_DAYS = 365;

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
    freeKey: randomBytes(12).toString("hex"),
    freeQuota: FREE_QUOTA_DEFAULT,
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

async function saveAffiliate(a: Affiliate) {
  if (redis) await redis.set(affKey(a.code), a);
  else memAff.set(a.code, a);
}

export const quotaOf = (a: Affiliate) => (a.freeQuota === undefined ? FREE_QUOTA_DEFAULT : a.freeQuota);

// Les influenceurs créés avant l'accès gratuit reçoivent leur clé secrète au premier passage.
export async function ensureFreeKey(a: Affiliate): Promise<Affiliate> {
  if (a.freeKey) return a;
  a.freeKey = randomBytes(12).toString("hex");
  await saveAffiliate(a);
  return a;
}

// Nouveau lien secret : l'ancien cesse de fonctionner (y compris sur les téléphones déjà passés dessus).
export async function regenerateFreeKey(code: string) {
  const a = await getAffiliate(code);
  if (!a) throw new Error("Influenceur introuvable.");
  a.freeKey = randomBytes(12).toString("hex");
  await saveAffiliate(a);
  return a;
}

export async function updateFreeQuota(code: string, freeQuota: number | null) {
  const a = await getAffiliate(code);
  if (!a) throw new Error("Influenceur introuvable.");
  a.freeQuota = freeQuota;
  await saveAffiliate(a);
  return a;
}

// Remet le compteur de rapports gratuits à zéro (ex. nouveau mois).
export async function resetFreeUnlocks(code: string) {
  const s = await getStats(code);
  if (s.freeUnlocks) await incr(code, "freeUnlocks", -s.freeUnlocks);
}

// Réserve un rapport gratuit dans le quota. Renvoie false si le quota est atteint.
export async function claimFreeUnlock(a: Affiliate): Promise<boolean> {
  const quota = quotaOf(a);
  if (redis) {
    const n = await redis.hincrby(statsKey(a.code), "freeUnlocks", 1);
    if (quota !== null && n > quota) {
      await redis.hincrby(statsKey(a.code), "freeUnlocks", -1);
      return false;
    }
    return true;
  }
  const s = await getStats(a.code);
  if (quota !== null && s.freeUnlocks >= quota) return false;
  await incr(a.code, "freeUnlocks");
  return true;
}

export const releaseFreeUnlock = (code: string) => incr(code, "freeUnlocks", -1);

export function freeLeft(a: Affiliate, s: AffiliateStats): number | null {
  const q = quotaOf(a);
  return q === null ? null : Math.max(0, q - s.freeUnlocks);
}

const sameKey = (a: string, b: string) =>
  a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

export async function checkFreeKey(code: string | null, key: string): Promise<Affiliate | null> {
  const a = code ? await getAffiliate(code) : null;
  return a?.freeKey && sameKey(key, a.freeKey) ? a : null;
}

// Influenceur reconnu grâce au cookie posé par son lien secret, si la clé est toujours valide.
export async function vipFromRequest(req: Request): Promise<Affiliate | null> {
  const cookie = req.headers.get("cookie") ?? "";
  const m = cookie.match(new RegExp(`(?:^|;\\s*)${VIP_COOKIE}=([^;]+)`));
  if (!m) return null;
  const [rawCode, key] = decodeURIComponent(m[1]).split(".");
  return key ? checkFreeKey(normalizeCode(rawCode), key) : null;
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
