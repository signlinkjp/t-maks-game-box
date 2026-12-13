/* PENTO DINOS — progression rules, shared by the app and the unit tests.
 *
 * The app is completely free (PENTO_CONFIG.plan === 'free'): every animal has
 * three boards and all 465 boards (450 animal boards + 15 pure pentomino
 * boards) are open from the start. "Difficulty" is only how many pieces a
 * board uses.
 *
 * A collection card and the animal's place in the park follow a real clear of
 * its hardest board (HARD). No preview flag or other shortcut stands in for
 * playing the stage. The paid tier is a switch in config.js: with plan 'pro'
 * the same rules apply and pro.js would gate the extra species packs.
 * The functions below are pure so `node test.cjs` can check every rule.
 */
const LEVELS_PER_ANIMAL = 3;
const CARD_LEVEL = (typeof PENTO_CONFIG !== 'undefined' ? PENTO_CONFIG.cardUnlockLevel : 2);

function isFree() {
  return typeof PENTO_CONFIG === 'undefined' || PENTO_CONFIG.plan === 'free';
}

function beginnerCleared(clears, animalId) {
  return Boolean(clears && clears[animalId + '-0'] === true && clears[animalId + '-1'] === true);
}

function beginnerProgress(clears, animalId) {
  if (!clears) return 0;
  return (clears[animalId + '-0'] === true ? 1 : 0) + (clears[animalId + '-1'] === true ? 1 : 0);
}

/* Every stage is open on the free plan, and no stage is hidden by the pro
 * switch either: a later PRO adds species packs, not per-board locks. */
function levelUnlocked() {
  return true;
}

function tierUnlocked() {
  return true;
}

/* A card follows a real clear of the animal's hardest board. */
function cardUnlocked(clears, animalId) {
  if (!clears) return false;
  return clears[animalId + '-' + CARD_LEVEL] === true;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    LEVELS_PER_ANIMAL,
    CARD_LEVEL,
    isFree,
    beginnerCleared,
    beginnerProgress,
    levelUnlocked,
    tierUnlocked,
    cardUnlocked,
  };
}
