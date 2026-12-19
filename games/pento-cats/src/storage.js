/** Local, private storage. Nothing leaves the device. */
import { CONFIG } from './config.js';

export const DEFAULTS = Object.freeze({
  version: 3,
  pro: false,
  seenOpening: false,
  clears: {},
  boards: {},
  solutions: {},
  park: {},
  records: {},
  last: null,
  /* 1.0.2: cats that came to the park before the EXPERT rule.  Written once when
     an older save is first opened; a save made by 1.0.2 starts empty. */
  parkLegacy: [],
  quiz: { answered: 0, correct: 0 },
  stats: { plays: 0, clears: 0, pieces: 0 },
  settings: {
    lang: 0,
    size: 0,
    lift: 1,
    snap: 1,
    bgm: false,
    sfx: true,
    vibration: true,
    motion: false,
  },
});

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function rawStorage() {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function load() {
  const store = rawStorage();
  const fresh = clone(DEFAULTS);
  if (!store) return fresh;
  try {
    const raw = store.getItem(CONFIG.storageKey);
    if (!raw) return fresh;
    const parsed = JSON.parse(raw);
    /* A save written before 1.0.2 has no parkLegacy: null tells progress.js to
       fill it once from the cats already cleared. */
    const oldSave = parsed.parkLegacy === undefined && !(Number(parsed.version) >= 3);
    return {
      ...fresh,
      ...parsed,
      clears: { ...(parsed.clears || {}) },
      boards: { ...(parsed.boards || {}) },
      solutions: { ...(parsed.solutions || {}) },
      park: { ...(parsed.park || {}) },
      records: { ...(parsed.records || {}) },
      parkLegacy: Array.isArray(parsed.parkLegacy) ? parsed.parkLegacy : (oldSave ? null : []),
      quiz: { ...fresh.quiz, ...(parsed.quiz || {}) },
      stats: { ...fresh.stats, ...(parsed.stats || {}) },
      settings: { ...fresh.settings, ...(parsed.settings || {}) },
    };
  } catch {
    return fresh;
  }
}

export function save(state) {
  const store = rawStorage();
  if (!store) return false;
  try {
    store.setItem(CONFIG.storageKey, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clear() {
  const store = rawStorage();
  try {
    store && store.removeItem(CONFIG.storageKey);
  } catch {
    /* ignore */
  }
}
