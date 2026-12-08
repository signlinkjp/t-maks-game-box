/* CODE DUEL — the PRO unlock.
   One non-consumable product, verified through StoreKit 2 on the native side
   (native/ios/AppDelegate.swift). Nothing here talks to a server: the
   entitlement is Apple's own answer, cached so an offline launch still has PRO.

   Three places this file can be in:
     store       the native plugin is there — real prices, real purchases
     unavailable a native build without the plugin — PRO stays locked
     preview     a web preview — the PRO modes are open, and the sheet says so

   Every failure keeps a short reason in `diagnostic()` — `[SK: empty]` when
   the App Store has no sellable product, `[SK: not implemented]` when the
   native side never got the call, Apple's own text otherwise — and the PRO
   sheet shows it in small brackets so a failure names itself on the phone. */

export const PRODUCT_ID = 'jp.diamondcodeduel.app.pro';

/* What the paywall divides, in one place.
   The free CPU duel plays three, five and seven places — exactly the three
   boards 1.0.0 shipped. PRO adds the two missing counts (four and six) so all
   five are selectable, and it is the only way into the world online duel. */
export const FREE_LENGTHS = [3, 5, 7];
export const PRO_LENGTHS = [3, 4, 5, 6, 7];

export function lengthsFor(entitled) {
  return entitled === true ? PRO_LENGTHS : FREE_LENGTHS;
}

export function canUseLength(entitled, length) {
  return lengthsFor(entitled).includes(Number(length));
}

/* The CPU opponent is free up to 'pro'. The two sharpest levels are part of the
   same unlock, so the hardest duels — the ones a player keeps coming back for —
   arrive with PRO. */
export const FREE_LEVELS = ['rookie', 'regular', 'pro'];
export const PRO_LEVELS = ['rookie', 'regular', 'pro', 'expert', 'legend'];

export function levelsFor(entitled) {
  return entitled === true ? PRO_LEVELS : FREE_LEVELS;
}

export function canUseLevel(entitled, level) {
  return levelsFor(entitled).includes(level);
}

/* The agreed All-in-One price: ¥480 in the Japanese store and $2.99 in the
   United States store, with the local storefront price Apple picks for each
   other country. StoreKit's own displayPrice always wins; these are what the
   paywall shows before the store answers (and on a preview build). */
export const PRO_PRICE = { japan: '¥480', unitedStates: '$2.99' };
export const FALLBACK_PRICES = {
  ja: '¥480',
  en: '$2.99',
  'zh-Hans': '¥18',
  'zh-Hant': 'NT$90',
  ko: '₩4,400',
  es: '2,99 €',
  fr: '2,99 €',
  de: '2,99 €',
  pt: '2,99 €',
  it: '2,99 €',
  hi: '₹249',
  id: 'Rp49.000',
};

export function fallbackPrice(language) {
  return FALLBACK_PRICES[language] || FALLBACK_PRICES.en;
}

const STORE_KEY = 'codeDuel.pro';
const PLUGIN_NAME = 'StoreKit';
const MAX_REASON = 90;

/* The last reason the store gave, formatted for the sheet. It is never part of
   the purchase decision — only something to show. */
let lastDiagnostic = '';

export function diagnostic() {
  return lastDiagnostic;
}

function noteDiagnostic(text) {
  const value = String(text == null ? '' : text).replace(/\s+/g, ' ').trim();
  if (!value) return '';
  const reason = /^SK:/.test(value) ? value : `SK: ${value}`;
  lastDiagnostic = `[${reason.length > MAX_REASON ? `${reason.slice(0, MAX_REASON - 1)}…` : reason}]`;
  return lastDiagnostic;
}

function clearDiagnostic() {
  lastDiagnostic = '';
}

function capacitor() {
  if (typeof window === 'undefined') return null;
  return window.Capacitor || null;
}

function store() {
  const cap = capacitor();
  const plugins = cap && cap.Plugins;
  const plugin = plugins && plugins[PLUGIN_NAME];
  if (!plugin || typeof plugin.purchase !== 'function') return null;
  return plugin;
}

function nativePlatform() {
  const cap = capacitor();
  if (!cap) return false;
  if (typeof cap.isNativePlatform === 'function') return Boolean(cap.isNativePlatform());
  return typeof cap.platform === 'string' && cap.platform !== 'web';
}

export function mode() {
  if (store()) return 'store';
  if (nativePlatform()) {
    /* A native build whose bridge has no StoreKit: that is the one failure the
       player cannot work around, so the sheet names it. */
    noteDiagnostic('SK: no plugin');
    return 'unavailable';
  }
  return 'preview';
}

function storage() {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function cachedEntitlement() {
  const box = storage();
  if (!box) return false;
  try {
    const raw = box.getItem(STORE_KEY);
    if (!raw) return false;
    const saved = JSON.parse(raw);
    return Boolean(saved && saved.entitled === true && saved.productId === PRODUCT_ID);
  } catch {
    return false;
  }
}

export function remember(entitled) {
  const box = storage();
  if (!box) return;
  try {
    box.setItem(STORE_KEY, JSON.stringify({ entitled: Boolean(entitled), productId: PRODUCT_ID, savedAt: Date.now() }));
  } catch {
    /* private mode: PRO still works for this session */
  }
}

/* What the app should assume before the store has answered. */
export function initialEntitlement() {
  if (mode() === 'preview') return true;
  return cachedEntitlement();
}

export async function loadPrice() {
  const plugin = store();
  if (!plugin) {
    if (nativePlatform()) noteDiagnostic('SK: no plugin');
    return null;
  }
  try {
    const answer = await plugin.getProducts({ ids: [PRODUCT_ID] });
    const product = answer && Array.isArray(answer.products) ? answer.products[0] : null;
    if (!product) {
      noteDiagnostic((answer && answer.diag) || 'SK: empty');
      return null;
    }
    clearDiagnostic();
    return {
      id: product.id,
      price: product.displayPrice || '',
      name: product.displayName || '',
      description: product.description || '',
    };
  } catch (error) {
    noteDiagnostic((error && (error.message || error.code)) || 'SK: getProducts failed');
    return null;
  }
}

/* Ask the store what this Apple ID owns. null means "no answer, keep what we
   had"; the cached flag only changes when StoreKit actually tells us. */
export async function refresh() {
  const plugin = store();
  if (!plugin) {
    if (nativePlatform()) noteDiagnostic('SK: no plugin');
    return null;
  }
  try {
    const answer = await plugin.entitlement({ id: PRODUCT_ID });
    const entitled = Boolean(answer && answer.entitled);
    remember(entitled);
    return entitled;
  } catch (error) {
    noteDiagnostic((error && (error.message || error.code)) || 'SK: entitlement failed');
    return null;
  }
}

export async function purchase() {
  const plugin = store();
  if (!plugin) {
    noteDiagnostic('SK: no plugin');
    return { status: mode() === 'preview' ? 'preview' : 'unavailable' };
  }
  try {
    const answer = await plugin.purchase({ id: PRODUCT_ID });
    if (answer && answer.entitled === true) {
      clearDiagnostic();
      remember(true);
      return { status: 'success', transactionId: answer.transactionId || null };
    }
    const status = (answer && answer.status) || 'failed';
    if (status === 'cancelled') {
      clearDiagnostic();
      return { status };
    }
    if (answer && answer.diag) noteDiagnostic(answer.diag);
    else if (status === 'failed') noteDiagnostic('SK: purchase not finished');
    if (status === 'pending' || status === 'failed') return { status };
    return { status: 'failed' };
  } catch (error) {
    const message = (error && (error.message || error.code)) || 'SK: purchase failed';
    noteDiagnostic(message);
    return { status: 'failed', error: String(message) };
  }
}

export async function restore() {
  const plugin = store();
  if (!plugin) {
    noteDiagnostic('SK: no plugin');
    return { status: mode() === 'preview' ? 'preview' : 'unavailable' };
  }
  try {
    const answer = await plugin.restore({ id: PRODUCT_ID });
    const entitled = Boolean(answer && answer.entitled);
    remember(entitled);
    if (answer && answer.diag && !entitled) noteDiagnostic(answer.diag);
    return { status: entitled ? 'restored' : 'nothing' };
  } catch (error) {
    noteDiagnostic((error && (error.message || error.code)) || 'SK: restore failed');
    return { status: 'failed' };
  }
}
