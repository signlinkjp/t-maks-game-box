// ELEVEN GAME — the rules of the game, as plain values.
//
// This is the Android port's copy of Sources/ElevenGame/GameJudge.swift and
// TurnPresentation.swift: the modes, the alternating language, the 4／7 readings,
// the whole-word judgement, the ring, the Pro gate and the resume rule. Nothing
// here touches the screen, so every rule can be tested with `node --test`.
//
// The words themselves (all twelve languages) and the number-word table live in
// i18n.js, generated from the iOS sources by tools/extract-copy.py.

import { DATA } from './i18n.js';

export const LANGUAGES = DATA.languages;
export const ENTRIES = DATA.entries;

const byId = new Map(LANGUAGES.map((language) => [language.id, language]));

export function language(id) {
  return byId.get(id) ?? byId.get('english');
}

export function languageTitle(id) {
  return language(id).title;
}

export function copyFor(id) {
  return DATA.copy[id] ?? DATA.copy.english;
}

export const MODES = ['countUp', 'countDown', 'random'];

/** The opening number of a run. Random mode draws its own (see `RandomTargetPicker`). */
export function openingNumber(mode) {
  if (mode === 'countUp') return 1;
  if (mode === 'countDown') return 11;
  return null;
}

export const RANDOM_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

/** 1…11 but never the number just asked (「同じ数字が2回続けて出ない」). */
export function randomNext(after, random = Math.random) {
  const pool = RANDOM_NUMBERS.filter((n) => n !== after);
  const source = after == null || !RANDOM_NUMBERS.includes(after) ? RANDOM_NUMBERS : pool;
  return source[Math.floor(random() * source.length)];
}

export function nextNumber(mode, current, random = Math.random) {
  if (mode === 'countUp') return current === 11 ? 1 : current + 1;
  if (mode === 'countDown') return current === 1 ? 11 : current - 1;
  return randomNext(current, random);
}

// ---------------------------------------------------------------------------
// Judging — only evidence of a whole spoken word (or of this turn's own numeral)
// may decide a turn.

/** Build 25: iOS writes a spoken テン as `.` or `、`; both name only English ten. */
export function isTenPunctuation(value) {
  const trimmed = String(value).trim();
  return trimmed === '.' || trimmed === '、';
}

function normalize(value) {
  if (isTenPunctuation(value)) return 'テン';
  return String(value)
    .toLowerCase()
    .replace(/^[\s\p{P}\p{S}]+|[\s\p{P}\p{S}]+$/gu, '');
}

/** し／シ／しち／シチ are never the Japanese answer for 4 and 7 (よん／なな). */
export function isExcludedJapaneseReading(text) {
  const value = normalize(text);
  return ['し', 'シ', 'しち', 'シチ'].some((form) => normalize(form) === value);
}

/** A numeral (Arabic, full-width, or a kanji numeral) as a number, else null. */
export function numericOnlyValue(text) {
  const value = normalize(text);
  if (/^[0-9０-９]+$/.test(value)) {
    const half = value.replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0));
    return Number(half);
  }
  const kanji = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10, 十一: 11 };
  return Object.prototype.hasOwnProperty.call(kanji, value) ? kanji[value] : null;
}

/** The whole-word matches of one transcript, inside the languages this turn allows. */
export function matchesOf(text, allowedLanguages) {
  const value = normalize(text);
  if (!value) return [];
  return ENTRIES.filter((entry) => allowedLanguages.includes(entry.language)
    && entry.forms.some((form) => normalize(form) === value));
}

export function expectedDescription(number, expectedLanguage, allowedLanguages = ['japanese', 'english']) {
  return ENTRIES
    .filter((entry) => entry.value === number)
    .filter((entry) => (expectedLanguage ? entry.language === expectedLanguage : allowedLanguages.includes(entry.language)))
    .map((entry) => entry.display)
    .join(' / ');
}

const GLYPHS = /^[0-9０-９一二三四五六七八九十〇零]+$/;

/**
 * The verdict on one transcript, exactly as `GameJudge.judge` reads it.
 * Returns { kind: 'correct', language } | { kind: 'wrong', expected, heard } |
 * { kind: 'uncertain', reason }.
 */
export function judgeTranscript(transcript, expectedNumber, expectedLanguage, allowedLanguages = ['japanese', 'english']) {
  const text = normalize(transcript);
  if (!text) return { kind: 'uncertain', reason: 'no-speech' };

  const matches = matchesOf(transcript, allowedLanguages);
  if (matches.length === 1) {
    const spoken = matches[0];
    if (spoken.value === expectedNumber && (expectedLanguage == null || spoken.language === expectedLanguage)) {
      return { kind: 'correct', language: spoken.language };
    }
    if (isTenPunctuation(transcript)) return { kind: 'uncertain', reason: 'one-word' };
    return {
      kind: 'wrong',
      expected: expectedDescription(expectedNumber, expectedLanguage, allowedLanguages),
      heard: String(transcript).trim()
    };
  }
  if (matches.length > 1) return { kind: 'uncertain', reason: 'ambiguous-language' };
  if (allowedLanguages.includes('japanese') && isExcludedJapaneseReading(transcript)) {
    return {
      kind: 'wrong',
      expected: expectedDescription(expectedNumber, expectedLanguage, allowedLanguages),
      heard: String(transcript).trim()
    };
  }
  if (GLYPHS.test(text)) return { kind: 'uncertain', reason: 'numeral-only' };
  return { kind: 'uncertain', reason: 'one-word' };
}

/**
 * A bare numeral that IS this turn's number is credited (Build 24 tempo rescue),
 * except where a Chinese-script language's numeral rule already covers it — that
 * rule reads the numeral as the word itself, in the turn's own language.
 */
export function judge(transcripts, expectedNumber, primary, expectedLanguage) {
  const allowed = ['english', primary].filter((value, index, all) => all.indexOf(value) === index);
  const decided = judgeTranscripts(transcripts, expectedNumber, primary, expectedLanguage, allowed);
  if (decided.kind !== 'uncertain') return decided;

  const texts = transcripts.map((item) => (typeof item === 'string' ? item : item.text));
  const numeric = texts.map(numericOnlyValue);
  if (!texts.length || numeric.some((value) => value == null)) return decided;
  if (texts.some(isExcludedJapaneseReading)) return decided;
  if (!numeric.every((value) => value === expectedNumber)) return decided;

  if (language(primary).chineseScript) {
    const applies = expectedLanguage == null || expectedLanguage === primary;
    if (applies) return { kind: 'correct', language: primary };
  }
  return { kind: 'correct', language: expectedLanguage ?? 'japanese' };
}

function judgeTranscripts(transcripts, expectedNumber, primary, expectedLanguage, allowed) {
  const usable = transcripts
    .map((item) => (typeof item === 'string' ? { text: item } : item))
    .filter((item) => item.text != null && item.text !== '');
  if (!usable.length) return { kind: 'uncertain', reason: 'no-speech' };

  let correct = null;
  let wrong = null;
  let uncertain = null;
  for (const item of usable) {
    const verdict = judgeTranscript(item.text, expectedNumber, expectedLanguage, allowed);
    if (verdict.kind === 'correct') {
      if (correct && correct.language !== verdict.language) {
        return { kind: 'uncertain', reason: 'conflicting-language' };
      }
      correct = verdict;
    } else if (verdict.kind === 'wrong') {
      wrong = wrong ?? verdict;
    } else {
      uncertain = uncertain ?? verdict;
    }
  }
  return correct ?? wrong ?? uncertain ?? { kind: 'uncertain', reason: 'no-speech' };
}

// ---------------------------------------------------------------------------
// A run

export class GameSession {
  constructor(mode = 'countUp', primary = 'japanese', opening = null) {
    this.mode = mode;
    this.primary = primary;
    this.opening = opening ?? openingNumber(mode) ?? randomNext(null);
    this.number = this.opening;
    this.expectedLanguage = null;
    this.lastSpokenLanguage = null;
    this.isOver = false;
    this.status = initialStatus(mode, primary);
  }

  get hasProgress() {
    return resumeHasProgress(this.number, this.expectedLanguage, this.mode, this.opening);
  }

  apply(judgment) {
    if (this.isOver) return;
    if (judgment.kind === 'correct') {
      this.lastSpokenLanguage = judgment.language;
      this.expectedLanguage = judgment.language === this.primary ? 'english' : this.primary;
      this.number = nextNumber(this.mode, this.number);
      this.status = `正解。次は ${this.number} を${languageTitle(this.expectedLanguage)}でどうぞ`;
      return;
    }
    if (judgment.kind === 'wrong') {
      this.status = `不正解：${judgment.heard}（正解：${judgment.expected}）`;
      this.isOver = true;
      return;
    }
    this.status = `再発声してください：${reasonText(judgment.reason)}`;
  }

  /** The ring ran out: the turn is lost like a miss, and it names the word. */
  expire() {
    if (this.isOver) return;
    this.isOver = true;
    this.status = `時間切れ！次は「${expectedDescription(this.number, this.expectedLanguage)}」でした`;
  }

  /** 続きから: the number stays, only the loss is undone. */
  resume() {
    this.isOver = false;
    this.status = resumeStatus(this.number, this.expectedLanguage, this.mode);
  }

  reset() {
    const fresh = new GameSession(this.mode, this.primary);
    Object.assign(this, fresh);
  }
}

export function initialStatus(mode, primary) {
  if (mode === 'countDown') {
    return primary === 'japanese'
      ? '最初の11は「じゅういち」または「イレブン / eleven」'
      : `最初の11：${languageTitle(primary)}または English でどうぞ`;
  }
  if (mode === 'random') {
    return primary === 'japanese'
      ? 'ランダム出題：出た数字を「いち」または「ワン / one」でどうぞ'
      : `ランダム出題：${languageTitle(primary)}または English でどうぞ`;
  }
  return primary === 'japanese'
    ? '最初の1は「いち」または「ワン / one」'
    : `最初の1：${languageTitle(primary)}または English でどうぞ`;
}

export function reasonText(reason) {
  switch (reason) {
    case 'no-speech': return '音声を認識できませんでした';
    case 'ambiguous-language': return '発声言語を一意に判別できません';
    case 'numeral-only': return '数字表記だけでは発声語を判定できません';
    case 'conflicting-language': return '発声言語を一意に判別できません';
    default: return '数字の言葉を1語だけ発声してください';
  }
}

/** 続きから has nothing to continue until the run has left its opening number. */
export function resumeHasProgress(number, expectedLanguage, mode, opening) {
  if (expectedLanguage != null) return true;
  const first = opening ?? openingNumber(mode);
  if (first == null) return false;
  return number !== first;
}

export function resumeStatus(number, expectedLanguage, mode) {
  if (!expectedLanguage) {
    if (mode === 'random') {
      return `続きから：${number} を「${expectedDescription(number, null)}」でどうぞ`;
    }
    return mode === 'countUp'
      ? '続きから：1 を「いち」または「ワン / one」でどうぞ'
      : '続きから：11 を「じゅういち」または「イレブン / eleven」でどうぞ';
  }
  return `続きから：${number} を${languageTitle(expectedLanguage)}でどうぞ`;
}

// ---------------------------------------------------------------------------
// The ring

export const DIFFICULTIES = [
  { id: 'threeSeconds', seconds: 3.0 },
  { id: 'twoSeconds', seconds: 2.0 },
  { id: 'onePointFiveSeconds', seconds: 1.5 },
  { id: 'oneSecond', seconds: 1.0 }
];

export const STANDARD_DIFFICULTY = 'threeSeconds';

export function difficultySeconds(id) {
  const found = DIFFICULTIES.find((item) => item.id === id);
  return found ? found.seconds : 3.0;
}

/** 50 % and more is calm, 20 %…50 % a warning, under 20 % critical. */
export function ringPhase(progress) {
  if (progress >= 0.5) return 'calm';
  if (progress >= 0.2) return 'warning';
  return 'critical';
}

/** Build 30/32: one turn's clock, arithmetic only — the whole turn is charged. */
export class TurnCountdown {
  constructor(difficulty = STANDARD_DIFFICULTY) {
    this.difficulty = difficulty;
    this.total = difficultySeconds(difficulty);
    this.counted = 0;
    this.runningSince = null;
  }

  get hasStarted() {
    return this.runningSince != null || this.counted > 0;
  }

  get isRunning() {
    return this.runningSince != null;
  }

  begin(at) {
    this.counted = 0;
    this.runningSince = Number.isFinite(at) ? at : null;
  }

  resume(at) {
    if (this.runningSince != null || !Number.isFinite(at)) return;
    if (this.remaining(at) <= 0) return;
    this.runningSince = at;
  }

  pause(at) {
    if (this.runningSince == null) return;
    this.counted += Math.max(0, at - this.runningSince);
    this.runningSince = null;
  }

  reset() {
    this.counted = 0;
    this.runningSince = null;
  }

  elapsed(at) {
    const running = this.runningSince == null ? 0 : Math.max(0, at - this.runningSince);
    return Math.min(this.total, this.counted + running);
  }

  remaining(at) {
    return Math.max(0, this.total - this.elapsed(at));
  }

  progress(at) {
    if (!(this.total > 0)) return 0;
    return Math.min(1, Math.max(0, this.remaining(at) / this.total));
  }

  isExpired(at) {
    return this.hasStarted && this.remaining(at) <= 0;
  }
}

// ---------------------------------------------------------------------------
// Copies of the sentences the screen writes

export function secondsLabel(seconds, unit) {
  const number = Number.isInteger(seconds) ? String(seconds) : seconds.toFixed(1);
  return number + unit;
}

export function timerTitle(copy, id) {
  return secondsLabel(difficultySeconds(id), copy.secondsUnit);
}

export function timerCaption(copy, id) {
  switch (id) {
    case 'threeSeconds': return copy.relaxed;
    case 'twoSeconds': return copy.rhythmic;
    case 'onePointFiveSeconds': return copy.highSpeed;
    default: return copy.maxChallenge;
  }
}

export function remainingText(copy, seconds) {
  return copy.remainingFormat.replace('%.1f', seconds.toFixed(1));
}

export function instructionText(copy, primary, expectedLanguage) {
  if (expectedLanguage) return copy.instructionFormat.replace('%@', languageTitle(expectedLanguage));
  return copy.instructionStart.replace('%@', languageTitle(primary));
}

export function modeTitle(copy, mode) {
  if (mode === 'countDown') return copy.down;
  if (mode === 'random') return copy.randomMode;
  return copy.up;
}

export function ruleSubtitle(copy, mode) {
  if (mode === 'countDown') return copy.rulesSubtitleDown;
  if (mode === 'random') return copy.rulesSubtitleRandom;
  return copy.rulesSubtitle;
}

/** The nine sections of the rules sheet; ① and ② follow the mode, ③ owns the colours. */
export function ruleSections(copy, mode) {
  let basic = copy.ruleBasic;
  let first = copy.ruleFirst;
  if (mode === 'countDown') {
    basic = copy.ruleBasicDown;
    first = copy.ruleFirstDown;
  } else if (mode === 'random') {
    basic = copy.ruleBasicRandom;
    first = copy.ruleFirstRandom;
  }
  const bodies = [basic, first, copy.ruleColours, copy.ruleTempo, copy.ruleHints,
    copy.ruleSound, copy.rulePro, copy.ruleLanguage, copy.ruleRandom];
  return copy.ruleHeadings.map((heading, index) => ({
    heading,
    lines: bodies[index],
    showsColorGuide: index === 2
  }));
}

export function verdictText(copy, verdict) {
  if (!verdict) return null;
  if (verdict.kind === 'correct') {
    const expected = verdict.expected ?? copy.language;
    return copy.correctFormat
      .replace('{n}', String(verdict.number))
      .replace('{l}', languageTitle(expected));
  }
  if (verdict.kind === 'wrong') {
    return copy.wrongFormat.replace('{w}', verdict.heard).replace('{e}', verdict.expected);
  }
  if (verdict.kind === 'expired') return copy.expiredFormat.replace('{e}', verdict.expected);
  return copy.uncertainGuide;
}

export function guideText(copy, number, expectedLanguage, isOver) {
  if (isOver) return copy.gameOver;
  return `${copy.nextNumber}: ${number} · ${expectedLanguage ? languageTitle(expectedLanguage) : copy.instructionStart}`;
}

export function shareText(copy, mode, cleared, primary) {
  return copy.shareMessageFormat
    .replace('{n}', String(cleared))
    .replace('{m}', modeTitle(copy, mode))
    .replace('{l}', languageTitle(primary))
    + '\n' + copy.shareHashtags;
}

export function resultText(copy, cleared) {
  return copy.resultFormat.replace('{n}', String(cleared));
}

// ---------------------------------------------------------------------------
// ELEVEN Pro: count-up in every language is free; the two extra modes are bought.

export const PRO_PRODUCT_ID = 'jp.signlink.ElevenGame.pro';

export function requiresPro(mode) {
  return mode !== 'countUp';
}

export function allows(mode, isPro) {
  return isPro || !requiresPro(mode);
}

/** What may actually be played: a stored Pro mode without Pro falls back to count-up. */
export function effectiveMode(stored, isPro) {
  return allows(stored, isPro) ? stored : 'countUp';
}

export function isLocked(mode, isPro) {
  return !allows(mode, isPro);
}

// ---------------------------------------------------------------------------

export const TEXT_SIZES = [
  { id: 'standard', scale: 1.0, numberScale: 1.0 },
  { id: 'large', scale: 1.12, numberScale: 1.10 },
  { id: 'extraLarge', scale: 1.35, numberScale: 1.22 }
];

export function textSize(id) {
  return TEXT_SIZES.find((size) => size.id === id) ?? TEXT_SIZES[0];
}

export const TEXT_SIZE_LABELS = {
  japanese: { standard: '標準', large: '大', extraLarge: '特大' },
  english: { standard: 'Standard', large: 'Large', extraLarge: 'Extra large' },
  korean: { standard: '표준', large: '크게', extraLarge: '아주 크게' },
  thai: { standard: 'มาตรฐาน', large: 'ใหญ่', extraLarge: 'ใหญ่พิเศษ' },
  spanish: { standard: 'Estándar', large: 'Grande', extraLarge: 'Muy grande' },
  french: { standard: 'Standard', large: 'Grande', extraLarge: 'Très grande' },
  german: { standard: 'Standard', large: 'Groß', extraLarge: 'Sehr groß' },
  hindi: { standard: 'मानक', large: 'बड़ा', extraLarge: 'बहुत बड़ा' },
  portuguese: { standard: 'Padrão', large: 'Grande', extraLarge: 'Muito grande' },
  traditionalChinese: { standard: '標準', large: '大', extraLarge: '特大' },
  cantonese: { standard: '標準', large: '大', extraLarge: '特大' },
  simplifiedChinese: { standard: '标准', large: '大', extraLarge: '特大' }
};

export const TEXT_SIZE_TITLES = {
  japanese: '文字サイズ',
  english: 'Text size',
  korean: '글자 크기',
  thai: 'ขนาดตัวอักษร',
  spanish: 'Tamaño del texto',
  french: 'Taille du texte',
  german: 'Textgröße',
  hindi: 'अक्षर का आकार',
  portuguese: 'Tamanho do texto',
  traditionalChinese: '文字大小',
  cantonese: '文字大細',
  simplifiedChinese: '文字大小'
};

export const HINT_MODE_TITLES = { japanese: ['ヒントあり', 'ヒントなし'] };

/** v1.2.0 — the app opens in the device's own language, English otherwise. */
export function languageForDevice(preferred) {
  for (const identifier of preferred ?? []) {
    const found = languageMatching(identifier);
    if (found) return found;
  }
  return 'english';
}

export function languageMatching(identifier) {
  const lowered = String(identifier).toLowerCase().replace(/_/g, '-');
  if (lowered.startsWith('yue')) return 'cantonese';
  if (lowered.startsWith('zh')) {
    if (lowered.includes('-hk') || lowered.includes('-mo')) return 'cantonese';
    if (lowered.includes('hant') || lowered.includes('-tw')) return 'traditionalChinese';
    return 'simplifiedChinese';
  }
  const table = { ja: 'japanese', en: 'english', ko: 'korean', th: 'thai', es: 'spanish',
    fr: 'french', de: 'german', hi: 'hindi', pt: 'portuguese' };
  return table[lowered.slice(0, 2)] ?? null;
}

/** The locale a web recogniser opens with for this turn (Build 39/40 rule). */
export function recognizerLocale(primary, expectedLanguage) {
  if (expectedLanguage) return language(expectedLanguage).locale;
  return language(primary).locale;
}

export const PRIVACY_POLICY_URL = 'https://eleven-game-fresh-support.tmak-83.chatgpt.site/privacy';
export const OPENING_MS = 1500;
export const NEXT_TURN_DELAY_MS = 250;
