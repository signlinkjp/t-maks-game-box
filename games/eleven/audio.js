// The two sounds of ELEVEN GAME, generated exactly like `SoundTone.swift`.
//
// A correct number is C6 → E6, a rising major third. A miss is a low, slightly
// detuned buzz built from the odd harmonics of 138 Hz. Both are short on purpose:
// the correct chime ends before the next turn begins, and the buzz only plays when
// the game is over, so no sound ever reaches the microphone.

const CORRECT_NOTES = [
  { frequency: 1046.50, seconds: 0.060, amplitude: 0.55 },
  { frequency: 1318.51, seconds: 0.080, amplitude: 0.50 }
];
const CORRECT_GAP = 0.010;
const WRONG_FUNDAMENTAL = 138.0;
const WRONG_SECONDS = 0.24;

export const SAMPLE_RATE = 44100;

function correctSamples(rate) {
  const out = new Float32Array(Math.ceil(rate * 0.16));
  let cursor = 0;
  const attack = 0.004;
  const release = 0.020;
  CORRECT_NOTES.forEach((note, index) => {
    const count = Math.max(1, Math.round(note.seconds * rate));
    for (let step = 0; step < count; step += 1) {
      const time = step / rate;
      const rise = Math.min(1, time / attack);
      const fall = Math.min(1, Math.max(0, note.seconds - time) / release);
      const wave = Math.sin(2 * Math.PI * note.frequency * time);
      out[cursor + step] = wave * note.amplitude * rise * fall;
    }
    cursor += count;
    if (index < CORRECT_NOTES.length - 1) cursor += Math.max(0, Math.round(CORRECT_GAP * rate));
  });
  return out;
}

function wrongSamples(rate) {
  const count = Math.max(1, Math.round(WRONG_SECONDS * rate));
  const out = new Float32Array(count);
  const attack = 0.006;
  const release = 0.030;
  const harmonics = [1, 3, 5];
  const tremolo = 26;
  for (let step = 0; step < count; step += 1) {
    const time = step / rate;
    const rise = Math.min(1, time / attack);
    const fall = Math.min(1, Math.max(0, WRONG_SECONDS - time) / release);
    let wave = 0;
    for (const harmonic of harmonics) {
      wave += Math.sin(2 * Math.PI * WRONG_FUNDAMENTAL * harmonic * time) / harmonic;
    }
    const edge = 0.75 + 0.25 * Math.sin(2 * Math.PI * tremolo * time);
    out[step] = wave * 0.34 * rise * fall * edge;
  }
  return out;
}

/** The game's sound effects, played on the Web Audio clock. */
export class SoundEffects {
  constructor() {
    this.isEnabled = true;
    this.context = null;
    this.buffers = {};
  }

  get supported() {
    return typeof window !== 'undefined' && !!(window.AudioContext || window.webkitAudioContext);
  }

  /** Called from the first tap: a WebView only starts audio from a gesture. */
  prepare() {
    if (!this.supported) return;
    if (!this.context) {
      const Context = window.AudioContext || window.webkitAudioContext;
      this.context = new Context();
      this.buffers.correct = this.#buffer(correctSamples(this.context.sampleRate));
      this.buffers.wrong = this.#buffer(wrongSamples(this.context.sampleRate));
    }
    if (this.context.state === 'suspended') this.context.resume().catch(() => {});
  }

  #buffer(samples) {
    const buffer = this.context.createBuffer(1, samples.length, this.context.sampleRate);
    buffer.copyToChannel(samples, 0);
    return buffer;
  }

  play(kind) {
    if (!this.isEnabled || !this.context) return;
    const buffer = this.buffers[kind];
    if (!buffer) return;
    const source = this.context.createBufferSource();
    const gain = this.context.createGain();
    gain.gain.value = 0.9;
    source.buffer = buffer;
    source.connect(gain).connect(this.context.destination);
    source.start();
  }

  stop() {
    if (this.context && this.context.state === 'running') this.context.suspend().catch(() => {});
  }
}

/** v1.2.0 — the phone answers in the hand. `navigator.vibrate` needs VIBRATE. */
export class Haptics {
  constructor() {
    this.isEnabled = true;
  }

  get supported() {
    return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
  }

  play(kind) {
    if (!this.isEnabled || !this.supported) return;
    if (kind === 'success') navigator.vibrate(28);
    else if (kind === 'warning') navigator.vibrate([0, 55, 45, 55]);
    else navigator.vibrate(10);
  }
}
