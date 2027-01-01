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

const { createBilling, fallbackPrice } = await import(`${ROOT}/www/app/billing.js`);

const UNLOCK_ID = 'jp.signlink.tgamesbox.lifetime';
const PASS_ID = 'jp.signlink.tgamesbox.pass';
const APP = {
  unlockProductId: UNLOCK_ID,
  passProductId: PASS_ID,
  basePlanId: 'monthly',
  introOfferId: 'intro-100',
  price: {
    monthlyJpy: 300,
    introJpy: 100,
    introMonths: 1,
    unlockJpy: 300,
    unlockRegularJpy: 500,
    unlockRegularFrom: '2027-03-01T00:00:00+09:00',
    currency: 'JPY'
  }
};

function reset() {
  window.localStorage.clear();
  delete window.Capacitor;
}

function t(key) { return key; }

/** The StoreKit 2 non-consumable the iOS plugin answers. */
function iosProduct(overrides = {}) {
  return {
    id: UNLOCK_ID,
    productId: UNLOCK_ID,
    displayName: 'T-maks Game Box',
    description: 'T-maks Pass (one-time)',
    price: 300,
    priceLabel: '¥300',
    displayPrice: '¥300',
    currency: 'JPY',
    currencyCode: 'JPY',
    type: 'nonConsumable',
    ...overrides
  };
}

function iosStore(overrides = {}) {
  const calls = { getProducts: [], purchase: [], restore: [], entitlement: [] };
  const store = {
    calls,
    async getProducts(request) {
      calls.getProducts.push(request);
      return { products: [iosProduct(overrides.product)] };
    },
    async entitlement(request) {
      calls.entitlement.push(request);
      return overrides.entitlement || { purchased: false, fresh: true };
    },
    async purchase(request) {
      calls.purchase.push(request);
      return overrides.purchase || { purchased: true, entitled: true, status: 'purchased', transactionId: '2000000123' };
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
          id: PASS_ID,
          price: 300,
          priceLabel: '¥300',
          introPrice: 100,
          introPriceLabel: '¥100',
          introEligible: true,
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

test('the catalog price falls back to ¥300 before 2027-03-01 and ¥500 from that day', () => {
  assert.equal(fallbackPrice(APP, Date.parse('2027-01-15T00:00:00+09:00')).now, 300);
  assert.equal(fallbackPrice(APP, Date.parse('2027-02-28T23:59:59+09:00')).now, 300);
  assert.equal(fallbackPrice(APP, Date.parse('2027-03-01T00:00:00+09:00')).now, 500);
  assert.equal(fallbackPrice(APP, Date.parse('2027-12-31T00:00:00+09:00')).now, 500);
  const price = fallbackPrice(APP, Date.parse('2027-01-15T00:00:00+09:00'));
  assert.equal(price.period, 'once');
  assert.equal(price.introEligible, false);
  assert.equal(price.intro, 0);
});

test('iOS: StoreKit 2 is the platform and the one-time pass is what it asks for', async () => {
  reset();
  const store = iosStore();
  const billing = createBilling({ app: APP, settings: { testMode: false }, t });
  assert.equal(billing.platform(), 'ios');
  assert.equal(billing.plan(), 'oneTime');
  assert.equal(billing.productId, UNLOCK_ID);
  assert.equal(billing.describeMode(), 'App Store');
  await billing.loadPrice();
  assert.deepEqual(store.calls.getProducts[0], { ids: [UNLOCK_ID] });
  assert.equal(billing.price.label, '¥300');
  assert.equal(billing.price.period, 'once');
  assert.equal(billing.price.introEligible, false);
  assert.equal(billing.price.introLabel, null);
  assert.equal('offers' in billing, false, 'no subscription offers exist for a non-consumable');
});

test('iOS: the store displayPrice wins over the catalog fallback (¥500 after the price change)', async () => {
  reset();
  iosStore({ product: { price: 500, priceLabel: '¥500', displayPrice: '¥500' } });
  const billing = createBilling({ app: APP, settings: { testMode: false }, t });
  await billing.loadPrice();
  assert.equal(billing.price.label, '¥500');
  assert.equal(billing.price.now, 500);
  assert.equal(billing.price.period, 'once');
});

test('iOS: purchase sends only the product id and unlocks the box for good', async () => {
  reset();
  const store = iosStore();
  const billing = createBilling({ app: APP, settings: { testMode: false }, t });
  await billing.loadPrice();
  const result = await billing.purchase();
  assert.equal(result.ok, true);
  assert.equal(result.offerType, null);
  assert.deepEqual(store.calls.purchase[0], { productId: UNLOCK_ID });
  assert.equal(billing.entitlement.unlocked, true);
  assert.equal(billing.entitlement.source, 'appstore');
  assert.equal(billing.entitlement.plan, 'oneTime');
  assert.equal(billing.entitlement.productId, UNLOCK_ID);
  assert.equal(billing.entitlement.transactionId, '2000000123');
  assert.equal(billing.entitlement.expiresAt, null);
  const saved = JSON.parse(window.localStorage.getItem('tgb.entitlement.v1'));
  assert.equal(saved.unlocked, true);
  assert.equal(saved.source, 'appstore');
  assert.equal(saved.plan, 'oneTime');
});

test('iOS: refresh reads the non-consumable entitlement and restore reports it', async () => {
  reset();
  const store = iosStore({ entitlement: { purchased: true, entitled: true, fresh: true, transactionId: '2000000999' } });
  const billing = createBilling({ app: APP, settings: { testMode: false }, t });
  await billing.refresh();
  assert.deepEqual(store.calls.entitlement[0], { productId: UNLOCK_ID });
  assert.equal(billing.isUnlocked(), true);
  assert.equal(billing.entitlement.transactionId, '2000000999');

  reset();
  iosStore({ restore: { purchased: true, entitled: true, fresh: true, transactionId: '2000000999' } });
  const restored = createBilling({ app: APP, settings: { testMode: false }, t });
  const result = await restored.restore();
  assert.equal(result.ok, true);
  assert.equal(restored.isUnlocked(), true);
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

test('Android: the Play plugin keeps its monthly pass and offer id', async () => {
  reset();
  const store = androidStore();
  const billing = createBilling({ app: APP, settings: { testMode: false }, t });
  assert.equal(billing.platform(), 'android');
  assert.equal(billing.plan(), 'subscription');
  assert.equal(billing.productId, PASS_ID);
  assert.equal(billing.describeMode(), 'Google Play');
  await billing.loadPrice();
  assert.deepEqual(store.calls.getProducts[0], { ids: [PASS_ID], basePlanId: 'monthly', offerId: 'intro-100' });
  assert.equal(billing.price.label, '¥300');
  assert.equal(billing.price.period, 'month');
  const result = await billing.purchase();
  assert.equal(result.ok, true);
  assert.deepEqual(store.calls.purchase[0], {
    productId: PASS_ID,
    basePlanId: 'monthly',
    offerId: 'intro-100'
  });
  assert.equal(billing.entitlement.source, 'play');
  assert.equal(billing.entitlement.plan, 'subscription');
});

test('test mode stays the fallback when no store plugin is present', async () => {
  reset();
  const billing = createBilling({ app: APP, settings: { testMode: false }, t });
  assert.equal(billing.platform(), 'test');
  assert.equal(billing.plan(), 'oneTime');
  assert.equal(billing.price.period, 'once');
  const result = await billing.purchase();
  assert.equal(result.ok, true);
  assert.equal(result.test, true);
  assert.equal(billing.entitlement.source, 'test');
  assert.equal(billing.entitlement.productId, UNLOCK_ID);
});

test('the test-mode switch wins over a present store plugin', async () => {
  reset();
  iosStore();
  const billing = createBilling({ app: APP, settings: { testMode: true }, t });
  assert.equal(billing.platform(), 'test');
  assert.equal(billing.describeMode(), 'unlock.testBadge');
});
