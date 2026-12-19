// Tier looksmaxing affiché à côté de la note sur 10 (le nom court est le même en français et en anglais).
export type Tier = "Chad" | "Chadlite" | "HTN" | "MTN" | "LTN";

export function tierOf(score: number): { short: Tier; key: `tier.${Tier}` } {
  const short: Tier = score >= 8.5 ? "Chad" : score >= 7.5 ? "Chadlite" : score >= 6 ? "HTN" : score >= 4.5 ? "MTN" : "LTN";
  return { short, key: `tier.${short}` };
}
