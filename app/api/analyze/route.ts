import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { apiMsg, isLang, langFromRequest, type Lang } from "@/lib/i18n";
import { randomUUID } from "crypto";
import { ANALYSIS_PROMPT, CATEGORY_KEYS, REPORT_SCHEMA, formatInstructions } from "@/lib/prompt";
import { checkAnalysisLimits, clientIp } from "@/lib/limits";
import { recordAnalysis, refFromRequest } from "@/lib/affiliates";
import { saveReport } from "@/lib/store";
import { toPublic } from "@/lib/public";
import { DEMO_REPORT, isDemoAnalysis } from "@/lib/demo";
import type { FullReport, Metrics, StoredReport } from "@/lib/types";

export const runtime = "nodejs";
// L'analyse prend en général 20 à 40 secondes (le modèle réfléchit avant de répondre).
export const maxDuration = 120;

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY ?? "missing" });

type Effort = "low" | "medium" | "high";
const effort = (): Effort => {
  const e = process.env.ANTHROPIC_EFFORT;
  return e === "low" || e === "high" ? e : "medium";
};

export async function POST(req: Request) {
  let lang: Lang = langFromRequest(req);
  const err = (message: string, status: number) => NextResponse.json({ error: apiMsg(message, lang) }, { status });
  const limited = await checkAnalysisLimits(clientIp(req));
  if (limited) return err(limited, 429);

  let body: { image?: string; metrics?: Metrics; consent?: boolean; adult?: boolean; lang?: string };
  try {
    body = await req.json();
  } catch {
    return err("Requête invalide.", 400);
  }

  if (isLang(body.lang)) lang = body.lang;
  if (!body.consent || !body.adult) return err("Consentement et âge requis.", 400);
  const match = body.image?.match(/^data:image\/(jpeg|png|webp);base64,(.+)$/);
  if (!match) return err("Image invalide.", 400);
  const [, fmt, data] = match;
  if (data.length > 2_000_000) return err("Image trop lourde.", 413);
  if (!body.metrics) return err("Mesures manquantes.", 400);

  const metrics = sanitizeMetrics(body.metrics);
  const language = lang === "en" ? "English" : "French";

  const ref = await refFromRequest(req);

  if (isDemoAnalysis()) {
    const stored: StoredReport = { id: randomUUID(), createdAt: Date.now(), paid: false, report: DEMO_REPORT, metrics, ref };
    await saveReport(stored);
    if (ref) await recordAnalysis(ref);
    return NextResponse.json(toPublic(stored));
  }

  let input: Record<string, unknown> | undefined;
  try {
    // Sorties structurées : la réponse est un JSON qui respecte REPORT_SCHEMA.
    // (Sonnet 5.5 refuse tool_choice forcé et temperature : ne pas les remettre.)
    const msg = await anthropic.messages.create({
      model: process.env.ANTHROPIC_MODEL ?? "claude-sonnet-5-5",
      max_tokens: 16000,
      output_config: { effort: effort(), format: { type: "json_schema", schema: REPORT_SCHEMA } },
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: { type: "base64", media_type: `image/${fmt}` as "image/jpeg", data },
            },
            { type: "text", text: ANALYSIS_PROMPT + "\n" + formatInstructions(metricsText(metrics), language) },
          ],
        },
      ],
    });
    if (msg.stop_reason === "refusal") {
      console.warn("Anthropic refusal", msg.stop_details);
      return err("Cette photo ne peut pas être analysée. Essaie avec une autre photo de face.", 422);
    }
    if (msg.stop_reason === "max_tokens") {
      console.error("Anthropic max_tokens", msg.usage);
      return err("L'analyse a été interrompue. Réessaie.", 502);
    }
    const text = msg.content.map((b) => (b.type === "text" ? b.text : "")).join("");
    input = text ? (JSON.parse(text) as Record<string, unknown>) : undefined;
  } catch (e) {
    console.error("Anthropic error", e);
    return err("L'analyse a échoué. Réessaie dans un instant.", 502);
  }

  if (!input) return err("L'analyse n'a pas pu être générée pour cette photo.", 422);
  if (input.valid === false) {
    return err("Aucun visage net détecté. Prends une photo de face, bien éclairée, sans filtre.", 422);
  }

  const report = sanitizeReport(input);
  if (!report) return err("Réponse d'analyse incomplète. Réessaie.", 502);

  const stored: StoredReport = { id: randomUUID(), createdAt: Date.now(), paid: false, report, metrics, ref };
  await saveReport(stored);
  if (ref) await recordAnalysis(ref);
  return NextResponse.json(toPublic(stored));
}


const clamp = (n: unknown, lo = 1, hi = 10) => {
  const x = typeof n === "number" && isFinite(n) ? n : 5;
  return Math.round(Math.min(hi, Math.max(lo, x)) * 10) / 10;
};
const str = (s: unknown, max = 600) => (typeof s === "string" ? s.slice(0, max) : "");

function sanitizeReport(i: Record<string, unknown>): FullReport | null {
  const cats = Array.isArray(i.categories) ? i.categories : [];
  const recos = Array.isArray(i.recommendations) ? i.recommendations : [];
  const byKey = new Map(cats.map((c: Record<string, unknown>) => [c.key, c]));
  const categories = CATEGORY_KEYS.filter((k) => byKey.has(k)).map((k) => {
    const c = byKey.get(k) as Record<string, unknown>;
    return { key: k, label: str(c.label, 40) || k, score: clamp(c.score), comment: str(c.comment) };
  });
  if (categories.length < 8) return null;
  return {
    overall_score: clamp(i.overall_score),
    overall_summary: str(i.overall_summary, 900),
    strengths: (Array.isArray(i.strengths) ? i.strengths : []).slice(0, 4).map((s) => str(s, 120)),
    categories,
    recommendations: recos.slice(0, 12).map((r: Record<string, unknown>) => ({
      key: str(r.key, 30),
      label: str(r.label, 40),
      priority: r.priority === "high" || r.priority === "low" ? r.priority : "medium",
      advice: str(r.advice),
    })),
    photo_note: str(i.photo_note, 400),
  };
}

function sanitizeMetrics(m: Metrics): Metrics {
  const n = (x: unknown) => (typeof x === "number" && isFinite(x) ? Math.round(x * 100) / 100 : 0);
  const t = Array.isArray(m.thirds) ? m.thirds : [0, 0, 0];
  return {
    symmetryPct: n(m.symmetryPct),
    thirds: [n(t[0]), n(t[1]), n(t[2])],
    faceRatio: n(m.faceRatio),
    eyeSpacingRatio: n(m.eyeSpacingRatio),
    canthalTiltDeg: n(m.canthalTiltDeg),
    noseToMouthRatio: n(m.noseToMouthRatio),
    lipRatio: n(m.lipRatio),
    jawToCheekRatio: n(m.jawToCheekRatio),
  };
}

function metricsText(m: Metrics) {
  return [
    `- Landmark symmetry index: ${m.symmetryPct}% (100 = perfectly symmetric)`,
    `- Facial thirds (upper/middle/lower, % of face height; upper third starts at detected top of forehead, not the true hairline): ${m.thirds.join(" / ")}`,
    `- Face height/width ratio: ${m.faceRatio}`,
    `- Intercanthal distance / eye width: ${m.eyeSpacingRatio} (≈1.0 is classical ideal)`,
    `- Canthal tilt: ${m.canthalTiltDeg}° (positive = outer corner higher)`,
    `- Mouth width / nose width: ${m.noseToMouthRatio} (≈1.5 classical ideal)`,
    `- Lower lip / upper lip height: ${m.lipRatio} (≈1.6 classical ideal)`,
    `- Jaw width / cheekbone width: ${m.jawToCheekRatio}`,
  ].join("\n");
}
