/**
 * Premium (買い切り ¥300 / non-consumable) through the native StoreKit 2 plugin.
 *
 *   store        the real StoreKit plugin answered
 *   unavailable  a native build without the plugin: Premium stays closed
 *   preview      the web build (design/review): a local unlock, never a charge
 *
 * The App Store's answer is the only truth; the last answer is cached on the
 * device so the unlock survives an offline launch.
 */
import { CONFIG } from '../config.js';

export const PRODUCT_ID = CONFIG.iap.pro;
export const PLUGIN_NAME = 'StoreKit';

const PRICE_FALLBACK = {
  ja: '¥300', en: '$1.99', 'zh-Hans': '¥15', 'zh-Hant': 'NT$60', ko: '₩2,900',
  es: '1,99 €', pt: '1,99 €', fr: '1,99 €', de: '1,99 €', it: '1,99 €', th: '฿69', id: 'Rp32.000',
};

export function capacitor() {
  if (typeof window === 'undefined') return null;
  return window.Capacitor || null;
}

export function plugin() {
  const cap = capacitor();
  const store = cap && cap.Plugins && cap.Plugins[PLUGIN_NAME];
  return store && typeof store.purchase === 'function' ? store : null;
}

export function nativePlatform() {
  const cap = capacitor();
  if (!cap) return false;
  if (typeof cap.isNativePlatform === 'function') return Boolean(cap.isNativePlatform());
  return typeof cap.platform === 'string' && cap.platform !== 'web';
}

export function mode() {
  if (plugin()) return 'store';
  if (nativePlatform()) return 'unavailable';
  return 'preview';
}

export function priceFor(language) {
  return PRICE_FALLBACK[language] || PRICE_FALLBACK.en;
}

export async function loadPrice(language) {
  const store = plugin();
  if (!store || typeof store.getProducts !== 'function') return priceFor(language);
  try {
    const answer = await store.getProducts({ ids: [PRODUCT_ID] });
    const first = answer && answer.products && answer.products[0];
    if (first && first.displayPrice) return first.displayPrice;
  } catch {
    /* fall through to the display price */
  }
  return priceFor(language);
}

export async function entitlement() {
  const store = plugin();
  if (!store) return { entitled: false, mode: mode() };
  try {
    const answer = await store.entitlement({ id: PRODUCT_ID });
    if (answer && answer.entitled) return { entitled: true, mode: 'store' };
    return {
      entitled: false,
      mode: 'store',
      diagnostic: answer && answer.diag ? answer.diag : 'not purchased',
    };
  } catch (error) {
    return { entitled: false, mode: 'store', diagnostic: String(error && error.message || error) };
  }
}

export async function purchase() {
  const kind = mode();
  if (kind === 'preview') {
    if (!CONFIG.mockPurchases) return { status: 'failed', reason: 'unavailable' };
    return { status: 'success', entitled: true, preview: true };
  }
  if (kind === 'unavailable') return { status: 'failed', reason: 'unavailable' };
  const store = plugin();
  try {
    const answer = await store.purchase({ id: PRODUCT_ID });
    if (answer && answer.entitled) return { status: 'success', entitled: true, transactionId: answer.transactionId };
    if (answer && answer.status) return answer;
    return { status: 'failed', reason: 'unknown' };
  } catch (error) {
    return {
      status: 'failed',
      reason: String(error && error.message || error),
    };
  }
}

export async function restore() {
  const kind = mode();
  if (kind === 'preview') {
    if (!CONFIG.mockPurchases) return { entitled: false };
    return { entitled: true, preview: true };
  }
  if (kind === 'unavailable') return { entitled: false, reason: 'unavailable' };
  const store = plugin();
  try {
    const answer = await store.restore({ id: PRODUCT_ID });
    return { entitled: Boolean(answer && answer.entitled) };
  } catch (error) {
    return { entitled: false, reason: String(error && error.message || error) };
  }
}
