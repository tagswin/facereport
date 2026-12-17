import { FREE_CATEGORY_COUNT, FREE_RECO_COUNT, type PublicReport, type StoredReport } from "./types";

export const priceCents = () => Number(process.env.PRICE_CENTS ?? 500);

export function toPublic(s: StoredReport): PublicReport {
  const { report } = s;
  const cats = report.categories;
  const recos = [...report.recommendations].sort(
    (a, b) => rank(a.priority) - rank(b.priority)
  );
  return {
    id: s.id,
    paid: s.paid,
    priceCents: priceCents(),
    overall_score: report.overall_score,
    overall_summary: report.overall_summary,
    strengths: report.strengths,
    photo_note: report.photo_note,
    metrics: s.metrics,
    categories: s.paid ? cats : cats.slice(0, FREE_CATEGORY_COUNT),
    lockedCategories: s.paid
      ? []
      : cats.slice(FREE_CATEGORY_COUNT).map((c) => ({ key: c.key, label: c.label })),
    recommendations: s.paid ? recos : recos.slice(0, FREE_RECO_COUNT),
    lockedRecommendationCount: s.paid ? 0 : Math.max(0, recos.length - FREE_RECO_COUNT),
  };
}

const rank = (p: string) => (p === "high" ? 0 : p === "medium" ? 1 : 2);
