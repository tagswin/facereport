import { Redis } from "@upstash/redis";
import type { StoredReport } from "./types";

// Les rapports expirent après 30 jours. La photo n'est JAMAIS stockée côté serveur.
const TTL_SECONDS = 60 * 60 * 24 * 30;

const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
export const redis = REDIS_URL && REDIS_TOKEN ? new Redis({ url: REDIS_URL, token: REDIS_TOKEN }) : null;

// Fallback en mémoire : uniquement pour le développement local.
const g = globalThis as unknown as { __reports?: Map<string, StoredReport>; __paidOnce?: Set<string> };
const memory = (g.__reports ??= new Map<string, StoredReport>());
const paidOnce = (g.__paidOnce ??= new Set<string>());

const key = (id: string) => `report:${id}`;

export async function saveReport(r: StoredReport) {
  if (redis) await redis.set(key(r.id), r, { ex: TTL_SECONDS });
  else memory.set(r.id, r);
}

export async function getReport(id: string): Promise<StoredReport | null> {
  if (redis) return (await redis.get<StoredReport>(key(id))) ?? null;
  return memory.get(id) ?? null;
}

// Réserve le paiement d'un rapport une seule fois, même si le webhook Stripe et le retour
// de paiement arrivent en même temps. Renvoie true uniquement pour le premier appel.
async function claimPayment(id: string) {
  if (redis) return (await redis.set(`paidonce:${id}`, 1, { nx: true, ex: TTL_SECONDS })) === "OK";
  if (paidOnce.has(id)) return false;
  paidOnce.add(id);
  return true;
}

// Marque le rapport comme payé. Renvoie le rapport si c'est ce paiement-ci qui l'a débloqué
// (pour compter la vente une seule fois), sinon null.
export async function markPaid(id: string): Promise<StoredReport | null> {
  const r = await getReport(id);
  if (!r || r.paid) return null;
  if (!(await claimPayment(id))) return null;
  r.paid = true;
  await saveReport(r);
  return r;
}
