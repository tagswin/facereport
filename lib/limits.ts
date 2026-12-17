import { redis } from "./store";

// Compteurs à fenêtre fixe. Avec Upstash, ils sont partagés entre toutes les instances
// (indispensable en production). Sans Upstash, ils sont gardés en mémoire (local uniquement).
const g = globalThis as unknown as { __counters?: Map<string, { n: number; until: number }> };
const memory = (g.__counters ??= new Map());

async function hit(key: string, windowSeconds: number): Promise<number> {
  if (redis) {
    const n = await redis.incr(key);
    if (n === 1) await redis.expire(key, windowSeconds);
    return n;
  }
  const now = Date.now();
  const cur = memory.get(key);
  if (!cur || cur.until < now) {
    memory.set(key, { n: 1, until: now + windowSeconds * 1000 });
    return 1;
  }
  cur.n += 1;
  return cur.n;
}

const num = (v: string | undefined, d: number) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : d;
};

export function clientIp(req: Request) {
  return (
    req.headers.get("x-real-ip")?.trim() ||
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "local"
  );
}

// Analyses : limite par IP et par heure, plus un plafond global par jour qui borne
// la facture Anthropic même en cas d'abus ou de pic.
export async function checkAnalysisLimits(ip: string): Promise<string | null> {
  const perIp = num(process.env.ANALYSES_PER_IP_PER_HOUR, process.env.NODE_ENV === "production" ? 5 : 100);
  const perDay = num(process.env.DAILY_ANALYSIS_LIMIT, 500);
  const hour = Math.floor(Date.now() / 3_600_000);
  const day = new Date().toISOString().slice(0, 10);

  if ((await hit(`rl:ip:${ip}:${hour}`, 3600)) > perIp) {
    return "Trop d'analyses en peu de temps. Réessaie dans une heure.";
  }
  if ((await hit(`rl:day:${day}`, 2 * 86400)) > perDay) {
    return "Le service est très demandé aujourd'hui. Réessaie demain.";
  }
  return null;
}

// Connexion admin : 5 essais par IP toutes les 15 minutes.
export async function checkLoginLimit(ip: string) {
  const slot = Math.floor(Date.now() / 900_000);
  return (await hit(`rl:login:${ip}:${slot}`, 900)) <= 5;
}
