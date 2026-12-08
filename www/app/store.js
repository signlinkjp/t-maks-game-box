/* Box storage: settings, records, entitlement, last game.
 * The bridge in each game writes the same records key, so the lobby reads what
 * the games (or the bridge on their behalf) recorded. */

export const KEYS = {
  settings: 'tgb.settings.v1',
  records: 'tgb.records.v1',
  entitlement: 'tgb.entitlement.v1',
  lastGame: 'tgb.lastGame.v1'
};

export const TEXT_SIZES = ['standard', 'large', 'xlarge'];

const DEFAULT_SETTINGS = () => ({
  language: '',
  sound: true,
  bgm: true,
  vibration: true,
  textSize: 'standard',
  testMode: false
});

function read(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed == null ? fallback : parsed;
  } catch (error) {
    return fallback;
  }
}

function write(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    return false;
  }
}

export function detectLocale(locales, fallback) {
  const tags = [navigator.language, ...(navigator.languages || [])].filter(Boolean).map((t) => t.toLowerCase());
  for (const tag of tags) {
    if (locales.includes(tag)) return tag;
    if (tag.startsWith('zh-hant') || tag.startsWith('zh-tw') || tag.startsWith('zh-hk')) return 'zh-Hant';
    if (tag.startsWith('zh')) return 'zh-Hans';
    const base = tag.split('-')[0];
    if (locales.includes(base)) return base;
    if (base === 'in') return 'id';
  }
  return fallback;
}

export function loadSettings(locales, fallback) {
  const saved = read(KEYS.settings, {});
  const settings = { ...DEFAULT_SETTINGS(), ...saved };
  if (!locales.includes(settings.language)) settings.language = detectLocale(locales, fallback);
  if (!TEXT_SIZES.includes(settings.textSize)) settings.textSize = 'standard';
  for (const flag of ['sound', 'bgm', 'vibration', 'testMode']) settings[flag] = Boolean(settings[flag]);
  return settings;
}

export function saveSettings(settings) {
  return write(KEYS.settings, settings);
}

export function emptyRecords() {
  return { version: 1, games: {}, days: {}, stamps: {} };
}

export function loadRecords() {
  const data = read(KEYS.records, null);
  if (!data || typeof data !== 'object') return emptyRecords();
  return {
    version: 1,
    games: data.games || {},
    days: data.days || {},
    stamps: data.stamps || {},
    lastGame: data.lastGame || null,
    lastAt: data.lastAt || 0
  };
}

export function saveRecords(records) {
  return write(KEYS.records, records);
}

export function loadEntitlement() {
  const data = read(KEYS.entitlement, {});
  return { unlocked: Boolean(data.unlocked), source: data.source || 'none', at: data.at || 0, productId: data.productId || '' };
}

export function saveEntitlement(entitlement) {
  return write(KEYS.entitlement, entitlement);
}

export function todayKey(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

/** Longest run of consecutive days ending today or yesterday. */
export function streakDays(days) {
  const keys = Object.keys(days || {}).sort();
  if (!keys.length) return 0;
  const dayMs = 24 * 60 * 60 * 1000;
  const startOf = (key) => {
    const [y, m, d] = key.split('-').map(Number);
    return Date.UTC(y, m - 1, d);
  };
  const today = startOf(todayKey());
  const last = startOf(keys[keys.length - 1]);
  if (today - last > dayMs) return 0;
  let streak = 1;
  for (let i = keys.length - 1; i > 0; i -= 1) {
    if (startOf(keys[i]) - startOf(keys[i - 1]) === dayMs) streak += 1;
    else break;
  }
  return streak;
}

export function recordsSummary(records, catalog) {
  const games = records.games || {};
  const played = Object.keys(games).filter((id) => (games[id].launches || 0) > 0);
  const totalMs = Object.values(games).reduce((sum, entry) => sum + (entry.ms || 0), 0);
  const launches = Object.values(games).reduce((sum, entry) => sum + (entry.launches || 0), 0);
  const clears = Object.values(games).reduce((sum, entry) => sum + (entry.clears || 0), 0);
  const today = records.days && records.days[todayKey()] ? records.days[todayKey()].length : 0;
  // The collector stamp counts what can actually be played now, not the titles
  // still announced for a later update (those can never be played today).
  const allGames = catalog.games.filter((game) => (game.status || 'playable') === 'playable').length;
  const puzzlePlayed = played.filter((id) => {
    const game = catalog.games.find((g) => g.id === id);
    return game && game.genre.includes('puzzle');
  }).length;
  const stamps = [
    { id: 'first', nameKey: 'stamp.firstName', descKey: 'stamp.firstDesc', done: played.length >= 1, progress: `${Math.min(played.length, 1)}/1` },
    { id: 'tourist', nameKey: 'stamp.touristName', descKey: 'stamp.touristDesc', done: played.length >= 5, progress: `${Math.min(played.length, 5)}/5` },
    { id: 'puzzle', nameKey: 'stamp.puzzleName', descKey: 'stamp.puzzleDesc', done: puzzlePlayed >= 3, progress: `${Math.min(puzzlePlayed, 3)}/3` },
    { id: 'streak', nameKey: 'stamp.streakName', descKey: 'stamp.streakDesc', done: streakDays(records.days) >= 3, progress: `${Math.min(streakDays(records.days), 3)}/3` },
    { id: 'collector', nameKey: 'stamp.collectorName', descKey: 'stamp.collectorDesc', done: played.length >= allGames, progress: `${played.length}/${allGames}` }
  ];
  return { played, totalMs, launches, clears, today, stamps, streak: streakDays(records.days), playedCount: played.length };
}

export function formatDuration(ms) {
  const minutes = Math.floor((ms || 0) / 60000);
  if (minutes < 1) return '0m';
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hours) return `${rest}m`;
  return rest ? `${hours}h ${rest}m` : `${hours}h`;
}
