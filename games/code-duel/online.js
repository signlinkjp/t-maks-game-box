/* CODE DUEL — World Online Duel.
   Everything the online duel needs that is not a socket: room codes, the PRO
   gate, the eight translated stamps, and the match machine both phones run.

   Two rules keep the wire small and the promise honest:
   - A secret code never leaves the phone that picked it. The player holding
     the code answers each guess with its HIT / NEAR count, and the attacker
     only ever sees those numbers.
   - Every message is a plain object with a `t` field. realtime.js only carries
     them (Supabase Realtime Broadcast + Presence, no tables, no RLS), so the
     same objects run over a loopback in the tests and over a WebSocket in the
     app.

   The free duel stays offline; this file never touches fetch or WebSocket. */

import { SYMBOL_SETS, evaluateGuess, randomCode, chooseCpuGuess, chooseCpuHack } from './engine.js';

/* Online rooms are 3 to 7 places, and every one of them is PRO: the online
   duel is PRO to PRO, so there is no free guest seat to hand out. */
export const ONLINE_LENGTHS = [3, 4, 5, 6, 7];
export const HACKS_BY_LENGTH = { 3: 1, 4: 1, 5: 2, 6: 2, 7: 3 };

/* No I, L, O, 0 or 1: a code is read off a screen and typed on another phone. */
export const ROOM_CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const ROOM_CODE_LENGTH = 4;

/* ---------- the turn clock ----------
   A quick match must not be split over a setting nobody can see, so its clock
   is fixed by the board: a 3-place duel gets 20 seconds, a 7-place one 90, and
   HEX adds 15 because there are six letters to read as well as ten digits. A
   friend room picks its own clock (the default is no clock at all, for two
   people who are on the phone to each other).

   A turn that runs out is passed, not lost — but a player who lets two turns
   in a row run out has left, and the duel is theirs to lose. */
export const QUICK_TURN_BY_LENGTH = { 3: 20, 4: 30, 5: 45, 6: 60, 7: 90 };
export const HEX_TURN_BONUS = 15;
export const TURN_CHOICES = [0, 30, 60, 90];
export const DEFAULT_TURN_SECONDS = 0;
export const MIN_TURN_SECONDS = 10;
export const MAX_TURN_SECONDS = 300;
/* Consecutive turns spent at zero before the duel is lost. Any move of that
   side's own puts its count back to zero. */
export const AFK_LIMIT = 2;
/* How long the waiting phone waits past the other side's deadline before it
   passes the turn for them: a phone that died mid-duel must not hold the other
   on the battle screen for ever. */
export const PEER_GRACE_SECONDS = 15;
/* Stamps: one every two seconds per phone, and the receiving phone drops
   anything a thumb could not have tapped in between (a spamming peer). */
export const STAMP_COOLDOWN_MS = 2000;
export const STAMP_FLOOR_MS = 600;

/* Stamps travel as an id and are drawn in the reader's own language. */
export const STAMPS = [
  { id: 'nice', emoji: '👏' },
  { id: 'close', emoji: '🎯' },
  { id: 'thinking', emoji: '🤔' },
  { id: 'gg', emoji: '🤝' },
  { id: 'again', emoji: '🔁' },
  { id: 'wow', emoji: '😮' },
  { id: 'gl', emoji: '🍀' },
  { id: 'oops', emoji: '😅' },
];
export const STAMP_IDS = STAMPS.map((s) => s.id);
export const STAMP_EMOJI = Object.fromEntries(STAMPS.map((s) => [s.id, s.emoji]));

export function stampKey(id) {
  return `stamp${String(id).slice(0, 1).toUpperCase()}${String(id).slice(1)}`;
}

/* ---------- the room's rules ---------- */

/* A clock from anywhere: 0 (or anything unusable) is "no limit", a number is
   held between ten seconds and five minutes so a frame cannot set 0.3 s or a
   day. */
export function normalizeTurnSeconds(value) {
  const seconds = Number(value);
  if (!Number.isFinite(seconds) || seconds <= 0) return 0;
  const whole = Math.round(seconds);
  if (whole < 1) return 0;
  return Math.min(MAX_TURN_SECONDS, Math.max(MIN_TURN_SECONDS, whole));
}

/* The quick-match clock a board gets, fixed by the board itself. */
export function quickTurnSeconds(specInput = {}) {
  const spec = normalizeOnlineSpec(specInput);
  const base = QUICK_TURN_BY_LENGTH[spec.length] || QUICK_TURN_BY_LENGTH[3];
  return base + (spec.symbolSet === 'hex' ? HEX_TURN_BONUS : 0);
}

/* A 3 to 7 place board with the same HACK table the CPU duel uses:
   3/4 places = 1 hack, 5/6 = 2, 7 = 3. */
export function onlineSpec({ length = 3, duplicates = false, hex = false, turnSeconds = DEFAULT_TURN_SECONDS } = {}) {
  const places = ONLINE_LENGTHS.includes(Number(length)) ? Number(length) : 3;
  const set = hex ? 'hex' : 'decimal';
  return {
    id: `online${places}`,
    length: places,
    hacks: HACKS_BY_LENGTH[places],
    duplicates: duplicates === true,
    symbolSet: set,
    alphabet: [...SYMBOL_SETS[set]],
    turnSeconds: normalizeTurnSeconds(turnSeconds),
  };
}

/* Rebuild a spec from anything that came off the wire: only the four facts
   that matter, never a supplied alphabet. */
export function normalizeOnlineSpec(input = {}) {
  const source = input || {};
  return onlineSpec({
    length: source.length,
    duplicates: source.duplicates === true,
    hex: source.symbolSet === 'hex' || source.hex === true,
    turnSeconds: source.turnSeconds,
  });
}

/* The room's identity in one short string: places, the rules, and the clock. */
export function specKey(specInput) {
  const spec = normalizeOnlineSpec(specInput);
  return `${spec.length}${spec.duplicates ? 'r' : ''}${spec.symbolSet === 'hex' ? 'h' : ''}${
    spec.turnSeconds ? `t${spec.turnSeconds}` : ''
  }`;
}

/* PRO gating, in one place: the online duel is PRO to PRO.
   - making a room (friend or quick match) is PRO;
   - joining someone else's room is PRO too, so both phones are on the same
     side of the paywall and a room never mixes rules nobody paid for. */
export function onlineUnlocked(entitled) {
  return entitled === true;
}

export const canCreateRoom = onlineUnlocked;
export const canJoinRoom = onlineUnlocked;

/* ---------- room codes ---------- */

export function makeRoomCode(random = Math.random) {
  let code = '';
  for (let i = 0; i < ROOM_CODE_LENGTH; i++) {
    code += ROOM_CODE_ALPHABET[Math.floor(random() * ROOM_CODE_ALPHABET.length)];
  }
  return code;
}

/* "ab-cd" -> "ABCD". Anything with a character outside the alphabet, or the
   wrong length, is not a room code at all. */
export function normalizeRoomCode(raw) {
  const cleaned = String(raw || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
  if (cleaned.length !== ROOM_CODE_LENGTH) return '';
  for (const ch of cleaned) if (!ROOM_CODE_ALPHABET.includes(ch)) return '';
  return cleaned;
}

export function roomTopic(code) {
  return `duel-room-${String(code)}`;
}

export function lobbyTopic() {
  return 'duel-lobby-v1';
}

/* Both players compute the same channel name from the same two ids. */
export function pairTopic(a, b) {
  const [first, second] = [String(a), String(b)].sort();
  return `duel-pair-${first}-${second}`;
}

/* Who this phone may invite out of the lobby, smallest id first.

   Every other searching phone is a candidate, whatever board it picked: the
   inviter's board travels in the invite (`pair.spec`) and the guest takes it
   from `start`, so a 3-place phone and a 5-place phone meet and play the
   inviter's rules. The match used to require an identical spec key, and that
   is what left two players in the same lobby watching 「相手を探しています…」
   for ever — each one able to see the other, neither one able to pair.

   `tried` skips ids a pair channel already came up empty for, so one stale
   presence entry (a phone that closed its screen a moment ago) cannot hold a
   searching phone hostage: the invite goes to the next candidate instead. */
export function quickWaiters(members, clientId, tried = []) {
  const skip = new Set((tried || []).map((key) => String(key)));
  const list = [];
  for (const member of members || []) {
    if (!member || !member.key) continue;
    const key = String(member.key);
    if (key === String(clientId)) continue;
    if (member.role !== 'quick') continue;
    if (skip.has(key)) continue;
    list.push(key);
  }
  return list.sort();
}

/* ---------- what may come off the wire ----------
   Every frame is a plain object with a `t`, and the list of `t`s is closed:
   anything else is dropped before a handler sees it. Each handler then checks
   its own fields (a guess is exactly one symbol per place from this board's
   alphabet, a HACK names a place that exists and a symbol the board uses, a
   snapshot is a state and not a rewrite of the rules). A peer that is not
   playing by the rules is simply not heard — nothing it sends is trusted, and
   the one frame that ever carries a secret is still `reveal`, after the duel. */
export const DUEL_TYPES = [
  'peer', 'start', 'commit', 'guess', 'feedback', 'hack', 'hackResult', 'hackSkip',
  'turn', 'timeout', 'stamp', 'rematch', 'leave', 'syncRequest', 'sync', 'reveal',
];
const DUEL_TYPE_SET = new Set(DUEL_TYPES);
export const MAX_SNAPSHOT_HISTORY = 400;

export function isDuelFrame(message) {
  if (!message || typeof message !== 'object' || Array.isArray(message)) return false;
  if (typeof message.t !== 'string' || message.t.length > 20) return false;
  if (!DUEL_TYPE_SET.has(message.t)) return false;
  if (message.side !== undefined && message.side !== 'host' && message.side !== 'guest') return false;
  return true;
}

export function validSide(side) {
  return side === 'host' || side === 'guest';
}

/* A code is one symbol per place from the board the two phones agreed on. */
export function validCode(code, spec) {
  const board = normalizeOnlineSpec(spec);
  if (!Array.isArray(code) || code.length !== board.length) return false;
  for (const symbol of code) if (!board.alphabet.includes(symbol)) return false;
  if (!board.duplicates && new Set(code).size !== code.length) return false;
  return true;
}

/* A HACK names a place that exists on this board and a symbol it uses. */
export function validHackFrame(message, spec) {
  const board = normalizeOnlineSpec(spec);
  if (!message || !Number.isInteger(message.position)) return false;
  if (message.position < 0 || message.position >= board.length) return false;
  return board.alphabet.includes(message.symbol);
}

/* A peer id ends up inside a channel name, so it is only ever the letters,
   digits, dash and underscore the wire itself hands out. */
export function validPeerId(id) {
  return typeof id === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(id);
}

function snapshotState(state) {
  if (!state || typeof state !== 'object' || Array.isArray(state)) return null;
  if (!Number.isInteger(state.rev)) return null;
  if (!['secret', 'battle', 'result', 'left'].includes(state.phase)) return null;
  if (state.turn !== undefined && !validSide(state.turn)) return null;
  if (state.winner !== undefined && state.winner !== null && !validSide(state.winner)) return null;
  for (const key of ['history', 'specials', 'stamps']) {
    if (state[key] !== undefined && !Array.isArray(state[key])) return null;
  }
  if (Array.isArray(state.history) && state.history.length > MAX_SNAPSHOT_HISTORY) return null;
  return state;
}

/* ---------- the secret-code commitment ----------
   A phone sends a hash of its code before the duel, and the code itself only
   if both players ask to verify at the end. It cannot stop a determined cheat
   (there is no server to ask), but it stops a code from being swapped in the
   middle of a duel, and it costs one short string. */
export function secretCommit(secret, nonce) {
  const text = `${(secret || []).join('')}:${nonce || ''}`;
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}

export function makeNonce(random = Math.random) {
  return Math.floor(random() * 0xffffffff).toString(36);
}

/* ---------- the match ----------
   Both phones run this class. Each one sends the actions of its own side and
   receives the other's; the defender is the only one who can score a guess,
   because the defender is the one holding that code. */

const clone = (value) => JSON.parse(JSON.stringify(value));

export class OnlineDuel {
  constructor({ spec = onlineSpec(), side = 'host', secret = null, now = () => Date.now() } = {}) {
    this.spec = normalizeOnlineSpec(spec);
    this.side = side === 'guest' ? 'guest' : 'host';
    this.now = now;
    this.secret = secret ? [...secret] : null;
    this.nonce = null;
    this.pendingGuess = null;
    this.pendingHack = null;
    /* A reveal that can only be shown once this phone's own duel is decided. */
    this.pendingReveals = {};
    this.listeners = new Set();
    this.send = () => {};
    /* The sending phone's own stamp clock, and the receiving phone's gate per
       side. Neither is part of the duel's state: they are the two phones'
       own manners, not facts of the match. */
    this.lastStampAt = 0;
    this.stampSeen = { host: 0, guest: 0 };
    this.state = this.freshState();
  }

  freshState() {
    return {
      phase: 'secret',
      turn: 'host',
      capacity: 1,
      made: 0,
      moves: 0,
      hacks: { host: this.spec.hacks, guest: this.spec.hacks },
      locks: { host: [], guest: [] },
      double: { host: false, guest: false },
      commits: { host: null, guest: null },
      ready: { host: false, guest: false },
      history: [],
      specials: [],
      /* Each side's own code, learned from the other phone only after the duel
         is decided (see revealSecret / receiveReveal). */
      revealed: {},
      winner: null,
      /* How the duel ended: a cracked code, or a player who let two turns in
         a row run out. */
      endReason: null,
      waitingHack: null,
      timeUp: false,
      /* Consecutive turns each side let run to zero; a move of their own
         puts it back to zero. */
      timeouts: { host: 0, guest: 0 },
      rematch: { host: false, guest: false },
      stamps: [],
      round: 1,
      rev: 0,
      turnStartedAt: this.now(),
    };
  }

  get opponent() {
    return this.side === 'host' ? 'guest' : 'host';
  }

  other(side) {
    return side === 'host' ? 'guest' : 'host';
  }

  on(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  emit(event) {
    this.state.rev += 1;
    for (const listener of this.listeners) listener(event);
  }

  /* Where outgoing messages go: a broadcast on the room channel, or the other
     half of a practice loopback. */
  attachSend(send) {
    this.send = send;
  }

  nextId() {
    return `${this.side}-${(this.state.moves += 1)}-${Math.floor(Math.random() * 1e6).toString(36)}`;
  }

  nextMove() {
    this.state.moves += 1;
    return this.state.moves;
  }

  isMyTurn() {
    return this.state.phase === 'battle' && this.state.turn === this.side && !this.state.winner;
  }

  /* Seconds left on this turn, or null when the room has no clock at all. */
  remainingSeconds(now = this.now()) {
    if (this.state.phase !== 'battle' || this.state.winner) return 0;
    const limit = this.spec.turnSeconds;
    if (!limit) return null;
    const spent = Math.floor((now - this.state.turnStartedAt) / 1000);
    if (!Number.isFinite(spent)) return limit;
    return Math.max(0, limit - spent);
  }

  /* How long until this phone may send another stamp, in milliseconds. */
  stampWait(now = this.now()) {
    const left = STAMP_COOLDOWN_MS - (now - this.lastStampAt);
    return left > 0 ? left : 0;
  }

  /* That side moved: they are here, so their run of timeouts is over. */
  clearTimeouts(side) {
    if (validSide(side) && this.state.timeouts) this.state.timeouts[side] = 0;
  }

  /* ---------- my own moves ---------- */

  setSecret(code) {
    if (this.state.phase !== 'secret' || this.secret) return false;
    if (!Array.isArray(code) || code.length !== this.spec.length) return false;
    if (!this.spec.duplicates && new Set(code).size !== code.length) return false;
    for (const symbol of code) if (!this.spec.alphabet.includes(symbol)) return false;
    this.secret = [...code];
    this.nonce = makeNonce();
    this.state.commits[this.side] = secretCommit(this.secret, this.nonce);
    this.state.ready[this.side] = true;
    this.send('commit', { t: 'commit', side: this.side, commit: this.state.commits[this.side] });
    this.maybeBegin();
    this.emit({ type: 'change' });
    return true;
  }

  guess(code) {
    if (this.state.phase !== 'battle' || this.state.winner) return false;
    if (this.state.turn !== this.side || this.pendingGuess) return false;
    if (this.state.waitingHack === this.side) return false;
    if (!validCode(code, this.spec)) return false;
    this.clearTimeouts(this.side);
    const id = this.nextId();
    this.pendingGuess = { id, guess: [...code] };
    this.send('guess', { t: 'guess', side: this.side, id, guess: [...code], at: this.now() });
    this.emit({ type: 'change' });
    return true;
  }

  hack(position, symbol) {
    if (this.state.phase !== 'battle' || this.state.turn !== this.side) return false;
    if (this.state.waitingHack !== this.side || this.pendingHack) return false;
    if (this.state.hacks[this.side] < 1) return false;
    if (!validHackFrame({ position, symbol }, this.spec)) return false;
    this.clearTimeouts(this.side);
    const id = this.nextId();
    this.pendingHack = { id, position, symbol };
    this.send('hack', { t: 'hack', side: this.side, id, position, symbol });
    this.emit({ type: 'change' });
    return true;
  }

  skipHack() {
    if (this.state.waitingHack !== this.side) return false;
    this.clearTimeouts(this.side);
    this.state.waitingHack = null;
    this.send('hackSkip', { t: 'hackSkip', side: this.side });
    this.completeTurnIfDone(this.side);
    this.emit({ type: 'change' });
    return true;
  }

  sendStamp(id) {
    if (!STAMP_IDS.includes(id)) return false;
    if (this.state.phase === 'left') return false;
    const now = this.now();
    /* One stamp every two seconds: a button held down cannot fill the other
       phone's screen. */
    if (now - this.lastStampAt < STAMP_COOLDOWN_MS) return false;
    this.lastStampAt = now;
    const stamp = { by: this.side, id, at: now };
    this.state.stamps.push(stamp);
    if (this.state.stamps.length > 6) this.state.stamps.splice(0, this.state.stamps.length - 6);
    this.send('stamp', { t: 'stamp', side: this.side, id });
    this.emit({ type: 'stamp', id, by: this.side });
    return true;
  }

  requestRematch() {
    if (this.state.phase !== 'result') return false;
    this.state.rematch[this.side] = true;
    this.send('rematch', { t: 'rematch', side: this.side });
    if (this.state.rematch[this.side] && this.state.rematch[this.opponent]) this.resetRound();
    else this.emit({ type: 'rematch', side: this.side });
    return true;
  }

  leave() {
    if (this.state.phase === 'left') return false;
    this.send('leave', { t: 'leave', side: this.side });
    this.state.phase = 'left';
    this.state.leftBy = this.side;
    this.emit({ type: 'left', by: this.side });
    return true;
  }

  /* My own turn ran out: the turn is passed, and the second one in a row
     ends the duel. The frame carries the count so both phones agree even when
     one of the two messages is lost. */
  timeout(now = this.now()) {
    if (!this.isMyTurn()) return false;
    const seconds = this.remainingSeconds(now);
    if (seconds === null || seconds > 0) return false;
    this.pendingGuess = null;
    this.pendingHack = null;
    this.state.waitingHack = null;
    this.state.timeouts[this.side] = (this.state.timeouts[this.side] || 0) + 1;
    const count = this.state.timeouts[this.side];
    const lost = count >= AFK_LIMIT;
    this.send('timeout', { t: 'timeout', side: this.side, count, lost });
    if (lost) {
      this.finish(this.other(this.side), 'afk');
    } else {
      this.passTurn(this.side);
      /* passTurn clears the flag for the next turn; this turn ran out. */
      this.state.timeUp = true;
    }
    this.emit({ type: 'timeout', side: this.side, count, lost });
    return true;
  }

  /* The other side's turn ran out and no frame came: their phone is gone (or
     frozen). The waiting phone passes the turn for them, and the second one in
     a row ends the duel — so a player never waits for ever on a dead phone. */
  watchPeer(now = this.now()) {
    if (this.state.phase !== 'battle' || this.state.winner) return false;
    if (this.state.turn === this.side) return false;
    const limit = this.spec.turnSeconds;
    if (!limit) return false;
    const spent = (now - this.state.turnStartedAt) / 1000;
    if (!Number.isFinite(spent)) return false;
    if (spent < limit + PEER_GRACE_SECONDS) return false;
    const other = this.opponent;
    this.state.timeouts[other] = Math.min(AFK_LIMIT, (this.state.timeouts[other] || 0) + 1);
    const count = this.state.timeouts[other];
    const lost = count >= AFK_LIMIT;
    this.send('timeout', { t: 'timeout', side: other, count, lost, late: true });
    if (lost) {
      this.finish(this.side, 'afk');
    } else {
      this.passTurn(other);
      this.state.timeUp = true;
    }
    this.emit({ type: 'timeout', side: other, count, lost, late: true });
    return true;
  }

  /* ---------- what comes off the wire ---------- */

  apply(message) {
    if (!isDuelFrame(message)) return;
    if (message.side && message.side === this.side && message.t !== 'sync' && message.t !== 'start') return;
    switch (message.t) {
      case 'peer':
        this.emit({ type: 'peer', peer: message });
        break;
      case 'start':
        this.receiveStart(message);
        break;
      case 'commit':
        this.receiveCommit(message);
        break;
      case 'guess':
        this.receiveGuess(message);
        break;
      case 'feedback':
        this.receiveFeedback(message);
        break;
      case 'hack':
        this.receiveHack(message);
        break;
      case 'hackResult':
        this.receiveHackResult(message);
        break;
      case 'hackSkip':
        this.receiveHackSkip(message);
        break;
      case 'turn':
        this.receiveTurn(message);
        break;
      case 'timeout':
        this.receiveTimeout(message);
        break;
      case 'stamp':
        this.receiveStamp(message);
        break;
      case 'rematch':
        this.receiveRematch(message);
        break;
      case 'leave':
        this.receiveLeave(message);
        break;
      case 'syncRequest':
        this.send('sync', { t: 'sync', side: this.side, snapshot: this.snapshot() });
        /* A phone that reconnects after the end missed the reveal. */
        this.revealSecret();
        break;
      case 'sync':
        this.receiveSync(message);
        break;
      case 'reveal':
        this.receiveReveal(message);
        break;
      default:
        break;
    }
  }

  receiveStart(message) {
    if (this.side !== 'guest') return;
    if (message.spec) this.spec = normalizeOnlineSpec(message.spec);
    this.secret = null;
    this.nonce = null;
    this.pendingGuess = null;
    this.pendingHack = null;
    this.pendingReveals = {};
    this.state = this.freshState();
    this.state.phase = 'secret';
    this.emit({ type: 'start', spec: this.spec });
  }

  receiveCommit(message) {
    if (!validSide(message.side) || message.side === this.side) return;
    const commit = typeof message.commit === 'string' ? message.commit.slice(0, 32) : 'pending';
    this.state.commits[message.side] = commit || 'pending';
    this.state.ready[message.side] = true;
    this.maybeBegin();
    this.emit({ type: 'change' });
  }

  maybeBegin() {
    if (this.state.phase !== 'secret') return;
    if (!this.state.ready.host || !this.state.ready.guest) return;
    this.state.phase = 'battle';
    this.state.turn = 'host';
    this.state.capacity = 1;
    this.state.made = 0;
    this.state.turnStartedAt = this.now();
    this.emit({ type: 'battle' });
  }

  /* I hold the code this guess is aimed at. */
  receiveGuess(message) {
    if (this.state.phase !== 'battle' || !this.secret) return;
    if (!validSide(message.side) || message.side === this.side) return;
    if (this.state.turn !== message.side) return;
    if (!validCode(message.guess, this.spec)) return;
    this.clearTimeouts(message.side);
    const result = evaluateGuess(this.secret, message.guess);
    this.state.history.push({ by: message.side, guess: [...message.guess], result, move: this.nextMove() });
    this.send('feedback', {
      t: 'feedback',
      side: this.side,
      for: message.id,
      result: { strikes: result.strikes, balls: result.balls, isHomeRun: result.isHomeRun },
    });
    this.afterAttackStep(message.side);
    this.emit({ type: 'change' });
  }

  /* My guess was scored by the other phone. */
  receiveFeedback(message) {
    if (!this.pendingGuess || this.pendingGuess.id !== message.for) return;
    const { guess } = this.pendingGuess;
    this.pendingGuess = null;
    /* The answer is a count of this board's places, so it is held between zero
       and the length whatever the frame says. */
    const clamp = (value) => Math.min(this.spec.length, Math.max(0, Math.floor(Number(value)) || 0));
    const strikes = clamp(message.result && message.result.strikes);
    const balls = clamp(message.result && message.result.balls);
    const result = {
      strikes,
      balls,
      isOut: strikes === 0 && balls === 0,
      isHomeRun: Boolean(message.result && message.result.isHomeRun) || strikes === this.spec.length,
    };
    this.state.history.push({ by: this.side, guess, result, move: this.nextMove() });
    this.emit({ type: 'feedback', result });
    this.afterAttackStep(this.side);
    this.emit({ type: 'change' });
  }

  /* One guess is done: a finished code ends the duel, a first guess may open
     the HACK, and a full turn passes to the other phone. Every phone runs
     this same step, so both agree on whose turn it is. */
  afterAttackStep(side) {
    const last = [...this.state.history].reverse().find((h) => h.by === side && h.guess);
    if (last && last.result && last.result.isHomeRun) {
      this.finish(side);
      return;
    }
    this.state.made += 1;
    if (this.state.made === 1 && this.state.hacks[side] > 0 && this.state.waitingHack !== side) {
      this.state.waitingHack = side;
      return;
    }
    this.completeTurnIfDone(side);
  }

  completeTurnIfDone(side) {
    if (this.state.turn !== side) return;
    if (this.state.made >= this.state.capacity) this.passTurn(side);
  }

  passTurn(side) {
    if (this.state.turn !== side) return;
    const next = this.other(side);
    this.state.turn = next;
    this.state.made = 0;
    this.state.waitingHack = null;
    this.state.timeUp = false;
    this.state.capacity = this.state.double[next] ? 2 : 1;
    this.state.double[next] = false;
    this.state.turnStartedAt = this.now();
    if (side === this.side) this.send('turn', { t: 'turn', side: this.side, to: next });
    this.emit({ type: 'turn', to: next });
  }

  /* I hold the code this HACK is aimed at. */
  receiveHack(message) {
    if (this.state.phase !== 'battle' || !this.secret) return;
    if (!validSide(message.side) || message.side === this.side) return;
    if (this.state.turn !== message.side || this.state.waitingHack !== message.side) return;
    if (!validHackFrame(message, this.spec)) return;
    this.clearTimeouts(message.side);
    const hit = this.secret[message.position] === message.symbol;
    this.applyHackOutcome(message.side, message.position, message.symbol, hit);
    this.send('hackResult', { t: 'hackResult', side: this.side, for: message.id, hit });
    this.completeTurnIfDone(message.side);
    this.emit({ type: 'change' });
  }

  receiveHackResult(message) {
    if (!this.pendingHack || this.pendingHack.id !== message.for) return;
    const { position, symbol } = this.pendingHack;
    this.pendingHack = null;
    const hit = Boolean(message.hit);
    this.applyHackOutcome(this.side, position, symbol, hit);
    this.emit({ type: 'hackResult', hit });
    this.completeTurnIfDone(this.side);
    this.emit({ type: 'change' });
  }

  applyHackOutcome(attacker, position, symbol, hit) {
    this.state.hacks[attacker] = Math.max(0, this.state.hacks[attacker] - 1);
    this.state.waitingHack = null;
    this.state.specials.push({ by: attacker, kind: 'hack', position, symbol, hit, move: this.nextMove() });
    if (hit) {
      if (!this.state.locks[attacker].some((lock) => lock.position === position)) {
        this.state.locks[attacker].push({ position, symbol });
      }
      this.state.capacity = Math.max(this.state.capacity, 2);
    } else {
      this.state.double[this.other(attacker)] = true;
    }
  }

  receiveHackSkip(message) {
    if (!validSide(message.side) || message.side === this.side) return;
    if (this.state.waitingHack !== message.side) return;
    this.clearTimeouts(message.side);
    this.state.waitingHack = null;
    this.completeTurnIfDone(message.side);
    this.emit({ type: 'change' });
  }

  /* Only the phone whose turn it is may hand the turn on, and only to the
     other side — a frame that says anything else is not a turn. */
  receiveTurn(message) {
    if (!validSide(message.to)) return;
    if (message.side !== this.state.turn) return;
    if (message.to !== this.other(message.side)) return;
    if (this.state.turn === message.to) return;
    this.passTurn(this.state.turn);
    this.emit({ type: 'change' });
  }

  /* The other phone's turn ran out (or the waiting phone passed it for them).
     The count travels with the frame, so a lost duplicate cannot reset it. */
  receiveTimeout(message) {
    if (!validSide(message.side) || message.side === this.side) return;
    const raw = Math.floor(Number(message.count));
    const count = Number.isFinite(raw) && raw > 0 ? Math.min(AFK_LIMIT, raw) : 1;
    this.state.timeouts[message.side] = Math.max(this.state.timeouts[message.side] || 0, count);
    if (this.state.timeouts[message.side] >= AFK_LIMIT) {
      this.finish(this.side, 'afk');
      this.emit({ type: 'timeout', side: message.side, count, lost: true });
      return;
    }
    if (this.state.turn === message.side) {
      this.passTurn(message.side);
      this.state.timeUp = true;
    }
    this.emit({ type: 'timeout', side: message.side, count });
    this.emit({ type: 'change' });
  }

  receiveStamp(message) {
    if (!STAMP_IDS.includes(message.id)) return;
    if (!validSide(message.side) || message.side === this.side) return;
    const now = this.now();
    /* A real thumb cannot send two stamps this close: beyond that it is a
       misbehaving peer and the stamps are ignored, never drawn. */
    if (now - (this.stampSeen[message.side] || 0) < STAMP_FLOOR_MS) return;
    this.stampSeen[message.side] = now;
    const stamp = { by: message.side, id: message.id, at: now };
    this.state.stamps.push(stamp);
    if (this.state.stamps.length > 6) this.state.stamps.splice(0, this.state.stamps.length - 6);
    this.emit({ type: 'stamp', id: message.id, by: message.side });
    this.emit({ type: 'change' });
  }

  receiveRematch(message) {
    if (!validSide(message.side) || message.side === this.side) return;
    this.state.rematch[message.side] = true;
    this.emit({ type: 'rematch', side: message.side });
    if (this.state.rematch.host && this.state.rematch.guest) this.resetRound();
    else this.emit({ type: 'change' });
  }

  receiveLeave(message) {
    if (!validSide(message.side) || message.side === this.side) return;
    if (this.state.phase === 'left') return;
    this.state.leftBy = message.side;
    this.state.phase = 'left';
    this.pendingGuess = null;
    this.pendingHack = null;
    if (this.state.winner === null) this.state.winner = this.side;
    this.emit({ type: 'left', by: message.side });
    this.emit({ type: 'change' });
  }

  finish(winner, reason = 'cracked') {
    if (this.state.phase === 'result') return;
    this.state.winner = winner;
    this.state.endReason = reason;
    this.state.phase = 'result';
    this.state.endedAt = this.now();
    this.absorbPendingReveals();
    this.emit({ type: 'finished', winner });
    /* The duel is over, so each phone now hands over the code it was
       defending — and never a moment earlier. */
    this.revealSecret();
  }

  /* My own secret code, sent to the other phone. Only a decided duel may send
     it: before that the code stays on this device, which is the whole trust the
     online duel rests on. */
  revealSecret() {
    if (this.state.phase !== 'result') return false;
    if (!Array.isArray(this.secret) || !this.secret.length) return false;
    this.send('reveal', { t: 'reveal', side: this.side, secret: [...this.secret] });
    return true;
  }

  /* The other phone's code. It is shown only once this phone's own duel is
     decided: both phones settle the last guess in the same instant, so the
     other reveal can arrive a fraction early — it is held, never displayed, and
     becomes visible the moment this duel ends. */
  receiveReveal(message) {
    if (!validSide(message.side) || message.side === this.side) return;
    if (!Array.isArray(message.secret) || message.secret.length !== this.spec.length) return;
    if (!validCode(message.secret, { ...this.spec, duplicates: true })) return;
    const secret = [...message.secret];
    if (this.state.phase === 'battle') {
      this.pendingReveals[message.side] = secret;
      return;
    }
    if (this.state.phase !== 'result') return;
    this.state.revealed[message.side] = secret;
    this.emit({ type: 'reveal', side: message.side });
    this.emit({ type: 'change' });
  }

  /* A reveal held during the battle becomes the opponent code the result
     screen shows — and only then. */
  absorbPendingReveals() {
    for (const [side, secret] of Object.entries(this.pendingReveals)) {
      if (side === this.side) continue;
      this.state.revealed[side] = secret;
    }
    this.pendingReveals = {};
  }

  resetRound() {
    const round = this.state.round + 1;
    this.secret = null;
    this.nonce = null;
    this.pendingGuess = null;
    this.pendingHack = null;
    this.pendingReveals = {};
    this.state = this.freshState();
    this.state.round = round;
    this.emit({ type: 'round', round });
  }

  /* ---------- coming back after a dropped connection ---------- */

  snapshot() {
    return clone({ spec: this.spec, state: this.state });
  }

  receiveSync(message) {
    const snapshot = message.snapshot;
    if (!snapshot || typeof snapshot !== 'object') return;
    const state = snapshotState(snapshot.state);
    if (!state || state.rev <= this.state.rev) return;
    /* The two lock rows are read by the screens, so they must be lists of
       places — a rewrite of them is not a snapshot. */
    if (state.locks !== undefined) {
      if (!state.locks || typeof state.locks !== 'object') return;
      if (!Array.isArray(state.locks.host) || !Array.isArray(state.locks.guest)) return;
    }
    this.spec = normalizeOnlineSpec(snapshot.spec);
    this.state = clone(state);
    this.emit({ type: 'sync', missingSecret: this.state.phase === 'battle' && !this.secret });
    this.emit({ type: 'change' });
  }
}

/* ---------- practice ----------
   A bot on the other end of the same protocol, so the online screens can be
   played and tested with no Supabase project at all. It sees exactly what a
   person would see: its own guesses and the HIT / NEAR answers. */

export function createPracticeSession({
  spec = onlineSpec({ length: 3 }),
  level = 'regular',
  now = () => Date.now(),
  random = Math.random,
} = {}) {
  const host = new OnlineDuel({ spec, side: 'host', now });
  const bot = new OnlineDuel({ spec: { ...normalizeOnlineSpec(spec) }, side: 'guest', now });
  host.attachSend((t, payload) => {
    if (host.state.phase === 'left') return;
    bot.apply({ ...clone(payload), t });
  });
  bot.attachSend((t, payload) => host.apply({ ...clone(payload), t }));

  const session = {
    host,
    bot,
    level,
    disposed: false,
    start() {
      /* The bot picks its code as soon as the player's own is committed. */
      return true;
    },
    /* One bot decision per call, so a test can play a whole duel in a loop. */
    pump() {
      if (session.disposed) return false;
      if (host.state.phase === 'left') return false;
      if (host.state.rematch.host && !bot.state.rematch.guest) {
        bot.requestRematch();
        return true;
      }
      if (bot.state.phase === 'secret' && !bot.secret && host.state.ready.host) {
        bot.setSecret(randomCode(bot.spec, random));
        return true;
      }
      if (bot.state.phase !== 'battle' || bot.state.winner) return false;
      if (bot.state.turn !== 'guest') return false;
      if (bot.pendingGuess || bot.pendingHack) return false;
      if (bot.state.waitingHack === 'guest') {
        const decision = chooseCpuHack({
          spec: bot.spec,
          level,
          history: ownHistory(bot),
          locks: bot.state.locks.guest,
          hacksRemaining: bot.state.hacks.guest,
          guessesMadeThisTurn: bot.state.made,
          random,
        });
        if (decision) bot.hack(decision.position, decision.digit);
        else bot.skipHack();
        return true;
      }
      bot.guess(
        chooseCpuGuess({
          spec: bot.spec,
          level,
          history: ownHistory(bot),
          locks: bot.state.locks.guest,
          random,
        })
      );
      return true;
    },
    dispose() {
      session.disposed = true;
    },
  };

  bot.on((event) => {
    if (event.type === 'finished' && event.winner === 'host') bot.sendStamp('gg');
  });

  return session;
}

function ownHistory(match) {
  return match.state.history
    .filter((entry) => entry.by === match.side && entry.guess)
    .map((entry) => ({ guess: entry.guess, result: entry.result }));
}
