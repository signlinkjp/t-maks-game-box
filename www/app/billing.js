/* Billing abstraction.
 *
 * One interface, two stores behind it, so the lobby never talks to a store
 * directly:
 *   android → Capacitor plugin TGamesBoxBilling (Play Billing v8)
 *   ios     → Capacitor plugin TGamesBoxStoreKit (StoreKit 2)
 *   test    → an on-device switch for development and for the web preview
 *
 * What the box sells (2027-01-02, トモアキさん):
 *   iOS   one non-consumable pass `jp.signlink.tgamesbox.lifetime`
 *         (app.unlockProductId). 本体無料＋買い切り: one purchase opens every
 *         game in the box for good. The App Store price schedule keeps ¥300
 *         through 2027-02-28 and switches to ¥500 on 2027-03-01; the store's
 *         own displayPrice always wins over the catalog fallback, so the price
 *         change needs no app update. There is no subscription and no offer.
 *   Android still the monthly pass `jp.signlink.tgamesbox.pass`
 *         (app.passProductId, base plan `monthly`, first-month offer
 *         `intro-100`) until the Play Console product and the Kotlin plugin
 *         switch over.
 *   The 3-day PRO ticket (one-shot + stamp reward) is not touched by billing.
 *
 * The last known answer is cached in tgb.entitlement.v1 so an offline start
 * still opens every game; a fresh answer from the store always wins, so a
 * purchase that was refunded (or an Android subscription that ended) locks the
 * titles again.
 */

import { loadEntitlement, saveEntitlement } from './store.js';

function capacitorPlugins() {
  const cap = window.Capacitor;
  return (cap && cap.Plugins) || null;
}

function androidStore() {
  const plugins = capacitorPlugins();
  const found = plugins && plugins.TGamesBoxBilling;
  return found && typeof found.purchase === 'function' ? found : null;
}

function appleStore() {
  const plugins = capacitorPlugins();
  const found = plugins && plugins.TGamesBoxStoreKit;
  return found && typeof found.purchase === 'function' ? found : null;
}

/** The price the box shows before (or without) a store answer. */
export function fallbackPrice(app, now = Date.now()) {
  const p = (app && app.price) || {};
  const currency = p.currency || 'JPY';
  // iOS / test: the one-time pass. ¥300 through 2027-02-28, ¥500 from 03-01 —
  // the same boundary as the App Store price schedule.
  const launch = Number.isFinite(p.unlockJpy) ? p.unlockJpy : Number.isFinite(p.regularJpy) ? p.regularJpy : 300;
  const regular = Number.isFinite(p.unlockRegularJpy) ? p.unlockRegularJpy : launch;
  const boundary = p.unlockRegularFrom ? Date.parse(p.unlockRegularFrom) : NaN;
  const regularNow = Number.isFinite(boundary) && now >= boundary;
  return {
    now: regularNow ? regular : launch,
    intro: 0,
    currency,
    period: 'once',
    label: null,
    introLabel: null,
    introEligible: false
  };
}

export function createBilling({ app, settings, t }) {
  const unlockId = app.unlockProductId || app.passProductId;
  const passId = app.passProductId || unlockId;
  const basePlanId = app.basePlanId || 'monthly';
  const introOfferId = app.introOfferId || 'intro-100';
  let entitlement = loadEntitlement();
  // What the store answered for the product it sells on this platform.
  let storePrice = {};

  function platform() {
    if (settings.testMode) return 'test';
    if (androidStore()) return 'android';
    if (appleStore()) return 'ios';
    return 'test';
  }

  function store() {
    const kind = platform();
    if (kind === 'android') return androidStore();
    if (kind === 'ios') return appleStore();
    return null;
  }

  function mode() {
    return platform();
  }

  /** 'subscription' only on the Android Play plugin; iOS/test sell the one-time pass. */
  function plan() {
    return platform() === 'android' ? 'subscription' : 'oneTime';
  }

  function productIdFor(kind) {
    return kind === 'android' ? passId : unlockId;
  }

  function sourceFor(kind) {
    return kind === 'android' ? 'play' : 'appstore';
  }

  function currentPrice() {
    const price = fallbackPrice(app);
    if (platform() === 'android') {
      // Play sells the monthly pass until the Android switch-over: the
      // catalog's monthly figures are the fallback there.
      price.now = app.price.monthlyJpy ?? 300;
      price.intro = app.price.introJpy ?? 100;
      price.period = 'month';
      price.introEligible = null;
    }
    for (const [key, value] of Object.entries(storePrice)) {
      if (value !== undefined && value !== null) price[key] = value;
    }
    return price;
  }

  /** Only the fields a store answer actually carries; the rest stay fallback. */
  function unpackProduct(product, kind) {
    if (!product) return {};
    const out = {
      now: product.price,
      currency: product.currency || product.currencyCode,
      label: product.priceLabel || product.displayPrice || null
    };
    if (kind === 'android') {
      out.period = 'month';
      out.intro = product.introPrice;
      out.introLabel = product.introPriceLabel || null;
      out.introEligible = product.introEligible ?? null;
    } else {
      out.period = 'once';
      out.intro = 0;
      out.introLabel = null;
      out.introEligible = false;
    }
    return out;
  }

  async function refresh() {
    const p = store();
    if (!p) return entitlement;
    const kind = platform();
    try {
      const answer = await p.entitlement({ productId: productIdFor(kind) });
      if (!answer) return entitlement;
      const purchased = Boolean(answer.purchased || answer.entitled);
      if (purchased) {
        if (!entitlement.unlocked) {
          entitlement = {
            unlocked: true,
            source: sourceFor(kind),
            plan: kind === 'android' ? 'subscription' : 'oneTime',
            at: Date.now(),
            productId: productIdFor(kind),
            basePlanId: kind === 'android' ? basePlanId : null,
            transactionId: answer.transactionId || null,
            expiresAt: answer.expiresAt || null
          };
          saveEntitlement(entitlement);
        }
      } else if (answer.fresh === true && entitlement.unlocked) {
        // The store answered and found no entitlement: refunded or revoked.
        entitlement = { unlocked: false, source: 'none', at: Date.now(), productId: productIdFor(kind), endedAt: Date.now() };
        saveEntitlement(entitlement);
      }
    } catch (error) {
      // Offline: the cached entitlement stands until the store can confirm it.
    }
    return entitlement;
  }

  async function loadPrice() {
    const p = store();
    const kind = platform();
    if (!p) return currentPrice();
    try {
      const id = productIdFor(kind);
      // The Android monthly pass needs its base plan and offer id; the iOS
      // non-consumable is asked for by product id alone.
      const request = kind === 'android'
        ? { ids: [id], basePlanId, offerId: introOfferId }
        : { ids: [id] };
      const answer = await p.getProducts(request);
      const product = answer && answer.products && answer.products[0];
      if (product) storePrice = unpackProduct(product, kind);
    } catch (error) {
      // Keep the fallback; the store's own sheet shows the real price anyway.
    }
    return currentPrice();
  }

  async function purchase() {
    if (entitlement.unlocked) return { ok: true, already: true };
    const p = store();
    const kind = platform();
    if (p && kind !== 'test') {
      try {
        const request = kind === 'android'
          ? { productId: passId, basePlanId, offerId: introOfferId }
          : { productId: unlockId };
        const answer = await p.purchase(request);
        const purchased = Boolean(answer && (answer.purchased || answer.entitled));
        if (purchased) {
          entitlement = {
            unlocked: true,
            source: sourceFor(kind),
            plan: kind === 'android' ? 'subscription' : 'oneTime',
            at: Date.now(),
            productId: request.productId,
            basePlanId: kind === 'android' ? basePlanId : null,
            transactionId: (answer && answer.transactionId) || null,
            expiresAt: (answer && answer.expiresAt) || null
          };
          saveEntitlement(entitlement);
          return { ok: true, offerType: (answer && answer.offerType) || null };
        }
        if (answer && answer.pending) return { ok: false, reason: 'pending' };
        return { ok: false, reason: (answer && answer.reason) || 'cancelled' };
      } catch (error) {
        return { ok: false, reason: String(error && error.message ? error.message : error) };
      }
    }
    // Test mode: no money, no store, just the flow.
    await new Promise((resolve) => setTimeout(resolve, 650));
    entitlement = { unlocked: true, source: 'test', plan: 'oneTime', at: Date.now(), productId: unlockId, basePlanId: null };
    saveEntitlement(entitlement);
    return { ok: true, test: true };
  }

  async function restore() {
    const p = store();
    const kind = platform();
    if (p && kind !== 'test') {
      try {
        const answer = await p.restore({ productId: productIdFor(kind) });
        const purchased = Boolean(answer && (answer.purchased || answer.entitled));
        if (purchased) {
          entitlement = {
            unlocked: true,
            source: sourceFor(kind),
            plan: kind === 'android' ? 'subscription' : 'oneTime',
            at: Date.now(),
            productId: productIdFor(kind),
            basePlanId: kind === 'android' ? basePlanId : null,
            transactionId: (answer && answer.transactionId) || null,
            expiresAt: (answer && answer.expiresAt) || null
          };
          saveEntitlement(entitlement);
          return { ok: true };
        }
        entitlement = { unlocked: false, source: 'none', at: Date.now(), productId: productIdFor(kind) };
        saveEntitlement(entitlement);
        return { ok: false, reason: 'none' };
      } catch (error) {
        return { ok: false, reason: String(error && error.message ? error.message : error) };
      }
    }
    // In test mode "restore" reports what the device already has.
    return { ok: entitlement.unlocked, reason: entitlement.unlocked ? null : 'none' };
  }

  return {
    get productId() { return productIdFor(platform()); },
    basePlanId,
    introOfferId,
    get entitlement() { return entitlement; },
    get price() { return currentPrice(); },
    platform,
    mode,
    plan,
    isUnlocked: () => entitlement.unlocked,
    refresh,
    loadPrice,
    purchase,
    restore,
    describeMode: () => (mode() === 'ios' ? 'App Store' : mode() === 'android' ? 'Google Play' : t('unlock.testBadge'))
  };
}
