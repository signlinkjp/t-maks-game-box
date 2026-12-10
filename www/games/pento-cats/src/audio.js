/**
 * All sound is synthesised with Web Audio — no audio files to ship.
 * BGM and effects have separate switches; vibration is its own switch too.
 */

let ctx = null;
let master = null;
let bgmGain = null;
let sfxGain = null;
let bgmTimer = null;
let bgmStep = 0;
let started = false;
let enabledBgm = true;
let enabledSfx = true;

function cap() {
  return typeof window !== 'undefined' ? window.Capacitor : null;
}

function nativeAudio(method) {
  const c = cap();
  const plugin = c && c.Plugins && c.Plugins.BuzzAudio;
  if (plugin && typeof plugin[method] === 'function') {
    try {
      plugin[method]().catch(() => {});
    } catch {
      /* ignore */
    }
  }
}

function make() {
  if (ctx) return ctx;
  const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.9;
  master.connect(ctx.destination);
  bgmGain = ctx.createGain();
  bgmGain.gain.value = 0;
  bgmGain.connect(master);
  sfxGain = ctx.createGain();
  sfxGain.gain.value = 0.9;
  sfxGain.connect(master);
  return ctx;
}

export function unlock() {
  const c = make();
  if (!c) return;
  if (c.state === 'suspended') c.resume().catch(() => {});
  nativeAudio('activate');
  // iOS: a silent buffer in a user gesture opens the Web Audio path
  if (!started) {
    started = true;
    try {
      const b = c.createBuffer(1, 1, 22050);
      const s = c.createBufferSource();
      s.buffer = b;
      s.connect(c.destination);
      s.start(0);
    } catch {
      /* ignore */
    }
  }
  if (enabledBgm) startBgm();
}

export function setBgm(on) {
  enabledBgm = Boolean(on);
  if (!ctx) {
    if (enabledBgm) make();
    return;
  }
  if (enabledBgm) startBgm();
  else stopBgm();
}

export function setSfx(on) {
  enabledSfx = Boolean(on);
}

export function isReady() {
  return Boolean(ctx);
}

/* --------------------------------------------------------------- helpers */
function env(gain, t0, attack, hold, release, peak = 0.25) {
  gain.gain.cancelScheduledValues(t0);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t0 + attack);
  gain.gain.setValueAtTime(Math.max(0.0002, peak), t0 + attack + hold);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + attack + hold + release);
}

function tone({ type = 'sine', freq = 440, freq2 = null, at = 0, dur = 0.2, peak = 0.18, dest = null, attack = 0.012 }) {
  const c = make();
  if (!c) return;
  const t0 = c.currentTime + at;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (freq2) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq2), t0 + dur);
  env(g, t0, attack, Math.max(0.01, dur - attack - 0.05), 0.06, peak);
  osc.connect(g);
  g.connect(dest || sfxGain);
  osc.start(t0);
  osc.stop(t0 + dur + 0.1);
}

function noise({ at = 0, dur = 0.08, peak = 0.12, freq = 1800 }) {
  const c = make();
  if (!c) return;
  const t0 = c.currentTime + at;
  const len = Math.max(1, Math.floor(c.sampleRate * dur));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buf;
  const bp = c.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = freq;
  bp.Q.value = 0.9;
  const g = c.createGain();
  env(g, t0, 0.004, dur * 0.3, dur, peak);
  src.connect(bp).connect(g).connect(sfxGain);
  src.start(t0);
}

/* ------------------------------------------------------------------ sfx */
export function meow(pitch = 1) {
  if (!enabledSfx) return;
  const c = make();
  if (!c) return;
  const t0 = c.currentTime;
  const osc = c.createOscillator();
  const osc2 = c.createOscillator();
  const g = c.createGain();
  const f = c.createBiquadFilter();
  osc.type = 'sawtooth';
  osc2.type = 'triangle';
  osc.frequency.setValueAtTime(520 * pitch, t0);
  osc.frequency.linearRampToValueAtTime(840 * pitch, t0 + 0.09);
  osc.frequency.linearRampToValueAtTime(600 * pitch, t0 + 0.34);
  osc2.frequency.setValueAtTime(1040 * pitch, t0);
  osc2.frequency.linearRampToValueAtTime(1320 * pitch, t0 + 0.1);
  osc2.frequency.linearRampToValueAtTime(980 * pitch, t0 + 0.34);
  f.type = 'bandpass';
  f.frequency.setValueAtTime(1100, t0);
  f.frequency.linearRampToValueAtTime(1700, t0 + 0.12);
  f.Q.value = 2.2;
  env(g, t0, 0.035, 0.18, 0.16, 0.13);
  osc.connect(f);
  osc2.connect(f);
  f.connect(g).connect(sfxGain);
  osc.start(t0);
  osc2.start(t0);
  osc.stop(t0 + 0.42);
  osc2.stop(t0 + 0.42);
}

export function snap() {
  if (!enabledSfx) return;
  noise({ dur: 0.06, peak: 0.09, freq: 2200 });
  tone({ type: 'triangle', freq: 760, freq2: 990, dur: 0.12, peak: 0.14 });
}

export function pop() {
  if (!enabledSfx) return;
  tone({ type: 'sine', freq: 520, freq2: 820, dur: 0.1, peak: 0.1 });
}

export function error() {
  if (!enabledSfx) return;
  tone({ type: 'square', freq: 260, freq2: 190, dur: 0.16, peak: 0.06 });
}

export function ui() {
  if (!enabledSfx) return;
  tone({ type: 'sine', freq: 880, freq2: 1180, dur: 0.08, peak: 0.07 });
}

export function fanfare() {
  if (!enabledSfx) return;
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
  notes.forEach((f, i) => tone({ type: 'triangle', freq: f, at: i * 0.09, dur: 0.34, peak: 0.16 }));
  tone({ type: 'sine', freq: 261.63, at: 0, dur: 0.7, peak: 0.08 });
  setTimeout(() => meow(1.1), 260);
}

export function register() {
  if (!enabledSfx) return;
  [659.25, 880, 1108.7].forEach((f, i) => tone({ type: 'sine', freq: f, at: i * 0.08, dur: 0.26, peak: 0.12 }));
  setTimeout(() => meow(0.95), 120);
}

export function nope() {
  error();
}

/* ------------------------------------------------------------------ bgm */
const SCALE = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
const BASS = [130.81, 174.61, 196.0, 146.83];
const MELODY = [5, 3, 4, 2, 3, 1, 2, 0, 4, 5, 3, 2, 1, 2, 0, -1];

function bgmTick() {
  if (!ctx || !enabledBgm) return;
  const c = ctx;
  const t = c.currentTime + 0.06;
  const step = bgmStep++;
  const bar = Math.floor(step / 8) % 4;
  if (step % 8 === 0) {
    const b = BASS[bar];
    [b / 2, b, b * 1.5].forEach((f, i) => {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = 'sine';
      o.frequency.value = f;
      env(g, t, 0.06, 0.7, 0.4, 0.035);
      o.connect(g).connect(bgmGain);
      o.start(t);
      o.stop(t + 1.3 + i * 0.02);
    });
  }
  const note = MELODY[step % MELODY.length];
  if (note >= 0) {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'triangle';
    o.frequency.value = SCALE[note];
    env(g, t, 0.02, 0.16, 0.22, 0.05);
    o.connect(g).connect(bgmGain);
    o.start(t);
    o.stop(t + 0.5);
    const o2 = c.createOscillator();
    const g2 = c.createGain();
    o2.type = 'sine';
    o2.frequency.value = SCALE[note] * 2;
    env(g2, t, 0.02, 0.1, 0.16, 0.018);
    o2.connect(g2).connect(bgmGain);
    o2.start(t);
    o2.stop(t + 0.4);
  }
  if (step % 16 === 7) noise({ at: 0.02, dur: 0.05, peak: 0.02, freq: 5200 });
}

export function startBgm() {
  const c = make();
  if (!c || !enabledBgm) return;
  if (c.state === 'suspended') c.resume().catch(() => {});
  bgmGain.gain.cancelScheduledValues(c.currentTime);
  bgmGain.gain.setTargetAtTime(0.5, c.currentTime, 0.6);
  if (bgmTimer) return;
  bgmStep = 0;
  bgmTimer = setInterval(bgmTick, 520);
  bgmTick();
}

export function stopBgm() {
  if (!ctx) return;
  bgmGain.gain.setTargetAtTime(0, ctx.currentTime, 0.3);
  if (bgmTimer) {
    clearInterval(bgmTimer);
    bgmTimer = null;
  }
}

export function pauseAll() {
  stopBgm();
}

export function resumeAll() {
  if (enabledBgm) startBgm();
}
