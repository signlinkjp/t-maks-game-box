// ELEVEN GAME — the Android screen.
//
// A faithful port of the published iOS app (`Sources/ElevenGame/ContentView.swift`):
// the fixed header with its three switches, the ring around the number, the one
// verdict line, 最初から / 続きから, the tip, the result card with its share button,
// the nine-section rules sheet and the settings sheet with ELEVEN Pro.
//
// The rules, the colours, the copy in twelve languages and the number words come
// from engine.js and the generated i18n.js, so this file only draws and drives.

import {
  MODES, LANGUAGES, language, languageTitle, copyFor,
  judge, GameSession, TurnCountdown, DIFFICULTIES, STANDARD_DIFFICULTY,
  difficultySeconds, ringPhase, timerTitle, timerCaption, remainingText,
  instructionText, modeTitle, ruleSubtitle, ruleSections, verdictText, guideText,
  shareText, resultText, effectiveMode, isLocked, PRO_PRODUCT_ID, ENTRIES, expectedDescription,
  TEXT_SIZES, textSize, TEXT_SIZE_LABELS, TEXT_SIZE_TITLES,
  languageForDevice, recognizerLocale, PRIVACY_POLICY_URL, OPENING_MS, NEXT_TURN_DELAY_MS
} from './engine.js';
import { SoundEffects, Haptics } from './audio.js';
import { Speech } from './speech.js';
import { TAP_PAD_HINT, COPIED_TEXT } from './android-copy.js';

const KEY = {
  mode: 'elevenGameMode',
  language: 'elevenPrimaryLanguage',
  sound: 'freshBuild30SoundEffectsEnabled',
  difficulty: 'freshBuild30TimerDifficulty',
  hints: 'freshBuild31HintEnabled',
  haptics: 'freshBuild38HapticsEnabled',
  textSize: 'freshBuild39TextSize',
  pro: 'elevenProEntitled'
};

const store = {
  get(name, fallback) {
    try {
      const value = window.localStorage.getItem(name);
      return value == null ? fallback : value;
    } catch {
      return fallback;
    }
  },
  set(name, value) {
    try {
      window.localStorage.setItem(name, String(value));
    } catch {
      // a WebView with storage disabled still plays; the choice just is not kept
    }
  }
};

const $ = (id) => document.getElementById(id);

// ---------------------------------------------------------------------------
// ELEVEN Pro
//
// The two extra modes are bought once. On Android the purchase must go through
// Google Play Billing; the native bridge is looked up here, and when it is not
// part of the build the Pro section says the product is not ready rather than
// pretending a purchase happened.

const PRO_BRIDGE = 'ElevenProBilling';

const pro = {
  isPro: store.get(KEY.pro, '') === '1',
  busy: false,
  failure: null,

  bridge() {
    return window.Capacitor?.Plugins?.[PRO_BRIDGE] ?? null;
  },

  async purchase() {
    if (this.busy) return;
    const bridge = this.bridge();
    this.failure = null;
    if (!bridge) {
      this.failure = 'productNotReady';
      render();
      return;
    }
    this.busy = true;
    render();
    try {
      const result = await bridge.purchase({ productId: PRO_PRODUCT_ID });
      if (result?.verified) this.unlock();
      else this.failure = 'purchaseUnverified';
    } catch (error) {
      this.failure = 'purchaseFailed';
    } finally {
      this.busy = false;
      render();
      if (!$('settings-backdrop').hidden) renderSettings();
    }
  },

  async restore() {
    if (this.busy) return;
    const bridge = this.bridge();
    this.failure = null;
    if (!bridge) {
      this.failure = 'productNotReady';
      render();
      return;
    }
    this.busy = true;
    render();
    try {
      const result = await bridge.restore({ productId: PRO_PRODUCT_ID });
      if (result?.verified) this.unlock();
      else this.failure = 'restoreFailed';
    } catch (error) {
      this.failure = 'restoreFailed';
    } finally {
      this.busy = false;
      render();
      if (!$('settings-backdrop').hidden) renderSettings();
    }
  },

  unlock() {
    this.isPro = true;
    store.set(KEY.pro, '1');
    render();
    if (!$('settings-backdrop').hidden) renderSettings();
  }
};

// ---------------------------------------------------------------------------
// State

const state = {
  storedMode: store.get(KEY.mode, 'countUp'),
  primary: store.get(KEY.language, '') || languageForDevice(navigator.languages ?? [navigator.language]),
  soundEnabled: store.get(KEY.sound, '1') === '1',
  hintsEnabled: store.get(KEY.hints, '1') === '1',
  hapticsEnabled: store.get(KEY.haptics, '1') === '1',
  textSizeId: store.get(KEY.textSize, 'standard'),
  difficulty: store.get(KEY.difficulty, STANDARD_DIFFICULTY),
  game: null,
  countdown: null,
  countingNumber: 0,
  cleared: 0,
  verdict: null,
  listening: false,
  processing: false,
  listeningStartedAt: 0,
  transcript: '',
  heard: { word: '—', number: '—' },
  errorMessage: '',
  forcePad: false,
  sessionId: 0,
  nextTurnTimer: null,
  openingTask: null,
  hasPlayedOpening: false
};

function copy() {
  return copyFor(state.primary);
}

function mode() {
  return effectiveMode(state.storedMode, pro.isPro);
}

const audio = new SoundEffects();
const haptics = new Haptics();
const speech = new Speech();

// ---------------------------------------------------------------------------
// Text size and the language of the whole document

function applyTextSize() {
  const size = textSize(state.textSizeId);
  document.documentElement.style.setProperty('--text-scale', String(size.scale));
  document.documentElement.style.setProperty('--number-scale', String(size.numberScale));
  document.documentElement.lang = language(state.primary).code;
}

// ---------------------------------------------------------------------------
// The clock

const now = () => performance.now() / 1000;

function tick() {
  const countdown = state.countdown;
  if (countdown) {
    const progress = countdown.progress(now());
    drawRing(progress);
    const copyNow = copy();
    const caption = state.game.isOver
      ? timerCaption(copyNow, state.difficulty)
      : `${timerCaption(copyNow, state.difficulty)}${copyNow.captionSeparator}${remainingText(copyNow, countdown.remaining(now()))}`;
    setText('timer-caption', caption);
    if (!state.processing && countdown.isExpired(now()) && !state.game.isOver) expireTurn();
  }
  if (state.listening) {
    const pulse = (Math.sin((now() - state.listeningStartedAt) * 7) + 1) / 2;
    setWidth('mic-level', 18 + pulse * 70);
  } else {
    setWidth('mic-level', 0);
  }
  window.requestAnimationFrame(tick);
}

const RING_LENGTH = 2 * Math.PI * 107;

function drawRing(progress) {
  const circle = $('ring-progress');
  const value = Math.max(0, Math.min(1, progress));
  circle.style.strokeDasharray = String(RING_LENGTH);
  circle.style.strokeDashoffset = String(RING_LENGTH * (1 - value));
  const phase = ringPhase(value);
  circle.classList.toggle('phase-calm', phase === 'calm');
  circle.classList.toggle('phase-warning', phase === 'warning');
  circle.classList.toggle('phase-critical', phase === 'critical');
}

function flashRing() {
  const flash = $('ring-flash');
  flash.classList.add('on');
  window.setTimeout(() => flash.classList.remove('on'), 110);
}

// ---------------------------------------------------------------------------
// The turn

function beginClock() {
  const isNewNumber = state.countingNumber !== state.game.number || !state.countdown.hasStarted;
  if (state.countdown.difficulty !== state.difficulty) {
    state.countdown = new TurnCountdown(state.difficulty);
  }
  if (isNewNumber) state.countdown.begin(now());
  else state.countdown.resume(now());
  state.countingNumber = state.game.number;
}

function setListening(value) {
  state.listening = value;
  if (value) state.listeningStartedAt = now();
  if (!value) state.countdown?.pause(now());
  render();
}

function listenOnce() {
  if (state.game.isOver) return;
  const session = ++state.sessionId;
  state.errorMessage = '';
  setListening(true);
  if (speech.supported && !state.forcePad) {
    const started = speech.start({
      locale: recognizerLocale(state.primary, state.game.expectedLanguage),
      onPartial: (texts) => {
        if (session !== state.sessionId || state.game.isOver) return;
        state.transcript = texts[0] ?? '';
        render();
        // Build 27/40: a stable PARTIAL may only ever score, never punish.
        const result = judge(texts, state.game.number, state.primary, state.game.expectedLanguage);
        if (result.kind === 'correct') decide(texts);
      },
      onFinal: (texts) => {
        if (session !== state.sessionId) return;
        state.transcript = texts[0] ?? '';
        decide(texts);
      },
      onError: (code) => {
        if (session !== state.sessionId) return;
        state.errorMessage = '';
        state.forcePad = true;
        showPad(true);
      },
      onEnd: () => {
        if (session !== state.sessionId) return;
        setListening(false);
        if (!state.game.isOver) {
          // Nothing decided: the same number waits for another go inside the ring.
          window.setTimeout(() => {
            if (session === state.sessionId && !state.game.isOver) listenOnce();
          }, 120);
        }
      }
    });
    if (!started) {
      state.forcePad = true;
      showPad(true);
      setListening(true);
      beginClock();
      return;
    }
    beginClock();
    showPad(state.forcePad);
  } else {
    showPad(true);
    beginClock();
  }
}

function decide(texts) {
  if (state.game.isOver) return;
  speech.stop();
  state.processing = true;
  const result = judge(texts, state.game.number, state.primary, state.game.expectedLanguage);
  applyResult(result);
}

function applyResult(result) {
  const answered = state.game.number;
  state.game.apply(result);
  switch (result.kind) {
    case 'correct':
      state.verdict = { kind: 'correct', number: state.game.number, expected: state.game.expectedLanguage };
      state.cleared += 1;
      state.heard = { word: wordFor(answered, result.language), number: String(answered) };
      state.countdown.reset();
      state.countingNumber = 0;
      flashRing();
      playSound('correct');
      haptics.play('success');
      break;
    case 'wrong':
      state.verdict = { kind: 'wrong', heard: result.heard, expected: result.expected };
      showPad(false);
      state.heard = { word: result.heard, number: String(numberFromText(result.heard) ?? '—') };
      setListening(false);
      playSound('wrong');
      haptics.play('warning');
      break;
    default:
      state.verdict = { kind: 'uncertain' };
      break;
  }
  state.processing = false;
  state.transcript = '';
  render();
  if (result.kind === 'correct' && !state.game.isOver) {
    state.nextTurnTimer = window.setTimeout(() => {
      if (!state.game.isOver) listenOnce();
    }, NEXT_TURN_DELAY_MS);
  } else if (result.kind === 'uncertain' && state.listening && !state.game.isOver) {
    state.nextTurnTimer = window.setTimeout(() => {
      if (!state.game.isOver) listenOnce();
    }, 150);
  }
}

function numberFromText(text) {
  const value = Number(String(text).trim());
  return Number.isFinite(value) ? value : null;
}

function tapNumber(value) {
  if (state.game.isOver || !state.listening) return;
  haptics.play('tap');
  const correct = value === state.game.number;
  if (correct) {
    applyResult({ kind: 'correct', language: state.game.expectedLanguage ?? state.primary });
  } else {
    const asked = state.game.expectedLanguage ?? state.primary;
    applyResult({
      kind: 'wrong',
      heard: wordFor(value, asked),
      expected: expectedDescription(state.game.number, state.game.expectedLanguage)
    });
  }
}

function expireTurn() {
  if (state.game.isOver) return;
  speech.stop();
  const expected = expectedDescription(state.game.number, state.game.expectedLanguage);
  state.game.expire();
  state.verdict = { kind: 'expired', expected };
  setListening(false);
  showPad(false);
  playSound('wrong');
  haptics.play('warning');
  render();
}

function playSound(kind) {
  audio.isEnabled = state.soundEnabled;
  audio.play(kind);
}

// ---------------------------------------------------------------------------
// The two footer buttons and the main button

function restart() {
  state.sessionId += 1;
  window.clearTimeout(state.nextTurnTimer);
  speech.stop();
  state.game = new GameSession(mode(), state.primary);
  state.countdown = new TurnCountdown(state.difficulty);
  state.countingNumber = 0;
  state.cleared = 0;
  state.verdict = null;
  state.transcript = '';
  state.heard = { word: '—', number: '—' };
  state.listening = false;
  state.processing = false;
  showPad(false);
  render();
}

function resume() {
  if (!state.game.hasProgress) {
    restart();
    return;
  }
  state.sessionId += 1;
  window.clearTimeout(state.nextTurnTimer);
  speech.stop();
  state.game.resume();
  state.countdown = new TurnCountdown(state.difficulty);
  state.countingNumber = 0;
  state.verdict = null;
  state.transcript = '';
  state.heard = { word: '—', number: '—' };
  state.listening = false;
  state.processing = false;
  showPad(false);
  render();
}

function toggleListening() {
  audio.prepare();
  if (state.listening) {
    state.sessionId += 1;
    window.clearTimeout(state.nextTurnTimer);
    speech.stop();
    setListening(false);
    render();
    return;
  }
  if (state.game.isOver) return;
  listenOnce();
}

function selectDifficulty(id) {
  if (id === state.difficulty) return;
  state.difficulty = id;
  store.set(KEY.difficulty, id);
  if (!state.countdown.hasStarted || state.game.isOver) {
    state.countdown = new TurnCountdown(id);
    state.countingNumber = 0;
  }
  render();
}

function applySettings() {
  state.sessionId += 1;
  window.clearTimeout(state.nextTurnTimer);
  speech.stop();
  state.game = new GameSession(mode(), state.primary);
  state.countdown = new TurnCountdown(state.difficulty);
  state.countingNumber = 0;
  state.verdict = null;
  state.cleared = 0;
  state.transcript = '';
  state.heard = { word: '—', number: '—' };
  state.listening = false;
  state.processing = false;
  showPad(false);
  render();
}

// ---------------------------------------------------------------------------
// Drawing

function setText(id, value) {
  const element = $(id);
  if (element && element.textContent !== value) element.textContent = value;
}

function setWidth(id, percent) {
  const element = $(id);
  if (element) element.style.width = `${percent}%`;
}

function colourRole() {
  if (!state.game.expectedLanguage) return 'start';
  return state.game.expectedLanguage === 'english' ? 'english' : 'japanese';
}

function render() {
  const play = copy();
  applyTextSize();

  // header
  $('btn-settings').setAttribute('aria-label', play.settings);
  $('btn-sound').setAttribute('aria-label', state.soundEnabled ? play.soundOff : play.soundOn);
  $('btn-hints').setAttribute('aria-label', state.hintsEnabled ? play.hintsOff : play.hintsOn);
  $('btn-rules').setAttribute('aria-label', play.rulesButton);
  $('btn-sound').classList.toggle('on', state.soundEnabled);
  $('btn-hints').classList.toggle('hints', true);
  $('btn-hints').style.opacity = state.hintsEnabled ? '1' : '0.55';
  $('btn-rules').classList.add('rules');

  // the number panel
  setText('next-number-label', play.nextNumber);
  setText('big-number', String(state.game.number));
  const role = colourRole();
  $('big-number').className = `big-number turn-${role}`;
  $('reading').textContent = hintReading();
  const ringWrap = document.querySelector('.ring-wrap');
  ringWrap.className = `ring-wrap turn-${role}${state.hintsEnabled ? '' : ' hints-off'}`;
  const instruction = $('instruction');
  instruction.className = `instruction turn-${role}`;
  instruction.textContent = instructionText(play, state.primary, state.game.expectedLanguage);
  instruction.style.display = state.hintsEnabled ? '' : 'none';

  // the timer switch
  const segmented = $('timer-difficulty');
  segmented.innerHTML = '';
  segmented.setAttribute('aria-label', play.timerAccessibility);
  for (const item of DIFFICULTIES) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = timerTitle(play, item.id);
    if (item.id === state.difficulty) button.classList.add('selected');
    button.addEventListener('click', () => selectDifficulty(item.id));
    segmented.appendChild(button);
  }

  // the tip belongs to the moment before the first turn
  const showsTip = !state.game.isOver && !state.countdown.hasStarted && state.game.expectedLanguage == null;
  $('tip-chip').hidden = !showsTip;
  setText('tip-text', play.tipShort);

  // the recognition card
  setText('speech-state', speechStateText(play));
  setText('heard-word-label', play.heardWord);
  setText('heard-number-label', play.heardNumber);
  setText('heard-word', state.heard.word || play.emptyValue);
  setText('heard-number', state.heard.number || play.emptyValue);
  const candidate = $('candidate');
  const showsCandidate = (state.listening || state.processing) && state.transcript;
  candidate.hidden = !showsCandidate;
  if (showsCandidate) candidate.textContent = play.candidateLabel + state.transcript;
  const transcript = $('transcript');
  transcript.textContent = play.transcriptLabel + (state.transcript || play.emptyValue);
  $('speech-error').hidden = !state.errorMessage;
  setText('speech-error', state.errorMessage);
  setText('tap-pad-hint', TAP_PAD_HINT[state.primary] ?? TAP_PAD_HINT.english);
  buildPad();

  // the footer
  const isOver = state.game.isOver;
  $('result-card').hidden = !isOver;
  if (isOver) {
    setText('result-line', resultText(play, state.cleared));
    setText('result-meta', `${modeTitle(play, mode())}${play.captionSeparator}${languageTitle(state.primary)}`);
  }
  setText('share-label', play.shareButton);
  setText('restart-label', play.restartTitle);
  setText('resume-label', play.resumeTitle);
  $('btn-restart').setAttribute('aria-label', play.restartAccessibility);
  $('btn-resume').setAttribute('aria-label', play.resumeAccessibility);

  const main = $('btn-main');
  const busy = state.processing;
  setText('main-label', busy ? play.busyTitle : state.listening ? play.stopTitle : play.startTitle);
  main.className = `primary${busy ? ' busy' : state.listening ? ' listening' : ''}`;
  main.disabled = isOver || busy;

  const status = $('status-line');
  status.textContent = statusSentence(play);
  status.className = `status-line${isOver ? ' over' : ''}`;
  setText('footer-notice', play.footerNotice);
}

function hintReading() {
  // `GameJudge.expectedDescription` read with no language fixed: both words of the
  // opening turn, then only the one language the turn asks for.
  return expectedDescription(state.game.number, state.game.expectedLanguage);
}

/** The word of a number in a language, for the two values the card reports. */
function wordFor(number, languageId) {
  const entry = ENTRIES.find((item) => item.value === number && item.language === languageId);
  return entry ? entry.display : String(number);
}

function speechStateText(play) {
  if (state.processing) return play.processing;
  if (state.listening) {
    if (speech.supported && !state.forcePad) return play.listening;
    return play.lastResult;
  }
  if (state.verdict || state.game.isOver) return play.lastResult;
  return play.lastResult;
}

function statusSentence(play) {
  if (state.primary === 'japanese' && (mode() === 'countUp' || mode() === 'random')) {
    return state.game.status;
  }
  const sentence = verdictText(play, state.verdict);
  if (sentence) return sentence;
  // `guideText` falls back to the copy's opening line, which still carries its `%@`
  // placeholder (the iOS footer shows it too); the language it stands for is filled
  // in here so the Android screen never prints a stray format marker.
  return guideText(play, state.game.number, state.game.expectedLanguage, state.game.isOver)
    .replace('%@', languageTitle(state.primary));
}

function showPad(value) {
  $('tap-pad').hidden = !value;
}

function buildPad() {
  const grid = $('tap-grid');
  if (grid.childElementCount) return;
  for (let number = 1; number <= 11; number += 1) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = String(number);
    button.addEventListener('click', () => tapNumber(number));
    grid.appendChild(button);
  }
}

// ---------------------------------------------------------------------------
// The rules sheet

function openRules() {
  haptics.play('tap');
  const play = copy();
  const body = $('rules-body');
  body.innerHTML = '';
  setText('rules-done', play.done);

  const head = document.createElement('div');
  head.className = 'sheet-head';
  const title = document.createElement('h2');
  title.className = 'sheet-title';
  title.textContent = play.rulesTitle;
  const subtitle = document.createElement('p');
  subtitle.className = 'sheet-subtitle';
  subtitle.textContent = ruleSubtitle(play, mode());
  head.append(title, subtitle);
  body.appendChild(head);

  const privacy = document.createElement('a');
  privacy.className = 'sheet-link';
  privacy.href = PRIVACY_POLICY_URL;
  privacy.target = '_blank';
  privacy.rel = 'noopener';
  privacy.textContent = play.privacyPolicy;
  body.appendChild(privacy);

  const tip = document.createElement('div');
  tip.className = 'tip-card';
  tip.innerHTML = '<div class="emoji">💡</div>';
  const tipText = document.createElement('div');
  const tipTitle = document.createElement('h3');
  tipTitle.textContent = play.tipTitle;
  const tipBody = document.createElement('p');
  tipBody.textContent = play.tipBody;
  tipText.append(tipTitle, tipBody);
  tip.appendChild(tipText);
  body.appendChild(tip);

  for (const section of ruleSections(play, mode())) {
    const block = document.createElement('section');
    block.className = 'rule-section';
    const heading = document.createElement('h3');
    heading.textContent = section.heading;
    block.appendChild(heading);
    for (const line of section.lines) {
      const paragraph = document.createElement('p');
      paragraph.textContent = line;
      block.appendChild(paragraph);
    }
    if (section.showsColorGuide) {
      const guide = document.createElement('div');
      guide.className = 'colour-guide';
      for (const row of play.colourGuide) {
        const line = document.createElement('div');
        line.className = 'colour-row';
        line.innerHTML = `<span class="colour-dot ${row.role}"></span>`;
        const text = document.createElement('span');
        text.textContent = row.text;
        line.appendChild(text);
        guide.appendChild(line);
      }
      block.appendChild(guide);
    }
    body.appendChild(block);
  }

  $('rules-backdrop').hidden = false;
  body.scrollTop = 0;
  // The Android back gesture closes the sheet instead of the app.
  try { window.history.pushState({ sheet: 'rules' }, ''); } catch { /* no history */ }
}

function closeRules() {
  $('rules-backdrop').hidden = true;
}

// ---------------------------------------------------------------------------
// The settings sheet

function openSettings() {
  haptics.play('tap');
  state.sessionId += 1;
  window.clearTimeout(state.nextTurnTimer);
  speech.stop();
  setListening(false);
  renderSettings();
  $('settings-backdrop').hidden = false;
  try { window.history.pushState({ sheet: 'settings' }, ''); } catch { /* no history */ }
}

function closeSettings() {
  $('settings-backdrop').hidden = true;
  applySettings();
}

function renderSettings() {
  const play = copy();
  const body = $('settings-body');
  body.innerHTML = '';
  setText('settings-done', play.done);

  const title = document.createElement('h2');
  title.className = 'sheet-title';
  title.textContent = play.settings;
  body.appendChild(title);

  // game mode
  const modeGroup = document.createElement('div');
  modeGroup.className = 'settings-group';
  const modeTitleEl = document.createElement('h3');
  modeTitleEl.textContent = play.modeLabel;
  const modeList = document.createElement('div');
  modeList.className = 'option-list';
  const modeRows = [
    { id: 'countUp', label: play.up },
    { id: 'countDown', label: play.down },
    { id: 'random', label: play.randomMode }
  ];
  for (const row of modeRows) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'option';
    const text = document.createElement('span');
    text.textContent = row.label;
    button.appendChild(text);
    if (isLocked(row.id, pro.isPro)) {
      const badge = document.createElement('span');
      badge.className = 'badge';
      badge.textContent = play.proBadge;
      button.appendChild(badge);
    }
    if (state.storedMode === row.id) {
      const check = document.createElement('span');
      check.className = 'check';
      check.textContent = '✓';
      button.appendChild(check);
    }
    button.addEventListener('click', () => {
      state.storedMode = row.id;
      store.set(KEY.mode, row.id);
      haptics.play('tap');
      renderSettings();
    });
    modeList.appendChild(button);
  }
  modeGroup.append(modeTitleEl, modeList);

  // language
  const languageGroup = document.createElement('div');
  languageGroup.className = 'settings-group';
  const languageLabel = document.createElement('h3');
  languageLabel.textContent = play.languageLabel;
  const select = document.createElement('select');
  select.className = 'language-select';
  select.setAttribute('aria-label', play.languageLabel);
  for (const item of LANGUAGES) {
    const option = document.createElement('option');
    option.value = item.id;
    option.textContent = item.title;
    if (item.id === state.primary) option.selected = true;
    select.appendChild(option);
  }
  select.addEventListener('change', () => {
    state.primary = select.value;
    store.set(KEY.language, select.value);
    haptics.play('tap');
    renderSettings();
  });
  const gateNotice = document.createElement('p');
  gateNotice.className = 'notice';
  gateNotice.textContent = play.proGateNotice;
  languageGroup.append(languageLabel, select, gateNotice);
  body.append(modeGroup, languageGroup);

  // vibration
  const hapticGroup = document.createElement('div');
  hapticGroup.className = 'settings-group';
  const hapticRow = document.createElement('div');
  hapticRow.className = 'switch-row';
  const hapticLabel = document.createElement('span');
  hapticLabel.textContent = play.vibrationLabel;
  const hapticSwitch = document.createElement('button');
  hapticSwitch.type = 'button';
  hapticSwitch.className = `switch${state.hapticsEnabled ? ' on' : ''}`;
  hapticSwitch.setAttribute('role', 'switch');
  hapticSwitch.setAttribute('aria-checked', String(state.hapticsEnabled));
  hapticSwitch.setAttribute('aria-label', play.vibrationLabel);
  hapticSwitch.addEventListener('click', () => {
    state.hapticsEnabled = !state.hapticsEnabled;
    store.set(KEY.haptics, state.hapticsEnabled ? '1' : '0');
    haptics.isEnabled = state.hapticsEnabled;
    haptics.play('tap');
    renderSettings();
  });
  hapticRow.append(hapticLabel, hapticSwitch);
  hapticGroup.appendChild(hapticRow);
  body.appendChild(hapticGroup);

  // text size
  const sizeGroup = document.createElement('div');
  sizeGroup.className = 'settings-group';
  const sizeLabel = document.createElement('h3');
  sizeLabel.textContent = TEXT_SIZE_TITLES[state.primary] ?? TEXT_SIZE_TITLES.english;
  const segmented = document.createElement('div');
  segmented.className = 'segmented';
  for (const size of TEXT_SIZES) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = (TEXT_SIZE_LABELS[state.primary] ?? TEXT_SIZE_LABELS.english)[size.id];
    if (size.id === state.textSizeId) button.classList.add('selected');
    button.addEventListener('click', () => {
      state.textSizeId = size.id;
      store.set(KEY.textSize, size.id);
      applyTextSize();
      haptics.play('tap');
      renderSettings();
    });
    segmented.appendChild(button);
  }
  sizeGroup.append(sizeLabel, segmented);
  body.appendChild(sizeGroup);

  // ELEVEN Pro
  const proGroup = document.createElement('div');
  proGroup.className = 'settings-group';
  const proLabel = document.createElement('h3');
  proLabel.textContent = play.proSection;
  const proCard = document.createElement('div');
  proCard.className = 'pro-card';
  if (pro.isPro) {
    const unlocked = document.createElement('div');
    unlocked.className = 'pro-unlocked';
    unlocked.textContent = `✓ ${play.proUnlocked}`;
    proCard.appendChild(unlocked);
  } else {
    const benefit = document.createElement('p');
    benefit.className = 'pro-benefit';
    benefit.textContent = play.proBenefit;
    const actions = document.createElement('div');
    actions.className = 'pro-actions';
    const buy = document.createElement('button');
    buy.type = 'button';
    buy.className = 'pro-buy';
    const buyLabel = document.createElement('span');
    buyLabel.textContent = play.proUnlock;
    const price = document.createElement('span');
    price.textContent = play.priceFallback;
    buy.append(buyLabel, price);
    buy.disabled = pro.busy;
    buy.addEventListener('click', () => { haptics.play('tap'); pro.purchase(); });
    const restore = document.createElement('button');
    restore.type = 'button';
    restore.className = 'pro-restore';
    restore.textContent = play.restore;
    restore.disabled = pro.busy;
    restore.addEventListener('click', () => { haptics.play('tap'); pro.restore(); });
    actions.append(buy, restore);
    proCard.append(benefit, actions);
    if (pro.failure) {
      const failure = document.createElement('p');
      failure.className = 'error';
      failure.textContent = pro.failure === 'productNotReady'
        ? play.productNotReady
        : pro.failure === 'purchaseUnverified' ? play.purchaseUnverified : play.productLoadError.replace('{e}', '');
      proCard.appendChild(failure);
    }
  }
  proGroup.append(proLabel, proCard);
  body.appendChild(proGroup);

  const restartNotice = document.createElement('p');
  restartNotice.className = 'notice';
  restartNotice.textContent = play.restartNotice;
  body.appendChild(restartNotice);
}

// ---------------------------------------------------------------------------
// Sharing

async function share() {
  const play = copy();
  const text = shareText(play, mode(), state.cleared, state.primary);
  haptics.play('tap');
  if (navigator.share) {
    try {
      await navigator.share({ text });
      return;
    } catch {
      // the player closed the sheet: nothing to report
      return;
    }
  }
  if (await copyText(text)) showToast(COPIED_TEXT[state.primary] ?? COPIED_TEXT.english);
}

/** The clipboard: the async API where a WebView has it, a selection otherwise. */
async function copyText(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through to the selection
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    area.setSelectionRange(0, text.length);
    const copied = document.execCommand('copy');
    area.remove();
    return copied;
  } catch {
    return false;
  }
}

let toastTimer = null;

function showToast(message) {
  const toast = $('toast');
  toast.textContent = message;
  toast.hidden = false;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => { toast.hidden = true; }, 1600);
}

// ---------------------------------------------------------------------------
// Wiring

function bind() {
  $('btn-settings').addEventListener('click', openSettings);
  $('btn-rules').addEventListener('click', openRules);
  $('btn-sound').addEventListener('click', () => {
    state.soundEnabled = !state.soundEnabled;
    store.set(KEY.sound, state.soundEnabled ? '1' : '0');
    audio.isEnabled = state.soundEnabled;
    haptics.play('tap');
    render();
  });
  $('btn-hints').addEventListener('click', () => {
    state.hintsEnabled = !state.hintsEnabled;
    store.set(KEY.hints, state.hintsEnabled ? '1' : '0');
    haptics.play('tap');
    render();
  });
  $('btn-restart').addEventListener('click', () => { haptics.play('tap'); restart(); });
  $('btn-resume').addEventListener('click', () => { haptics.play('tap'); resume(); });
  $('btn-main').addEventListener('click', () => { haptics.play('tap'); toggleListening(); });
  $('btn-share').addEventListener('click', share);
  $('rules-done').addEventListener('click', closeRules);
  $('settings-done').addEventListener('click', closeSettings);
  $('rules-backdrop').addEventListener('click', (event) => {
    if (event.target === $('rules-backdrop')) closeRules();
  });
  $('settings-backdrop').addEventListener('click', (event) => {
    if (event.target === $('settings-backdrop')) closeSettings();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state.listening) {
      state.sessionId += 1;
      speech.stop();
      setListening(false);
    }
  });
  window.addEventListener('popstate', () => {
    if (!$('rules-backdrop').hidden) closeRules();
    if (!$('settings-backdrop').hidden) closeSettings();
  });
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeRules();
      closeSettings();
    }
  });
}

function playOpening() {
  if (state.hasPlayedOpening) return;
  state.hasPlayedOpening = true;
  const opening = $('opening');
  window.requestAnimationFrame(() => opening.classList.add('landed'));
  const end = () => {
    opening.classList.add('hidden');
    window.setTimeout(() => opening.remove(), 320);
  };
  state.openingTask = window.setTimeout(end, OPENING_MS);
  opening.addEventListener('click', () => {
    window.clearTimeout(state.openingTask);
    end();
  });
}

function start() {
  if (!MODES.includes(state.storedMode)) state.storedMode = 'countUp';
  if (!DIFFICULTIES.some((item) => item.id === state.difficulty)) state.difficulty = STANDARD_DIFFICULTY;
  if (!store.get(KEY.language, '')) store.set(KEY.language, state.primary);
  audio.isEnabled = state.soundEnabled;
  audio.prepare();
  haptics.isEnabled = state.hapticsEnabled;
  state.game = new GameSession(mode(), state.primary);
  state.countdown = new TurnCountdown(state.difficulty);
  bind();
  render();
  drawRing(1);
  window.requestAnimationFrame(tick);
  playOpening();
}

start();
