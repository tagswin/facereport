export type Category = { key: string; label: string; score: number; comment: string };
export type Recommendation = {
  key: string;
  label: string;
  priority: "high" | "medium" | "low";
  advice: string;
};

export type FullReport = {
  overall_score: number;
  overall_summary: string;
  strengths: string[];
  categories: Category[];
  recommendations: Recommendation[];
  photo_note: string;
};

export type StoredReport = {
  id: string;
  createdAt: number;
  paid: boolean;
  report: FullReport;
  metrics: Metrics;
  ref?: string | null; // code de l'influenceur qui a amené ce client, s'il y en a un
  freeBy?: string; // débloqué gratuitement par cet influenceur (aucune vente comptée)
};

// Ce que reçoit le navigateur : la version gratuite n'embarque jamais le contenu verrouillé.
export type PublicReport = {
  id: string;
  paid: boolean;
  priceCents: number;
  promo: { endsAt: number; afterCents: number } | null; // offre de Noël en cours
  // null tant que le rapport n'est pas payé : la note, le tier et le résumé sont le cœur de l'offre.
  overall_score: number | null;
  overall_summary: string | null;
  strengths: string[];
  photo_note: string;
  metrics: Metrics;
  categories: (Omit<Category, "score"> & { score: number | null })[];
  lockedCategories: { key: string; label: string }[];
  recommendations: Recommendation[];
  lockedRecommendationCount: number;
  // Présent seulement pour un influenceur passé par son lien secret : rapports gratuits restants (null = illimité).
  freeAccess?: { left: number | null } | null;
};

export type Metrics = {
  symmetryPct: number; // 100 = parfaitement symétrique
  thirds: [number, number, number]; // % haut / milieu / bas
  faceRatio: number; // hauteur / largeur
  eyeSpacingRatio: number; // distance intercanthale / largeur d'un œil (idéal ≈ 1)
  canthalTiltDeg: number; // positif = coin externe plus haut
  noseToMouthRatio: number; // largeur bouche / largeur nez (idéal ≈ 1.5)
  lipRatio: number; // lèvre inférieure / supérieure (idéal ≈ 1.6)
  jawToCheekRatio: number; // largeur mâchoire / largeur pommettes
};

export const FREE_CATEGORY_COUNT = 3;
export const FREE_RECO_COUNT = 1;
