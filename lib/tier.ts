// Échelle de tiers looksmaxing affichée à côté de la note sur 10 (noms identiques en français et en anglais).
// Chaque palier commence à la note « min » (sur 10).
export const TIERS = [
  { short: "Sub 3", min: 0 },
  { short: "Sub 5", min: 2.5 },
  { short: "LTN", min: 4 },
  { short: "MTN", min: 5 },
  { short: "HTN", min: 6 },
  { short: "Chadlite", min: 7 },
  { short: "True Adam", min: 8.5 },
] as const;

export type Tier = (typeof TIERS)[number]["short"];
export type TierKey = `tier.${Tier}`;

export function tierIndex(score: number): number {
  let i = 0;
  TIERS.forEach((t, k) => { if (score >= t.min) i = k; });
  return i;
}

export function tierOf(score: number): { short: Tier; key: TierKey } {
  const short = TIERS[tierIndex(score)].short;
  return { short, key: `tier.${short}` };
}
