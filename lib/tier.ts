// Tier looksmaxing affiché à côté de la note sur 10.
export function tierOf(score: number): { short: string; long: string } {
  if (score >= 8.5) return { short: "Chad", long: "Top tier" };
  if (score >= 7.5) return { short: "Chadlite", long: "Au-dessus du lot" };
  if (score >= 6) return { short: "HTN", long: "High Tier Normie" };
  if (score >= 4.5) return { short: "MTN", long: "Mid Tier Normie" };
  return { short: "LTN", long: "Low Tier Normie" };
}
