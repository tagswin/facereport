import type { FullReport } from "./types";

// Mode démo : actif seulement en local, quand ANTHROPIC_API_KEY ou STRIPE_SECRET_KEY manque.
export const isDemoAnalysis = () => !process.env.ANTHROPIC_API_KEY && process.env.NODE_ENV !== "production";
export const isDemoPayment = () => !process.env.STRIPE_SECRET_KEY && process.env.NODE_ENV !== "production";

export const DEMO_REPORT: FullReport = {
  overall_score: 6.8,
  overall_summary:
    "Base solide et équilibrée, portée par de bonnes proportions verticales et un regard bien positionné. Le potentiel non exploité se situe surtout dans le grooming, la définition de la mâchoire et la présentation photo.",
  strengths: ["Tiers équilibrés", "Inclinaison canthale positive", "Bonne symétrie"],
  categories: [
    { key: "symmetry", label: "Symétrie", score: 7.4, comment: "Écarts gauche/droite faibles, légère asymétrie des sourcils sans impact notable." },
    { key: "facial_thirds", label: "Tiers du visage", score: 7.1, comment: "Tiers moyen et inférieur proches de l'idéal, tiers supérieur à confirmer avec la ligne des cheveux." },
    { key: "proportions", label: "Proportions", score: 6.9, comment: "Visage ovale légèrement allongé, ratio hauteur/largeur dans la norme haute." },
    { key: "eyes", label: "Yeux", score: 7.2, comment: "Écartement harmonieux et inclinaison positive, paupière supérieure peu visible." },
    { key: "nose", label: "Nez", score: 6.5, comment: "Largeur en accord avec l'écart des yeux, pointe légèrement large." },
    { key: "lips", label: "Lèvres", score: 6.4, comment: "Lèvre supérieure fine par rapport à l'inférieure." },
    { key: "jawline", label: "Mâchoire", score: 5.9, comment: "Angle mandibulaire peu marqué, masqué par un léger excès de tissu sous-mentonnier." },
    { key: "chin", label: "Menton", score: 6.2, comment: "Projection correcte, légèrement en retrait de face." },
    { key: "cheekbones", label: "Pommettes", score: 6.6, comment: "Bonne largeur, relief limité sous lumière frontale." },
    { key: "skin", label: "Peau", score: 6.0, comment: "Teint homogène, texture irrégulière sur les joues et quelques imperfections." },
    { key: "hairline", label: "Ligne des cheveux", score: 7.0, comment: "Ligne nette et régulière, golfes légers." },
    { key: "hairstyle", label: "Coiffure", score: 5.8, comment: "Coupe sans structure qui élargit le haut du visage." },
    { key: "grooming", label: "Grooming", score: 5.5, comment: "Sourcils et barbe non entretenus, c'est le gain le plus rapide." },
    { key: "harmony", label: "Harmonie", score: 6.9, comment: "Ensemble cohérent, aucun trait ne domine négativement." },
    { key: "photogenic", label: "Potentiel photo", score: 6.7, comment: "Bon rendu possible avec un angle légèrement plus haut et une lumière latérale." },
  ],
  recommendations: [
    { key: "grooming", label: "Grooming", priority: "high", advice: "Nettoie la zone entre les sourcils et sous la barbe tous les 3-4 jours. Effet visible immédiat." },
    { key: "haircut", label: "Coupe", priority: "high", advice: "Côtés courts dégradés, volume sur le dessus. Cela allonge le visage et structure le front." },
    { key: "weight", label: "Composition", priority: "high", advice: "Réduire légèrement le taux de masse grasse dégagerait l'angle de la mâchoire." },
    { key: "facial_hair", label: "Barbe", priority: "medium", advice: "Une barbe courte de 3-5 mm avec une ligne de cou nette accentue la mâchoire." },
    { key: "skincare", label: "Skincare", priority: "medium", advice: "Nettoyant doux, hydratant, SPF chaque matin ; ajoute un rétinoïde doux le soir après 4 semaines." },
    { key: "eyebrows", label: "Sourcils", priority: "medium", advice: "Uniquement nettoyer le dessous et l'entre-deux, garder l'épaisseur naturelle." },
    { key: "posture", label: "Posture", priority: "medium", advice: "Menton légèrement avancé et vers le bas sur les photos, épaules ouvertes." },
    { key: "styling", label: "Style", priority: "low", advice: "Cols structurés et couleurs unies sombres près du visage." },
    { key: "photo", label: "Photo", priority: "low", advice: "Lumière de fenêtre à 45°, objectif à hauteur des yeux, focale 50 mm équivalent ou plus." },
    { key: "procedures", label: "Procédures", priority: "low", advice: "Rien de nécessaire. Prioriser les leviers non invasifs ci-dessus." },
  ],
  photo_note: "Lumière frontale et focale courte : la largeur du nez et du visage peut être légèrement exagérée.",
};
