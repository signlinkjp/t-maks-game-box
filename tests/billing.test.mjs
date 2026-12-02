import test from 'node:test';
import assert from 'node:assert/strict';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function memoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: (key) => map.delete(key),
    clear: () => map.clear(),
    key: (index) => [...map.keys()][index] ?? null,
    get length() { return map.size; }
  };
}

globalThis.window = { localStorage: memoryStorage() };
Object.defineProperty(globalThis, 'navigator', { value: { language: 'ja-JP', languages: ['ja-JP'] }, configurable: true });

const { createBilling } = await import(`${ROOT}/www/app/billing.js`);

const APP = {
  passProductId: 'jp.signlink.tgamesbox.pass',
  basePlanId: 'monthly',
  introOfferId: 'intro-100',
  price: { monthlyJpy: 300, introJpy: 100, currency: 'JPY' }
};

function reset() {
  window.localStorage.clear();
  delete window.Capacitor;
}

function t(key) { return key; }

function iosProduct(overrides = {}) {
  return {
    id: APP.passProductId,
    productId: APP.passProductId,
    displayName: 'T-maks Game Box',
    price: 300,
    priceLabel: '¥300',
    displayPrice: '¥300',
    currency: 'JPY',
    currencyCode: 'JPY',
    introPrice: 100,
    introPriceLabel: '¥100',
    introEligible: true,
    billingPeriod: 'P1M',
    ...overrides
  };
}

function iosStore(overrides = {}) {
  const calls = { getProducts: [], offers: [], purchase: [], restore: [], entitlement: [] };
  const store = {
    calls,
    async getProducts(request) {
      calls.getProducts.push(request);
      return { products: [iosProduct()] };
    },
    async offers(request) {
      calls.offers.push(request);
      return overrides.offers || {
        intro: { eligible: true, price: 100, priceLabel: '¥100' },
        promotional: [],
        winBack: { eligible: false }
      };
    },
    async entitlement(request) {
      calls.entitlement.push(request);
      return overrides.entitlement || { purchased: false, fresh: true };
    },
    async purchase(request) {
      calls.purchase.push(request);
      return overrides.purchase || { purchased: true, entitled: true, status: 'purchased' };
    },
    async restore(request) {
      calls.restore.push(request);
      return overrides.restore || { purchased: false, fresh: true };
    }
  };
  window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'ios', Plugins: { TGamesBoxStoreKit: store } };
  return store;
}

function androidStore(overrides = {}) {
  const calls = { purchase: [], getProducts: [] };
  const store = {
    calls,
    async getProducts(request) {
      calls.getProducts.push(request);
      return {
        products: [{
          id: APP.passProductId,
          price: 300,
          priceLabel: '¥300',
          introPrice: 100,
          introPriceLabel: '¥100',
          currency: 'JPY',
          basePlanId: 'monthly'
        }]
      };
    },
    async entitlement() { return overrides.entitlement || { purchased: false, fresh: true }; },
    async purchase(request) {
      calls.purchase.push(request);
      return overrides.purchase || { purchased: true };
    },
    async restore() { return overrides.restore || { purchased: false, fresh: true }; }
  };
  window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android', Plugins: { TGamesBoxBilling: store } };
  return store;
}

test('iOS: the StoreKit plugin is the platform, and the price comes from the store', async () => {
  reset();
  iosStore();
  const billing = createBilling({ app: APP, settings: { testMode: false }, t });
  assert.equal(billing.platform(), 'ios');
  assert.equal(billing.describeMode(), 'App Store');
  await billing.loadPrice();
  assert.equal(billing.price.label, '¥300');
  assert.equal(billing.price.introLabel, '¥100');
  assert.equal(billing.price.introEligible, true);
  assert.equal(billing.offers.winBack.eligible, false);
});

test('iOS: an eligible first month is purchased as the introductory offer', async () => {
  reset();
  const store = iosStore();
  const billing = createBilling({ app: APP, settings: { testMode: false }, t });
  await billing.loadPrice();
  const result = await billing.purchase();
  assert.equal(result.ok, true);
  assert.equal(result.offerType, 'introductory');
  const request = store.calls.purchase[0];
  assert.equal(request.productId, APP.passProductId);
  assert.deepEqual(request.offer, { type: 'introductory' });
  assert.equal(billing.entitlement.unlocked, true);
  assert.equal(billing.entitlement.source, 'appstore');
  const saved = JSON.parse(window.localStorage.getItem('tgb.entitlement.v1'));
  assert.equal(saved.unlocked, true);
  assert.equal(saved.source, 'appstore');
});

test('iOS: a win-back offer wins over the first month when the account can use it', async () => {
  reset();
  const store = iosStore({
    offers: {
      intro: { eligible: false, price: 100, priceLabel: '¥100' },
      promotional: [],
      winBack: { eligible: true, id: 'winback-30', price: 30, priceLabel: '¥30' }
    }
  });
  const billing = createBilling({ app: APP, settings: { testMode: false }, t });
  await billing.loadPrice();
  assert.equal(billing.price.introEligible, false);
  assert.equal(billing.offers.winBack.eligible, true);
  const result = await billing.purchase();
  assert.equal(result.ok, true);
  assert.equal(result.offerType, 'winBack');
  assert.deepEqual(store.calls.purchase[0].offer, { type: 'winBack', id: 'winback-30' });
});

test('iOS: a promotional offer is passed through with its server signature', async () => {
  reset();
  const store = iosStore({
    offers: { intro: { eligible: false }, promotional: [{ id: 'promo-1', price: 150, priceLabel: '¥150' }], winBack: { eligible: false } }
  });
  const billing = createBilling({ app: APP, settings: { testMode: false }, t });
  await billing.loadPrice();
  assert.equal(billing.offers.promotional.length, 1);
  const promotionalOffer = {
    offerID: 'promo-1',
    keyID: 'ABC123',
    nonce: '00000000-0000-4000-8000-000000000000',
    signature: 'MEUCIQ==',
    timestamp: 1764633600000
  };
  const result = await billing.purchase({ type: 'promotional', promotionalOffer });
  assert.equal(result.ok, true);
  const request = store.calls.purchase[0];
  assert.equal(request.offer.type, 'promotional');
  assert.deepEqual(request.promotionalOffer, promotionalOffer);
});

test('iOS: restore reports no pass and clears the cached entitlement', async () => {
  reset();
  window.localStorage.setItem('tgb.entitlement.v1', JSON.stringify({ unlocked: true, source: 'test', at: 1 }));
  iosStore({ restore: { purchased: false, fresh: true } });
  const billing = createBilling({ app: APP, settings: { testMode: false }, t });
  assert.equal(billing.isUnlocked(), true, 'the cached answer opens the box before the store answers');
  const result = await billing.restore();
  assert.equal(result.ok, false);
  assert.equal(billing.isUnlocked(), false);
  assert.equal(JSON.parse(window.localStorage.getItem('tgb.entitlement.v1')).unlocked, false);
});

test('iOS: an offline answer keeps the cached entitlement', async () => {
  reset();
  window.localStorage.setItem('tgb.entitlement.v1', JSON.stringify({ unlocked: true, source: 'appstore', at: 1 }));
  const store = iosStore();
  store.entitlement = async () => { throw new Error('offline'); };
  const billing = createBilling({ app: APP, settings: { testMode: false }, t });
  await billing.refresh();
  assert.equal(billing.isUnlocked(), true);
});

test('Android: the Play plugin keeps its base plan and offer id', async () => {
  reset();
  const store = androidStore();
  const billing = createBilling({ app: APP, settings: { testMode: false }, t });
  assert.equal(billing.platform(), 'android');
  assert.equal(billing.describeMode(), 'Google Play');
  await billing.loadPrice();
  assert.equal(billing.price.label, '¥300');
  const result = await billing.purchase();
  assert.equal(result.ok, true);
  assert.deepEqual(store.calls.purchase[0], {
    productId: APP.passProductId,
    basePlanId: 'monthly',
    offerId: 'intro-100'
  });
  assert.equal(billing.entitlement.source, 'play');
});

test('test mode stays the fallback when no store plugin is present', async () => {
  reset();
  const billing = createBilling({ app: APP, settings: { testMode: false }, t });
  assert.equal(billing.platform(), 'test');
  const result = await billing.purchase();
  assert.equal(result.ok, true);
  assert.equal(result.test, true);
  assert.equal(billing.entitlement.source, 'test');
});

test('the test-mode switch wins over a present store plugin', async () => {
  reset();
  iosStore();
  const billing = createBilling({ app: APP, settings: { testMode: true }, t });
  assert.equal(billing.platform(), 'test');
  assert.equal(billing.describeMode(), 'unlock.testBadge');
});
