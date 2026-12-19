/**
 * PENTO CATS v1.1 catalogue rules (hand-written, never generated).
 *
 * The generated stage files keep every board ever cut.  This module decides
 * what the shipped catalogue contains:
 *
 *   - every one of the 130 cats plays exactly five poses (3–5 allowed), the
 *     standard sit / stand / loaf / walk / sleep set; mike keeps the rebuilt
 *     beckon cat (Build 6) instead of the sleep pose,
 *   - the first 20 cats of data/species.js are free, the other 110 are PRO,
 *   - the 15 pure puzzle boards (pentomino rectangles and cat silhouettes)
 *     are PRO.
 *
 * Each cat therefore has one earned photo (the sit pose), registered in
 * data/portraits.js.
 */

/** Five standard poses, in play order by piece count. */
export const STANDARD_POSES = Object.freeze([0, 1, 2, 3, 5]);

/** A cat may swap in another pose; mike keeps the rebuilt 招き猫 board. */
export const POSES_BY_SPECIES = Object.freeze({
  mike: Object.freeze([0, 1, 2, 3, 8]),
});

/** The first 20 entries of data/species.js, 1番 mike 〜 20番 american_shorthair. */
export const FREE_SPECIES = Object.freeze([
  'mike', 'chatora', 'kuro', 'shiro', 'hachiware', 'sabatora', 'kijitora',
  'chashiro', 'gure', 'sabi', 'shamu', 'cream', 'kuroshiro', 'shiromike',
  'kijishiro', 'gurewhite', 'abyssinian', 'american_bobtail', 'american_curl',
  'american_shorthair',
]);

/**
 * 21番〜40番 (american_wirehair 〜 devon_rex). They stay PRO in the price
 * list, but clearing every Beginner board opens them to a free player.
 */
export const INTERMEDIATE_SPECIES = Object.freeze([
  'american_wirehair', 'arabian_mau', 'asian', 'australian_mist', 'balinese',
  'bengal', 'birman', 'bombay', 'brazilian_shorthair', 'british_longhair',
  'british_shorthair', 'burmese', 'burmilla', 'california_spangled', 'chartreux',
  'chausie', 'colorpoint_shorthair', 'cornish_rex', 'cymric', 'devon_rex',
]);

const FREE = new Set(FREE_SPECIES);
const INTERMEDIATE = new Set(INTERMEDIATE_SPECIES);

/** True for the middle band of cats (free once Beginner is cleared). */
export function isIntermediateSpecies(species) {
  return INTERMEDIATE.has(species);
}

/** Poses a species ships, whether or not the pool has them. */
export function posesFor(species) {
  return POSES_BY_SPECIES[species] || STANDARD_POSES;
}

/** True for a cat stage of a free species, false for a PRO species. */
export function isFreeSpecies(species) {
  return FREE.has(species);
}

/**
 * Pick the shipped stages out of the full generated pool, in pool order, and
 * stamp the PRO flag.  Pure puzzle boards are always PRO.
 */
export function curateStages(pool) {
  const stages = [];
  for (const stage of pool) {
    if (!stage || typeof stage.id !== 'string') continue;
    if (stage.catBoard || stage.challenge) {
      stage.pro = true;
      stages.push(stage);
      continue;
    }
    if (!stage.species) continue;
    if (!posesFor(stage.species).includes(stage.pose)) continue;
    stage.pro = !FREE.has(stage.species);
    stages.push(stage);
  }
  return stages;
}

/** Per-cat audit of a curated list: [{ species, poses: [...], count }]. */
export function catalogueAudit(stages) {
  const bySpecies = new Map();
  for (const stage of stages) {
    if (!stage.species || stage.challenge || stage.catBoard) continue;
    if (!bySpecies.has(stage.species)) bySpecies.set(stage.species, []);
    bySpecies.get(stage.species).push(stage.pose);
  }
  return [...bySpecies.entries()].map(([species, poses]) => ({
    species,
    poses: poses.slice().sort((a, b) => a - b),
    count: poses.length,
  }));
}
