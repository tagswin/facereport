// Textes du site en français et en anglais. Ajouter une clé dans les deux langues.
export type Lang = "fr" | "en";
export const LANGS: Lang[] = ["fr", "en"];
export const LANG_COOKIE = "lang";

const fr = {
  // Général
  "meta.title": "Analyse esthétique du visage",
  "meta.desc": "Score sur 10, tier et plan d'amélioration concret, à partir d'une seule photo.",
  "nav.how": "Comment ça marche",
  "nav.scan": "Scanner mon visage",
  "nav.scanShort": "Scanner",
  "foot.disclaimer": "Évaluation indicative générée par IA, sans valeur médicale. Réservé aux 18 ans et plus.",
  "foot.legal": "Mentions légales",
  "foot.cgv": "CGV",
  "foot.privacy": "Confidentialité",

  // Accueil
  "home.pill": "Analyse IA · 468 repères faciaux",
  "home.title1": "Connais ton vrai",
  "home.title2": "niveau.",
  "home.lead": "Une photo, 30 secondes. Score sur 10, ton tier, ta mâchoire, tes yeux, tes tiers du visage. Puis un plan précis pour monter d'un cran.",
  "home.cta": "Scanner mon visage",
  "home.stat1": "critères notés sur 10",
  "home.stat2": "pour ton résultat",
  "home.stat3": "photo conservée",
  "home.step": "Étape 1",
  "home.scanTitle": "Lance ton scan.",
  "home.scanLead": "Photo de face, lumière naturelle, visage dégagé, sans filtre ni lunettes. L'analyse des repères se fait sur ton téléphone et ta photo n'est jamais conservée.",
  "home.drop": "Dépose ou choisis une photo de face",
  "home.dropHint": "JPG ou PNG",
  "home.adult": "J'ai 18 ans ou plus et c'est ma propre photo.",
  "home.consent": "J'accepte que ma photo soit analysée par IA. Elle n'est pas conservée.",
  "home.more": "En savoir plus",
  "home.run": "Lancer l'analyse",
  "home.running": "Analyse en cours…",
  "home.detecting": "Détection des repères du visage…",
  "home.analyzing": "Évaluation des proportions, 20 à 40 secondes…",
  "home.notImage": "Choisis une image (JPG, PNG).",
  "home.howTitle": "Comment ça marche",
  "home.s1t": "Mesure",
  "home.s1d": "468 repères du visage détectés directement sur ton appareil : symétrie, tiers, canthal tilt, écart des yeux, ratios.",
  "home.s2t": "Score et tier",
  "home.s2d": "Quinze catégories notées sur 10, de la mâchoire au potentiel photogénique, et ton tier. Des notes réalistes, pas gonflées.",
  "home.s3t": "Plan pour monter",
  "home.s3d": "Coupe, barbe, skincare, sourcils, posture, style et photo : des recommandations concrètes et atteignables.",

  // Visuel
  "hero.score": "Score global",
  "hero.jaw": "Mâchoire",
  "hero.eyes": "Yeux",
  "hero.sym": "Symétrie",
  "hero.tilt": "Canthal tilt positif",
  "hero.thirds": "Ratio tiers du visage",
  "hero.detected": "Détecté",

  // Erreurs de détection
  "face.none": "Aucun visage détecté. Prends une photo de face, bien éclairée.",
  "face.many": "Plusieurs visages détectés. Une seule personne sur la photo.",
  "face.profile": "Visage trop de profil. Regarde l'objectif, de face.",
  "face.unreadable": "Image illisible. Utilise un JPG ou PNG.",
  "err.unknown": "Erreur inconnue.",
  "scan.s1": "Détection des 468 repères du visage",
  "scan.s2": "Mesure de la symétrie et des tiers",
  "scan.s3": "Notation des 15 critères",
  "scan.s4": "Calcul de ton tier et de ton plan",
  "scan.thirds": "Tiers du visage",

  // Rapport
  "rep.loading": "Chargement du rapport…",
  "rep.notFound": "Rapport introuvable.",
  "rep.number": "Rapport N°",
  "rep.title": "Ton rapport facial",
  "rep.pdf": "Enregistrer en PDF",
  "rep.noDiagram": "Le diagramme est visible sur l'appareil utilisé pour l'analyse. Ta photo n'est pas conservée sur nos serveurs.",
  "rep.fig": "Repères, axe médian et tiers du visage",
  "rep.overall": "Score global",
  "rep.tierLocked": "Tier verrouillé",
  "rep.lockedText": "Ton analyse est terminée. Ta note sur 10 et ton tier sont prêts, dans le rapport complet payant.",
  "rep.lockedCta": "Voir ma note et mon tier",
  "rep.strengths": "Points forts",
  "rep.metrics": "Mesures",
  "rep.metricsSub": "Calculées sur 468 repères",
  "rep.detail": "Évaluation détaillée",
  "rep.categories": "catégories",
  "rep.plan": "Plan d'amélioration",
  "rep.byPrio": "Par priorité",
  "rep.moreRecos": "recommandations",
  "rep.photoNote": "Note sur la photo :",
  "rep.disclaimer": "Ce rapport est une évaluation indicative générée par IA à partir d'une seule photo. Il ne constitue pas un avis médical. Pour toute procédure esthétique, consulte un professionnel de santé qualifié.",
  "prio.high": "Priorité",
  "prio.medium": "Moyen",
  "prio.low": "Bonus",
  "m.sym": "Indice de symétrie",
  "m.symRef": "100 % = parfait",
  "m.thirds": "Tiers du visage (haut / milieu / bas)",
  "m.ratio": "Ratio hauteur / largeur",
  "m.eyes": "Écart des yeux / largeur d'un œil",
  "m.tilt": "Inclinaison canthale",
  "m.tiltRef": "légèrement positive",
  "m.mouth": "Largeur bouche / nez",
  "m.lips": "Lèvre inférieure / supérieure",
  "m.jaw": "Largeur mâchoire / pommettes",
  "m.jawRef": "selon le profil",

  // Paiement
  "pay.eyebrow": "Rapport complet",
  "pay.title": "Découvre ta note et ton tier.",
  "pay.desc": "Ta note sur 10, ton tier de Sub 3 à True Adam, les 15 critères notés un par un et ton plan détaillé pour progresser. Paiement unique, accès immédiat.",
  "pay.xmas": "Spécial Noël",
  "pay.ends": "Fin dans",
  "pay.after": "Prix spécial Noël jusqu'au 31 décembre, puis {price} à partir du 1er janvier.",
  "pay.adult": "Je confirme avoir 18 ans ou plus.",
  "pay.waiver": "Je demande l'accès immédiat au rapport complet et je renonce à mon droit de rétractation dès son déblocage. J'accepte les",
  "pay.cgv": "CGV",
  "pay.cta": "Débloquer ma note et mon tier",
  "pay.redirect": "Redirection…",
  "pay.methods": "Carte, Apple Pay, Google Pay · Paiement sécurisé Stripe",
  "pay.unavailable": "Paiement indisponible.",
  "vip.active": "Accès influenceur activé sur cet appareil : tes rapports seront gratuits.",
  "vip.eyebrow": "Accès influenceur",
  "vip.title": "Ton rapport est offert.",
  "vip.desc": "Tu es reconnu grâce à ton lien personnel. Débloque ce rapport sans payer : il ne compte pas dans tes ventes.",
  "vip.left": "Rapports gratuits restants : {n}",
  "vip.unlimited": "Rapports gratuits illimités",
  "vip.cta": "Débloquer gratuitement",
  "vip.none": "Tu as utilisé tous tes rapports gratuits. Tu peux toujours payer ci-dessous.",

  // Partage
  "share.btn": "Partager mon score",
  "share.busy": "Création…",
  "share.photo": "Avec ma photo",
  "share.title": "Mon score",
  "share.label": "SCORE GLOBAL",
  "share.cta": "Et toi, t'es quel tier ?",

  // Tiers
  "tier.True Adam": "Le sommet de l'échelle",
  "tier.Chadlite": "Au-dessus du lot",
  "tier.HTN": "High Tier Normie",
  "tier.MTN": "Mid Tier Normie",
  "tier.LTN": "Low Tier Normie",
  "tier.Sub 5": "Sous la moyenne, gros potentiel",
  "tier.Sub 3": "Tout à construire",
  "rep.scale": "Échelle des tiers",
};

export type Key = keyof typeof fr;

const en: Record<Key, string> = {
  "meta.title": "Facial aesthetics analysis",
  "meta.desc": "Score out of 10, your tier and a concrete glow-up plan, from a single photo.",
  "nav.how": "How it works",
  "nav.scan": "Scan my face",
  "nav.scanShort": "Scan",
  "foot.disclaimer": "Indicative AI-generated assessment, not medical advice. 18+ only.",
  "foot.legal": "Legal notice",
  "foot.cgv": "Terms of sale",
  "foot.privacy": "Privacy",

  "home.pill": "AI analysis · 468 facial landmarks",
  "home.title1": "Know your real",
  "home.title2": "level.",
  "home.lead": "One photo, 30 seconds. Score out of 10, your tier, your jawline, your eyes, your facial thirds. Then a precise plan to level up.",
  "home.cta": "Scan my face",
  "home.stat1": "traits rated out of 10",
  "home.stat2": "to get your result",
  "home.stat3": "photos stored",
  "home.step": "Step 1",
  "home.scanTitle": "Start your scan.",
  "home.scanLead": "Front-facing photo, natural light, face clear, no filter or glasses. Landmark detection runs on your phone and your photo is never stored.",
  "home.drop": "Drop or choose a front-facing photo",
  "home.dropHint": "JPG or PNG",
  "home.adult": "I am 18 or older and this is my own photo.",
  "home.consent": "I agree to have my photo analysed by AI. It is not stored.",
  "home.more": "Learn more",
  "home.run": "Start the analysis",
  "home.running": "Analysing…",
  "home.detecting": "Detecting facial landmarks…",
  "home.analyzing": "Rating your proportions, 20 to 40 seconds…",
  "home.notImage": "Choose an image (JPG, PNG).",
  "home.howTitle": "How it works",
  "home.s1t": "Measure",
  "home.s1d": "468 facial landmarks detected right on your device: symmetry, thirds, canthal tilt, eye spacing, ratios.",
  "home.s2t": "Score and tier",
  "home.s2d": "Fifteen traits rated out of 10, from jawline to photogenic potential, plus your tier. Realistic ratings, not inflated.",
  "home.s3t": "Plan to level up",
  "home.s3d": "Haircut, beard, skincare, brows, posture, style and photos: concrete, achievable recommendations.",

  "hero.score": "Overall score",
  "hero.jaw": "Jawline",
  "hero.eyes": "Eyes",
  "hero.sym": "Symmetry",
  "hero.tilt": "Positive canthal tilt",
  "hero.thirds": "Facial thirds ratio",
  "hero.detected": "Detected",

  "face.none": "No face detected. Take a well-lit, front-facing photo.",
  "face.many": "Several faces detected. Only one person in the photo.",
  "face.profile": "Face turned too far. Look straight at the camera.",
  "face.unreadable": "Unreadable image. Use a JPG or PNG.",
  "err.unknown": "Unknown error.",
  "scan.s1": "Detecting 468 facial landmarks",
  "scan.s2": "Measuring symmetry and thirds",
  "scan.s3": "Rating 15 traits",
  "scan.s4": "Working out your tier and plan",
  "scan.thirds": "Facial thirds",

  "rep.loading": "Loading your report…",
  "rep.notFound": "Report not found.",
  "rep.number": "Report No.",
  "rep.title": "Your face report",
  "rep.pdf": "Save as PDF",
  "rep.noDiagram": "The diagram is only visible on the device used for the analysis. Your photo is not stored on our servers.",
  "rep.fig": "Landmarks, midline and facial thirds",
  "rep.overall": "Overall score",
  "rep.tierLocked": "Tier locked",
  "rep.lockedText": "Your analysis is done. Your score out of 10 and your tier are ready, in the paid full report.",
  "rep.lockedCta": "See my score and tier",
  "rep.strengths": "Strengths",
  "rep.metrics": "Measurements",
  "rep.metricsSub": "Computed from 468 landmarks",
  "rep.detail": "Detailed ratings",
  "rep.categories": "traits",
  "rep.plan": "Glow-up plan",
  "rep.byPrio": "By priority",
  "rep.moreRecos": "recommendations",
  "rep.photoNote": "Photo note:",
  "rep.disclaimer": "This report is an indicative AI-generated assessment based on a single photo. It is not medical advice. For any cosmetic procedure, consult a qualified healthcare professional.",
  "prio.high": "Priority",
  "prio.medium": "Medium",
  "prio.low": "Bonus",
  "m.sym": "Symmetry index",
  "m.symRef": "100% = perfect",
  "m.thirds": "Facial thirds (upper / middle / lower)",
  "m.ratio": "Height / width ratio",
  "m.eyes": "Eye spacing / eye width",
  "m.tilt": "Canthal tilt",
  "m.tiltRef": "slightly positive",
  "m.mouth": "Mouth / nose width",
  "m.lips": "Lower / upper lip",
  "m.jaw": "Jaw / cheekbone width",
  "m.jawRef": "depends on profile",

  "pay.eyebrow": "Full report",
  "pay.title": "Find out your score and your tier.",
  "pay.desc": "Your score out of 10, your tier from Sub 3 to True Adam, all 15 traits rated one by one and your detailed plan to improve. One-time payment, instant access.",
  "pay.xmas": "Christmas special",
  "pay.ends": "Ends in",
  "pay.after": "Christmas price until December 31, then {price} from January 1.",
  "pay.adult": "I confirm I am 18 or older.",
  "pay.waiver": "I request immediate access to the full report and waive my right of withdrawal once it is unlocked. I accept the",
  "pay.cgv": "terms of sale",
  "pay.cta": "Unlock my score and tier",
  "pay.redirect": "Redirecting…",
  "pay.methods": "Card, Apple Pay, Google Pay · Secure payment by Stripe",
  "pay.unavailable": "Payment unavailable.",
  "vip.active": "Creator access is on for this device: your reports will be free.",
  "vip.eyebrow": "Creator access",
  "vip.title": "This report is on us.",
  "vip.desc": "You are recognised through your personal link. Unlock this report for free: it does not count in your sales.",
  "vip.left": "Free reports left: {n}",
  "vip.unlimited": "Unlimited free reports",
  "vip.cta": "Unlock for free",
  "vip.none": "You have used all your free reports. You can still pay below.",

  "share.btn": "Share my score",
  "share.busy": "Creating…",
  "share.photo": "With my photo",
  "share.title": "My score",
  "share.label": "OVERALL SCORE",
  "share.cta": "What tier are you?",

  "tier.True Adam": "The top of the scale",
  "tier.Chadlite": "Above the rest",
  "tier.HTN": "High Tier Normie",
  "tier.MTN": "Mid Tier Normie",
  "tier.LTN": "Low Tier Normie",
  "tier.Sub 5": "Below average, big potential",
  "tier.Sub 3": "Everything to build",
  "rep.scale": "Tier scale",
};

export const DICT: Record<Lang, Record<Key, string>> = { fr, en };

export const isLang = (v: unknown): v is Lang => v === "fr" || v === "en";

export function translate(lang: Lang, key: string, vars?: Record<string, string>): string {
  let s = (DICT[lang] as Record<string, string>)[key] ?? (DICT.fr as Record<string, string>)[key] ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, v);
  return s;
}

// Langue préférée d'après l'en-tête Accept-Language : français si le navigateur est en français, anglais sinon.
export function langFromAcceptLanguage(header: string | null): Lang {
  const first = (header ?? "").split(",")[0]?.trim().toLowerCase() ?? "";
  return first.startsWith("fr") || !first ? "fr" : "en";
}

// Prix affiché à la façon de chaque langue : « 5,99 € » ou « €5.99 ».
export function formatPrice(cents: number, lang: Lang): string {
  return (cents / 100).toLocaleString(lang === "fr" ? "fr-FR" : "en-IE", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: cents % 100 ? 2 : 0,
  });
}

// Langue d'une requête d'API : cookie du bouton FR/EN, sinon langue du navigateur.
export function langFromRequest(req: Request): Lang {
  const m = (req.headers.get("cookie") ?? "").match(new RegExp(`(?:^|;\\s*)${LANG_COOKIE}=(fr|en)`));
  return m ? (m[1] as Lang) : langFromAcceptLanguage(req.headers.get("accept-language"));
}

// Messages d'erreur des API, écrits en français, avec leur traduction anglaise.
const API_EN: Record<string, string> = {
  "Requête invalide.": "Invalid request.",
  "Consentement et âge requis.": "Consent and age confirmation required.",
  "Image invalide.": "Invalid image.",
  "Image trop lourde.": "Image too large.",
  "Mesures manquantes.": "Missing measurements.",
  "Cette photo ne peut pas être analysée. Essaie avec une autre photo de face.": "This photo can't be analysed. Try another front-facing photo.",
  "L'analyse a été interrompue. Réessaie.": "The analysis was interrupted. Try again.",
  "L'analyse a échoué. Réessaie dans un instant.": "The analysis failed. Try again in a moment.",
  "L'analyse n'a pas pu être générée pour cette photo.": "The analysis couldn't be generated for this photo.",
  "Aucun visage net détecté. Prends une photo de face, bien éclairée, sans filtre.": "No clear face detected. Take a well-lit, front-facing photo with no filter.",
  "Réponse d'analyse incomplète. Réessaie.": "Incomplete analysis. Try again.",
  "Trop d'analyses en peu de temps. Réessaie dans une heure.": "Too many analyses in a short time. Try again in an hour.",
  "Le service est très demandé aujourd'hui. Réessaie demain.": "The service is very busy today. Try again tomorrow.",
  "Rapport manquant.": "Missing report.",
  "Accès gratuit non reconnu sur cet appareil.": "Free access is not recognised on this device.",
  "Tu as utilisé tous tes rapports gratuits.": "You have used all your free reports.",
  "Réservé aux 18 ans et plus.": "18+ only.",
  "Coche la case d'accès immédiat pour débloquer le rapport.": "Tick the immediate access box to unlock the report.",
  "Rapport introuvable ou expiré.": "Report not found or expired.",
};
export const apiMsg = (msg: string, lang: Lang) => (lang === "en" ? API_EN[msg] ?? msg : msg);
