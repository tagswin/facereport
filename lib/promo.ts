// Offre spéciale Noël : prix réduit jusqu'au 31 décembre 2026, 23 h 59, heure de Paris.
// Après cette date le prix normal s'applique tout seul et la mention disparaît.
export const PROMO_END = Date.parse("2026-12-31T23:59:59+01:00");
export const PROMO_CENTS = 599;
export const REGULAR_CENTS = 1099;

export const promoActive = (now = Date.now()) => now < PROMO_END;
