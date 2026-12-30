import { PROMO_CENTS, PROMO_END, REGULAR_CENTS, promoActive } from "./promo";
import { FREE_CATEGORY_COUNT, FREE_RECO_COUNT, type PublicReport, type StoredReport } from "./types";

// Prix en centimes d'euro, toujours calculé au moment de la demande (Noël puis prix normal).
export const priceCents = () => (promoActive() ? PROMO_CENTS : REGULAR_CENTS);

export function toPublic(s: StoredReport): PublicReport {
  const { report } = s;
  const cats = report.categories;
  const recos = [...report.recommendations].sort(
    (a, b) => rank(a.priority) - rank(b.priority)
  );
  // Version gratuite : aucune note n'est envoyée au navigateur (ni globale, ni par catégorie),
  // sinon on pourrait en déduire le tier sans payer.
  return {
    id: s.id,
    paid: s.paid,
    priceCents: priceCents(),
    promo: promoActive() ? { endsAt: PROMO_END, afterCents: REGULAR_CENTS } : null,
    overall_score: s.paid ? report.overall_score : null,
    overall_summary: s.paid ? report.overall_summary : null,
    strengths: report.strengths,
    photo_note: report.photo_note,
    metrics: s.metrics,
    categories: s.paid ? cats : cats.slice(0, FREE_CATEGORY_COUNT).map((c) => ({ ...c, score: null })),
    lockedCategories: s.paid
      ? []
      : cats.slice(FREE_CATEGORY_COUNT).map((c) => ({ key: c.key, label: c.label })),
    recommendations: s.paid ? recos : recos.slice(0, FREE_RECO_COUNT),
    lockedRecommendationCount: s.paid ? 0 : Math.max(0, recos.length - FREE_RECO_COUNT),
  };
}

const rank = (p: string) => (p === "high" ? 0 : p === "medium" ? 1 : 2);
