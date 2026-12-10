/* PENTO BIRDS — progression rules, shared by the app and the unit tests.
 *
 * v1.1: PENTO BIRDS is completely free. Every bird has five boards and all 515
 * boards (500 bird boards + 15 pure pentomino boards) are open from the start;
 * "difficulty" is only how many pieces a board uses.
 *
 * A bird's collection card, its photograph and its place in the 3D park follow
 * a real clear of that bird: HARD, EXPERT or MASTER. No purchase, preview flag
 * or other shortcut stands in for playing the stage. The functions below are
 * pure so `node test.cjs` can check every rule without a browser.
 */
const TIER_KEYS = ['beginner', 'intermediate', 'advanced'];
const TIER_OF_LEVEL = [0, 0, 1, 1, 2];
const LEVELS_PER_VEHICLE = 5;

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

/* Every stage is open: the free app never gates a board. */
function tierUnlocked() {
  return true;
}

function levelUnlocked() {
  return true;
}

/* A bird card follows a real clear of that bird: HARD or higher. */
function cardUnlocked(clears, vehicleId) {
  if (!clears) return false;
  return clears[vehicleId + '-2'] === true || clears[vehicleId + '-3'] === true || clears[vehicleId + '-4'] === true;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    TIER_KEYS,
    TIER_OF_LEVEL,
    LEVELS_PER_VEHICLE,
    tierOfLevel,
    beginnerCleared,
    beginnerProgress,
    tierUnlocked,
    levelUnlocked,
    cardUnlocked,
  };
}
