/* CODE DUEL — screens, flow and sound.
   Game rules live in engine.js, all visible text in i18n.js, the store bridge
   in pro.js. */

import { LEVELS, DIGITS, gameSpec, evaluateGuess, randomCode, chooseCpuGuess, chooseCpuHack } from './engine.js';
import { LANGUAGES, DEFAULT_LANGUAGE, detectLanguage, isSupported, t, term, resultText, resultParts, RESULT_SEPARATOR } from './i18n.js';
import * as Pro from './pro.js';
import * as Online from './online.js';
import * as Stats from './stats.js';
import { onlineConfig } from './online-config.js';

const APP_VERSION = '1.2.2';

const STORE = {
  language: 'codeDuel.language',
  sound: 'codeDuel.sound',
  haptics: 'codeDuel.haptics',
  speed: 'codeDuel.speed',
  record: 'codeDuel.record',
  onboarded: 'codeDuel.onboarded',
  /* 1.2.0: the player's own text size (std / large / xl). */
  textSize: 'codeDuel.textSize',
  /* The one online setting that is this phone's alone: muting the other
     side's stamps. It is kept across rooms. */
  onlineMuted: 'codeDuel.onlineMuted',
};

/* One place for every wait in a CPU turn. "fast" is the launch default:
   a full exchange lands in about 1.2 s instead of 2.75 s. */
const SPEEDS = {
  fast: { toCpu: 180, think: 320, reveal: 780, double: 520, pass: 120 },
  normal: { toCpu: 420, think: 700, reveal: 1300, double: 1000, pass: 280 },
  slow: { toCpu: 650, think: 1050, reveal: 1800, double: 1450, pass: 420 },
};
const DEFAULT_SPEED = 'fast';
const SPEED_IDS = Object.keys(SPEEDS);

const app = document.querySelector('#app');
const toastEl = document.querySelector('#toast');

function read(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* private mode: keep playing without persistence */
  }
}

const savedSpeed = read(STORE.speed);
const emptyMemo = (symbols = DIGITS) => Object.fromEntries(symbols.map((d) => [d, 0]));
const savedLanguage = read(STORE.language);
/* 1.2.0: three text sizes, applied to every screen through one CSS multiplier. */
const TEXT_SIZES = ['std', 'large', 'xl'];
const TEXT_SIZE_KEYS = { std: 'textSizeStandard', large: 'textSizeLarge', xl: 'textSizeXl' };
const savedTextSize = read(STORE.textSize);
/* The board a CPU duel opens on: three places, the 1.0.0 quick board. */
const START_SPEC = gameSpec({ length: 3 });
const state = {
  screen: 'home',
  previousScreen: 'home',
  onboarded: read(STORE.onboarded) === '1',
  language: isSupported(savedLanguage) ? savedLanguage : detectLanguage(navigator.language),
  sound: read(STORE.sound) !== 'off',
  haptics: read(STORE.haptics) !== 'off',
  speed: SPEED_IDS.includes(savedSpeed) ? savedSpeed : DEFAULT_SPEED,
  textSize: TEXT_SIZES.includes(savedTextSize) ? savedTextSize : 'std',
  /* The CPU duel is chosen by digit count. Free plays 3, 5 and 7 (the 1.0.0
     boards); PRO opens 4 and 6, so all five counts are selectable. */
  length: 3,
  level: 'regular',
  /* PRO: the entitlement is the store's answer; the two options are what the
     player picked. Both are frozen into state.spec when a match starts. */
  entitled: Pro.initialEntitlement(),
  options: { duplicates: false, hex: false },
  spec: START_SPEC,
  pro: { mode: Pro.mode(), busy: false, price: '', message: '', diag: '', loaded: false, returnTo: 'home' },
  secretInput: [],
  guessInput: [],
  playerSecret: [],
  cpuSecret: [],
  playerLocks: [],
  cpuLocks: [],
  playerHacks: START_SPEC.hacks,
  cpuHacks: START_SPEC.hacks,
  history: [],
  winner: null,
  startedAt: 0,
  current: 'player',
  playerDouble: false,
  cpuDouble: false,
  capacity: 1,
  made: 0,
  turn: 1,
  hackChoice: null,
  hackPick: { position: 0, digit: '0' },
  thinking: false,
  message: '',
  memo: emptyMemo(),
  memoOpen: true,
  /* World online duel. The CPU game above never reads any of this; the online
     screens keep their own match object and their own room. */
  online: {
    view: 'lobby',
    mode: 'friend',
    demo: false,
    configured: onlineConfig().configured,
    code: '',
    role: 'host',
    spec: Online.onlineSpec({ length: 3 }),
    length: 3,
    duplicates: false,
    hex: false,
    /* The friend-room clock the host picks (0 = no limit, the default). A
       quick match ignores it and takes the clock its board gets. */
    turnSeconds: Online.DEFAULT_TURN_SECONDS,
    /* The other side's stamps are hidden and silent while this is on. */
    muted: read(STORE.onlineMuted) === '1',
    match: null,
    session: null,
    transport: null,
    client: null,
    topic: '',
    members: [],
    opponentHere: false,
    state: 'idle',
    message: '',
    error: '',
    busy: false,
    receivedStamp: null,
    lastSeconds: -1,
    lostSecret: false,
    started: false,
    paired: false,
    typing: '',
    presenceMeta: null,
    /* What the player is told about the wire: 'idle' | 'connecting' |
       'online' | 'reconnecting' | 'failed'. It used to be invisible, so a
       socket that never joined looked exactly like a quiet lobby. */
    link: 'idle',
    linkDetail: '',
    /* Pair channels that came up empty (a stale presence entry), skipped when
       the next invite goes out. */
    tried: [],
    watched: 0,
    hint: '',
    pairTarget: '',
    /* What the socket itself is doing: the project the build points at, whether
       the page can reach it over HTTP, and whether a page reload was already
       spent on a socket that never opened. */
    host: '',
    net: '',
    revived: false,
  },
};

const lang = () => (isSupported(state.language) ? state.language : DEFAULT_LANGUAGE);
const txt = (key, vars) => t(lang(), key, vars);
const word = (key) => term(lang(), key);
/* Only the store's own words reach this, and they can carry anything. */
const esc = (value) =>
  String(value == null ? '' : value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rule = () => state.spec;
const alphabet = () => state.spec.alphabet;
const wait = (key) => (SPEEDS[state.speed] || SPEEDS[DEFAULT_SPEED])[key];

/* The rules a new match would use right now. A running match keeps the spec it
   started with, so a PRO switch or a purchase in the settings sheet can never
   rewrite a duel halfway through. PRO options only count while entitled. */
function buildSpec() {
  return gameSpec({
    length: state.length,
    duplicates: state.entitled && state.options.duplicates,
    symbolSet: state.entitled && state.options.hex ? 'hex' : 'decimal',
  });
}

function syncSpec() {
  state.spec = buildSpec();
  state.playerHacks = state.spec.hacks;
  state.cpuHacks = state.spec.hacks;
  state.memo = emptyMemo(state.spec.alphabet);
  return state.spec;
}

function applyEntitlement(entitled) {
  state.entitled = entitled;
  if (!entitled) {
    state.options = { duplicates: false, hex: false };
    /* A PRO-only board or opponent cannot stay selected once PRO is gone. */
    if (!Pro.canUseLength(false, state.length)) state.length = 3;
    if (!Pro.canUseLevel(false, state.level)) state.level = 'regular';
    state.online.duplicates = false;
    state.online.hex = false;
    if (!Pro.canUseLength(false, state.online.length)) state.online.length = 3;
  }
  if (state.screen !== 'battle') syncSpec();
}

/* ---------- one timer slot, pausable for the settings screen ---------- */

let timerId = null;
let pending = null;

function after(ms, fn) {
  clearTimeout(timerId);
  pending = { fn, due: Date.now() + ms, left: ms };
  timerId = setTimeout(fire, ms);
}

function fire() {
  timerId = null;
  const fn = pending && pending.fn;
  pending = null;
  if (fn) fn();
}

function pauseClock() {
  if (!pending || timerId === null) return;
  clearTimeout(timerId);
  timerId = null;
  pending.left = Math.max(0, pending.due - Date.now());
}

function resumeClock() {
  if (!pending || timerId !== null) return;
  const { fn, left } = pending;
  pending = { fn, due: Date.now() + left, left };
  timerId = setTimeout(fire, left);
}

function cancelClock() {
  clearTimeout(timerId);
  timerId = null;
  pending = null;
}

/* ---------- the duel log keeps the player's place ----------
   Moves run down each column from #1 at the top to the newest at the bottom, so
   the log follows the newest move the way a chat does: a new card scrolls the
   box to the bottom, and a plain render while the box is already down there
   leaves it there. Scrolling up to re-read the earlier moves is not undone —
   the next render (a keypad tap, the CPU's turn) leaves the log exactly where
   the player left it, and the newest card comes back into view only once they
   scroll back down to it. */

const LOG_FOLLOW_SLACK = 24;

let logScrollTop = 0;
let logFollow = true;

/* “At the bottom” means at the newest card, give or take the last few pixels a
   momentum scroll settles short by. */
function logNearBottom(body) {
  return body.scrollHeight - body.scrollTop - body.clientHeight <= LOG_FOLLOW_SLACK;
}

/* The result screen's log is a record of a finished duel, not the log the
   player is guessing in: it must never hand its scroll position to the next
   match's log. */
const isLiveLog = (body) => Boolean(body) && body.dataset?.log !== 'result';

function rememberLogScroll() {
  const body = app.querySelector('.log__body');
  if (!isLiveLog(body)) return;
  logScrollTop = body.scrollTop;
  logFollow = logNearBottom(body);
}

function applyLogScroll() {
  const body = app.querySelector('.log__body');
  if (!isLiveLog(body)) return;
  const bottom = Math.max(0, body.scrollHeight - body.clientHeight);
  const target = logFollow ? bottom : Math.min(logScrollTop, bottom);
  /* Only move the box when it really has to move: a scroll written every tick
     would fight a finger that is still dragging the list. */
  if (Math.abs(body.scrollTop - target) > 1) body.scrollTop = target;
  logScrollTop = body.scrollTop;
  logFollow = logNearBottom(body);
}

/* ---------- sound and haptics ---------- */

let audio = null;

function tone(freq = 440, dur = 0.06, type = 'sine', gain = 0.03, delay = 0) {
  if (!state.sound) return;
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    /* iOS keeps a context made without a gesture suspended; resume() can hand
       back a promise, and that promise must not float unhandled. */
    if (audio.state === 'suspended') {
      const resumed = audio.resume();
      if (resumed && typeof resumed.catch === 'function') resumed.catch(() => {});
    }
    const osc = audio.createOscillator();
    const amp = audio.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(0.0001, audio.currentTime + delay);
    amp.gain.exponentialRampToValueAtTime(gain, audio.currentTime + delay + 0.008);
    amp.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + delay + dur);
    osc.connect(amp);
    amp.connect(audio.destination);
    osc.start(audio.currentTime + delay);
    osc.stop(audio.currentTime + delay + dur + 0.02);
  } catch {
    /* audio unavailable: stay silent */
  }
}

function sound(kind) {
  switch (kind) {
    case 'hit':
      tone(650, 0.08, 'square');
      tone(880, 0.1, 'square', 0.02, 0.06);
      break;
    case 'near':
      tone(440, 0.07, 'triangle', 0.035);
      tone(560, 0.09, 'triangle', 0.03, 0.07);
      break;
    case 'miss':
      tone(190, 0.12, 'sawtooth');
      break;
    case 'hack':
      tone(620, 0.08);
      tone(920, 0.12, 'sine', 0.04, 0.08);
      break;
    case 'hackFail':
      tone(240, 0.1, 'square');
      tone(170, 0.15, 'square', 0.025, 0.08);
      break;
    case 'cracked':
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.2, 'triangle', 0.04, i * 0.09));
      break;
    case 'cpu':
      tone(300, 0.05, 'square', 0.025);
      tone(360, 0.05, 'square', 0.025, 0.06);
      break;
    /* The opening's lock gives way: a short rise, nothing more. */
    case 'unlock':
      tone(660, 0.12, 'triangle', 0.03);
      tone(990, 0.22, 'triangle', 0.035, 0.1);
      break;
    default:
      tone(520, 0.035);
  }
}

async function haptic(kind = 'light') {
  if (!state.haptics) return;
  try {
    const plugin = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Haptics;
    if (plugin && plugin.notification && (kind === 'success' || kind === 'error')) {
      return plugin.notification({ type: kind.toUpperCase() });
    }
    if (plugin && plugin.impact) {
      return plugin.impact({ style: kind === 'heavy' ? 'HEAVY' : kind === 'medium' ? 'MEDIUM' : 'LIGHT' });
    }
    if (navigator.vibrate) navigator.vibrate(kind === 'error' ? [40, 30, 40] : kind === 'heavy' ? [35, 25, 55] : 16);
  } catch {
    /* haptics unavailable */
  }
}

function feedback(kind) {
  sound(kind);
  const success = kind === 'cracked' || kind === 'hack';
  const failure = kind === 'hackFail' || kind === 'miss';
  haptic(success ? 'success' : failure ? 'error' : kind === 'hit' ? 'medium' : 'light');
}

function notify(message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add('show');
  clearTimeout(notify.handle);
  notify.handle = setTimeout(() => toastEl.classList.remove('show'), 1500);
}

/* ---------- record ---------- */

function readRecord() {
  try {
    return Stats.normalizeRecord(JSON.parse(read(STORE.record) || '{}'));
  } catch {
    return Stats.normalizeRecord({});
  }
}

/* Every finished CPU duel: the 1.0.0 totals keep their exact behaviour, and the
   level it was played at grows beside them (stats.js does the bookkeeping, so a
   record written by an older build still reads back). */
function saveRecord(winner) {
  const elapsed = Date.now() - state.startedAt;
  const record = Stats.recordMatch(readRecord(), { level: state.level, winner, elapsed });
  write(STORE.record, JSON.stringify(record));
}

function formatTime(ms) {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

/* ---------- game flow ---------- */

function resetGame() {
  Object.assign(state, {
    secretInput: [],
    guessInput: [],
    playerSecret: [],
    cpuSecret: [],
    playerLocks: [],
    cpuLocks: [],
    playerHacks: rule().hacks,
    cpuHacks: rule().hacks,
    history: [],
    winner: null,
    startedAt: 0,
    current: 'player',
    playerDouble: false,
    cpuDouble: false,
    capacity: 1,
    made: 0,
    turn: 1,
    hackChoice: null,
    thinking: false,
    message: '',
    memo: emptyMemo(alphabet()),
    memoOpen: true,
  });
  logScrollTop = 0;
  logFollow = true;
}

function startMatch() {
  cancelClock();
  state.spec = buildSpec();
  resetGame();
  state.screen = 'secret';
  render();
}

function lockSecret() {
  state.playerSecret = [...state.secretInput];
  state.cpuSecret = randomCode(rule());
  state.startedAt = Date.now();
  state.screen = 'battle';
  beginPlayer();
}

function beginPlayer() {
  state.current = 'player';
  state.capacity = state.playerDouble ? 2 : 1;
  state.playerDouble = false;
  state.made = 0;
  state.hackChoice = null;
  state.thinking = false;
  state.guessInput = [];
  state.message = state.capacity === 2 ? txt('twoGuesses') : '';
  render();
}

function endPlayerTurn() {
  passToCpu('toCpu');
}

function passToCpu(waitKey) {
  state.hackChoice = null;
  state.thinking = true;
  state.message = txt('waitingCpu');
  render();
  after(wait(waitKey), beginCpu);
}

function submitGuess() {
  if (state.current !== 'player' || state.hackChoice) return;
  const code = guessCode();
  if (!code) return;
  if (!rule().duplicates && new Set(code).size !== rule().length) {
    notify(txt(rule().symbolSet === 'hex' ? 'noDuplicateSymbol' : 'noDuplicate'));
    return;
  }
  const guess = [...code];
  const result = evaluateGuess(state.cpuSecret, guess);
  state.history.push({ side: 'player', move: state.turn, guess, result });
  state.turn++;
  state.made++;
  state.guessInput = [];
  state.message = resultText(lang(), result);
  if (result.isHomeRun) {
    finish('player');
    return;
  }
  feedback(result.isOut ? 'miss' : result.strikes ? 'hit' : 'near');
  if (state.made === 1 && state.playerHacks > 0) {
    state.hackChoice = 'banner';
    render();
    return;
  }
  if (state.made < state.capacity) {
    state.message = txt('twoGuesses');
    render();
    return;
  }
  endPlayerTurn();
}

function resolvePlayerHack(position, digit) {
  state.playerHacks--;
  const hits = state.cpuSecret[position] === digit;
  /* The card keeps what was declared — the place (0-based here, drawn 1-based)
     and the symbol — so a missed HACK can be read back afterwards. */
  const hack = { position, symbol: digit, hit: hits };
  if (hits) {
    if (!state.playerLocks.some((l) => l.position === position)) {
      state.playerLocks.push({ position, symbol: digit });
    }
    state.capacity = Math.max(state.capacity, 2);
    state.history.push({ side: 'player', move: state.turn - 1, special: txt('hackOk'), hack });
    feedback('hack');
    state.message = txt('hackOk');
  } else {
    state.cpuDouble = true;
    state.history.push({ side: 'player', move: state.turn - 1, special: txt('hackFail'), hack });
    feedback('hackFail');
    state.message = txt('hackFail');
  }
  state.hackChoice = null;
  if (state.made < state.capacity) render();
  else endPlayerTurn();
}

function cpuKnowledge() {
  return {
    rule: rule(),
    level: state.level,
    history: state.history
      .filter((x) => x.side === 'cpu' && x.guess)
      .map((x) => ({ guess: x.guess, result: x.result })),
    locks: state.cpuLocks,
  };
}

function beginCpu() {
  if (state.winner) return;
  state.current = 'cpu';
  state.capacity = state.cpuDouble ? 2 : 1;
  state.cpuDouble = false;
  state.made = 0;
  state.hackChoice = null;
  state.guessInput = [];
  state.thinking = true;
  state.message = txt('cpuThinking');
  render();
  after(wait('think'), cpuMove);
}

function cpuMove() {
  if (state.current !== 'cpu' || state.winner) return;
  const knowledge = cpuKnowledge();
  const guess = chooseCpuGuess(knowledge);
  const result = evaluateGuess(state.playerSecret, guess);
  state.history.push({ side: 'cpu', move: state.turn, guess, result });
  state.turn++;
  state.made++;
  state.thinking = false;
  state.message = `${txt('cpu')} ${guess.join(' ')} — ${resultText(lang(), result)}`;
  if (result.isHomeRun) {
    render();
    after(wait('double'), () => finish('cpu'));
    return;
  }
  feedback(result.isOut ? 'miss' : result.strikes ? 'hit' : 'near');
  if (state.made === 1 && state.cpuHacks > 0) {
    const decision = chooseCpuHack({ ...knowledge, hacksRemaining: state.cpuHacks, guessesMadeThisTurn: 1 });
    if (decision) {
      state.cpuHacks--;
      /* The CPU's declared place and symbol ride on its card too, the same
         shape the player's own HACK card carries. */
      const hack = { position: decision.position, symbol: decision.digit, hit: state.playerSecret[decision.position] === decision.digit };
      if (hack.hit) {
        if (!state.cpuLocks.some((l) => l.position === decision.position)) {
          state.cpuLocks.push({ position: decision.position, symbol: decision.digit });
        }
        state.capacity = Math.max(state.capacity, 2);
        state.history.push({ side: 'cpu', move: state.turn - 1, special: txt('cpuHackOk'), hack });
        state.message = txt('cpuHackOk');
      } else {
        state.playerDouble = true;
        state.history.push({ side: 'cpu', move: state.turn - 1, special: txt('cpuHackFail'), hack });
        state.message = txt('cpuHackFail');
      }
    }
  }
  render();
  if (state.made < state.capacity) {
    state.thinking = true;
    render();
    after(wait('think'), cpuMove);
  } else {
    after(wait('reveal'), beginPlayer);
  }
}

function finish(winner) {
  cancelClock();
  state.winner = winner;
  state.thinking = false;
  saveRecord(winner);
  state.screen = 'result';
  render();
  feedback(winner === 'player' ? 'cracked' : 'hackFail');
  if (winner === 'player') confetti();
}

function quitMatch() {
  if (!window.confirm(txt('quitConfirm'))) return;
  cancelClock();
  resetGame();
  state.screen = 'home';
  render();
}

function confetti() {
  const layer = document.createElement('div');
  layer.className = 'confetti';
  for (let i = 0; i < 44; i++) {
    const piece = document.createElement('i');
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.animationDelay = `${Math.random() * 0.45}s`;
    layer.appendChild(piece);
  }
  document.body.appendChild(layer);
  setTimeout(() => layer.remove(), 2200);
}

/* ---------- settings / language ---------- */

function openSettings() {
  state.previousScreen = state.screen === 'battle' ? 'battle' : state.screen;
  if (state.screen === 'battle') pauseClock();
  state.screen = 'settings';
  render();
}

function closeSettings() {
  const back = state.previousScreen === 'battle' ? 'battle' : state.previousScreen === 'result' ? 'result' : 'home';
  state.screen = back;
  render();
  if (back === 'battle') resumeClock();
}

function setLanguage(id) {
  if (!isSupported(id)) return;
  state.language = id;
  write(STORE.language, id);
  write(STORE.onboarded, '1');
  document.documentElement.lang = id;
  render();
}

/* ---------- text size ----------
   One multiplier on the root, and every font size in app.css is written as a
   multiple of it. "std" is exactly the 1.1.0 look. */

function applyTextSize() {
  try {
    const root = document.documentElement;
    if (!root) return;
    root.setAttribute('data-text-size', state.textSize);
  } catch {
    /* a DOM without attributes (the test harness): the saved value still holds */
  }
}

/* ---------- small helpers ---------- */

function slotsMarkup(values, length, locks = []) {
  return Array.from({ length }, (_, i) => {
    const lock = locks.find((l) => l.position === i);
    if (lock) return `<span class="slot locked">${lock.symbol}<i class="lockdot"></i></span>`;
    const value = values && values[i] !== undefined ? values[i] : '';
    return `<span class="slot ${value === '' ? 'empty' : ''}">${value}</span>`;
  }).join('');
}

function pipsMarkup(length, locks = []) {
  return Array.from({ length }, (_, i) => {
    const lock = locks.find((l) => l.position === i);
    return `<span class="pip ${lock ? 'on' : ''}">${lock ? lock.symbol : '·'}</span>`;
  }).join('');
}

/* ---------- the attack row, with the HACK's cracked places locked ----------
   A successful HACK tells the attacker one place of the opponent's code (the
   CPU duel keeps it in `playerLocks`, the online match in
   `state.locks[side]`). That place is written into the attack row from the
   start of every turn and cannot be erased, so the keypad only fills the
   places still unknown. `state.guessInput` therefore holds just the typed
   symbols, in order, and `guessSlots()` puts them back around the locks. */

function attackerLocks(length = rule().length) {
  const online = state.screen === 'online' && state.online.match;
  const source = online ? state.online.match.state.locks[state.online.match.side] || [] : state.playerLocks || [];
  return source
    .filter((lock) => lock && Number.isInteger(lock.position) && lock.position >= 0 && lock.position < length)
    .slice()
    .sort((a, b) => a.position - b.position);
}

/* Symbols the HACK already planted in the row: used up when repeats are off. */
function lockSymbols(length = rule().length) {
  return attackerLocks(length).map((lock) => lock.symbol);
}

/* One slot per place: the lock's symbol, or the next symbol the player typed. */
function guessSlots(length = rule().length, typed = state.guessInput) {
  const locks = attackerLocks(length);
  const slots = [];
  let index = 0;
  for (let i = 0; i < length; i += 1) {
    const lock = locks.find((l) => l.position === i);
    if (lock) {
      slots.push(lock.symbol);
      continue;
    }
    slots.push(typed[index] !== undefined ? typed[index] : '');
    index += 1;
  }
  return slots;
}

/* How many places the player still has to type. */
function guessRoom(length = rule().length) {
  return length - attackerLocks(length).length;
}

/* The completed row, or null while unknown places are still empty. */
function guessCode(length = rule().length) {
  const slots = guessSlots(length);
  return slots.some((value) => value === '') ? null : slots;
}

function keysInUse(length = rule().length) {
  return [...lockSymbols(length), ...state.guessInput];
}

/* Number pad shared by the secret-code screen and the battle screen. The 12th
   cell is the submit action, so the primary button is always on screen. HEX
   uses four columns and puts the submit key across the last row. */
function keypadMarkup({ deleteAction, submitAction, submitLabel, submitEnabled = true, disabled = false, usedSymbols = [] }) {
  const symbols = alphabet();
  const off = disabled ? 'disabled' : '';
  const del = `<button class="key key--del" data-a="${deleteAction}" ${off}>⌫</button>`;
  const submit = submitAction
    ? `<button class="key key--submit" data-a="${submitAction}" ${disabled || !submitEnabled ? 'disabled' : ''}>${submitLabel}</button>`
    : '<span class="key key--blank"></span>';
  /* A digit the HACK already planted is spent when repeats are off: tapping it
     would only be refused at submit. */
  const key = (digit) =>
    usedSymbols.includes(digit)
      ? `<button class="key key--used" data-key="${digit}" disabled>${digit}</button>`
      : `<button class="key" data-key="${digit}" ${off}>${digit}</button>`;
  if (symbols.length <= 10) {
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
    const digits = keys.map(key).join('');
    return `<div class="keys">${digits}${del}${key('0')}${submit}</div>`;
  }
  const cells = [...'123456789', '0', ...symbols.slice(10)].map(key).join('');
  const wide = submitAction
    ? `<button class="key key--submit key--span3" data-a="${submitAction}" ${
        disabled || !submitEnabled ? 'disabled' : ''
      }>${submitLabel}</button>`
    : '<span class="key key--blank key--span3"></span>';
  return `<div class="keys keys--hex">${cells}${del}${wide}</div>`;
}

function topBar(title, backAction = 'back') {
  return `<header class="top">
    <button class="icon" data-a="${backAction}" aria-label="back">‹</button>
    <strong>${title}</strong>
    <span></span>
  </header>`;
}

function infoScreen(title, body) {
  return `<section class="view info">
    ${topBar(title)}
    <div class="card prose">${body}</div>
    <button class="btn btn--wide" data-a="home">${txt('homeBtn')}</button>
  </section>`;
}

/* ---------- screens ---------- */

/* The home mark is the app icon drawn as one inline SVG: the cyan shackle, the
   gold dial ring and the seven-segment 8. Same shape as the App Store icon. */
function padlockMark(small = false) {
  return `<div class="mark${small ? ' mark--small' : ''}" aria-hidden="true">
    <svg viewBox="0 0 96 96" focusable="false">
      <defs>
        <linearGradient id="duelGold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#ffeaa8"/><stop offset=".5" stop-color="#ffc83d"/><stop offset="1" stop-color="#a9740d"/>
        </linearGradient>
        <radialGradient id="duelBody" cx=".5" cy=".34" r=".8">
          <stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d9eaf7"/>
        </radialGradient>
      </defs>
      <path class="mark__shackle" d="M32 47V32a16 16 0 0 1 32 0v15" fill="none" stroke="#0891b2" stroke-width="7" stroke-linecap="round"/>
      <circle class="mark__ring" cx="48" cy="59" r="27" fill="none" stroke="url(#duelGold)" stroke-width="3"/>
      <circle class="mark__body" cx="48" cy="59" r="24" fill="url(#duelBody)" stroke="#a9c8de" stroke-width="1.2"/>
      <g class="mark__seg">
        <rect x="39.4" y="44" width="17.2" height="4" rx="2"/>
        <rect x="39.4" y="57" width="17.2" height="4" rx="2"/>
        <rect x="39.4" y="70" width="17.2" height="4" rx="2"/>
        <rect x="37.6" y="46.4" width="4" height="10.6" rx="2"/>
        <rect x="54.4" y="46.4" width="4" height="10.6" rx="2"/>
        <rect x="37.6" y="60.4" width="4" height="10.6" rx="2"/>
        <rect x="54.4" y="60.4" width="4" height="10.6" rx="2"/>
      </g>
      <g class="mark__bolt">
        <path d="M20 59l-5.4-3.1v-6.2L20 46.6l5.4 3.1v6.2z"/>
        <path d="M76 59l-5.4-3.1v-6.2L76 46.6l5.4 3.1v6.2z"/>
      </g>
    </svg>
  </div>`;
}

function homeScreen() {
  return `<section class="view home">
    <div class="hero card">
      ${padlockMark()}
      <h1>CODE<span>DUEL</span></h1>
      <p class="tagline">${txt('tagline')}</p>
      <nav class="menu">
        <button class="btn btn--primary btn--big" data-a="battle">${txt('cpuBattle')} ›</button>
        <button class="btn btn--online btn--big" data-a="online">🌐 ${txt('onlineBtn')} ›</button>
        <button class="btn" data-a="how">${txt('howTo')}</button>
        <button class="btn" data-a="record">${txt('recordBtn')}</button>
        <button class="btn" data-a="settings">${txt('settingsBtn')}</button>
        ${state.entitled ? `<span class="protag on">${txt('proActive')}</span>` : `<button class="protag" data-a="pro-open">${txt('settingsPro')}</button>`}
      </nav>
      <small class="foot">${txt('footNote')} · Version ${APP_VERSION}</small>
    </div>
  </section>`;
}

/* PRO lives in two switches. A locked switch opens the PRO sheet instead of
   flipping, so the reason is always one tap away. */
function proCard() {
  const on = state.entitled;
  const dup = on && state.options.duplicates;
  const hex = on && state.options.hex;
  const mark = (flag) => (on ? (flag ? 'ON' : 'OFF') : '🔒');
  return `<div class="card procard">
    <h2>${txt('settingsPro')} <span class="probadge${on ? ' on' : ''}">${on ? txt('proActive') : txt('proFree')}</span></h2>
    <div class="toggles">
      <button class="toggle ${dup ? 'on' : ''}" data-a="pro-dup"><span>${txt('proFeatureDup')}</span><b>${mark(dup)}</b></button>
      <button class="toggle ${hex ? 'on' : ''}" data-a="pro-hex"><span>${txt('proFeatureHex')}</span><b>${mark(hex)}</b></button>
    </div>
    ${on ? '' : `<p class="note">${txt('proLead')}</p>`}
    ${on ? '' : `<button class="btn btn--wide btn--pro" data-a="pro-open">${txt('proBuy')}</button>`}
  </div>`;
}

function setupScreen() {
  const ready = rule();
  const tags = [
    ready.duplicates ? `<span class="chip chip--pro">${txt('tagDup')}</span>` : '',
    ready.symbolSet === 'hex' ? `<span class="chip chip--pro">${txt('tagHex')}</span>` : '',
  ].join('');
  const lengths = Pro.PRO_LENGTHS.map((n) => {
    const locked = !Pro.canUseLength(state.entitled, n);
    const cls = ['chipbtn', state.length === n ? 'on' : '', locked ? 'is-locked' : ''].filter(Boolean).join(' ');
    return `<button class="${cls}" data-len="${n}">${txt('digits', { n })}${locked ? ' 🔒' : ''}</button>`;
  }).join('');
  return `<section class="view">
    ${topBar(txt('setupTitle'))}
    <div class="card">
      <h2>${txt('lengthLabel')}</h2>
      <div class="lengths">${lengths}</div>
      <p class="note">${txt('hackCount', { n: ready.hacks })} · ${txt(ready.duplicates ? 'secretRuleDup' : 'secretRule')}</p>
      ${state.entitled ? '' : `<p class="note">${txt('proFeatureDigitsText')}</p>`}
      ${tags ? `<div class="tagrow">${tags}</div>` : ''}
    </div>
    <div class="card">
      <h2>${txt('level')}</h2>
      <div class="levels">
        ${LEVELS.map((level) => {
          const locked = !Pro.canUseLevel(state.entitled, level);
          const cls = ['chipbtn', state.level === level ? 'on' : '', locked ? 'is-locked' : ''].filter(Boolean).join(' ');
          return `<button class="${cls}" data-level="${level}">${txt(
            `level${level[0].toUpperCase()}${level.slice(1)}`
          )}${locked ? ' 🔒' : ''}</button>`;
        }).join('')}
      </div>
      <p class="note">${txt('levelNote')}</p>
      ${state.entitled ? '' : `<p class="note">${txt('proLevelsGate')}</p>`}
    </div>
    ${proCard()}
    <button class="btn btn--primary btn--wide" data-a="play">${txt('start')}</button>
  </section>`;
}

function secretScreen() {
  const complete = state.secretInput.length === rule().length;
  return `<section class="view">
    ${topBar(txt('secretTitle'))}
    <div class="card">
      <p class="note">${txt('secretHint', { n: rule().length })}</p>
      <div class="slots" style="--n:${rule().length}">${slotsMarkup(state.secretInput, rule().length)}</div>
      <p class="note">${txt(rule().duplicates ? 'secretRuleDup' : 'secretRule')}</p>
    </div>
    ${keypadMarkup({
      deleteAction: 'secret-del',
      submitAction: 'lock',
      submitLabel: txt('lockKey'),
      submitEnabled: complete,
    })}
  </section>`;
}

function phaseInfo() {
  if (state.current === 'cpu') return { type: 'defense', title: txt('defend') };
  return { type: 'attack', title: txt('yourTurn') };
}

/* The chosen opponent, in the player's own language: プロ / PRO / レジェンド. */
function levelLabel() {
  const id = LEVELS.includes(state.level) ? state.level : 'regular';
  return txt(`level${id[0].toUpperCase()}${id.slice(1)}`);
}

/* Every move of the match, oldest first (#1 at the top of its column, the
   newest at the bottom). Nothing is trimmed any more: the log box is the only
   part of the duel screen that scrolls, so move #1 stays reachable however long
   the fight runs. */
/* ---------- the duel log: two columns, one hand each ----------
   Your moves run down the left, the CPU's (or the online opponent's) down the
   right, #1 at the top and the newest at the bottom of each column. One card is
   two lines — the move number with the guess, then the result — so seven places
   or HEX still read in half a phone's width without wrapping. */

function logRows() {
  const newestCpu = [...state.history].reverse().find((entry) => entry.side === 'cpu' && entry.guess);
  const mine = [];
  const theirs = [];
  for (const entry of state.history) {
    const card = entry.special
      ? { side: entry.side === 'player' ? 'you' : 'cpu', move: entry.move, special: entry.special, hack: entry.hack || null }
      : {
          side: entry.side === 'player' ? 'you' : 'cpu',
          move: entry.move,
          guess: entry.guess,
          result: entry.result,
          fresh: entry === newestCpu,
        };
    (card.side === 'you' ? mine : theirs).push(card);
  }
  /* The 1.1.0 log: the player's own secret rides beside the word あなた at the top
     of their column, so they can read what they are defending without leaving
     the log. It is drawn from this phone's own state and nothing else — the
     code never joins a guess, a HACK or any other frame, so the other side
     never receives it. */
  const myCode = Array.isArray(state.playerSecret) ? state.playerSecret : [];
  return logColumns({
    mine,
    theirs,
    leftLabel: txt('you'),
    rightLabel: txt('cpu'),
    leftCode: myCode,
    empty: txt('emptyLog'),
  });
}

/* The log's result cell, one span per part: ピタリ / ニア / ハズレ each carry
   their own kind, so the stylesheet can paint them in the colour of the hand
   that played the row (your gold, the CPU's / the opponent's rose). */
function resultMarkup(result) {
  return resultParts(lang(), result)
    .map((part) => `<span class="res res--${part.kind}">${part.text}</span>`)
    .join(RESULT_SEPARATOR);
}

/* The place and the symbol a HACK declared, in the player's language —
   ja `3桁目「5」`, en `position 3: 5`. The place is stored 0-based and written
   1-based, the way the HACK picker numbers it. A card from an older state (or one
   that somehow lost its place) simply draws no note rather than a broken one. */
function hackTryMarkup(hack) {
  if (!hack || !Number.isInteger(hack.position) || hack.position < 0) return '';
  const symbol = hack.symbol === undefined || hack.symbol === null ? '' : String(hack.symbol);
  if (!symbol) return '';
  return `<span class="hacktry">${txt('hackTry', { n: hack.position + 1, s: symbol })}</span>`;
}

/* One card: `#12  4 7 1` on the first line, the result on the second. A HACK
   card uses the same shape with its own words, and carries the place and symbol
   it declared on the first line after `#9` — a missed HACK is then readable
   afterwards, not just its outcome. */
function logCard({ side, move, guess = null, result = null, special = null, hack = null, fresh = false }) {
  const top = `<div class="move-card__top"><span class="move">#${move}</span>${
    guess ? `<span class="digits">${guess.join(' ')}</span>` : hackTryMarkup(hack)
  }</div>`;
  if (special) {
    return `<div class="move-card move-card--special ${side}${fresh ? ' fresh' : ''}" data-move="${move}">${top}<div class="move-card__res special">${special}</div></div>`;
  }
  return `<div class="move-card ${side}${fresh ? ' fresh' : ''}" data-move="${move}">${top}<div class="move-card__res result${
    result && result.strikes ? ' strong' : ''
  }">${resultMarkup(result)}</div></div>`;
}

/* Oldest first inside each column: #1 at the top, the newest move at the bottom
   nearest the keypad, so a duel reads downward like a transcript. */
function logColumn(cards) {
  return [...cards]
    .sort((a, b) => a.move - b.move)
    .map((card) => logCard(card))
    .join('');
}

/* The player's own code beside their name: a small, quiet badge, so a 7-place
   or HEX code still fits in half a phone's width next to the name. */
function ownCodeMarkup(code = []) {
  if (!Array.isArray(code) || !code.length) return '';
  return `<span class="log__mycode">${code.join(' ')}</span>`;
}

function logColumns({ mine = [], theirs = [], leftLabel = '', rightLabel = '', leftCode = [], empty = '' }) {
  /* With nothing played yet but a code of your own to defend, the names and the
     code stay on screen: the first turn is when the player most needs to see
     what they locked in, and the empty note sits under both names. */
  if (!mine.length && !theirs.length) {
    if (!Array.isArray(leftCode) || !leftCode.length) {
      return `<div class="log__empty empty-row">${empty}</div>`;
    }
    return `<div class="log__cols log__cols--empty">
      <div class="log__col log__col--you">
        <div class="log__colhead"><span class="log__colname">${leftLabel}</span>${ownCodeMarkup(leftCode)}</div>
      </div>
      <div class="log__col log__col--cpu">
        <div class="log__colhead">${rightLabel}</div>
      </div>
      <div class="log__empty empty-row">${empty}</div>
    </div>`;
  }
  return `<div class="log__cols">
      <div class="log__col log__col--you">
        <div class="log__colhead"><span class="log__colname">${leftLabel}</span>${ownCodeMarkup(leftCode)}</div>
        <div class="log__list" data-side="you">${logColumn(mine)}</div>
      </div>
      <div class="log__col log__col--cpu">
        <div class="log__colhead">${rightLabel}</div>
        <div class="log__list" data-side="cpu">${logColumn(theirs)}</div>
      </div>
    </div>`;
}

/* The 1.1.0 log: the same two-column log comes back on the result screen, under the
   code the other side was hiding, so the whole match can be read back — your
   moves down the left, theirs down the right, #1 at the top. The box has its
   own ceiling and its own scroll (see .log--result), so the three buttons below
   keep their place at the bottom of the screen. */
function duelHistoryCard(rows) {
  return `<div class="log log--result">
      <div class="log__head"><b>${txt('duelLog')}</b><span class="legend">${word('near')} = ${txt('legendNear')}</span></div>
      <div class="log__body" data-log="result">${rows}</div>
    </div>`;
}

/* Player-only scratch pad: the spec's symbols cycle through
   unknown -> excluded -> confirmed. It never touches the secret code or the CPU. */
function memoMarkup() {
  const symbols = alphabet();
  const marks = [0, 0, 0];
  for (const symbol of symbols) marks[state.memo[symbol] || 0]++;
  const digits = symbols
    .map((symbol) => {
      const mark = state.memo[symbol] || 0;
      const cls = mark === 1 ? ' is-excluded' : mark === 2 ? ' is-confirmed' : '';
      return `<button class="memo__digit${cls}" data-memo="${symbol}" aria-label="memo ${symbol}">${symbol}</button>`;
    })
    .join('');
  const summary = `${marks[1] ? `✕${marks[1]}` : ''}${marks[2] ? ` ◎${marks[2]}` : ''}`.trim();
  return `<div class="memo${symbols.length > 10 ? ' memo--hex' : ''}">
    <button class="memo__toggle" data-a="memo-toggle" aria-expanded="${state.memoOpen}">📝 ${txt('memo')}</button>
    ${state.memoOpen ? `<div class="memo__digits">${digits}</div>` : `<span class="memo__summary">${summary}</span>`}
  </div>`;
}

function playerPanel(prefix = '') {
  const length = rule().length;
  if (state.hackChoice === 'banner') {
    return `<div class="panel hackcard">
      <b>${txt('hackBanner')}</b>
      <p class="note">${txt('hackHint')}</p>
      <div class="hack-actions">
        <button class="btn btn--primary" data-a="${prefix}hack-use">${txt('hackUse')}</button>
        <button class="btn" data-a="${prefix}hack-skip">${txt('hackSkip')}</button>
      </div>
    </div>`;
  }
  if (state.hackChoice === 'pick') {
    return `<div class="panel hackcard">
      <b>${txt('hackPick')}</b>
      <div class="pickrow">
        <span class="picklabel">${txt('hackPos')}</span>
        <div class="picks">${Array.from({ length }, (_, i) => {
          const on = state.hackPick.position === i;
          return `<button class="chipbtn ${on ? 'on' : ''}" data-pos="${i}">${i + 1}</button>`;
        }).join('')}</div>
      </div>
      <div class="pickrow">
        <span class="picklabel">${txt('hackDigit')}</span>
        <div class="picks picks--digits${alphabet().length > 10 ? ' picks--hex' : ''}">${alphabet().map((d) => {
          const on = state.hackPick.digit === d;
          return `<button class="chipbtn ${on ? 'on' : ''}" data-digit="${d}">${d}</button>`;
        }).join('')}</div>
      </div>
      <div class="hack-actions">
        <button class="btn btn--primary" data-a="${prefix}hack-confirm">${txt('hackConfirm')}</button>
        <button class="btn" data-a="${prefix}hack-back">${txt('hackSkip')}</button>
      </div>
    </div>`;
  }
  /* The cracked places are in the row from the start; the player fills the
     rest. With repeats off, the keypad greys out the digits already planted. */
  const locks = attackerLocks(length);
  const ready = state.guessInput.length === guessRoom(length);
  const used = rule().duplicates ? [] : lockSymbols(length);
  return `<div class="panel">
    <div class="entry">
      <div class="slots slots--guess" style="--n:${length}">${slotsMarkup(guessSlots(length), length, locks)}</div>
    </div>
    ${memoMarkup()}
    ${keypadMarkup({ deleteAction: `${prefix}guess-del`, submitAction: `${prefix}submit`, submitLabel: word('check'), submitEnabled: ready, usedSymbols: used })}
  </div>`;
}

function cpuPanel() {
  return `<div class="panel">
    <div class="defense">
      <span class="defense__label">${txt('yourCode')}</span>
      <div class="slots slots--own" style="--n:${rule().length}">${slotsMarkup(state.playerSecret, rule().length, state.cpuLocks)}</div>
      <span class="pulse"></span>
    </div>
    ${memoMarkup()}
    <div class="defense__status">${state.thinking ? txt('cpuGuessing') : txt('waitingCpu')}</div>
  </div>`;
}

function battleScreen() {
  const phase = phaseInfo();
  // The log already shows the player's own last guess; the status line is for
  // what the CPU is doing or about to do.
  const lastLine = state.current === 'cpu' && state.message ? `<span class="status">${state.message}</span>` : '';
  const chips = [
    `<span class="chip">${txt('move', { n: state.turn })}</span>`,
    state.current === 'cpu'
      ? `<span class="chip chip--hack">${txt('cpu')} ${word('hack')} ×${state.cpuHacks}</span>`
      : `<span class="chip chip--hack">${word('hack')} ×${state.playerHacks}</span>`,
  ];
  if (state.capacity === 2 && state.current === 'player') chips.push('<span class="chip chip--bonus">+1</span>');
  return `<section class="view duel">
    <header class="top">
      <button class="icon" data-a="quit" aria-label="back">‹</button>
      <div class="vs"><b>${txt('you')}</b><span>vs</span><b>${txt('cpuLevel', { level: levelLabel() })}</b></div>
      <button class="icon" data-a="settings" aria-label="settings">⚙</button>
    </header>
    <div class="phase ${phase.type}">
      <div class="phase__top"><b>${phase.title}</b>${chips.join('')}</div>
      ${lastLine}
    </div>
    <div class="target">
      <div class="target__head"><span>${txt('cpuCode')}</span><span class="legend">${word('hit')} = ${txt('legendHit')}</span></div>
      <div class="pips">${pipsMarkup(rule().length, state.playerLocks)}</div>
    </div>
    <div class="log">
      <div class="log__head"><b>${txt('duelLog')}</b><span class="legend">${word('near')} = ${txt('legendNear')}</span></div>
      <div class="log__body">${logRows()}</div>
    </div>
    ${state.current === 'player' ? playerPanel() : cpuPanel()}
  </section>`;
}

function resultScreen() {
  const win = state.winner === 'player';
  const mine = state.history.filter((x) => x.side === 'player' && x.guess).length;
  const theirs = state.history.filter((x) => x.side === 'cpu' && x.guess).length;
  const used = rule().hacks - state.playerHacks;
  const tags = `${rule().duplicates ? ` · ${txt('tagDup')}` : ''}${rule().symbolSet === 'hex' ? ` · ${txt('tagHex')}` : ''}`;
  return `<section class="view result">
    <div class="result__scroll">
    <div class="verdict ${win ? 'win' : 'lose'}">
      <div class="verdict__mark">${win ? '👑' : '🤖'}</div>
      <h1>${win ? txt('cracked') : txt('codeCracked')}</h1>
      <h2>${win ? txt('youWin') : txt('cpuWins')}</h2>
    </div>
    <div class="card stats">
      <div><span>${txt('statMode')}</span><b>${txt('digits', { n: rule().length })}${tags}</b></div>
      <div><span>${txt('statCpu')}</span><b>${txt(`level${state.level[0].toUpperCase()}${state.level.slice(1)}`)}</b></div>
      <div><span>${txt('statYourGuesses')}</span><b>${mine}</b></div>
      <div><span>${txt('statCpuGuesses')}</span><b>${theirs}</b></div>
      <div><span>${txt('statHacks')}</span><b>${state.playerLocks.length} / ${used}</b></div>
      <div><span>${txt('statTime')}</span><b>${formatTime(Date.now() - state.startedAt)}</b></div>
    </div>
    ${win ? '' : `<div class="card reveal">
      <div class="reveal__head"><span>${txt('cpuCode')}</span><span class="reveal__note">${txt('revealNote')}</span></div>
      <div class="reveal__code">${state.cpuSecret.join(' ')}</div>
    </div>`}
    ${duelHistoryCard(logRows())}
    </div>
    <div class="verdict__actions">
      <button class="btn btn--primary btn--wide" data-a="rematch">↻ ${txt('rematch')}</button>
      <button class="btn" data-a="change-setup">${txt('changeMode')}</button>
      <button class="btn btn--ghost" data-a="home">${txt('homeBtn')}</button>
    </div>
  </section>`;
}

function settingsScreen() {
  return `<section class="view settings">
    ${topBar(txt('settingsTitle'), 'settings-back')}
    <div class="card">
      <h2>${txt('tempo')}</h2>
      <div class="segmented">
        ${SPEED_IDS.map(
          (id) => `<button class="seg ${state.speed === id ? 'on' : ''}" data-speed="${id}">${txt(
            `tempo${id[0].toUpperCase()}${id.slice(1)}`
          )}</button>`
        ).join('')}
      </div>
      <p class="note">${txt('midMatchNote')}</p>
    </div>
    <div class="card">
      <h2>${txt('textSize')}</h2>
      <div class="segmented">
        ${TEXT_SIZES.map(
          (id) => `<button class="seg ${state.textSize === id ? 'on' : ''}" data-size="${id}">${txt(
            TEXT_SIZE_KEYS[id]
          )}</button>`
        ).join('')}
      </div>
      <p class="note">${txt('textSizeNote')}</p>
    </div>
    <div class="card">
      <h2>${txt('soundFx')} · ${txt('haptics')}</h2>
      <div class="toggles">
        <button class="toggle ${state.sound ? 'on' : ''}" data-a="toggle-sound"><span>${txt('soundFx')}</span><b>${state.sound ? 'ON' : 'OFF'}</b></button>
        <button class="toggle ${state.haptics ? 'on' : ''}" data-a="toggle-haptics"><span>${txt('haptics')}</span><b>${state.haptics ? 'ON' : 'OFF'}</b></button>
      </div>
    </div>
    <div class="card">
      <h2>${txt('settingsPro')}</h2>
      <button class="toggle ${state.entitled ? 'on' : ''}" data-a="pro-open">
        <span>${state.entitled ? txt('proActive') : txt('proFree')}</span>
        <b>${state.entitled ? '✓' : '›'}</b>
      </button>
      <p class="note">${
        state.entitled
          ? [txt('proFeatureOnline'), txt('proFeatureStamps'), txt('proFeatureLevels'), txt('proFeatureDigits'), txt('proFeatureDup'), txt('proFeatureHex')].join(' · ')
          : txt('proLead')
      }</p>
    </div>
    <div class="card">
      <h2>${txt('onlineTitle')}</h2>
      <button class="toggle" data-a="online"><span>${txt('onlineBtn')}</span><b>›</b></button>
      <p class="note">${state.online.configured ? txt('onlineLead') : txt('onlineNotConfigured')}</p>
    </div>
    <div class="card">
      <h2>${txt('language')}</h2>
      <div class="langgrid">
        ${LANGUAGES.map(
          (l) => `<button class="lang ${lang() === l.id ? 'on' : ''}" data-lang="${l.id}" lang="${l.id}">${l.native}</button>`
        ).join('')}
      </div>
    </div>
    <p class="version">${txt('version')} ${APP_VERSION}</p>
  </section>`;
}

/* The PRO sheet: what the purchase adds, its price from the store, and one
   line for whatever the store just told us. */
function proScreen() {
  const { mode } = state.pro;
  const settled = state.entitled;
  const buyDisabled = settled || state.pro.busy || mode !== 'store';
  const restoreDisabled = state.pro.busy || mode !== 'store';
  const price = state.pro.price;
  const message = state.pro.message || (mode === 'unavailable' ? txt('proStateUnavailable') : '');
  /* The store's own reason in small brackets, right after the
     message — `[SK: empty]` is App Store Connect, `[SK: no plugin]` is the
     native side. It never changes what the sheet offers. */
  const diag = state.pro.diag ? `<span class="promsg__diag">（${esc(state.pro.diag)}）</span>` : '';
  return `<section class="view pro">
    ${topBar(txt('proTitle'), 'pro-close')}
    <div class="card card--pro">
      <div class="prohead">
        ${padlockMark(true)}
        <div>
          <b>CODE DUEL PRO</b>
          <p class="note">${txt('proLead')}</p>
        </div>
      </div>
      <ul class="prolist">
        <li><b>${txt('proFeatureOnline')}</b><span>${txt('proFeatureOnlineText')}</span></li>
        <li><b>${txt('proFeatureStamps')}</b><span>${txt('proFeatureStampsText')}</span></li>
        <li><b>${txt('proFeatureLevels')}</b><span>${txt('proFeatureLevelsText')}</span></li>
        <li><b>${txt('proFeatureDigits')}</b><span>${txt('proFeatureDigitsText')}</span></li>
        <li><b>${txt('proFeatureDup')}</b><span>${txt('proFeatureDupText')}</span></li>
        <li><b>${txt('proFeatureHex')}</b><span>${txt('proFeatureHexText')}</span></li>
      </ul>
      <p class="proprice">${
        settled ? txt('proActive') : txt('proPrice', { price: price || Pro.fallbackPrice(lang()) })
      }</p>
      ${message || diag ? `<p class="promsg">${message}${diag}</p>` : ''}
      ${mode === 'preview' ? `<p class="note">${txt('proPreviewNote')}</p>` : ''}
      <p class="note">${txt('proNote')}</p>
    </div>
    <div class="proactions">
      <button class="btn btn--primary btn--wide" data-a="pro-buy" ${buyDisabled ? 'disabled' : ''}>${
        settled ? txt('proActive') : txt('proBuy')
      }</button>
      <button class="btn btn--ghost btn--wide" data-a="pro-restore" ${restoreDisabled ? 'disabled' : ''}>${txt('proRestore')}</button>
      <button class="btn btn--wide" data-a="pro-close">${txt('proClose')}</button>
    </div>
  </section>`;
}

function howScreen() {
  const body = `
    <h3>${txt('goalTitle')}</h3>
    <p>${txt('goal', { h: word('hit'), n: word('near'), m: word('miss') })}</p>
    <h3>${txt('judgeTitle')}</h3>
    <table class="glossary">
      <tr><th>${word('hit')}</th><td>${txt('legendHit')}</td></tr>
      <tr><th>${word('near')}</th><td>${txt('legendNear')}</td></tr>
      <tr><th>${word('miss')}</th><td>${txt('legendMiss')}</td></tr>
    </table>
    <h3>${txt('hackTitle', { hack: word('hack') })}</h3>
    <p>${txt('hackText')}</p>
    <h3>${txt('modesTitle')}</h3>
    <p>${txt('modesText')}</p>
    <h3>${txt('proHowTitle')}</h3>
    <p>${txt('proHowText')}</p>
    <h3>${txt('onlineHowTitle')}</h3>
    <p>${txt('onlineHowText')}</p>
    <h3>${txt('stampsHowTitle')}</h3>
    <p>${txt('stampsHowText')}</p>
    <h3>${txt('tipsTitle')}</h3>
    <p>${txt('tipsText')}</p>`;
  return infoScreen(txt('howTitle'), body);
}

function recordScreen() {
  const record = readRecord();
  const best = record.best ? formatTime(record.best) : '—';
  /* 1.2.0: the same totals as 1.0.0, and one line per CPU level under them.
     A level that has not been played yet keeps its row with an em dash, so the
     shape of the table never moves. */
  const rows = Stats.levelRows(record);
  const levelName = (level) => txt(`level${level[0].toUpperCase()}${level.slice(1)}`);
  const body = `<div class="record">
      <b>${record.matches}<small>${txt('matches')}</small></b>
      <b>${record.wins}<small>${txt('wins')}</small></b>
      <b>${record.losses}<small>${txt('losses')}</small></b>
    </div>
    <p class="record__best">${txt('best')}: <b>${record.best ? best : '—'}</b></p>
    ${record.matches ? '' : `<p class="note">${txt('noRecord')}</p>`}
    <h3 class="record__heading">${txt('recordLevels')}</h3>
    <div class="record-levels">
      <div class="record-level record-level--head">
        <span></span>
        <span>${txt('matchesShort')}</span>
        <span>${txt('winLoss')}</span>
        <span>${txt('winRateShort')}</span>
      </div>
      ${rows.map(
        (row) => `<div class="record-level${row.matches ? '' : ' is-empty'}">
        <b>${levelName(row.level)}</b>
        <span>${row.matches || '—'}</span>
        <span>${row.matches ? `${row.wins}–${row.losses}` : '—'}</span>
        <span class="record-level__rate">${row.rate === null ? '—' : `${row.rate}%`}</span>
      </div>`
      ).join('')}
    </div>
    <p class="note">${txt('recordLevelNote')}</p>`;
  return infoScreen(txt('recordTitle'), body);
}

function languageScreen() {
  const chosen = state.language;
  return `<section class="view onboarding">
    <h1 class="onboarding__title">CODE <span>DUEL</span></h1>
    <p class="onboarding__hint">${txt('langTitle')}</p>
    <div class="langgrid langgrid--launch">
      ${LANGUAGES.map(
        (l) => `<button class="lang ${chosen === l.id ? 'on' : ''}" data-lang="${l.id}" lang="${l.id}">${l.native}</button>`
      ).join('')}
    </div>
    <p class="note center">${txt('langHint')}</p>
    <button class="btn btn--primary btn--wide" data-a="lang-continue">${txt('langContinue')}</button>
  </section>`;
}

/* ---------- the PRO sheet ----------
   Every store call lives here and in pro.js; the duel screens only read
   state.entitled and state.options. */

function openPro(message = '') {
  if (state.screen !== 'pro') state.pro.returnTo = state.screen;
  state.screen = 'pro';
  state.pro.message = message;
  state.pro.mode = Pro.mode();
  state.pro.diag = state.pro.mode === 'store' ? '' : Pro.diagnostic();
  render();
  if (state.pro.mode === 'store') {
    if (!state.pro.loaded) loadProPrice();
    refreshEntitlement();
  }
}

function closePro() {
  const back = state.pro.returnTo;
  state.screen = ['setup', 'settings', 'battle', 'home', 'online'].includes(back) ? back : 'home';
  render();
}

async function loadProPrice() {
  const product = await Pro.loadPrice();
  state.pro.loaded = true;
  if (product && product.price) state.pro.price = product.price;
  state.pro.diag = product ? '' : Pro.diagnostic();
  if (state.screen === 'pro') render();
}

async function refreshEntitlement() {
  const entitled = await Pro.refresh();
  if (entitled === null) return;
  if (entitled === state.entitled) return;
  applyEntitlement(entitled);
  if (state.screen !== 'battle') render();
}

async function buyPro() {
  if (state.pro.busy) return;
  state.pro.busy = true;
  state.pro.message = txt('proStatePurchasing');
  render();
  const result = await Pro.purchase();
  state.pro.busy = false;
  if (result.status === 'success') {
    applyEntitlement(true);
    state.pro.message = txt('proStatePurchased');
    feedback('cracked');
  } else if (result.status === 'cancelled') state.pro.message = txt('proStateCancelled');
  else if (result.status === 'pending') state.pro.message = txt('proStatePending');
  else if (result.status === 'preview') state.pro.message = txt('proPreviewNote');
  else if (result.status === 'unavailable') state.pro.message = txt('proStateUnavailable');
  else state.pro.message = txt('proStateFailed');
  state.pro.diag = result.status === 'success' || result.status === 'cancelled' ? '' : Pro.diagnostic();
  render();
}

async function restorePro() {
  if (state.pro.busy) return;
  state.pro.busy = true;
  state.pro.message = txt('proStateLoading');
  render();
  const result = await Pro.restore();
  state.pro.busy = false;
  if (result.status === 'restored') {
    applyEntitlement(true);
    state.pro.message = txt('proStateRestored');
  } else if (result.status === 'nothing') {
    applyEntitlement(false);
    state.pro.message = txt('proStateNothing');
  } else if (result.status === 'preview') state.pro.message = txt('proPreviewNote');
  else if (result.status === 'unavailable') state.pro.message = txt('proStateUnavailable');
  else state.pro.message = txt('proStateFailed');
  state.pro.diag = result.status === 'restored' ? '' : Pro.diagnostic();
  render();
}

/* ==================== World Online Duel ====================
   Everything below is the online half. The CPU duel above is untouched: it
   never opens a socket, and leaving an online room returns the app to exactly
   the same offline state.

   A room is a Realtime channel; the duel is the message list in online.js.
   Without a Supabase URL + anon key (online-config.js) the same screens run
   against a bot through the same messages, labelled PRACTICE. */

let onlineTickId = null;
let onlineStampTimer = null;

const onlineLive = () => state.online.match && state.online.match.state.phase !== 'left';

/* A friend room's board, with the clock the host picked. */
function buildOnlineSpec(turnSeconds = state.online.turnSeconds) {
  return Online.onlineSpec({
    length: state.online.length,
    duplicates: state.entitled && state.online.duplicates,
    hex: state.entitled && state.online.hex,
    turnSeconds,
  });
}

/* A quick match's board, with the clock that board is fixed to — the setting
   screen never offers it, so two strangers always meet on the same rules. */
function quickOnlineSpec() {
  const board = buildOnlineSpec(0);
  return Online.onlineSpec({
    length: board.length,
    duplicates: board.duplicates,
    hex: board.symbolSet === 'hex',
    turnSeconds: Online.quickTurnSeconds(board),
  });
}

function specPayload(spec) {
  const normalized = Online.normalizeOnlineSpec(spec);
  return { length: normalized.length, duplicates: normalized.duplicates, symbolSet: normalized.symbolSet };
}

function onlineRoleLabel(side) {
  return side === 'host' ? txt('onlineHostLabel') : txt('onlineGuestLabel');
}

function openOnline() {
  state.online.view = 'lobby';
  state.online.error = '';
  state.online.message = '';
  state.screen = 'online';
  render();
}

/* Leaving always closes the socket and drops the match, so a later CPU duel
   cannot inherit anything from the online session. */
function closeOnline(backHome = true) {
  stopOnlineLoop();
  stopOnlineWatch();
  clearTimeout(onlinePairTimer);
  if (state.online.match && state.online.match.state.phase !== 'left' && onlineLive()) {
    try {
      state.online.match.leave();
    } catch {
      /* already gone */
    }
  }
  if (state.online.client) {
    try {
      state.online.client.close();
    } catch {
      /* already closed */
    }
  }
  if (state.online.session) state.online.session.dispose();
  const length = state.online.length;
  const duplicates = state.online.duplicates;
  const hex = state.online.hex;
  Object.assign(state.online, {
    view: 'lobby',
    mode: 'friend',
    demo: false,
    code: '',
    role: 'host',
    match: null,
    session: null,
    transport: null,
    client: null,
    topic: '',
    members: [],
    opponentHere: false,
    state: 'idle',
    message: '',
    error: '',
    busy: false,
    receivedStamp: null,
    lastSeconds: -1,
    lostSecret: false,
    started: false,
    paired: false,
    link: 'idle',
    linkDetail: '',
    tried: [],
    watched: 0,
    hint: '',
    pairTarget: '',
    host: '',
    net: '',
    revived: false,
    length,
    duplicates,
    hex,
  });
  state.guessInput = [];
  state.secretInput = [];
  state.hackChoice = null;
  state.memo = emptyMemo(DIGITS);
  syncSpec();
  if (backHome) state.screen = 'home';
  render();
}

/* ---------- the practice duel (also the fallback without a project) ---------- */

function startPractice(spec = quickOnlineSpec()) {
  stopOnlineLoop();
  const normalized = Online.normalizeOnlineSpec(spec);
  const session = Online.createPracticeSession({ spec: normalized });
  state.online.session = session;
  state.online.match = session.host;
  state.online.demo = true;
  state.online.mode = 'practice';
  state.online.role = 'host';
  state.online.spec = normalized;
  state.online.started = true;
  state.online.paired = true;
  state.online.state = 'joined';
  state.online.message = '';
  state.online.error = '';
  state.online.view = 'secret';
  state.online.receivedStamp = null;
  state.spec = normalized;
  state.memo = emptyMemo(normalized.alphabet);
  state.secretInput = [];
  state.guessInput = [];
  state.hackChoice = null;
  state.screen = 'online';
  attachMatch(state.online.match);
  startOnlineLoop();
  render();
}

/* ---------- friend room ---------- */

function startFriendRoom(code = Online.makeRoomCode()) {
  const spec = buildOnlineSpec();
  state.online.mode = 'friend';
  state.online.role = 'host';
  state.online.code = code;
  state.online.spec = spec;
  state.online.demo = false;
  state.online.view = 'room';
  state.online.started = false;
  state.online.opponentHere = false;
  state.online.message = '';
  state.online.error = '';
  state.online.state = 'connecting';
  state.online.watched = 0;
  state.online.hint = '';
  state.online.tried = [];
  setLink('connecting');
  state.screen = 'online';
  connectOnline({
    topic: Online.roomTopic(code),
    role: 'host',
    spec,
    onReady: () => {
      createHostMatch(spec);
    },
  });
  startOnlineWatch();
  render();
}

function createHostMatch(spec) {
  const match = new Online.OnlineDuel({ spec, side: 'host' });
  state.online.match = match;
  state.online.spec = Online.normalizeOnlineSpec(spec);
  state.spec = state.online.spec;
  attachMatch(match);
  wireMatch(match);
}

/* ---------- what the wire is doing, in words ----------

   The online screens used to be silent about the socket: a phone that could not
   connect, a join the server refused, and a lobby with nobody in it all showed
   the same 「相手を探しています…」. Two players then had no way to tell "nobody is
   here yet" from "this phone never got in", which is exactly the report that
   came back from two phones on the shelf build. The wire now records a `link` and the
   last reason, and the searching and room screens print both. */

function setLink(link, detail = '') {
  const changed = state.online.link !== link || state.online.linkDetail !== detail;
  state.online.link = link;
  state.online.linkDetail = detail;
  return changed;
}

function linkLabel() {
  if (state.online.link === 'online') return txt('onlineDiagOnline');
  if (state.online.link === 'failed') return txt('onlineDiagFailed');
  return txt('onlineDiagConnecting');
}

function diagSignature() {
  const o = state.online;
  const client = o.client;
  const step = client && typeof client.step === 'function' ? client.step() : null;
  const wire = step ? `${step.state}${step.readyState}${step.sent}${step.received}${step.lastError}` : '';
  return `${o.link}|${o.linkDetail}|${(o.members || []).length}|${o.hint}|${o.opponentHere ? 1 : 0}|${o.net}|${wire}`;
}

function onlineDiagLine() {
  const o = state.online;
  if (!o.client || o.demo) return '';
  const players = (o.members || []).length + 1;
  const detail = o.link === 'failed' && o.linkDetail ? `<span class="diagdetail">${esc(o.linkDetail)}</span>` : '';
  return `<p class="note center diag" data-diag="${o.link}">${linkLabel()} ・ ${txt('onlineDiagPlayers', { n: players })}${detail}</p>${onlineWireLine()}`;
}

/* The wire's own words, in every language at once: machine tokens, because a
   phone that cannot connect must be readable by whoever is looking at it.

     WS connecting(0) ・ ↑0 ↓0 ・ HTTP ok ・ @siivncidk… ・ ws-connecting 8s

   `WS connecting(0)` with no frame count and `HTTP ok` beside it is the one
   reading a wedged WKWebView gives: the page reaches the project over HTTP and
   the socket never leaves CONNECTING. */
function shortHost(url) {
  const host = String(url || '')
    .replace(/^[a-z][a-z0-9+.-]*:\/\//i, '')
    .replace(/[/?#].*$/, '');
  if (!host) return '';
  return host.length > 12 ? `${host.slice(0, 12)}…` : host;
}

function onlineWireLine() {
  const o = state.online;
  const client = o.client;
  if (!client || o.demo || typeof client.step !== 'function') return '';
  const step = client.step();
  const parts = [`WS ${step.state}${step.readyState >= 0 ? `(${step.readyState})` : ''}`];
  if (step.joined) parts.push('joined');
  parts.push(`↑${step.sent}`, `↓${step.received}`);
  if (o.net) parts.push(`HTTP ${o.net}`);
  const host = shortHost(o.host || client.url);
  if (host) parts.push(`@${host}`);
  if (step.lastError) parts.push(step.lastError);
  return `<p class="note center diag wire" data-wire="${esc(step.state)}" data-ready="${step.readyState}" data-http="${esc(o.net || '?')}">${parts.map(esc).join(' ・ ')}</p>`;
}

/* Can this page reach the project over plain HTTP?

   The wire module owns every network call in the app, this probe included: the
   socket and HTTP leave a WKWebView by different paths, so a page whose socket
   sits at CONNECTING can still fetch from the same host. Printing both is what
   turns 「接続できません」 into a diagnosis. */
function probeNet(wire) {
  const config = onlineConfig();
  state.online.host = String(config.url || '').replace(/\/+$/, '');
  state.online.net = '';
  if (!config.configured || !wire || typeof wire.probeReachable !== 'function') return;
  state.online.net = '…';
  const settle = (answer) => {
    state.online.net = answer || '';
    if (state.screen === 'online') render();
  };
  Promise.resolve(wire.probeReachable(config.url)).then(settle).catch(() => settle('ng'));
}

/* ---------- quick match ---------- */

function startQuickMatch() {
  state.online.mode = 'quick';
  state.online.role = 'host';
  state.online.demo = false;
  state.online.view = 'searching';
  state.online.started = false;
  state.online.paired = false;
  state.online.tried = [];
  state.online.watched = 0;
  state.online.hint = '';
  state.online.message = txt('onlineSearching');
  state.online.error = '';
  state.online.spec = quickOnlineSpec();
  state.screen = 'online';
  connectOnline({ topic: Online.lobbyTopic(), role: 'quick', spec: state.online.spec, lobby: true });
  startOnlineWatch();
  render();
}

function initiatePair(target) {
  const client = state.online.client;
  if (!client || state.online.paired) return;
  const me = client.clientId;
  const topic = Online.pairTopic(me, target);
  const spec = state.online.spec;
  state.online.pairTarget = target;
  /* The invite must leave before the lobby channel is left, or there is no
     channel to send it on. */
  client.broadcast(Online.lobbyTopic(), 'duel', { t: 'pair', from: me, to: target, spec: specPayload(spec) });
  state.online.paired = true;
  state.online.topic = topic;
  state.online.role = 'host';
  state.online.mode = 'quick';
  state.online.view = 'searching';
  client.unsubscribe(Online.lobbyTopic());
  state.online.presenceMeta = { role: 'host', spec: Online.specKey(spec), app: 'code-duel' };
  client.subscribe(topic, onlineHandlers('host', spec));
  client.track(topic, state.online.presenceMeta);
  createHostMatch(spec);
  wireMatch(state.online.match);
  armPairTimeout(target);
  render();
}

/* A pair channel nobody joined (a lost invite, a phone that closed its screen a
   moment ago) goes back to the lobby instead of leaving the player on a dead
   screen — and the id it came up empty for is skipped, so the next invite
   reaches the player who really is there. */
let onlinePairTimer = null;

function armPairTimeout(target = '') {
  clearTimeout(onlinePairTimer);
  onlinePairTimer = setTimeout(() => {
    if (!state.online.paired || state.online.opponentHere) return;
    if (state.screen !== 'online' || state.online.view !== 'searching') return;
    const client = state.online.client;
    state.online.paired = false;
    state.online.match = null;
    if (target && !state.online.tried.includes(target)) state.online.tried.push(target);
    if (!client) return;
    if (state.online.topic) client.unsubscribe(state.online.topic);
    const spec = quickOnlineSpec();
    state.online.spec = spec;
    state.online.topic = Online.lobbyTopic();
    state.online.presenceMeta = { role: 'quick', spec: Online.specKey(spec), app: 'code-duel' };
    client.subscribe(state.online.topic, onlineHandlers('quick', spec));
    client.track(state.online.topic, state.online.presenceMeta);
    state.online.message = txt('onlineSearching');
    render();
  }, 6000);
}

function joinPairedRoom(from) {
  const client = state.online.client;
  if (!client || state.online.paired) return;
  state.online.paired = true;
  const topic = Online.pairTopic(from, client.clientId);
  state.online.topic = topic;
  state.online.role = 'guest';
  state.online.mode = 'quick';
  state.online.view = 'room';
  state.online.message = '';
  state.online.pairTarget = from;
  client.unsubscribe(Online.lobbyTopic());
  client.subscribe(topic, onlineHandlers('guest', null));
  state.online.presenceMeta = { role: 'guest', app: 'code-duel' };
  client.track(topic, state.online.presenceMeta);
  /* An invitation whose host never starts the room gives the lobby back. */
  clearTimeout(onlinePairTimer);
  onlinePairTimer = setTimeout(() => {
    if (state.screen !== 'online' || state.online.match) return;
    if (!state.online.paired || state.online.mode !== 'quick') return;
    const wire = state.online.client;
    state.online.paired = false;
    if (from && !state.online.tried.includes(from)) state.online.tried.push(from);
    if (!wire) return;
    if (state.online.topic) wire.unsubscribe(state.online.topic);
    const spec = quickOnlineSpec();
    state.online.spec = spec;
    state.online.view = 'searching';
    state.online.topic = Online.lobbyTopic();
    state.online.presenceMeta = { role: 'quick', spec: Online.specKey(spec), app: 'code-duel' };
    wire.subscribe(state.online.topic, onlineHandlers('quick', spec));
    wire.track(state.online.topic, state.online.presenceMeta);
    state.online.hint = txt('onlinePairRetry');
    state.online.message = txt('onlineSearching');
    render();
  }, 6000);
  render();
}

/* ---------- joining with a code ---------- */

function joinFriendRoom(rawCode) {
  if (!Online.onlineUnlocked(state.entitled)) {
    openPro(txt('onlineProGate'));
    return;
  }
  const code = Online.normalizeRoomCode(rawCode);
  if (!code) {
    state.online.error = txt('onlineCodeHint');
    render();
    return;
  }
  if (!state.online.configured) {
    state.online.error = txt('onlineNotConfigured');
    render();
    return;
  }
  state.online.mode = 'friend';
  state.online.role = 'guest';
  state.online.code = code;
  state.online.demo = false;
  state.online.view = 'room';
  state.online.started = false;
  state.online.paired = false;
  state.online.opponentHere = false;
  state.online.watched = 0;
  state.online.hint = '';
  state.online.tried = [];
  state.online.message = '';
  state.online.error = '';
  setLink('connecting');
  state.screen = 'online';
  connectOnline({ topic: Online.roomTopic(code), role: 'guest', spec: null });
  startOnlineWatch();
  render();
}

/* ---------- the socket ---------- */

function onlineHandlers(role, spec) {
  return {
    onStatus: (status) => {
      if (state.online.client && state.online.client.status === 'reconnecting' && status === 'joined') {
        state.online.message = '';
      }
      if (status === 'joined') {
        const client = state.online.client;
        const topic = state.online.topic;
        setLink('online');
        if (client && topic) {
          if (state.online.presenceMeta) client.track(topic, state.online.presenceMeta);
          if (state.online.match) client.broadcast(topic, 'duel', { t: 'syncRequest', side: state.online.match.side });
        }
      }
      if (status === 'error') {
        const client = state.online.client;
        const topic = state.online.topic;
        const entry = client && topic ? client.topics.get(topic) : null;
        setLink('failed', (entry && entry.lastError) || (client && client.lastError) || '');
      }
      if (status === 'reconnecting') {
        setLink('reconnecting');
        state.online.message = txt('onlineErrConnection');
      }
      if (status === 'closed') setLink('failed', (state.online.client && state.online.client.lastError) || '');
      if (state.screen === 'online') render();
    },
    onPresence: ({ members }) => handleOnlinePresence(members, role),
    onBroadcast: (event, payload) => {
      if (event !== 'duel') return;
      if (!payload || typeof payload !== 'object') return;
      if (state.online.mode === 'quick' && payload.t === 'pair' && payload.to === (state.online.client && state.online.client.clientId)) {
        /* A peer id becomes part of a channel name, so only an id the wire
           itself would hand out is accepted. */
        if (!Online.validPeerId(payload.from)) return;
        joinPairedRoom(payload.from);
        return;
      }
      handleDuelMessage(payload);
    },
  };
}

async function connectOnline({ topic, role, spec, lobby = false, onReady = null }) {
  state.online.configured = onlineConfig().configured;
  if (!state.online.configured) {
    state.online.error = txt('onlineNotConfigured');
    startPractice(spec || quickOnlineSpec());
    return;
  }
  try {
    const wire = await import('./realtime.js');
    const { RealtimeClient } = wire;
    const config = onlineConfig();
    const client = new RealtimeClient({ url: config.url, key: config.key });
    state.online.client = client;
    state.online.revived = false;
    probeNet(wire);
    state.online.transport = client;
    state.online.topic = topic;
    state.online.state = 'connecting';
    setLink('connecting');
    client.onStatus = (status) => {
      state.online.state = status;
      if (status === 'error' || status === 'unavailable') setLink('failed', status === 'unavailable' ? 'websocket' : '');
      if (status === 'reconnecting') {
        setLink('reconnecting');
        state.online.message = txt('onlineErrConnection');
      }
      if (state.screen === 'online') render();
    };
    state.online.presenceMeta = lobby
      ? { role: 'quick', spec: Online.specKey(spec || quickOnlineSpec()), app: 'code-duel' }
      : { role, spec: spec ? Online.specKey(spec) : undefined, app: 'code-duel' };
    client.subscribe(topic, onlineHandlers(role, spec));
    client.connect();
    if (onReady) onReady();
    wireMatch(state.online.match);
  } catch (error) {
    state.online.error = txt('onlineErrConnection');
    setLink('failed', error && error.message ? error.message : '');
    render();
  }
}

function handleOnlinePresence(members, role) {
  const client = state.online.client;
  if (!client) return;
  const others = (members || []).filter((member) => member.key !== client.clientId);
  state.online.members = others;
  state.online.opponentHere = others.length > 0;
  if (others.length) clearTimeout(onlinePairTimer);

  if (state.online.mode === 'quick' && state.online.view === 'searching' && !state.online.paired) {
    /* Every searching phone is a candidate, whatever board it picked: the
       inviter's board travels with the invite (see quickWaiters). */
    const waiting = Online.quickWaiters(others, client.clientId, state.online.tried);
    if (waiting.length) {
      const target = waiting[0];
      if (client.clientId < target) initiatePair(target);
    }
    return;
  }

  if (role === 'host' && others.length && !state.online.started) {
    state.online.started = true;
    state.online.view = 'secret';
    state.online.message = txt('onlineFriendJoined');
    state.secretInput = [];
    const topic = state.online.topic;
    if (state.online.match) client.broadcast(topic, 'duel', { t: 'start', spec: specPayload(state.online.spec) });
    render();
    return;
  }

  if (state.online.match && state.online.view === 'battle' && !others.length) {
    state.online.message = txt('onlineOpponentOffline');
  }
  if (state.screen === 'online') render();
}

function wireMatch(match) {
  if (!match) return;
  const client = state.online.client;
  const topic = state.online.topic;
  if (!client || !topic) return;
  match.attachSend((type, payload) => {
    client.broadcast(topic, 'duel', { ...payload, t: type });
  });
}

function handleDuelMessage(payload) {
  /* Every frame is checked before it reaches the match: a closed list of
     types, a side that is really a side, and from there the match checks the
     fields it uses (see online.js). */
  if (!Online.isDuelFrame(payload)) return;
  if (payload.t === 'start') {
    if (state.online.role !== 'guest') return;
    if (state.online.match) return;
    const spec = Online.normalizeOnlineSpec(payload.spec);
    /* Quick match pairs two phones whatever board each of them picked, so the
       guest is told whose rules the duel just started on. */
    const own = state.online.spec ? Online.specKey(state.online.spec) : null;
    const fromHost = own && own !== Online.specKey(spec) ? txt('onlineRulesFromHost', { n: spec.length }) : '';
    if (!Online.onlineUnlocked(state.entitled)) {
      state.online.error = txt('onlineRoomPro');
      state.online.view = 'room';
      render();
      return;
    }
    const match = new Online.OnlineDuel({ spec, side: 'guest' });
    state.online.match = match;
    state.online.spec = spec;
    state.spec = spec;
    state.online.started = true;
    state.online.hint = '';
    state.online.view = 'secret';
    state.online.message = fromHost;
    state.secretInput = [];
    state.guessInput = [];
    attachMatch(match);
    wireMatch(match);
    render();
    return;
  }
  if (state.online.match) state.online.match.apply(payload);
}

/* ---------- match events ---------- */

function attachMatch(match) {
  match.on((event) => {
    if (match !== state.online.match) return;
    syncOnlineHackBanner();
    if (event.type === 'battle') enterOnlineBattle();
    else if (event.type === 'feedback') onlineFeedback(event.result);
    else if (event.type === 'stamp') showOnlineStamp(event);
    else if (event.type === 'finished') finishOnline(event.winner);
    else if (event.type === 'left') onlineOpponentLeft(event.by);
    else if (event.type === 'round') restartOnlineRound();
    /* A turn that simply ran out says so over the board; the timeout that ends
       the duel is explained on the result screen instead. */
    else if (event.type === 'timeout' && event.lost !== true && state.online.view === 'battle') {
      state.online.message = txt('onlineTimeUp');
    }
    else if (event.type === 'sync' && event.missingSecret) state.online.lostSecret = true;
    if (state.screen === 'online') render();
  });
}

function enterOnlineBattle() {
  const match = state.online.match;
  if (!match) return;
  state.online.view = 'battle';
  state.online.message = '';
  state.online.receivedStamp = null;
  state.online.lastSeconds = -1;
  state.spec = match.spec;
  state.memo = emptyMemo(match.spec.alphabet);
  state.guessInput = [];
  state.hackChoice = null;
  state.screen = 'online';
  feedback('tap');
  startOnlineLoop();
  render();
}

function onlineFeedback(result) {
  const match = state.online.match;
  if (!match) return;
  state.online.message = resultText(lang(), result);
  syncOnlineHackBanner();
  feedback(result.isHomeRun ? 'cracked' : result.strikes ? 'hit' : result.balls ? 'near' : 'miss');
}

/* The HACK banner belongs to the side that just made its first guess. Both
   phones know that from the match, so the banner is read, never guessed. */
function syncOnlineHackBanner() {
  const match = state.online.match;
  if (!match) return;
  const waiting = match.state.phase === 'battle' && match.state.waitingHack === match.side && !match.pendingHack;
  if (waiting) state.hackChoice = 'banner';
  else if (state.hackChoice === 'banner') state.hackChoice = null;
}

function showOnlineStamp(event) {
  /* A muted phone hears nothing and shows nothing from the other side; its own
     stamps still appear the way it sent them. */
  const fromOpponent = Boolean(state.online.match && event.by !== state.online.match.side);
  if (fromOpponent && state.online.muted) return;
  state.online.receivedStamp = { id: event.id, by: event.by };
  if (fromOpponent) feedback('tap');
  clearTimeout(onlineStampTimer);
  onlineStampTimer = setTimeout(() => {
    state.online.receivedStamp = null;
    if (state.screen === 'online' && state.online.view === 'battle') render();
  }, 4500);
  if (state.screen === 'online') render();
}

function finishOnline(winner) {
  stopOnlineLoop();
  state.online.winner = winner;
  state.online.view = 'result';
  state.online.message = '';
  /* How it ended matters on the result screen: a duel won or lost because two
     turns ran out reads differently from a cracked code. */
  const match = state.online.match;
  if (match && match.state.endReason === 'afk') {
    state.online.message = winner === match.side ? txt('onlineAfkWin') : txt('onlineAfkLose');
  }
  if (match && winner === match.side) {
    feedback('cracked');
    confetti();
  } else {
    feedback('hackFail');
  }
  render();
}

function onlineOpponentLeft(by) {
  stopOnlineLoop();
  state.online.view = 'result';
  state.online.leftBy = by;
  if (state.online.match) state.online.winner = state.online.match.side;
  state.online.message = txt('onlineForfeit');
  render();
}

function restartOnlineRound() {
  const match = state.online.match;
  if (!match) return;
  state.online.view = 'secret';
  state.online.message = '';
  state.online.receivedStamp = null;
  state.secretInput = [];
  state.guessInput = [];
  state.hackChoice = null;
  state.spec = match.spec;
  state.memo = emptyMemo(match.spec.alphabet);
  startOnlineLoop();
  render();
}

/* ---------- online moves ---------- */

function onlineSubmitGuess() {
  const match = state.online.match;
  if (!match || !match.isMyTurn()) return;
  const code = guessCode(match.spec.length);
  if (!code) return;
  if (!match.spec.duplicates && new Set(code).size !== code.length) {
    notify(txt(match.spec.duplicates ? 'noDuplicateSymbol' : 'noDuplicate'));
    return;
  }
  state.online.message = txt('onlineWaitingFeedback');
  const ok = match.guess(code);
  if (!ok) {
    state.online.message = '';
    notify(txt(match.spec.duplicates ? 'noDuplicateSymbol' : 'noDuplicate'));
    render();
    return;
  }
  state.guessInput = [];
  syncOnlineHackBanner();
  render();
}

function onlineConfirmHack() {
  const match = state.online.match;
  if (!match) return;
  state.online.message = txt('onlineWaitingFeedback');
  if (!match.hack(state.hackPick.position, state.hackPick.digit)) {
    state.online.message = '';
    return;
  }
  state.hackChoice = null;
  render();
}

function onlineSkipHack() {
  const match = state.online.match;
  if (!match) return;
  state.hackChoice = null;
  match.skipHack();
  render();
}

function onlineSendStamp(id) {
  const match = state.online.match;
  if (!match) return;
  if (match.sendStamp(id)) feedback('tap');
}

function lockOnlineSecret() {
  const match = state.online.match;
  if (!match || state.secretInput.length !== match.spec.length) return;
  if (!match.setSecret(state.secretInput)) return;
  state.secretInput = [];
  state.online.message = txt('onlineSecretSet');
  feedback('tap');
  render();
}

/* ---------- the clock ---------- */

function startOnlineLoop() {
  stopOnlineLoop();
  onlineTickId = setInterval(() => {
    if (onlineTickId && typeof onlineTickId.unref === 'function') onlineTickId.unref();
    onlinePump();
  }, 1000);
  if (onlineTickId && typeof onlineTickId.unref === 'function') onlineTickId.unref();
}

function stopOnlineLoop() {
  if (onlineTickId) clearInterval(onlineTickId);
  onlineTickId = null;
}

function onlinePump() {
  const match = state.online.match;
  if (!match) return;
  if (state.online.session && typeof state.online.session.pump === 'function') {
    try {
      state.online.session.pump();
    } catch {
      /* the bot never blocks the player's screen */
    }
  }
  if (match.state.phase === 'battle') {
    /* My turn: the clock runs out and the turn is passed (the second one in a
       row ends the duel). Their turn: if nothing comes for the whole clock
       plus the grace, the turn is passed for them — a phone that died cannot
       hold this one on the battle screen for ever. */
    match.timeout();
    match.watchPeer();
    if (state.screen === 'online' && state.online.view === 'battle') {
      const seconds = match.remainingSeconds();
      if (seconds !== state.online.lastSeconds) {
        state.online.lastSeconds = seconds;
        render();
      }
    }
  }
}

/* ---------- the wire watcher ----------

   While the player is in the online flow, one second of bookkeeping keeps the
   socket honest and the screen truthful:

   - a socket the phone suspended (app in the background) or the room dropped
     is re-checked and, if it is dead, re-dialled;
   - a join that never settles within 8 s is a failure the player can see,
     instead of a lobby that looks empty;
   - a guest waiting alone in a friend room is told the code may be wrong;
   - an invitation whose host never started the room gives the lobby back.

   It re-renders only when the diagnostic line itself changes, so a quiet room
   does not repaint every second. */

let onlineWatchId = null;

function startOnlineWatch() {
  stopOnlineWatch();
  onlineWatchId = setInterval(onlineWatch, 1000);
  if (onlineWatchId && typeof onlineWatchId.unref === 'function') onlineWatchId.unref();
}

function stopOnlineWatch() {
  if (onlineWatchId) clearInterval(onlineWatchId);
  onlineWatchId = null;
}

function onlineWatch() {
  if (state.screen !== 'online') {
    stopOnlineWatch();
    return;
  }
  const online = state.online;
  const client = online.client;
  if (!client) {
    stopOnlineWatch();
    return;
  }
  const before = diagSignature();
  online.watched += 1;
  const alive = client.checkAlive();
  const topic = online.topic;
  const entry = topic ? client.topics.get(topic) : null;
  /* Every fresh socket stayed at CONNECTING, and the page can still reach the
     project over HTTP: the WebView's socket subsystem is wedged, and only a new
     page clears it. Reload once, straight back into the same room. */
  const step = typeof client.step === 'function' ? client.step() : null;
  if (step && step.wedged && !online.revived) {
    onlineRevive(step);
    return;
  }
  if (alive && online.link !== 'online' && entry && !entry.joined && online.watched >= 8) {
    setLink('failed', entry.lastError || client.lastError || '');
  }
  /* A friend room with nobody in it is usually a code that does not match the
     friend's screen. */
  if (online.mode === 'friend' && online.role === 'guest' && online.view === 'room' && !online.opponentHere && online.watched >= 12) {
    if (!online.hint) online.hint = txt('onlineRoomEmpty');
  }
  if (diagSignature() !== before || online.watched % 15 === 0) render();
}

/* Back from the background: iOS freezes a WKWebView, so the socket may be gone
   while the app still believes it is connected. */
function onlineResume() {
  if (state.screen !== 'online') return;
  const client = state.online.client;
  if (!client) return;
  client.wake();
  const step = typeof client.step === 'function' ? client.step() : null;
  if (step && step.state === 'connecting' && !state.online.revived) {
    /* Back from the background with a socket that has not opened: the phone
       froze it while it was away. A fresh page is the only cure. */
    onlineRevive(step);
    return;
  }
  if (state.screen === 'online') render();
}

/* ---------- the recovery that actually clears a phone ----------

   A WKWebView can leave every socket the page creates at CONNECTING with no
   open, no
   error and no close, while HTTP from the same page keeps answering, and no
   amount of re-dialling changes it. The one thing that has been observed to
   clear it is loading the page again. So: keep the room in sessionStorage,
   reload, and come straight back into the same room. Two reloads in five
   minutes is the cap; past that the screen says so and stays put. */

const ONLINE_RESUME_KEY = 'codeDuel.onlineResume';
const ONLINE_REVIVE_KEY = 'codeDuel.onlineRevives';
const REVIVE_WINDOW_MS = 5 * 60 * 1000;
const REVIVE_MAX = 2;

const sessionBox = () => (typeof sessionStorage !== 'undefined' && sessionStorage ? sessionStorage : null);

function sessionRead(key) {
  const box = sessionBox();
  if (!box) return null;
  try {
    const raw = box.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function sessionWrite(key, value) {
  const box = sessionBox();
  if (!box) return false;
  try {
    box.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function sessionClear(key) {
  const box = sessionBox();
  if (!box) return;
  try {
    box.removeItem(key);
  } catch {
    /* nothing to clear */
  }
}

function onlineRevive(step) {
  const o = state.online;
  o.revived = true;
  /* A reload only helps when the page can still reach the project: HTTP ok with
     a socket that never opens is the wedged WKWebView. HTTP ng is the network,
     and reloading would only cost the player two page loads. */
  if (o.net === 'ng') {
    setLink('failed', (step && step.lastError) || (o.client && o.client.lastError) || 'ws-connecting');
    o.hint = txt('onlineNoReach');
    render();
    return false;
  }
  const now = Date.now();
  const earlier = (sessionRead(ONLINE_REVIVE_KEY) || []).filter((at) => now - Number(at) < REVIVE_WINDOW_MS);
  if (earlier.length >= REVIVE_MAX) {
    setLink('failed', (step && step.lastError) || (o.client && o.client.lastError) || 'ws-connecting');
    o.hint = txt('onlineReviveStop');
    render();
    return false;
  }
  sessionWrite(ONLINE_REVIVE_KEY, [...earlier, now]);
  sessionWrite(ONLINE_RESUME_KEY, { at: now, mode: o.mode, role: o.role, code: o.code });
  o.message = txt('onlineReviving');
  o.hint = '';
  setLink('failed', (step && step.lastError) || 'ws-connecting');
  render();
  const reload = typeof location !== 'undefined' && location && typeof location.reload === 'function'
    ? () => location.reload()
    : null;
  if (reload) setTimeout(reload, 900);
  return true;
}

/* A page that was reloaded to clear a wedged socket comes back into the room it
   was in, if that was less than a minute and a half ago. */
function resumeOnlineRoom() {
  const intent = sessionRead(ONLINE_RESUME_KEY);
  if (!intent) return false;
  sessionClear(ONLINE_RESUME_KEY);
  if (!intent.at || Date.now() - Number(intent.at) > 90 * 1000) return false;
  if (!isSupported(state.language)) return false;
  if (!state.online.configured) return false;
  if (!Online.onlineUnlocked(state.entitled)) return false;
  const code = Online.normalizeRoomCode(intent.code || '');
  if (intent.mode === 'quick') {
    startQuickMatch();
    return true;
  }
  if (!code) return false;
  if (intent.role === 'guest') joinFriendRoom(code);
  else startFriendRoom(code);
  return true;
}

if (typeof document !== 'undefined' && document && typeof document.addEventListener === 'function') {
  document.addEventListener('visibilitychange', () => {
    if (typeof document.hidden === 'boolean' && document.hidden) return;
    onlineResume();
  });
}
if (typeof window !== 'undefined' && window && typeof window.addEventListener === 'function') {
  window.addEventListener('pageshow', onlineResume);
  window.addEventListener('online', onlineResume);
}

/* ---------- sharing the room code ---------- */

async function shareRoomCode() {
  const code = state.online.code;
  if (!code) return;
  const text = `${txt('onlineTitle')} — ${txt('onlineCodeLabel')}: ${code}`;
  try {
    if (typeof navigator !== 'undefined' && navigator.share) {
      await navigator.share({ text });
      return;
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(code);
      notify(txt('onlineCopied'));
      return;
    }
  } catch {
    /* sharing is optional: fall through to showing the code */
  }
  notify(code);
}

/* ---------- online screens ---------- */

function roomOptionsCard() {
  if (!state.entitled) {
    return `<div class="card">
      <h2>${txt('onlineRoomRules')}</h2>
      <p class="note">${txt('onlineProOnlyNote')}</p>
    </div>`;
  }
  return `<div class="card">
    <h2>${txt('onlineRoomRules')}</h2>
    <div class="lengths">
      ${Online.ONLINE_LENGTHS.map(
        (length) => `<button class="chipbtn ${state.online.length === length ? 'on' : ''}" data-olen="${length}">${txt('digits', { n: length })}</button>`
      ).join('')}
    </div>
    <p class="note">${txt('hackCount', { n: Online.HACKS_BY_LENGTH[state.online.length] })}</p>
    <div class="toggles">
      <button class="toggle ${state.online.duplicates ? 'on' : ''}" data-a="online-dup"><span>${txt('proFeatureDup')}</span><b>${state.online.duplicates ? 'ON' : 'OFF'}</b></button>
      <button class="toggle ${state.online.hex ? 'on' : ''}" data-a="online-hex"><span>${txt('proFeatureHex')}</span><b>${state.online.hex ? 'ON' : 'OFF'}</b></button>
    </div>
    <h3 class="subhead">${txt('onlineTurnLabel')}</h3>
    <div class="lengths">
      ${Online.TURN_CHOICES.map(
        (seconds) => `<button class="chipbtn ${state.online.turnSeconds === seconds ? 'on' : ''}" data-oturn="${seconds}">${
          seconds ? txt('onlineTurnSeconds', { n: seconds }) : txt('onlineTurnUnlimited')
        }</button>`
      ).join('')}
    </div>
    <p class="note">${txt('onlineTurnNote')}</p>
    <p class="note">${txt('onlineProOnlyNote')}</p>
  </div>`;
}

function onlineLobbyScreen() {
  const o = state.online;
  return `<section class="view online">
    ${topBar(txt('onlineTitle'), 'online-back')}
    <div class="card onlinehead">
      <p class="note">${txt('onlineLead')}</p>
      <div class="tagrow">
        ${o.configured ? '' : `<span class="chip chip--pro">${txt('onlineDemoBadge')}</span>`}
        ${state.entitled ? `<span class="chip chip--pro">PRO</span>` : `<span class="chip">${txt('proFree')}</span>`}
      </div>
      ${o.error ? `<p class="promsg">${o.error}</p>` : ''}
    </div>
    <button class="btn btn--primary btn--big onlinebtn" data-a="online-quick">⚡ ${txt('onlineQuick')}<small>${txt('onlineQuickText')}</small></button>
    <button class="btn onlinebtn" data-a="online-create">＋ ${txt('onlineFriend')}<small>${txt('onlineFriendText')}</small></button>
    <button class="btn onlinebtn" data-a="online-join-open"># ${txt('onlineJoin')}<small>${txt('onlineJoinText')}</small></button>
    <button class="btn btn--ghost onlinebtn" data-a="online-practice">🎯 ${txt('onlinePractice')}<small>${txt('onlinePracticeText')}</small></button>
    ${roomOptionsCard()}
    ${o.configured ? '' : `<p class="note">${txt('onlineNotConfigured')}</p>`}
  </section>`;
}

function onlineJoinScreen() {
  const o = state.online;
  return `<section class="view online">
    ${topBar(txt('onlineJoin'), 'online-back')}
    <div class="card">
      <h2>${txt('onlineCodeLabel')}</h2>
      <input class="codeinput" id="room-code" data-code maxlength="4" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="${txt('onlineCodeHint')}" value="${o.typing || ''}">
      <p class="note">${txt('onlineCodeHint')}</p>
      ${o.error ? `<p class="promsg">${o.error}</p>` : ''}
    </div>
    <button class="btn btn--primary btn--wide" data-a="online-join">${txt('onlineJoinBtn')}</button>
    <p class="note">${txt('onlineProOnlyNote')}</p>
  </section>`;
}

function onlineRoomScreen() {
  const o = state.online;
  const searching = o.view === 'searching';
  const spec = o.spec;
  const waiting = !o.opponentHere;
  return `<section class="view online">
    ${topBar(searching ? txt('onlineQuick') : txt('onlineFriend'), 'online-leave')}
    ${searching
      ? `<div class="card onlineroom">
          <p class="searching">${txt('onlineSearching')}</p>
          <span class="pulse"></span>
        </div>`
      : `<div class="card onlineroom">
          <h2>${txt('onlineCodeLabel')}</h2>
          <div class="codebox">${o.code}</div>
          <div class="codeactions">
            <button class="btn btn--ghost" data-a="online-copy">${txt('onlineCopy')}</button>
            <button class="btn" data-a="online-share">${txt('onlineShare')}</button>
          </div>
          <p class="note">${waiting ? txt('onlineWaitingFriend') : txt('onlineFriendJoined')}</p>
        </div>`}
    <div class="card">
      <h2>${txt('onlineRoomRules')}</h2>
      <div class="tagrow">
        <span class="chip">${txt('digits', { n: spec.length })}</span>
        <span class="chip chip--hack">${txt('hackCount', { n: spec.hacks })}</span>
        ${spec.duplicates ? `<span class="chip chip--pro">${txt('tagDup')}</span>` : ''}
        ${spec.symbolSet === 'hex' ? `<span class="chip chip--pro">${txt('tagHex')}</span>` : ''}
        <span class="chip">${spec.turnSeconds ? txt('onlineTurnSeconds', { n: spec.turnSeconds }) : txt('onlineTurnUnlimited')}</span>
        ${o.demo ? `<span class="chip chip--pro">${txt('onlineDemoBadge')}</span>` : ''}
      </div>
      <p class="note">${txt('onlineProOnlyNote')}</p>
    </div>
    ${o.message ? `<p class="note center">${o.message}</p>` : ''}
    ${o.hint ? `<p class="promsg">${o.hint}</p>` : ''}
    ${o.error ? `<p class="promsg">${o.error}</p>` : ''}
    ${onlineDiagLine()}
    <button class="btn btn--ghost btn--wide" data-a="online-leave">${txt('onlineLeave')}</button>
  </section>`;
}

function onlineSecretScreen() {
  const match = state.online.match;
  const spec = match ? match.spec : state.online.spec;
  const length = spec.length;
  const complete = state.secretInput.length === length;
  const waiting = match && match.state.ready[match.side];
  const mineReady = match && match.state.ready.host && match.state.ready.guest;
  return `<section class="view">
    ${topBar(txt('onlineSecretTitle'), 'online-leave')}
    <div class="card">
      <p class="note">${txt('onlineSecretHint', { n: length })}</p>
      <div class="slots" style="--n:${length}">${slotsMarkup(state.secretInput, length)}</div>
      <p class="note">${txt(spec.duplicates ? 'secretRuleDup' : 'secretRule')}</p>
      ${state.online.demo ? `<span class="chip chip--pro">${txt('onlineDemoBadge')}</span>` : ''}
      ${waiting ? `<p class="note">${txt('onlineWaitingSecret')}</p>` : ''}
      ${mineReady ? `<p class="note">${txt('onlineBothReady')}</p>` : ''}
      ${state.online.message ? `<p class="note">${state.online.message}</p>` : ''}
    </div>
    ${keypadMarkup({
      deleteAction: 'online-secret-del',
      submitAction: 'online-lock',
      submitLabel: txt('lockKey'),
      submitEnabled: complete,
      disabled: Boolean(waiting),
    })}
    <button class="btn btn--ghost btn--wide" data-a="online-leave">${txt('onlineLeave')}</button>
  </section>`;
}

function onlineLogRows() {
  const match = state.online.match;
  const mine = [];
  const theirs = [];
  const sideOf = (by) => (by === match.side ? 'you' : 'cpu');
  for (const entry of match.state.history) {
    if (!entry.guess) continue;
    const side = sideOf(entry.by);
    (side === 'you' ? mine : theirs).push({ side, move: entry.move, guess: entry.guess, result: entry.result });
  }
  /* A special carries its own `kind: 'hack'`; the card kind wins, or the card
     would read a guess that is not there (the log threw the moment anyone used
     a HACK online). */
  for (const special of match.state.specials) {
    const side = sideOf(special.by);
    (side === 'you' ? mine : theirs).push({
      side,
      move: special.move,
      special: special.hit ? txt('hackOk') : txt('hackFail'),
      /* The place and symbol the attacker declared travel with the `hack`
         frame, so both phones can write them into the card. */
      hack: { position: special.position, symbol: special.symbol, hit: special.hit },
    });
  }
  const theirsLabel = state.online.demo ? txt('onlineDemoBadge') : onlineRoleLabel(match.opponent);
  /* The 1.1.0 log: my own code beside あなた, from this phone's match only — it is
     the code this phone defends and it never rides on the wire before the duel
     is decided (and on the result screen, after it, it is the same code). */
  const myCode = Array.isArray(match.secret) ? match.secret : [];
  return logColumns({
    mine,
    theirs,
    leftLabel: txt('you'),
    rightLabel: theirsLabel,
    leftCode: myCode,
    empty: txt('emptyLog'),
  });
}

/* Eight stamps, then this phone's own mute switch: a tap on 🔒 hides the other
   side's stamps and silences them for the rest of every duel on this phone. The
   whole row greys out for the two seconds after a stamp is sent, so the
   cooldown is visible instead of feeling like a dead button. */
function onlineStampBar() {
  const match = state.online.match;
  const cooling = Boolean(match && typeof match.stampWait === 'function' && match.stampWait() > 0);
  const muted = state.online.muted;
  return `<div class="stampbar${cooling ? ' is-cooling' : ''}" role="group" aria-label="${txt('onlineStamps')}">${Online.STAMPS.map(
    (stamp) => `<button class="stamp" data-stamp="${stamp.id}" aria-label="${txt(Online.stampKey(stamp.id))}" ${cooling ? 'disabled' : ''}>${stamp.emoji}</button>`
  ).join('')}<button class="stamp stamp--mute ${muted ? 'on' : ''}" data-a="online-mute" aria-pressed="${muted}" aria-label="${
    muted ? txt('stampUnmute') : txt('stampMute')
  }" title="${muted ? txt('stampUnmute') : txt('stampMute')}">${muted ? '🔇' : '🔔'}</button></div>`;
}

function onlineStampLine() {
  const stamp = state.online.receivedStamp;
  if (!stamp) return '';
  const mine = state.online.match && stamp.by === state.online.match.side;
  const who = mine ? txt('you') : onlineRoleLabel(stamp.by);
  return `<div class="stampbubble${mine ? ' mine' : ''}"><b>${who}</b> ${Online.STAMP_EMOJI[stamp.id] || ''} ${txt(Online.stampKey(stamp.id))}</div>`;
}

function onlineWaitingPanel() {
  const match = state.online.match;
  const length = match.spec.length;
  const status = state.online.message || txt('onlineWaitingOpponent');
  return `<div class="panel">
    <div class="defense">
      <span class="defense__label">${txt('yourCode')}</span>
      <div class="slots slots--own" style="--n:${length}">${slotsMarkup(match.secret || [], length, match.state.locks[match.opponent])}</div>
      <span class="pulse"></span>
    </div>
    <div class="defense__status">${status}</div>
  </div>`;
}

function onlineBattleScreen() {
  const match = state.online.match;
  const mine = match.isMyTurn();
  /* null when the room runs without a clock (a friend room's default). */
  const seconds = match.remainingSeconds();
  const timer = seconds === null
    ? ''
    : `<span class="timer${seconds <= 10 ? ' low' : ''}${seconds <= 5 ? ' crit' : ''}" data-timer="${seconds}">${formatTime(seconds * 1000)}</span>`;
  const guesses = match.state.history.filter((entry) => entry.guess).length;
  const chips = [
    `<span class="chip">${txt('move', { n: guesses + 1 })}</span>`,
    `<span class="chip chip--hack">${word('hack')} ×${match.state.hacks[match.side]}</span>`,
  ];
  if (match.state.capacity === 2 && mine) chips.push('<span class="chip chip--bonus">+1</span>');
  const opponentLabel = state.online.demo ? txt('onlineDemoBadge') : onlineRoleLabel(match.opponent);
  return `<section class="view duel">
    <header class="top">
      <button class="icon" data-a="online-leave" aria-label="back">‹</button>
      <div class="vs"><b>${txt('you')}</b><span>vs</span><b>${opponentLabel}</b></div>
      ${timer}
    </header>
    <div class="phase ${mine ? 'attack' : 'defense'}">
      <div class="phase__top"><b>${mine ? txt('onlineTurnYou') : txt('onlineTurnThem')}</b>${chips.join('')}</div>
      ${state.online.message ? `<span class="status">${state.online.message}</span>` : ''}
    </div>
    <div class="target">
      <div class="target__head"><span>${opponentLabel}</span><span class="legend">${word('hit')} = ${txt('legendHit')}</span></div>
      <div class="pips">${pipsMarkup(match.spec.length, match.state.locks[match.side])}</div>
    </div>
    <div class="log">
      <div class="log__head"><b>${txt('duelLog')}</b><span class="legend">${word('near')} = ${txt('legendNear')}</span></div>
      <div class="log__body">${onlineLogRows()}</div>
    </div>
    ${onlineStampLine()}
    ${onlineStampBar()}
    ${mine ? playerPanel('online-') : onlineWaitingPanel()}
  </section>`;
}

function onlineResultScreen() {
  const match = state.online.match;
  const win = Boolean(match) && state.online.winner === match.side;
  const left = match && match.state.phase === 'left';
  const wantRematch = match && match.state.rematch[match.side];
  /* The opponent's code, which only ever travels after the duel is decided. */
  const revealed = match && match.state.revealed ? match.state.revealed[match.opponent] : null;
  const revealCard = !win && revealed
    ? `<div class="card reveal">
      <div class="reveal__head"><span>${txt('opponentCode')}</span><span class="reveal__note">${txt('revealNote')}</span></div>
      <div class="reveal__code">${revealed.join(' ')}</div>
    </div>`
    : '';
  return `<section class="view result">
    <div class="result__scroll">
    <div class="verdict ${win ? 'win' : 'lose'}">
      <div class="verdict__mark">${win ? '👑' : '🌐'}</div>
      <h1>${win ? txt('onlineWin') : txt('onlineLose')}</h1>
      <h2>${state.online.demo ? txt('onlineDemoBadge') : txt('onlineTitle')}</h2>
    </div>
    ${left ? `<p class="note center">${txt('onlineForfeit')}</p>` : ''}
    ${state.online.message ? `<p class="note center">${state.online.message}</p>` : ''}
    ${match ? `<div class="card stats">
      <div><span>${txt('onlineRoomRules')}</span><b>${txt('digits', { n: match.spec.length })} · ${word('hack')} ×${match.spec.hacks}</b></div>
      <div><span>${txt('statYourGuesses')}</span><b>${match.state.history.filter((entry) => entry.guess && entry.by === match.side).length}</b></div>
      <div><span>${txt('statOpponentGuesses')}</span><b>${match.state.history.filter((entry) => entry.guess && entry.by !== match.side).length}</b></div>
      <div><span>${txt('statHacks')}</span><b>${match.state.locks[match.side].length} / ${match.spec.hacks - match.state.hacks[match.side]}</b></div>
    </div>` : ''}
    ${revealCard}
    ${match ? duelHistoryCard(onlineLogRows()) : ''}
    </div>
    <div class="verdict__actions">
      <button class="btn btn--primary btn--wide" data-a="online-rematch" ${wantRematch ? 'disabled' : ''}>↻ ${txt('onlineRematch')}</button>
      ${wantRematch ? `<p class="note center">${txt('onlineRematchWaiting')}</p>` : ''}
      <button class="btn" data-a="online-leave">${txt('onlineLeave')}</button>
      <button class="btn btn--ghost" data-a="home">${txt('homeBtn')}</button>
    </div>
  </section>`;
}

/* ---------- opening: the code lines up and the lock opens ----------
   Once per launch, about 1.75 s, and a tap anywhere ends it at once. The layer
   is removed from the document when it is done, so nothing of it can hold a
   touch or a scroll afterwards. Everything that moves is transform/opacity.
   A phone that asked for reduced motion skips the show altogether. */
const OPENING_MS = 1750;
const OPENING_UNLOCK_MS = 1020;

function openingDigits() {
  const digits = [];
  const pool = DIGITS.slice();
  while (digits.length < 4 && pool.length) digits.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  return digits;
}

function openingMarkup(digits) {
  return `<div class="opening__stage">
    <div class="opening__code" aria-hidden="true">
      ${digits.map((digit, i) => `<span class="opening__digit" style="--i:${i}">${digit}</span>`).join('')}
    </div>
    <div class="opening__lockwrap" aria-hidden="true">
      <span class="opening__burst"></span>
      <span class="opening__ring"></span>
      <svg class="opening__lock" viewBox="0 0 120 150" focusable="false">
        <defs>
          <linearGradient id="openGold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#ffeaa8"/><stop offset=".5" stop-color="#ffc83d"/><stop offset="1" stop-color="#a9740d"/>
          </linearGradient>
          <radialGradient id="openBody" cx=".5" cy=".32" r=".85">
            <stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d9eaf7"/>
          </radialGradient>
        </defs>
        <g class="opening__shackle">
          <path d="M33 74V48a27 27 0 0 1 54 0v26" fill="none" stroke="#0891b2" stroke-width="10" stroke-linecap="round"/>
        </g>
        <rect class="opening__body" x="17" y="70" width="86" height="66" rx="17" fill="url(#openBody)" stroke="url(#openGold)" stroke-width="4"/>
        <circle class="opening__hole" cx="60" cy="98" r="8" fill="#eaf2f8" stroke="url(#openGold)" stroke-width="2"/>
        <rect x="56.5" y="103" width="7" height="17" rx="3.5" fill="#eaf2f8" stroke="url(#openGold)" stroke-width="1.6"/>
      </svg>
    </div>
    <p class="opening__word">CODE<span>DUEL</span></p>
  </div>`;
}

function playOpening() {
  if (typeof document === 'undefined' || !document || typeof document.createElement !== 'function') return;
  if (!document.body || typeof document.body.appendChild !== 'function') return;
  try {
    if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  } catch {
    /* no matchMedia: play the show */
  }
  let layer;
  try {
    layer = document.createElement('div');
    layer.className = 'opening';
    layer.innerHTML = openingMarkup(openingDigits());
    if (typeof layer.addEventListener !== 'function') return;
  } catch {
    return;
  }

  let done = false;
  let unlockTimer = null;
  let closeTimer = null;
  /* A tap that skips the show must not land on the screen underneath: the
     pointerdown is on this layer, and the click that follows it would reach the
     home button. One capture-phase listener eats exactly that click. */
  const swallowNextClick = () => {
    if (typeof document === 'undefined' || typeof document.addEventListener !== 'function') return;
    let timer = null;
    const cleanup = () => {
      document.removeEventListener('click', swallow, true);
      clearTimeout(timer);
    };
    const swallow = (event) => {
      if (typeof event.preventDefault === 'function') event.preventDefault();
      if (typeof event.stopPropagation === 'function') event.stopPropagation();
      cleanup();
    };
    document.addEventListener('click', swallow, true);
    timer = setTimeout(cleanup, 450);
  };
  const close = (skipped = false) => {
    if (done) return;
    done = true;
    clearTimeout(unlockTimer);
    clearTimeout(closeTimer);
    if (skipped) swallowNextClick();
    layer.classList.add('is-done');
    /* The layer leaves the document, not merely the view: no invisible sheet is
       left over the screens to swallow a tap. */
    setTimeout(() => {
      layer.classList.add('is-gone');
      try {
        if (typeof layer.remove === 'function') layer.remove();
      } catch {
        /* already gone */
      }
    }, 260);
  };

  unlockTimer = setTimeout(() => {
    layer.classList.add('is-unlocked');
    sound('unlock');
    haptic('success');
  }, OPENING_UNLOCK_MS);
  closeTimer = setTimeout(() => close(), OPENING_MS);

  const skip = () => close(true);
  layer.addEventListener('pointerdown', skip);
  layer.addEventListener('touchstart', skip, { passive: true });
  document.body.appendChild(layer);
}

/* ---------- render + events ---------- */

function render() {
  rememberLogScroll();
  if (!state.onboarded) {
    app.innerHTML = languageScreen();
    document.documentElement.lang = state.language;
    return;
  }
  document.documentElement.lang = state.language;
  switch (state.screen) {
    case 'setup':
      app.innerHTML = setupScreen();
      break;
    case 'secret':
      app.innerHTML = secretScreen();
      break;
    case 'battle':
      app.innerHTML = battleScreen();
      applyLogScroll();
      break;
    case 'result':
      app.innerHTML = resultScreen();
      break;
    case 'settings':
      app.innerHTML = settingsScreen();
      break;
    case 'how':
      app.innerHTML = howScreen();
      break;
    case 'record':
      app.innerHTML = recordScreen();
      break;
    case 'pro':
      app.innerHTML = proScreen();
      break;
    case 'online': {
      const view = state.online.view;
      if (view === 'secret') app.innerHTML = onlineSecretScreen();
      else if (view === 'battle') {
        app.innerHTML = onlineBattleScreen();
        applyLogScroll();
      }
      else if (view === 'result') app.innerHTML = onlineResultScreen();
      else if (view === 'join') app.innerHTML = onlineJoinScreen();
      else if (view === 'room' || view === 'searching') app.innerHTML = onlineRoomScreen();
      else app.innerHTML = onlineLobbyScreen();
      break;
    }
    default:
      app.innerHTML = homeScreen();
  }
}

function handleClick(event) {
  const target = event.target.closest('button');
  if (!target || target.disabled) return;
  const action = target.dataset.a;

  if (target.dataset.lang) {
    const picked = isSupported(target.dataset.lang) ? target.dataset.lang : DEFAULT_LANGUAGE;
    if (!state.onboarded) {
      state.language = picked;
      render();
      return;
    }
    feedback('tap');
    setLanguage(picked);
    return;
  }

  if (target.dataset.key !== undefined) {
    const digit = target.dataset.key;
    const onOnlineSecret = state.screen === 'online' && state.online.view === 'secret';
    const secretEntry = state.screen === 'secret' || onOnlineSecret;
    const input = secretEntry ? state.secretInput : state.guessInput;
    const length = rule().length;
    /* The attack row already carries the HACK's cracked places, so the keypad
       fills only what is left, and a planted digit counts as spent. */
    const room = secretEntry ? length : guessRoom(length);
    const used = secretEntry ? input : keysInUse(length);
    if (!rule().duplicates && used.includes(digit)) {
      notify(txt(rule().symbolSet === 'hex' ? 'noDuplicateSymbol' : 'noDuplicate'));
      return;
    }
    if (!alphabet().includes(digit)) return;
    if (input.length < room) input.push(digit);
    feedback('tap');
    render();
    return;
  }

  if (target.dataset.len !== undefined) {
    const length = Number(target.dataset.len);
    if (!Pro.PRO_LENGTHS.includes(length)) return;
    if (!Pro.canUseLength(state.entitled, length)) {
      openPro(txt('proDigitsGate'));
      return;
    }
    state.length = length;
    syncSpec();
    feedback('tap');
    render();
    return;
  }

  if (target.dataset.level) {
    const level = target.dataset.level;
    if (!LEVELS.includes(level)) return;
    if (!Pro.canUseLevel(state.entitled, level)) {
      openPro(txt('proLevelsGate'));
      return;
    }
    state.level = level;
    feedback('tap');
    render();
    return;
  }

  if (target.dataset.memo !== undefined) {
    const digit = target.dataset.memo;
    if (state.memo[digit] !== undefined) state.memo[digit] = (state.memo[digit] + 1) % 3;
    feedback('tap');
    render();
    return;
  }

  if (target.dataset.size) {
    if (TEXT_SIZES.includes(target.dataset.size)) {
      state.textSize = target.dataset.size;
      write(STORE.textSize, state.textSize);
      applyTextSize();
    }
    feedback('tap');
    render();
    return;
  }

  if (target.dataset.speed) {
    if (SPEED_IDS.includes(target.dataset.speed)) {
      state.speed = target.dataset.speed;
      write(STORE.speed, state.speed);
    }
    feedback('tap');
    render();
    return;
  }

  if (target.dataset.pos !== undefined && state.hackChoice === 'pick') {
    state.hackPick.position = Number(target.dataset.pos);
    feedback('tap');
    render();
    return;
  }

  if (target.dataset.digit !== undefined && state.hackChoice === 'pick') {
    state.hackPick.digit = target.dataset.digit;
    feedback('tap');
    render();
    return;
  }

  if (target.dataset.olen !== undefined) {
    const length = Number(target.dataset.olen);
    if (Online.ONLINE_LENGTHS.includes(length)) {
      state.online.length = length;
      state.online.spec = buildOnlineSpec();
    }
    feedback('tap');
    render();
    return;
  }

  /* The friend room's clock: no limit (the default), 30, 60 or 90 seconds. A
     quick match has no such button — its clock comes from the board. */
  if (target.dataset.oturn !== undefined) {
    if (!Online.onlineUnlocked(state.entitled)) {
      openPro(txt('onlineProGate'));
      return;
    }
    const pick = Number(target.dataset.oturn);
    if (Online.TURN_CHOICES.includes(pick)) {
      state.online.turnSeconds = pick;
      state.online.spec = buildOnlineSpec();
    }
    feedback('tap');
    render();
    return;
  }

  if (target.dataset.stamp !== undefined) {
    onlineSendStamp(target.dataset.stamp);
    return;
  }

  switch (action) {
    case 'battle':
      feedback('tap');
      syncSpec();
      state.screen = 'setup';
      render();
      return;
    case 'play':
      feedback('tap');
      startMatch();
      return;
    case 'lock':
      if (state.secretInput.length !== rule().length) return;
      feedback('tap');
      lockSecret();
      return;
    case 'guess-del':
      state.guessInput.pop();
      feedback('tap');
      render();
      return;
    case 'secret-del':
      state.secretInput.pop();
      feedback('tap');
      render();
      return;
    case 'submit':
      submitGuess();
      return;
    case 'hack-use':
      state.hackChoice = 'pick';
      state.hackPick = { position: 0, digit: '0' };
      render();
      return;
    case 'hack-skip':
      if (state.made < state.capacity) {
        state.hackChoice = null;
        state.message = txt('twoGuesses');
        render();
      } else {
        passToCpu('pass');
      }
      return;
    case 'hack-confirm':
      resolvePlayerHack(state.hackPick.position, state.hackPick.digit);
      return;
    case 'hack-back':
      state.hackChoice = 'banner';
      render();
      return;
    case 'rematch':
      feedback('tap');
      startMatch();
      return;
    case 'change-setup':
      feedback('tap');
      cancelClock();
      syncSpec();
      resetGame();
      state.screen = 'setup';
      render();
      return;
    case 'how':
      state.screen = 'how';
      render();
      return;
    case 'record':
      state.screen = 'record';
      render();
      return;
    case 'memo-toggle':
      state.memoOpen = !state.memoOpen;
      feedback('tap');
      render();
      return;
    case 'settings':
      feedback('tap');
      openSettings();
      return;
    case 'settings-back':
      feedback('tap');
      closeSettings();
      return;
    case 'toggle-sound':
      state.sound = !state.sound;
      write(STORE.sound, state.sound ? 'on' : 'off');
      feedback('tap');
      render();
      return;
    case 'toggle-haptics':
      state.haptics = !state.haptics;
      write(STORE.haptics, state.haptics ? 'on' : 'off');
      feedback('tap');
      render();
      return;
    case 'pro-open':
      feedback('tap');
      openPro();
      return;
    case 'pro-close':
      feedback('tap');
      closePro();
      return;
    case 'pro-buy':
      buyPro();
      return;
    case 'pro-restore':
      restorePro();
      return;
    case 'pro-dup':
      if (!state.entitled) {
        openPro();
        return;
      }
      state.options.duplicates = !state.options.duplicates;
      if (state.screen !== 'battle') syncSpec();
      feedback('tap');
      render();
      return;
    case 'pro-hex':
      if (!state.entitled) {
        openPro();
        return;
      }
      state.options.hex = !state.options.hex;
      if (state.screen !== 'battle') syncSpec();
      feedback('tap');
      render();
      return;
    case 'lang-continue':
      state.onboarded = true;
      write(STORE.onboarded, '1');
      write(STORE.language, state.language);
      state.screen = 'home';
      feedback('tap');
      render();
      return;
    case 'quit':
      quitMatch();
      return;
    case 'home':
      cancelClock();
      if (state.screen === 'online') closeOnline();
      else {
        resetGame();
        state.screen = 'home';
        render();
      }
      return;
    case 'online':
      feedback('tap');
      openOnline();
      return;
    case 'online-back':
      feedback('tap');
      if (state.online.client || state.online.match) closeOnline();
      else {
        state.screen = 'home';
        render();
      }
      return;
    case 'online-quick':
      feedback('tap');
      if (!Online.onlineUnlocked(state.entitled)) {
        openPro(txt('onlineProGate'));
        return;
      }
      if (!state.online.configured) {
        notify(txt('onlineNotConfigured'));
        startPractice(buildOnlineSpec());
        return;
      }
      startQuickMatch();
      return;
    case 'online-create':
      feedback('tap');
      if (!Online.onlineUnlocked(state.entitled)) {
        openPro(txt('onlineProGate'));
        return;
      }
      if (!state.online.configured) {
        notify(txt('onlineNotConfigured'));
        startPractice(quickOnlineSpec());
        return;
      }
      startFriendRoom();
      return;
    case 'online-practice':
      feedback('tap');
      if (!Online.onlineUnlocked(state.entitled)) {
        openPro(txt('onlineProGate'));
        return;
      }
      startPractice(quickOnlineSpec());
      return;
    case 'online-join-open':
      feedback('tap');
      if (!Online.onlineUnlocked(state.entitled)) {
        openPro(txt('onlineProGate'));
        return;
      }
      state.online.view = 'join';
      state.online.error = '';
      render();
      return;
    case 'online-join': {
      const field = app.querySelector('[data-code]');
      const typed = field && typeof field.value === 'string' ? field.value : '';
      state.online.typing = typed;
      joinFriendRoom(typed);
      return;
    }
    case 'online-copy':
      feedback('tap');
      shareRoomCode();
      return;
    case 'online-share':
      feedback('tap');
      shareRoomCode();
      return;
    case 'online-leave':
      if (state.online.view === 'battle' || state.online.view === 'secret') {
        if (!window.confirm(txt('onlineQuitConfirm'))) return;
      }
      closeOnline();
      return;
    case 'online-dup':
      if (!Online.onlineUnlocked(state.entitled)) {
        openPro(txt('onlineProGate'));
        return;
      }
      state.online.duplicates = !state.online.duplicates;
      state.online.spec = buildOnlineSpec();
      feedback('tap');
      render();
      return;
    case 'online-hex':
      if (!Online.onlineUnlocked(state.entitled)) {
        openPro(txt('onlineProGate'));
        return;
      }
      state.online.hex = !state.online.hex;
      state.online.spec = buildOnlineSpec();
      feedback('tap');
      render();
      return;
    case 'online-lock':
      lockOnlineSecret();
      return;
    case 'online-secret-del':
      state.secretInput.pop();
      feedback('tap');
      render();
      return;
    /* The battle keypad's ⌫ is built with the online prefix, so it arrives as
       `online-guess-del`. It used to be wired as `online-del` only, and the
       button did nothing in an online duel at all. Both names work: the old
       one stays for any screen or test that still spells it that way. */
    case 'online-guess-del':
    case 'online-del':
      state.guessInput.pop();
      feedback('tap');
      render();
      return;
    case 'online-mute':
      state.online.muted = !state.online.muted;
      write(STORE.onlineMuted, state.online.muted ? '1' : '0');
      if (state.online.muted) state.online.receivedStamp = null;
      feedback('tap');
      render();
      return;
    case 'online-submit':
      onlineSubmitGuess();
      return;
    case 'online-hack-use':
      state.hackChoice = 'pick';
      state.hackPick = { position: 0, digit: '0' };
      render();
      return;
    case 'online-hack-skip':
      onlineSkipHack();
      return;
    case 'online-hack-confirm':
      onlineConfirmHack();
      return;
    case 'online-hack-back':
      state.hackChoice = 'banner';
      render();
      return;
    case 'online-rematch':
      feedback('tap');
      if (state.online.match) state.online.match.requestRematch();
      render();
      return;
    case 'back':
      state.screen = 'home';
      render();
      return;
    default:
      return;
  }
}

document.addEventListener('click', handleClick);
applyTextSize();
render();
playOpening();
if (Pro.mode() === 'store') refreshEntitlement();
/* A page that the wire reloaded to clear a wedged socket (onlineRevive) comes
   straight back into the room it was in. */
resumeOnlineRoom();

/* Exposed for the contract tests: the tempo table, the text sizes, the opening
   timing and the storage keys are part of the release contract. */
export const RELEASE = {
  version: APP_VERSION,
  speeds: SPEEDS,
  defaultSpeed: DEFAULT_SPEED,
  textSizes: TEXT_SIZES,
  opening: { duration: OPENING_MS, unlock: OPENING_UNLOCK_MS },
  storage: STORE,
};

/* A test hook for the online half: it drives the same clock and the same
   practice bot the screens drive, without waiting on real seconds. No screen
   reads this. */
export function onlineDebug() {
  return {
    state,
    pump: onlinePump,
    match: () => state.online.match,
    session: () => state.online.session,
    /* The watcher and the resume path run on a real clock on a phone; a test
       calls them directly instead of waiting seconds. */
    watch: () => onlineWatch(),
    resume: () => onlineResume(),
    revive: () => onlineRevive(module_step()),
    resumeRoom: () => resumeOnlineRoom(),
    render: () => render(),
  };
}

/* The wire's own step, for the revive test: the app only ever reads this from
   the client the online flow created. */
function module_step() {
  const client = state.online.client;
  return client && typeof client.step === 'function' ? client.step() : null;
}
