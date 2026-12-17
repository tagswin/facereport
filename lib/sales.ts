import { markPaid } from "./store";
import { recordSale } from "./affiliates";

// Débloque un rapport payé et, la première fois seulement, compte la vente pour l'influenceur.
export async function unlockReport(id: string, amountCents: number) {
  const r = await markPaid(id);
  if (r?.ref) await recordSale(r.ref, amountCents);
}
