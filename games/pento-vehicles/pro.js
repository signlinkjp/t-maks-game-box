/* PENTO VEHICLES — PRO purchase bridge (StoreKit 2 on iOS).
 *
 *   store        the native StoreKit plugin answered; its answer is the truth
 *   unavailable  a native build without the plugin: PRO stays closed
 *   preview      the web build (design/review): a local unlock, never a charge
 *
 * The last StoreKit answer is cached in the save file so an offline launch
 * keeps the unlock; a later "not entitled" answer from Apple clears it.
 */
const PentoPro = (() => {
  const PRODUCT_ID = typeof PRO_PRODUCT_ID !== 'undefined' ? PRO_PRODUCT_ID : 'jp.signlink.PentoVehicles.pro';
  const PLUGIN_NAME = 'StoreKit';

  const state = {
    mode: 'preview',
    owned: false,
    price: '',
    status: 'idle',
    busy: false,
    message: '',
    priceSource: 'fallback',
  };

  function capacitor() {
    return typeof window !== 'undefined' ? window.Capacitor || null : null;
  }

  function plugin() {
    const cap = capacitor();
    const store = cap && cap.Plugins && cap.Plugins[PLUGIN_NAME];
    return store && typeof store.purchase === 'function' ? store : null;
  }

  function nativePlatform() {
    const cap = capacitor();
    if (!cap) return false;
    if (typeof cap.isNativePlatform === 'function') return Boolean(cap.isNativePlatform());
    return typeof cap.platform === 'string' && cap.platform !== 'web';
  }

  function detectMode() {
    if (plugin()) return 'store';
    if (nativePlatform()) return 'unavailable';
    return 'preview';
  }

  function priceFor(language) {
    return typeof priceFallback === 'function' ? priceFallback(language) : '¥200';
  }

  function setPrice(language) {
    if (state.priceSource !== 'store') {
      state.price = priceFor(language);
      state.priceSource = 'fallback';
    }
  }

  async function refresh(language) {
    state.mode = detectMode();
    setPrice(language);
    if (state.mode === 'preview') {
      state.status = 'preview';
      return state;
    }
    if (state.mode === 'unavailable') {
      state.status = 'unavailable';
      return state;
    }
    const store = plugin();
    state.busy = true;
    state.status = 'checking';
    try {
      if (typeof store.getProducts === 'function') {
        const answer = await store.getProducts({ ids: [PRODUCT_ID] });
        const first = answer && answer.products && answer.products[0];
        if (first && first.displayPrice) { state.price = first.displayPrice; state.priceSource = 'store'; }
        if (!first) state.message = (answer && answer.message) || 'empty';
      }
      const owned = await store.entitlement({ id: PRODUCT_ID });
      state.owned = Boolean(owned && owned.entitled);
      state.status = state.owned ? 'owned' : 'ready';
    } catch ( error ) {
      state.status = state.owned ? 'owned' : 'error';
      state.message = String((error && error.message) || error || '');
    } finally {
      state.busy = false;
    }
    return state;
  }

  async function purchase(language) {
    state.mode = detectMode();
    setPrice(language);
    if (state.mode === 'preview') {
      state.owned = true;
      state.status = 'owned';
      state.message = 'preview';
      return { status: 'success', entitled: true, preview: true };
    }
    if (state.mode === 'unavailable') {
      state.status = 'unavailable';
      return { status: 'failed', entitled: false, reason: 'unavailable' };
    }
    const store = plugin();
    state.busy = true;
    state.status = 'checking';
    try {
      const answer = await store.purchase({ id: PRODUCT_ID });
      if (answer && answer.entitled) {
        state.owned = true;
        state.status = 'owned';
        return { status: 'success', entitled: true, transactionId: answer.transactionId };
      }
      const result = (answer && answer.status) || 'failed';
      state.status = result === 'pending' ? 'pending' : result === 'cancelled' ? 'cancelled' : 'error';
      if (answer && answer.reason) state.message = String(answer.reason);
      return { status: result, entitled: false };
    } catch ( error ) {
      state.status = 'error';
      state.message = String((error && error.message) || error || '');
      return { status: 'failed', entitled: false, reason: state.message };
    } finally {
      state.busy = false;
    }
  }

  async function restore(language) {
    state.mode = detectMode();
    setPrice(language);
    if (state.mode === 'preview') {
      state.owned = true;
      state.status = 'owned';
      state.message = 'preview';
      return { entitled: true, preview: true };
    }
    if (state.mode === 'unavailable') {
      state.status = 'unavailable';
      return { entitled: false, reason: 'unavailable' };
    }
    const store = plugin();
    state.busy = true;
    state.status = 'checking';
    try {
      const answer = await store.restore({ id: PRODUCT_ID });
      state.owned = Boolean(answer && answer.entitled);
      state.status = state.owned ? 'owned' : 'no-restore';
      return { entitled: state.owned };
    } catch ( error ) {
      state.status = state.owned ? 'owned' : 'error';
      state.message = String((error && error.message) || error || '');
      return { entitled: false, reason: state.message };
    } finally {
      state.busy = false;
    }
  }

  state.mode = detectMode();
  return { PRODUCT_ID, state, mode: detectMode, priceFor, refresh, purchase, restore };
})();
