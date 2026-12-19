// Speech recognition for the Android port.
//
// The iOS app owns a native recogniser (SFSpeechRecognizer). A WebView can only
// reach the Web Speech API, and not every Android WebView has it. So this module
// answers honestly whether it can listen, hands the app the transcript it hears,
// and the app falls back to the numeric tap pad (`TAP_PAD`) when it cannot.
//
// One recognition per turn, exactly like the app: the turn's own language, interim
// results (the app credits an early hit the way Build 27/40 does), and a stop the
// app can call at any moment.

const Recognition = typeof window !== 'undefined'
  ? (window.SpeechRecognition || window.webkitSpeechRecognition)
  : undefined;

export class Speech {
  constructor() {
    this.recognition = null;
    this.listening = false;
    this.handlers = null;
    this.stopping = false;
    this.session = 0;
  }

  get supported() {
    return Boolean(Recognition);
  }

  /** The reason the microphone cannot be used, in a form the app can report. */
  static get unavailableReason() {
    return Recognition ? null : 'unsupported';
  }

  start({ locale, onPartial, onFinal, onError, onEnd }) {
    if (!this.supported) {
      onError?.('unsupported');
      return false;
    }
    this.stop();
    const session = ++this.session;
    const recognition = new Recognition();
    recognition.lang = locale;
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 3;
    this.recognition = recognition;
    this.handlers = { onPartial, onFinal, onError, onEnd };
    this.stopping = false;

    recognition.onstart = () => {
      if (session !== this.session) return;
      this.listening = true;
    };
    recognition.onresult = (event) => {
      if (session !== this.session) return;
      const result = event.results[event.results.length - 1];
      const texts = [];
      for (let index = 0; index < result.length; index += 1) {
        const alternative = result[index];
        if (alternative && alternative.transcript) texts.push(alternative.transcript.trim());
      }
      if (!texts.length) return;
      if (result.isFinal) this.handlers?.onFinal?.(texts);
      else this.handlers?.onPartial?.(texts);
    };
    recognition.onerror = (event) => {
      if (session !== this.session) return;
      const code = event?.error ?? 'error';
      // A silent turn is not an error: the ring is the only limit the game has.
      if (code === 'no-speech' || code === 'aborted') return;
      this.handlers?.onError?.(code);
    };
    recognition.onend = () => {
      if (session !== this.session) return;
      this.listening = false;
      this.recognition = null;
      if (!this.stopping) this.handlers?.onEnd?.();
    };

    try {
      recognition.start();
      return true;
    } catch {
      this.recognition = null;
      this.listening = false;
      onError?.('start-failed');
      return false;
    }
  }

  stop() {
    const recognition = this.recognition;
    if (!recognition) {
      this.listening = false;
      return;
    }
    this.stopping = true;
    this.recognition = null;
    this.listening = false;
    this.session += 1;
    try {
      recognition.onresult = null;
      recognition.onerror = null;
      recognition.onend = null;
      recognition.abort();
    } catch {
      // nothing to abort
    }
  }
}
