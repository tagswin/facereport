// Le prompt d'analyse, mot pour mot. Ne pas modifier ici sans le vouloir.
export const ANALYSIS_PROMPT = `Create a clean, minimal, high-end facial aesthetic report based on the uploaded photo, using a black-on-white editorial design with thin linework, rounded cards, generous spacing, modern typography, and a refined luxury feel. Include an isolated front-facing image of the face, presented as an analytical attractiveness-assessment diagram. Provide an honest, objective evaluation of facial attractiveness potential, avoiding excessive flattery and focusing on symmetry, facial thirds, overall proportions, eye spacing and shape, nose harmony, lip proportions, jawline, chin, cheekbone structure, skin texture and tone, hairline, hairstyle, grooming, overall facial harmony, and photogenic potential. Assign clear, realistic scores to each major category, along with one overall attractiveness-potential score, keeping the ratings grounded, useful, and not artificially inflated. Include practical, achievable recommendations to improve attractiveness potential, covering grooming, haircut, facial hair, skincare, eyebrow shaping, posture, weight loss, minor aesthetic procedures, styling, and photo presentation. Maintain a refined, direct, constructive tone that feels elegant, credible, and easy to understand, with an emphasis on actionable improvements that build on the subject's existing strengths.`;

// Instructions techniques ajoutées APRÈS le prompt : le site gère le design et le diagramme,
// le modèle ne renvoie que le contenu, sous forme structurée.
export function formatInstructions(metricsText: string, language: string) {
  return `
---
Technical output rules for this website (the website itself renders the editorial design and draws the face diagram from detected landmarks, so you only provide the content):
- Return the report ONLY as JSON matching the provided schema. No other text.
- Write every text field in ${language}.
- Scores are numbers from 1.0 to 10.0 with one decimal. 5.5 is average. Reserve 8.5+ for genuinely exceptional features.
- Provide exactly one category for each of these keys: symmetry, facial_thirds, proportions, eyes, nose, lips, jawline, chin, cheekbones, skin, hairline, hairstyle, grooming, harmony, photogenic.
- Each category comment: 1 to 2 sentences, specific to this face, no generic filler.
- Recommendations: one entry for each of these areas: grooming, haircut, facial_hair, skincare, eyebrows, posture, weight, procedures, styling, photo. If an area is not relevant, say so briefly instead of inventing a problem.
- Never identify the person and never guess their name.
- If the image does not contain one clearly visible real human face, return valid=false (fill the other fields with empty values).

Geometric measurements computed by the website from facial landmarks (use them to ground symmetry, thirds, proportions and eye spacing; they are approximate):
${metricsText}`;
}

export const CATEGORY_KEYS = [
  "symmetry",
  "facial_thirds",
  "proportions",
  "eyes",
  "nose",
  "lips",
  "jawline",
  "chin",
  "cheekbones",
  "skin",
  "hairline",
  "hairstyle",
  "grooming",
  "harmony",
  "photogenic",
] as const;

export const RECO_KEYS = [
  "grooming",
  "haircut",
  "facial_hair",
  "skincare",
  "eyebrows",
  "posture",
  "weight",
  "procedures",
  "styling",
  "photo",
] as const;

// Format de sortie imposé au modèle (sorties structurées : la réponse respecte toujours ce schéma).
export const REPORT_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    valid: { type: "boolean", description: "false if no single clear human face is visible" },
    overall_score: { type: "number" },
    overall_summary: { type: "string", description: "2-3 sentences, direct and constructive" },
    strengths: { type: "array", items: { type: "string" }, description: "2-4 short strengths" },
    categories: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          key: { type: "string", enum: [...CATEGORY_KEYS] },
          label: { type: "string", description: "Short display label in the report language" },
          score: { type: "number" },
          comment: { type: "string" },
        },
        required: ["key", "label", "score", "comment"],
      },
    },
    recommendations: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          key: { type: "string", enum: [...RECO_KEYS] },
          label: { type: "string" },
          priority: { type: "string", enum: ["high", "medium", "low"] },
          advice: { type: "string", description: "1-3 actionable sentences" },
        },
        required: ["key", "label", "priority", "advice"],
      },
    },
    photo_note: { type: "string", description: "Note on photo conditions that may affect the evaluation (lighting, angle, lens)" },
  },
  required: ["valid", "overall_score", "overall_summary", "strengths", "categories", "recommendations", "photo_note"],
};
