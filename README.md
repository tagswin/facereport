# Proportio — rapport esthétique du visage

Next.js 16 · Claude (vision) · MediaPipe · Stripe · Upstash Redis

## Fonctionnement

1. **Navigateur** : la photo est recadrée et MediaPipe Face Landmarker détecte 468 repères en local. Le site calcule les mesures (symétrie, tiers, écart des yeux, inclinaison canthale, ratios) et prépare le diagramme.
2. **`/api/analyze`** : envoie la photo recadrée + les mesures à Claude avec **le prompt exact** (`lib/prompt.ts`). La réponse est forcée en JSON via un outil (`submit_report`), puis nettoyée. Seul le rapport texte est stocké (30 jours), jamais la photo.
3. **`/report/[id]`** : 4 questions rapides juste après le scan (`lib/quiz.ts`, réponses gardées dans le navigateur, sans effet sur la note), puis diagramme, mesures, points forts et 3 commentaires gratuits, sans aucune note. La note globale, le tier et le reste sont verrouillés côté serveur (le contenu payant n'est jamais envoyé au navigateur avant paiement).
4. **Paiement** : Stripe Checkout (prix dans `lib/promo.ts` : 5,99 € jusqu'au 31/12/2026, puis 10,99 €). Déblocage via le webhook `checkout.session.completed` et vérification directe de la session au retour.

## Affiliation influenceurs

- Dashboard : `/admin` (mot de passe `ADMIN_PASSWORD`). Tu y ajoutes un influenceur (nom, code, % de commission) et tu copies son lien `<site>/r/<code>` à mettre en bio.
- Le code est retenu 30 jours (le dernier lien cliqué l'emporte), rattaché au rapport dès l'analyse puis à la session Stripe.
- Chaque vente n'est comptée qu'une fois, même si le webhook et le retour de paiement arrivent ensemble.
- Le tableau montre clics, analyses, ventes, conversion, chiffre d'affaires, commission et reste à verser. « Marquer versé » remet le reste à 0 après ton virement.
- Chaque influenceur a une page privée (« Copier sa page de stats ») avec ses chiffres, son lien et son QR code.
- QR code : bouton « QR code » dans `/admin`, téléchargeable en PNG. Il ouvre le lien `/r/<code>`, donc les scans sont comptés comme des clics.
- Les données d'affiliation sont dans Upstash Redis (en mémoire en local : elles s'effacent quand tu relances `npm run dev`).

## Lancer en local

```bash
npm install
cp .env.example .env.local
npm run dev
```

Sans `ANTHROPIC_API_KEY` ni `STRIPE_SECRET_KEY`, le site tourne en **mode démo** (rapport fictif, déblocage sans paiement). Ce mode est désactivé automatiquement en production.

## Mise en production (Vercel conseillé)

1. Créer une base **Upstash Redis** (gratuite) et renseigner `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`. Obligatoire en prod : le stockage mémoire ne survit pas au serverless.
2. Renseigner `ANTHROPIC_API_KEY`, `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_SITE_URL`.
3. Dans Stripe : ajouter le webhook `https://<ton-domaine>/api/webhook` (événement `checkout.session.completed`) et copier le secret dans `STRIPE_WEBHOOK_SECRET`. Activer Apple Pay / Google Pay dans les moyens de paiement.
4. Compléter `lib/legal.ts` (nom, statut, SIRET, adresse, e-mail, médiateur) : ces infos sont reprises dans `/mentions-legales`, `/cgv` et `/confidentialite`. Dans Stripe, activer l'envoi des reçus par e-mail.

## Fichiers clés

| Fichier | Rôle |
|---|---|
| `lib/prompt.ts` | Prompt d'analyse (mot pour mot) + règles de sortie JSON |
| `lib/face.ts` | Détection MediaPipe, mesures, recadrage |
| `app/api/analyze/route.ts` | Appel Claude, validation, stockage |
| `app/report/[id]/` | Page rapport + diagramme |
| `lib/brand.ts` | Nom du site |
| `lib/types.ts` | Nombre de catégories / recommandations gratuites |

## À faire avant de lancer

- Ajuster `ANALYSES_PER_IP_PER_HOUR` et `DAILY_ANALYSIS_LIMIT` (déjà actifs, partagés via Upstash en production).
- Tester la constance des notes : envoyer la même photo plusieurs fois et vérifier l'écart.
- Faire relire la politique de confidentialité et les CGV.
