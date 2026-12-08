/* PENTO VEHICLES — free/PRO boundary, shared by the app and the unit tests.
 *
 * Each vehicle has five boards, grouped into three tiers:
 *   Beginner     EASY, NORMAL      free from the start
 *   Intermediate HARD, EXPERT      free once both Beginner boards of that vehicle are cleared
 *   Advanced     MASTER            PRO (one-time purchase jp.signlink.PentoVehicles.pro)
 *
 * PRO also opens the whole vehicle book (every photo) and every Intermediate
 * board, and it never adds ads or further charges. The functions below are pure
 * so `node test.cjs` can check every rule without a browser.
 */
const PRO_PRODUCT_ID = 'jp.signlink.PentoVehicles.pro';
const TIER_KEYS = ['beginner', 'intermediate', 'advanced'];
const TIER_OF_LEVEL = [0, 0, 1, 1, 2];
const LEVELS_PER_VEHICLE = 5;

/* Display price only when StoreKit has not answered yet (StoreKit's own
   localized price always wins in the app). Japan is the base territory. */
const PRO_PRICE_FALLBACK = {
  ja: '¥200',
  en: '$1.99',
  'zh-Hans': '¥12',
  'zh-Hant': 'NT$60',
  ko: '₩2,800',
  es: '1,99 €',
  pt: '1,99 €',
  fr: '1,99 €',
  de: '1,99 €',
  it: '1,99 €',
  th: '฿69',
  id: 'Rp 33.000',
};

function tierOfLevel(level) {
  const tier = TIER_OF_LEVEL[level];
  return typeof tier === 'number' ? tier : 2;
}

function beginnerCleared(clears, vehicleId) {
  return Boolean(clears && clears[vehicleId + '-0'] === true && clears[vehicleId + '-1'] === true);
}

function beginnerProgress(clears, vehicleId) {
  if (!clears) return 0;
  return (clears[vehicleId + '-0'] === true ? 1 : 0) + (clears[vehicleId + '-1'] === true ? 1 : 0);
}

/* tier: 0 beginner, 1 intermediate, 2 advanced */
function tierUnlocked(clears, vehicleId, tier, proOwned) {
  if (tier <= 0) return true;
  if (proOwned === true) return true;
  if (tier === 1) return beginnerCleared(clears, vehicleId);
  return false;
}

function levelUnlocked(clears, vehicleId, level, proOwned) {
  return tierUnlocked(clears, vehicleId, tierOfLevel(level), proOwned);
}

/* The book photo follows HARD; PRO opens every photo at once. */
function photoUnlocked(clears, vehicleId, proOwned) {
  return proOwned === true || Boolean(clears && clears[vehicleId + '-2'] === true);
}

function priceFallback(language) {
  return PRO_PRICE_FALLBACK[language] || PRO_PRICE_FALLBACK.en;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    PRO_PRODUCT_ID,
    TIER_KEYS,
    TIER_OF_LEVEL,
    LEVELS_PER_VEHICLE,
    PRO_PRICE_FALLBACK,
    tierOfLevel,
    beginnerCleared,
    beginnerProgress,
    tierUnlocked,
    levelUnlocked,
    photoUnlocked,
    priceFallback,
  };
}
