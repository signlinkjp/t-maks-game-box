/* Billing abstraction.
 *
 * One interface, two stores behind it, so the lobby never talks to a store
 * directly:
 *   android → Capacitor plugin TGamesBoxBilling (Play Billing v8)
 *   ios     → Capacitor plugin TGamesBoxStoreKit (StoreKit 2)
 *   test    → an on-device switch for development and for the web preview
 *
 * The pass is a monthly subscription `jp.signlink.tgamesbox.pass`. The last
 * known answer is cached in tgb.entitlement.v1 so an offline start still opens
 * every game; a fresh answer from the store always wins, so a subscription that
 * ended locks the titles again.
 *
 * Offers (StoreKit 2)
 *   introductory  the first-month price, applied by the store at purchase time
 *                 when `introEligible` is true
 *   winBack       iOS 18 win-back offers, one per lapsed subscriber, purchased
 *                 with Product.PurchaseOption.winBackOffer
 *   promotional   server-signed offers: the app passes the signature straight
 *                 through with purchase({ promotionalOffer: {...} })
 */

import { KEYS, loadEntitlement, saveEntitlement } from './store.js';

/* FREE WEB TRIAL (the GitHub Pages copy): there is nothing to buy and nothing
 * to restore here. The pass lives in the iPhone / Android apps only, and an
 * entitlement cached in localStorage before (or planted by hand) is ignored. */
const WEB_TRIAL_MODE = true;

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

export function createBilling({ app, settings, t }) {
  const productId = app.passProductId || app.unlockProductId;
  const basePlanId = app.basePlanId || 'monthly';
  const introOfferId = app.introOfferId || 'intro-100';
  let entitlement = WEB_TRIAL_MODE
    ? { unlocked: false, source: 'web-trial', at: 0, productId: '' }
    : loadEntitlement();
  let price = {
    now: app.price.monthlyJpy ?? app.price.regularJpy ?? 300,
    intro: app.price.introJpy ?? app.price.launchJpy ?? 100,
    currency: app.price.currency || 'JPY',
    period: 'month',
    label: null,
    introLabel: null,
    introEligible: null
  };
  let offers = {
    intro: null,
    winBack: null,
    promotional: [],
    checkedAt: 0
  };

  function platform() {
    if (WEB_TRIAL_MODE) return 'web-trial';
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

  function unpack(product) {
    if (!product) return null;
    return {
      now: product.price || price.now,
      intro: product.introPrice ?? price.intro,
      currency: product.currency || product.currencyCode || 'JPY',
      period: 'month',
      label: product.priceLabel || product.displayPrice || null,
      introLabel: product.introPriceLabel || null,
      introEligible: product.introEligible ?? null
    };
  }

  /** Offers the store says this account can use right now. */
  function unpackOffers(answer) {
    if (!answer) return offers;
    const intro = answer.intro || null;
    const winBack = answer.winBack || null;
    offers = {
      intro: intro ? {
        eligible: intro.eligible !== false,
        price: intro.price ?? null,
        label: intro.label || intro.displayPrice || null,
        period: intro.period || null
      } : null,
      winBack: winBack ? {
        eligible: Boolean(winBack.eligible),
        id: winBack.id || '',
        price: winBack.price ?? null,
        label: winBack.label || winBack.displayPrice || null,
        period: winBack.period || null
      } : null,
      promotional: Array.isArray(answer.promotional) ? answer.promotional.map((entry) => ({
        id: entry.id,
        price: entry.price ?? null,
        label: entry.label || entry.displayPrice || null,
        period: entry.period || null,
        needsSignature: entry.needsSignature !== false
      })) : [],
      checkedAt: Date.now()
    };
    if (intro && intro.eligible === false) {
      price = { ...price, introEligible: false, intro: 0, introLabel: null };
    } else if (intro && intro.eligible === true) {
      price = { ...price, introEligible: true };
    }
    if (winBack && winBack.eligible) {
      price = { ...price, introEligible: false, intro: 0, introLabel: null };
    }
    return offers;
  }

  async function refresh() {
    if (WEB_TRIAL_MODE) return entitlement;
    const p = store();
    if (!p) return entitlement;
    try {
      const answer = await p.entitlement({ productId });
      if (!answer) return entitlement;
      const purchased = Boolean(answer.purchased || answer.entitled);
      if (purchased) {
        if (!entitlement.unlocked) {
          entitlement = {
            unlocked: true,
            source: platform() === 'ios' ? 'appstore' : 'play',
            at: Date.now(),
            productId,
            basePlanId,
            expiresAt: answer.expiresAt || null
          };
          saveEntitlement(entitlement);
        }
      } else if (answer.fresh === true && entitlement.unlocked) {
        // The store answered and found no active subscription: it has ended.
        entitlement = { unlocked: false, source: 'none', at: Date.now(), productId, endedAt: Date.now() };
        saveEntitlement(entitlement);
      }
    } catch (error) {
      // Offline: the cached entitlement stands until the store can confirm it.
    }
    return entitlement;
  }

  async function loadOffers() {
    const p = store();
    if (!p || platform() !== 'ios' || typeof p.offers !== 'function') return offers;
    try {
      const answer = await p.offers({ productId });
      if (answer) {
        unpackOffers(answer);
        const product = answer.product ? unpack(answer.product) : null;
        if (product) price = { ...price, ...product };
      }
    } catch (error) {
      // Keep whatever the product query already told us.
    }
    return offers;
  }

  async function loadPrice() {
    if (WEB_TRIAL_MODE) return price;
    const p = store();
    if (!p) return price;
    try {
      const answer = await p.getProducts({
        ids: [productId],
        basePlanId,
        offerId: introOfferId
      });
      const product = answer && answer.products && answer.products[0];
      if (product) {
        price = { ...price, ...unpack(product) };
        if (product.offers && typeof product.offers === 'object') unpackOffers(product.offers);
      }
      if (platform() === 'ios') await loadOffers();
    } catch (error) {
      // Keep the fallback; the store's own sheet shows the real price anyway.
    }
    return price;
  }

  function purchaseOptions(choice) {
    if (!choice) return null;
    if (choice.type === 'winBack') {
      const winBack = offers.winBack;
      if (!winBack || !winBack.eligible) return null;
      return { type: 'winBack', id: winBack.id || undefined };
    }
    if (choice.type === 'promotional') {
      // The signature must come from our server; never invent one here.
      return choice.promotionalOffer ? { type: 'promotional', ...choice.promotionalOffer } : null;
    }
    if (choice.type === 'introductory' && price.introEligible === false) return null;
    return null;
  }

  async function purchase(choice) {
    if (WEB_TRIAL_MODE) return { ok: false, reason: 'web-trial' };
    if (entitlement.unlocked) return { ok: true, already: true };
    const p = store();
    const kind = platform();
    if (p && kind !== 'test') {
      try {
        const offer = purchaseOptions(choice) || (kind === 'ios'
          ? (offers.winBack && offers.winBack.eligible
            ? { type: 'winBack', id: offers.winBack.id || undefined }
            : (price.introEligible !== false ? { type: 'introductory' } : null))
          : null);
        const request = { productId, basePlanId, offerId: introOfferId };
        if (kind === 'ios' && offer) request.offer = offer;
        if (kind === 'ios' && offer && offer.type === 'promotional') {
          request.promotionalOffer = choice && choice.promotionalOffer;
          delete request.offer.promotionalOffer;
        }
        const answer = await p.purchase(request);
        const purchased = Boolean(answer && (answer.purchased || answer.entitled));
        if (purchased) {
          entitlement = {
            unlocked: true,
            source: kind === 'ios' ? 'appstore' : 'play',
            at: Date.now(),
            productId,
            basePlanId,
            offerType: offer ? offer.type : null,
            expiresAt: (answer && answer.expiresAt) || null
          };
          saveEntitlement(entitlement);
          return { ok: true, offerType: answer.offerType || (offer && offer.type) || null };
        }
        if (answer && answer.pending) return { ok: false, reason: 'pending' };
        return { ok: false, reason: (answer && answer.reason) || 'cancelled' };
      } catch (error) {
        return { ok: false, reason: String(error && error.message ? error.message : error) };
      }
    }
    // Test mode: no money, no store, just the flow.
    await new Promise((resolve) => setTimeout(resolve, 650));
    entitlement = { unlocked: true, source: 'test', at: Date.now(), productId, basePlanId };
    saveEntitlement(entitlement);
    return { ok: true, test: true };
  }

  async function restore() {
    if (WEB_TRIAL_MODE) return { ok: false, reason: 'web-trial' };
    const p = store();
    const kind = platform();
    if (p && kind !== 'test') {
      try {
        const answer = await p.restore({ productId });
        const purchased = Boolean(answer && (answer.purchased || answer.entitled));
        if (purchased) {
          entitlement = {
            unlocked: true,
            source: kind === 'ios' ? 'appstore' : 'play',
            at: Date.now(),
            productId,
            basePlanId,
            expiresAt: (answer && answer.expiresAt) || null
          };
          saveEntitlement(entitlement);
          return { ok: true };
        }
        entitlement = { unlocked: false, source: 'none', at: Date.now(), productId };
        saveEntitlement(entitlement);
        return { ok: false, reason: 'none' };
      } catch (error) {
        return { ok: false, reason: String(error && error.message ? error.message : error) };
      }
    }
    // In test mode "restore" reports what the device already has.
    return { ok: entitlement.unlocked, reason: entitlement.unlocked ? null : 'none' };
  }

  async function manageSubscriptions() {
    const p = store();
    if (p && typeof p.manageSubscriptions === 'function') {
      try {
        return await p.manageSubscriptions();
      } catch (error) {
        return { ok: false, reason: String(error) };
      }
    }
    return { ok: false, reason: 'unavailable' };
  }

  return {
    productId,
    basePlanId,
    introOfferId,
    get entitlement() { return entitlement; },
    get price() { return price; },
    get offers() { return offers; },
    platform,
    mode,
    isUnlocked: () => entitlement.unlocked,
    refresh,
    loadPrice,
    loadOffers,
    purchase,
    restore,
    manageSubscriptions,
    describeMode: () => (mode() === 'ios' ? 'App Store' : mode() === 'android' ? 'Google Play' : t('unlock.testBadge'))
  };
}
