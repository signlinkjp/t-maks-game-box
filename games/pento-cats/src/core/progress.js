/** Unlock rules, the 130-entry book, world map, badges, daily puzzle and quiz. */
import { STAGES, ALL_STAGES, POSES } from '../../data/stages.js';
import { BREEDS } from '../../data/breeds.js';
import { SPECIES, LOOKS, REGIONS } from '../../data/species.js';
import { CONFIG } from '../config.js';
import { isIntermediateSpecies } from '../../data/catalog-rules.js';

export { STAGES, ALL_STAGES, POSES, BREEDS, SPECIES, LOOKS, REGIONS };

export const CAT_STAGES = STAGES.filter((s) => s.species && !s.challenge && !s.catBoard);
export const HOUSE_STAGES = CAT_STAGES.filter((s) => !s.big);
export const BIG_STAGES = CAT_STAGES.filter((s) => s.big);
export const PENT_STAGES = STAGES.filter((s) => s.challenge && /×/.test(s.challenge));
export const CAT_BOARDS = STAGES.filter((s) => s.catBoard);
export const BOARD_STAGES = [...PENT_STAGES, ...CAT_BOARDS];

/** PENTO tiers (1.0.1): Beginner is the 20 free cats; clearing every Beginner board
    opens Intermediate — the next 20 cats — without a purchase. The rest of the book,
    every big cat and the pure boards stay PRO. */
export const BEGINNER_STAGES = CAT_STAGES.filter((s) => !s.pro);
export const INTERMEDIATE_STAGES = CAT_STAGES.filter((s) => s.pro && isIntermediateSpecies(s.species));
export const byId = new Map(STAGES.map((s) => [s.id, s]));
export const breedOf = new Map(BREEDS.map((b) => [b.species, b]));
export const speciesOf = new Map(SPECIES.map((s) => [s.id, s]));

export const POSE_KEYS = ['poseSit', 'poseStand', 'poseLoaf', 'poseWalk', 'poseStretch',
  'poseSleep', 'poseJump', 'posePounce', 'poseBeckon', 'poseGroom'];

/** Difficulty tiers (1.0.2): EASY 4 / NORMAL 7 / HARD 10 / EXPERT 12 / MASTER 15 pieces,
    the same five steps the dog edition uses. */
export const LEVELS = ['EASY', 'NORMAL', 'HARD', 'EXPERT', 'MASTER'];

/** The 12-piece band: clearing it brings that cat into the 3D park. */
export const PARK_TIER = 3;

export function levelOf(stage) {
  if (Number.isInteger(stage.difficulty)) return stage.difficulty;
  const n = stage.solution.length;
  return n <= 4 ? 0 : n <= 7 ? 1 : n <= 10 ? 2 : n <= 12 ? 3 : 4;
}

export function levelName(stage) {
  return LEVELS[levelOf(stage)];
}

export function poseName(pose) {
  return POSE_KEYS[pose] || POSE_KEYS[0];
}

export function stagesFor(species) {
  return HOUSE_STAGES.filter((s) => s.species === species);
}

export function bigStage(species) {
  return STAGES.find((s) => s.species === species && s.big);
}

const stagesBySpecies = new Map();
for (const stage of CAT_STAGES) {
  if (!stagesBySpecies.has(stage.species)) stagesBySpecies.set(stage.species, []);
  stagesBySpecies.get(stage.species).push(stage);
}
for (const list of stagesBySpecies.values()) list.sort((a,b)=>a.solution.length-b.solution.length || a.pose-b.pose);
export function breedStages(species) { return [...(stagesBySpecies.get(species) || [])]; }

export function isPro(stage) {
  return Boolean(stage.pro);
}

/** 'beginner' | 'intermediate' | 'pro' — what the stage's own tier is. */
export function stageTier(stage) {
  if (!stage) return 'pro';
  if (!stage.pro) return 'beginner';
  return stage.species && !stage.challenge && !stage.catBoard && isIntermediateSpecies(stage.species) ? 'intermediate' : 'pro';
}

/** Every Beginner board of the free 20 cats. */
export function beginnerCleared(save) {
  const clears = save?.clears || {};
  return BEGINNER_STAGES.length > 0 && BEGINNER_STAGES.every((s) => Boolean(clears[s.id]));
}

export function beginnerProgress(save) {
  const clears = save?.clears || {};
  return BEGINNER_STAGES.filter((s) => clears[s.id]).length;
}

/** Intermediate opens for free once every Beginner board is cleared. */
export function intermediateOpen(save) {
  return beginnerCleared(save);
}

export function stageOpen(stage, save) {
  if (!stage) return false;
  if (!stage.pro) return true;
  if (save?.pro) return true;
  return stageTier(stage) === 'intermediate' && intermediateOpen(save);
}

export function isCleared(save, id) {
  return Boolean(save.clears[id]);
}

export function clearedCount(save) {
  return HOUSE_STAGES.filter((s) => save.clears[s.id]).length;
}

/** Coat looks may unlock encyclopedia previews, not collection credit. */
export function discoveredLooks(save) {
  const looks = new Set();
  for (const id of Object.keys(save.clears)) {
    const stage = byId.get(id);
    if (!stage || !stage.species) continue;
    const sp = speciesOf.get(stage.species);
    if (sp) looks.add(sp.look);
  }
  return looks;
}

/** Every cat board ever shipped, so retired pose ids still credit their cat. */
const speciesOfStageId = new Map();
for (const stage of ALL_STAGES) {
  if (stage.species && !stage.challenge && !stage.catBoard) speciesOfStageId.set(stage.id, stage.species);
}

/** Cats the player has cleared at least one board of, old save ids included. */
export function clearedSpecies(save) {
  const earned = new Set();
  for (const id of Object.keys(save.clears || {})) {
    const species = speciesOfStageId.get(id);
    if (species) earned.add(species);
  }
  return earned;
}

export function discoveredSpecies(save) {
  const earned = clearedSpecies(save);
  return SPECIES.filter(sp => earned.has(sp.id)).map(sp => sp.id);
}

export function bookEntryVisible(sp, save) {
  return save.pro || discoveredLooks(save).has(sp.look);
}

export function bookProgress(save) {
  const total = SPECIES.length;
  const found = discoveredSpecies(save).length;
  return { found, total, percent: total ? Math.round((found * 100) / total) : 0 };
}

export function collectionStats(save) {
  const cleared = CAT_STAGES.filter((s) => save.clears[s.id]);
  const poses = new Set(cleared.map((s) => `${s.species}-${s.pose}`));
  const cats = clearedSpecies(save);
  const levels = LEVELS.map((name, index) => {
    const list = CAT_STAGES.filter((s) => levelOf(s) === index);
    return { name, index, done: list.filter((s) => save.clears[s.id]).length, total: list.length };
  });
  return {
    poses: poses.size,
    posesTotal: CAT_STAGES.length,
    cats: cats.size,
    catsTotal: BREEDS.length,
    cleared: cleared.length,
    total: CAT_STAGES.length,
    levels,
    percent: CAT_STAGES.length ? Math.round((cleared.length * 100) / CAT_STAGES.length) : 0,
  };
}

/** Poses the shipped catalogue actually uses (v1.1: sit, stand, loaf, walk, sleep/beckon). */
export function poseProgress(save) {
  return POSES.map(([ja, en], pose) => {
    const list = CAT_STAGES.filter((s) => s.pose === pose);
    return { pose, ja, en, done: list.filter((s) => save.clears[s.id]).length, total: list.length };
  }).filter((row) => row.total > 0);
}

/* 1.0.2: パークに来る猫は EXPERT（12ピース）のクリアで解放。
   1.0.1 までに1面でもクリアしていた猫は、セーブごとに一度だけ
   save.parkLegacy へ記録し、そのまま公園に残す（互換維持）。 */
export function migratePark(save) {
  if (!Array.isArray(save.parkLegacy)) save.parkLegacy = [...clearedSpecies(save)];
  return save.parkLegacy;
}

export function parkUnlocked(save, species) {
  if (!species) return false;
  if (migratePark(save).includes(species)) return true;
  return CAT_STAGES.some((s) => s.species === species && save.clears[s.id] && levelOf(s) >= PARK_TIER);
}

export function parkCats(save) {
  return BREEDS.filter((b) => parkUnlocked(save, b.species));
}

export function parkName(save, species) {
  const value = save.park['name-' + species];
  return typeof value === 'string' && value.trim() ? value.trim().slice(0, 28) : '';
}

export function parkFavorites(save) {
  migratePark(save);
  return BREEDS.filter((b) => save.park['fav-' + b.species] && parkUnlocked(save, b.species));
}

/** Park decorations unlock from real progress, the same way the dog park does. */
export function parkDecorations(save) {
  const cats = parkCats(save).length;
  const boards = Object.values(save.solutions || {}).some((list) => Array.isArray(list) && list.length);
  return [
    { id: 'flower', icon: '✿', name: 'decorFlower', earned: Object.keys(save.clears).length >= 1 },
    { id: 'tree', icon: '🌳', name: 'decorTree', earned: cats >= 2 },
    { id: 'fence', icon: '▤', name: 'decorFence', earned: cats >= 2 },
    { id: 'playset', icon: '⛛', name: 'decorPlayset', earned: cats >= 3 },
    { id: 'bench', icon: '▰', name: 'decorBench', earned: cats >= 4 },
    { id: 'pond', icon: '◉', name: 'decorPond', earned: boards },
    { id: 'house', icon: '⌂', name: 'decorHouse', earned: cats >= 6 },
  ];
}

/** The no-hint challenge uses the gentle sit stage of every house cat. */
export function noHintStages() {
  return BREEDS.filter((b) => !b.big)
    .map((b) => breedStages(b.species).slice().sort((a, b2) => a.solution.length - b2.solution.length)[0])
    .filter(Boolean);
}

/* ------------------------------------------------------------------ map */
export const REGION_ICONS = {
  jp: '🗾', asia: '🌏', eurasia: '🌍', europe: '🏰', middle_east: '🕌', africa: '🌍',
  north_america: '🗽', south_america: '🌎', oceania: '🏝', worldwide: '🌐',
};
/** Regions in visiting order, each with the cats that live there. */
export function worldRegions(save) {
  const found = new Set(discoveredSpecies(save));
  const order = ['jp', 'asia', 'eurasia', 'europe', 'middle_east', 'africa',
    'north_america', 'south_america', 'oceania', 'worldwide'];
  const out = [];
  for (const id of order) {
    const list = SPECIES.filter((sp) => sp.region === id);
    if (!list.length) continue;
    const label = REGIONS[id] || [id, id];
    out.push({
      id,
      label,
      icon: REGION_ICONS[id] || '📍',
      total: list.length,
      found: list.filter((sp) => found.has(sp.id)).length,
      flags: [...new Set(list.map((sp) => sp.flag))].slice(0, 8),
      species: list,
      cleared: list.some((sp) => found.has(sp.id)),
    });
  }
  return out;
}

export function mapProgress(save) {
  const regions = worldRegions(save);
  return {
    regions,
    visited: regions.filter((r) => r.found > 0).length,
    total: regions.length,
    species: regions.reduce((n, r) => n + r.found, 0),
    speciesTotal: SPECIES.length,
  };
}

/* ----------------------------------------------------------- challenges */
export function challengeGroups(save) {
  const big = BIG_STAGES.map((s) => ({
    stage: s, done: Boolean(save.clears[s.id]),
    breed: breedOf.get(s.species),
  }));
  const breeds = BREEDS.filter((b) => !b.big).map((b) => {
    const list = breedStages(b.species);
    return { breed: b, done: list.filter((s) => save.clears[s.id]).length, total: list.length };
  });
  const boards = BOARD_STAGES.map((s) => ({
    stage: s, done: Boolean(save.clears[s.id]),
    solutions: (save.solutions[s.id] || []).length,
  }));
  return { big, breeds, boards };
}

/* ------------------------------------------------------------ achievements */
const has = (save, id) => Boolean(save.clears[id]);

export const ACHIEVEMENTS = [
  { id: 'first', icon: '🐾', key: 'achFirst', test: (s) => clearedCount(s) >= 1 },
  { id: 'ten', icon: '🌱', key: 'achTen', test: (s) => clearedCount(s) >= 10 },
  { id: 'fifty', icon: '🌿', key: 'achFifty', test: (s) => clearedCount(s) >= 50 },
  { id: 'hundred', icon: '🌳', key: 'achHundred', test: (s) => clearedCount(s) >= 100 },
  { id: 'poses8', icon: '🎭', key: 'achPoses', test: (s) => poseProgress(s).every((p) => p.done > 0) },
  { id: 'breed', icon: '👑', key: 'achBreed', test: (s) => BREEDS.some((b) => {
    const list = breedStages(b.species);
    return list.length > 0 && list.every((x) => s.clears[x.id]);
  }) },
  { id: 'big', icon: '🦁', key: 'achBig', test: (s) => BIG_STAGES.some((x) => s.clears[x.id]) },
  { id: 'book25', icon: '📖', key: 'achBook', test: (s) => discoveredSpecies(s).length >= 25 },
  { id: 'board', icon: '🧩', key: 'achBoard', test: (s) => BOARD_STAGES.some((x) => s.clears[x.id]) },
  { id: 'solutions', win: 2, icon: '🔁', key: 'achSolutions',
    test: (s) => Object.values(s.solutions).some((list) => Array.isArray(list) && list.length >= 3) },
  { id: 'daily', icon: '☀️', key: 'achDaily', test: (s) => dailyStage(s).done },
  { id: 'nohint', icon: '🎯', key: 'achNoHint', test: (s) => Object.keys(s.records || {}).length >= 1 },
  { id: 'quiz', icon: '❓', key: 'achQuiz', test: (s) => (s.quiz?.correct || 0) >= 10 },
  { id: 'pro', icon: '💎', key: 'achPro', test: (s) => Boolean(s.pro) },
];

export function achievements(save) {
  return ACHIEVEMENTS.map((a) => ({ ...a, done: Boolean(a.test(save)) }));
}

export function achievementCount(save) {
  const list = achievements(save);
  return { done: list.filter((a) => a.done).length, total: list.length };
}

/* --------------------------------------------------------------- daily */
export function dailyStage(save, date = new Date()) {
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
  const pool = HOUSE_STAGES.filter((s) => !s.pro);
  const stage = pool[Math.abs(day) % pool.length];
  return { stage, key: date.toISOString().slice(0, 10), done: Boolean(save.clears[stage.id]) };
}

/* ---------------------------------------------------------------- last */
export function lastStage(save) {
  if (save.last && byId.has(save.last)) return byId.get(save.last);
  // A pose retired from the catalogue falls back to its cat's sit board.
  const species = save.last ? speciesOfStageId.get(save.last) : null;
  if (species && byId.has(species + '-0')) return byId.get(species + '-0');
  return STAGES.find((s) => s.id === 'mike-0');
}

/* ---------------------------------------------------------------- quiz */
const QUIZ_VARIANTS = ['quizName', 'quizOrigin', 'quizTrait', 'quizSilhouette',
  'quizFamily', 'quizRegion', 'quizRarity', 'quizFlag'];
const QUIZ_TIERS = {
  beginner: ['quizName', 'quizOrigin', 'quizTrait', 'quizSilhouette'],
  advanced: ['quizName', 'quizOrigin', 'quizTrait', 'quizSilhouette',
    'quizFamily', 'quizRegion', 'quizRarity', 'quizFlag'],
};
export { QUIZ_TIERS };

export function quizQuestion(save, index, langIndex, tier = 'beginner') {
  const found = discoveredSpecies(save).map((id) => speciesOf.get(id));
  const pool = found.length ? found : SPECIES.filter((s) => breedOf.has(s.id));
  const target = pool[Math.abs(index) % pool.length];
  const variants = QUIZ_TIERS[tier] || QUIZ_VARIANTS;
  const variant = variants[Math.abs(index) % variants.length];
  const lang = langIndex === 0 ? 0 : 1;
  const value = (sp) => {
    if (variant === 'quizName' || variant === 'quizSilhouette') return sp[lang === 0 ? 'ja' : 'en'];
    if (variant === 'quizOrigin') return sp.origin[lang];
    if (variant === 'quizTrait') return sp.fact[lang];
    if (variant === 'quizFamily') return sp.family === 'big' ? 'quizFamilyBig' : 'quizFamilyHouse';
    if (variant === 'quizRegion') return (REGIONS[sp.region] || [sp.region])[lang];
    if (variant === 'quizRarity') return '★'.repeat(sp.rarity);
    return sp.flag;
  };
  const correct = value(target);
  const options = [correct];
  for (const sp of SPECIES) {
    if (options.length >= 4) break;
    const v = value(sp);
    if (v && v !== correct && !options.includes(v)) options.push(v);
  }
  for (let i = 0; i < (index + target.id.length) % 4; i++) options.push(options.shift());
  return {
    index,
    tier,
    variant,
    species: target,
    question: variant,
    options,
    correct,
    silhouette: variant === 'quizSilhouette',
    reveal: !['quizName', 'quizSilhouette'].includes(variant),
    fact: target.fact[lang],
  };
}

export function proBenefits() {
  return ['proC1', 'proC2', 'proC3', 'proC4', 'proC5'];
}

export function totalStages() {
  return STAGES.length;
}

export function stageTitle(stage, langIndex) {
  if (stage.challenge && /×/.test(stage.challenge)) return stage.challenge;
  const breed = breedOf.get(stage.species);
  const name = breed ? (langIndex === 0 ? breed.nameJa : breed.nameEn) : stage.species;
  return `${name} · ${stage.challenge || ''}`.trim();
}

export { CONFIG };
