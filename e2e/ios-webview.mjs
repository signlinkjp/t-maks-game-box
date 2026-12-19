#!/usr/bin/env node
/**
 * iOS WebView check — the parts of the iOS build that a browser can prove.
 *
 *   node e2e/ios-webview.mjs            # run (+ screenshots in downloads/)
 *   node e2e/ios-webview.mjs --no-shots
 *
 * What it proves:
 *   - the lobby answers as store platform `ios` when the Capacitor bridge
 *     exposes TGamesBoxStoreKit, and the pass sheet shows the App Store price
 *   - the introductory offer is passed on purchase; a win-back offer (iOS 18)
 *     is preferred when the App Store says the account can use one
 *   - restore reaches the plugin and the cached entitlement follows the answer
 *   - the three promises under the price render in iOS mode as well
 *   - privacy.html and licenses.txt open inside the app with no external request
 *   - safe-area insets (notch 47/34, landscape 44/44/21) are respected by the
 *     lobby, the tab bar and the pass sheet, with and without extra-large text
 *   - a game page runs in `native` mode: the bridge is live, PRO is seeded, the
 *     box tab returns to the lobby, and no uncaught error appears
 *
 * Chromium's Emulation.setSafeAreaInsetsOverride makes env(safe-area-inset-*)
 * report real inset values, which is how the iPhone notch and home indicator are
 * reproduced here.
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, devices } from 'playwright';
import { serve, overflow } from './harness.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WWW = join(ROOT, 'www');
const DOWNLOADS = resolve(ROOT, '..', '..', 'downloads');
const SHOTS = process.argv.includes('--no-shots')
  ? null
  : resolve(process.env.TGB_SHOTS_DIR || DOWNLOADS);

const results = [];
function check(name, ok, detail) {
  results.push({ name, ok: Boolean(ok), detail: detail ?? null });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail && !ok ? ` — ${JSON.stringify(detail).slice(0, 300)}` : ''}`);
}

async function shot(page, name) {
  if (!SHOTS) return;
  await mkdir(SHOTS, { recursive: true });
  await page.screenshot({ path: join(SHOTS, `tbox-ios-${name}.png`) });
}

/** The Capacitor bridge the iOS app exposes, answered without StoreKit. */
function bridgeMock(options = {}) {
  const winBack = options.winBack || null;
  const purchased = Boolean(options.purchased);
  // The view's own safe-area insets, as TGamesShell reports them on a device.
  const insets = options.insets || { top: 0, right: 0, bottom: 0, left: 0 };
  return `
    (() => {
      const product = {
        id: 'jp.signlink.tgamesbox.pass',
        productId: 'jp.signlink.tgamesbox.pass',
        displayName: 'T-maks Game Box',
        description: 'T-maks Pass (monthly)',
        price: 300,
        priceLabel: '¥300',
        displayPrice: '¥300',
        currency: 'JPY',
        currencyCode: 'JPY',
        billingPeriod: 'P1M',
        basePlanId: 'monthly',
        introPrice: 100,
        introPriceLabel: '¥100',
        introEligible: ${winBack ? 'false' : 'true'},
        introPeriod: 'P1M',
        offers: {
          intro: { eligible: ${winBack ? 'false' : 'true'}, price: 100, priceLabel: '¥100' },
          promotional: [],
          winBack: ${winBack ? JSON.stringify(winBack) : '{ "eligible": false }'}
        }
      };
      const calls = { purchase: [], restore: 0, getProducts: 0, offers: 0 };
      const noop = () => Promise.resolve({ ok: true });
      const audio = {
        activate: noop, status: noop, playVoice: () => Promise.resolve({ ok: false }),
        stopVoice: noop, preloadVoices: noop, stopAll: noop
      };
      const entitled = ${purchased ? 'true' : 'false'};
      // The native Keychain plugin, in memory; the lobby mirrors the ticket here.
      const keychain = (window.__IOS_KEYCHAIN__ = {});
      const storeKit = {
        getProducts: () => Promise.resolve({ products: [product] }),
        entitlement: () => Promise.resolve({ entitled: entitled, available: true, source: entitled ? 'box' : 'none' }),
        purchase: () => Promise.resolve({ status: entitled ? 'purchased' : 'cancelled', entitled: entitled, verified: entitled }),
        restore: () => Promise.resolve({ entitled: entitled, verified: entitled, restored: entitled ? 1 : 0 })
      };
      window.__IOS_CALLS__ = calls;
      window.__IOS_PRODUCT__ = product;
      window.Capacitor = {
        isNativePlatform: () => true,
        getPlatform: () => 'ios',
        Plugins: {
          TGamesBoxStoreKit: {
            getProducts: (request) => { calls.getProducts += 1; calls.lastProducts = request; return Promise.resolve({ products: [product], ids: [product.id] }); },
            offers: (request) => {
              calls.offers += 1;
              return Promise.resolve({
                intro: { eligible: ${winBack ? 'false' : 'true'}, price: 100, priceLabel: '¥100' },
                promotional: [],
                winBack: ${winBack ? JSON.stringify(winBack) : '{ "eligible": false }'},
                product: product
              });
            },
            entitlement: (request) => {
              calls.lastEntitlement = request;
              return Promise.resolve({ purchased: entitled, entitled: entitled, fresh: true, source: entitled ? 'appstore' : 'none' });
            },
            purchase: (request) => {
              calls.purchase.push(request);
              return Promise.resolve({ purchased: true, entitled: true, status: 'purchased', offerType: (request.offer && request.offer.type) || 'none' });
            },
            restore: (request) => {
              calls.restore += 1;
              calls.lastRestore = request;
              return Promise.resolve({ purchased: entitled, entitled: entitled, fresh: true, restored: entitled ? 1 : 0 });
            },
            manageSubscriptions: () => Promise.resolve({ ok: true })
          },
          TGamesShell: {
            setOrientation: noop, setKeepAwake: noop, setImmersive: noop, openExternal: noop, exitApp: noop, stopAllAudio: noop,
            safeArea: () => Promise.resolve(${JSON.stringify(insets)})
          },
          TGamesTicket: {
            get: ({ key }) => Promise.resolve({ key: key, value: keychain[key] || null }),
            set: ({ key, value }) => { keychain[key] = String(value); return Promise.resolve({ key: key, ok: true }); },
            remove: ({ key }) => { delete keychain[key]; return Promise.resolve({ key: key, ok: true }); }
          },
          StoreKit: storeKit,
          IceWolfStoreKit: {
            proStatus: () => Promise.resolve({ pro: entitled, entitled: entitled }),
            purchase: () => Promise.resolve({ status: 'purchased', verified: entitled, pro: entitled }),
            restore: () => Promise.resolve({ verified: entitled, pro: entitled })
          },
          ElevenProBilling: {
            purchase: () => Promise.resolve({ verified: entitled }),
            restore: () => Promise.resolve({ verified: entitled, restored: entitled ? 1 : 0 }),
            status: () => Promise.resolve({ verified: entitled, entitled: entitled })
          },
          KachiAudio: audio, JankenAudio: audio, ShootoutAudio: audio, BuzzAudio: audio, IceWolfAudio: audio,
          KachiHaptics: { impact: noop, success: noop, warning: noop },
          FlipHaptics: { haptic: noop },
          Haptics: { impact: noop, notification: noop, vibrate: noop }
        }
      };
    })();
  `;
}

const catalog = JSON.parse(await readFile(join(ROOT, 'catalog/catalog.json'), 'utf8'));
const server = await serve(WWW);
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });
console.log(`serving www at ${base}`);

async function insets(page, values) {
  const session = await page.context().newCDPSession(page);
  await session.send('Emulation.setSafeAreaInsetsOverride', { insets: values });
  return session;
}

async function lobbyPage(options = {}) {
  const context = await browser.newContext({
    ...devices['iPhone 13'],
    viewport: { width: 390, height: 844 },
    locale: 'ja-JP',
    serviceWorkers: 'block'
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(`console: ${message.text()}`); });
  const external = [];
  page.on('request', (request) => {
    const url = request.url();
    if (!url.startsWith(base) && !url.startsWith('data:') && !url.startsWith('blob:')) external.push(url);
  });
  await page.addInitScript(bridgeMock(options));
  await page.goto(`${base}/index.html`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 20000 });
  return { context, page, errors, external };
}

/* ---------------------------------------------------- iOS store platform -- */
{
  const { context, page, errors } = await lobbyPage();
  const info = await page.evaluate(() => window.__TGB__.billing());
  check('the lobby sees the iOS store platform', info.platform === 'ios', info.platform);
  check('the price comes from StoreKit, not the catalog', info.price.label === '¥300', info.price);
  check('the introductory offer is reported eligible', info.price.introEligible === true, info.price);
  check('getProducts reached TGamesBoxStoreKit', (await page.evaluate(() => window.__IOS_CALLS__.getProducts)) >= 1);

  // The 3-day ticket, on the iOS side: the press must reach the Keychain.
  const ticketNow = await page.evaluate(() => window.__TGB__.state().ticket);
  check('a fresh iOS install carries the ticket unused', ticketNow.status === 'unused', ticketNow);
  await page.click('#ticket-use');
  await page.waitForSelector('#sheet-ticket:not([hidden])');
  await page.click('#ticket-sheet-use');
  await page.waitForFunction(() => window.__TGB__.state().ticket.status === 'active', null, { timeout: 10000 });
  const keychainValue = await page.evaluate(() => window.__IOS_KEYCHAIN__['pro-ticket-v1'] || null);
  check('the iOS ticket is written to the Keychain', typeof keychainValue === 'string' && JSON.parse(keychainValue).expiresAt > Date.now(), keychainValue);
  check('PRO opens on iOS while the ticket runs', (await page.evaluate(() => window.__TGB__.state().games.filter((g) => g.status === 'playable' && g.tier !== 'free').every((g) => g.access.pro))));

  await page.click('#hero-unlock');
  await page.waitForSelector('#sheet-unlock:not([hidden])');
  await page.waitForTimeout(300);
  const priceText = await page.locator('#unlock-price').innerText();
  check('the pass sheet shows the App Store price', /¥300/.test(priceText), priceText);
  check('the pass sheet shows the first-month offer', /初回1ヶ月\s*¥100/.test(priceText), priceText);
  const assurances = await page.locator('#unlock-assurances .assurance').allInnerTexts();
  check('the three promises render on iOS', assurances.length === 3, assurances);
  check('founding-member price is promised', /先行メンバー価格/.test(assurances[0] || ''), assurances);
  check('free games are promised to stay free', /自動で課金されることはありません/.test(assurances[1] || ''), assurances);
  check('one-tap cancel is promised', /1タップで解約/.test(assurances[2] || ''), assurances);
  await shot(page, 'unlock');

  await page.click('#unlock-buy');
  await page.waitForFunction(() => window.__TGB__.state().unlocked === true, null, { timeout: 10000 });
  const purchase = await page.evaluate(() => window.__IOS_CALLS__.purchase);
  check('purchase is sent to TGamesBoxStoreKit once', purchase.length === 1, purchase);
  check('the purchase carries the introductory offer', purchase[0].offer && purchase[0].offer.type === 'introductory', purchase[0]);
  check('the entitlement is saved as App Store', (await page.evaluate(() => window.__TGB__.state().source)) === 'appstore');
  check('no uncaught error in the iOS lobby', errors.length === 0, errors.slice(0, 4));
  await context.close();
}

/* ------------------------------------------------------------ win-back --- */
{
  const { context, page } = await lobbyPage({
    winBack: { eligible: true, id: 'winback-30', price: 30, priceLabel: '¥30', type: 'winBack', period: 'P1M' }
  });
  const info = await page.evaluate(() => window.__TGB__.billing());
  check('a win-back offer is reported for a lapsed subscriber', info.offers.winBack && info.offers.winBack.eligible === true, info.offers);
  check('the introductory price is not promised when it is not eligible', info.price.introEligible === false, info.price);
  await page.click('#hero-unlock');
  await page.waitForSelector('#sheet-unlock:not([hidden])');
  await page.waitForTimeout(300);
  const priceText = await page.locator('#unlock-price').innerText();
  check('the sheet shows the win-back price instead of the intro', /おかえりなさい/.test(priceText) && /¥30/.test(priceText), priceText);
  await shot(page, 'unlock-winback');
  await page.click('#unlock-buy');
  await page.waitForFunction(() => window.__TGB__.state().unlocked === true, null, { timeout: 10000 });
  const purchase = await page.evaluate(() => window.__IOS_CALLS__.purchase[0]);
  check('purchase sends the win-back offer', purchase.offer && purchase.offer.type === 'winBack' && purchase.offer.id === 'winback-30', purchase.offer);
  await context.close();
}

/* ------------------------------------------------------------- restore --- */
{
  const { context, page } = await lobbyPage({ purchased: false });
  await page.evaluate(() => window.__TGB__.restore());
  const calls = await page.evaluate(() => window.__IOS_CALLS__);
  check('restore reaches StoreKit', calls.restore === 1, calls.restore);
  check('restore reports no purchase without opening the pass', (await page.evaluate(() => window.__TGB__.state().unlocked)) === false);

  const restored = await lobbyPage({ purchased: true });
  await restored.page.waitForTimeout(300);
  check('an already-subscribed start opens every title', (await restored.page.evaluate(() => window.__TGB__.state().unlocked)) === true);
  await restored.context.close();
  await context.close();
}

/* ------------------------------------------------ privacy and licenses -- */
{
  const { context, page, external } = await lobbyPage();
  await page.click('[data-tab="settings"]');
  await page.waitForTimeout(200);
  await page.click('a[data-reader="privacy"]');
  await page.waitForSelector('#sheet-reader:not([hidden])');
  const frame = page.frameLocator('#reader-frame');
  await frame.locator('h1').first().waitFor({ timeout: 10000 });
  const body = await frame.locator('body').innerText();
  check('privacy.html opens inside the app', /プライバシーポリシー/.test(body), body.slice(0, 80));
  check('the privacy policy is bilingual', /Privacy Policy/.test(body), body.slice(-120));
  check('the privacy policy names both stores', /App Store/.test(body) && /Google Play/.test(body));
  check('the policy needs no network', external.length === 0, external.slice(0, 4));
  await shot(page, 'privacy');
  await page.click('#sheet-reader .sheet__close');
  await page.click('a[data-reader="licenses"]');
  await page.waitForSelector('#sheet-reader:not([hidden])');
  const licenses = page.frameLocator('#reader-frame');
  await licenses.locator('body').waitFor({ timeout: 10000 });
  // openLicenses() fetches the two text files and then writes the frame's
  // srcdoc, so the body exists before it holds the notices; wait for the text.
  let licenseText = '';
  for (let attempt = 0; attempt < 50; attempt += 1) {
    licenseText = await licenses.locator('body').innerText().catch(() => '');
    if (/T-maks Game Box/.test(licenseText)) break;
    await page.waitForTimeout(100);
  }
  check('licenses.txt opens inside the app', licenseText.trim().length > 20, licenseText.slice(0, 60));
  check('the iOS license sheet names no other mobile platform', !/Android|Google Play/i.test(licenseText), licenseText.slice(0, 160));
  check('the iOS license sheet names StoreKit 2', /StoreKit 2/.test(licenseText));
  check('the iOS license sheet lists what ships (ICE WOLF now, not the unreleased DOROKEI)', /PENTO ATLAS/.test(licenseText) && /PUZZLE de BINGO/.test(licenseText) && /ICE WOLF/.test(licenseText) && !/DOROKEI/.test(licenseText));
  await context.close();
}

/* ------------------------------------------------------------- safe area -- */
{
  const { context, page, errors } = await lobbyPage();
  await insets(page, { top: 47, left: 0, bottom: 34, right: 0 });
  await page.waitForTimeout(200);
  const metrics = await page.evaluate(() => {
    const topbar = document.querySelector('.topbar');
    const main = document.querySelector('.main');
    const tabbar = document.querySelector('.tabbar');
    const style = (node) => (node ? getComputedStyle(node) : null);
    return {
      topbarTop: phrase(style(topbar).paddingTop),
      mainBottom: phrase(style(main).paddingBottom),
      tabbarBottom: phrase(style(tabbar).paddingBottom),
      envTop: getComputedStyle(document.documentElement).getPropertyValue('--tgb-env-top') || '',
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
    };
    function phrase(value) { return parseFloat(String(value)) || 0; }
  });
  check('the notch pushes the top bar down by 47px', metrics.topbarTop >= 57, metrics);
  check('the home indicator keeps content above 34px', metrics.mainBottom >= 58, metrics);
  check('the tab bar clears the home indicator', metrics.tabbarBottom >= 40, metrics);
  check('safe-area layout has no horizontal overflow', metrics.overflow <= 1, metrics);
  await shot(page, 'safe-area-portrait');

  await insets(page, { top: 0, left: 44, bottom: 21, right: 44 });
  await page.setViewportSize({ width: 844, height: 390 });
  await page.waitForTimeout(250);
  const landscape = await page.evaluate(() => {
    const topbar = document.querySelector('.topbar');
    return {
      left: parseFloat(getComputedStyle(topbar).paddingLeft) || 0,
      right: parseFloat(getComputedStyle(topbar).paddingRight) || 0,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
    };
  });
  check('landscape keeps content out of the rounded corners', landscape.left >= 58 && landscape.right >= 58, landscape);
  check('landscape safe-area layout has no overflow', landscape.overflow <= 1, landscape);
  await shot(page, 'safe-area-landscape');

  await page.setViewportSize({ width: 390, height: 844 });
  await insets(page, { top: 47, left: 0, bottom: 34, right: 0 });
  await page.click('[data-tab="settings"]');
  await page.click('[data-textsize="xlarge"]');
  await page.waitForTimeout(250);
  const big = await overflow(page);
  check('extra-large text still fits under the notch', big.overflow <= 1, big);
  check('no uncaught error with safe-area insets', errors.length === 0, errors.slice(0, 4));
  await context.close();
}

/* ------------------------ safe area the view reports, with no CSS env --- */
/* The field report: on iOS the WebView fills the screen (the box paints its own
   insets) and `env(safe-area-inset-top)` comes back as 0, so the brand row and a
   section head scrolled to the top sat behind the clock. The lobby now asks
   TGamesShell for the view's own insets; this page has no CSS environment at
   all, so the answer is the only thing that can hold the bar down. */
{
  const { context, page, errors } = await lobbyPage({ insets: { top: 53, right: 0, bottom: 34, left: 0 } });
  await page.waitForTimeout(400);
  const metrics = await page.evaluate(() => {
    const topbar = getComputedStyle(document.querySelector('.topbar'));
    const tabbar = getComputedStyle(document.querySelector('.tabbar'));
    return {
      topbarTop: parseFloat(topbar.paddingTop) || 0,
      tabbarBottom: parseFloat(tabbar.paddingBottom) || 0,
      safeTop: getComputedStyle(document.documentElement).getPropertyValue('--tgb-safe-top').trim(),
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
    };
  });
  check("the view's own inset clears the clock without a CSS environment", metrics.topbarTop >= 63, metrics);
  check("the view's own inset clears the home indicator", metrics.tabbarBottom >= 40, metrics);
  check('the native inset reaches --tgb-safe-top', metrics.safeTop === '53px', metrics);
  check('no uncaught error with the native inset', errors.length === 0, errors.slice(0, 3));
  await context.close();
}

/* ------------------------------------------------- game in native mode --- */
{
  const context = await browser.newContext({
    ...devices['iPhone 13'],
    viewport: { width: 390, height: 844 },
    locale: 'ja-JP',
    serviceWorkers: 'block'
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await page.addInitScript(bridgeMock({ purchased: true }));
  await page.addInitScript(() => {
    localStorage.setItem('tgb.settings.v1', JSON.stringify({ language: 'ja', sound: true, bgm: true, vibration: true, textSize: 'standard' }));
  });
  await page.goto(`${base}/games/kachi/index.html?access=pro`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForFunction(() => window.TGamesBox && window.TGamesBox.gameId, null, { timeout: 90000 });
  const state = await page.evaluate(() => ({
    gameId: window.TGamesBox.gameId,
    mode: window.TGamesBox.mode,
    pro: window.TGamesBox.entitlement.pro,
    tab: Boolean(document.getElementById('tgb-home-tab'))
  }));
  check('a game runs in native iOS mode', state.mode === 'native' && state.gameId === 'kachi', state);
  check('PRO is seeded before the game starts', state.pro === true, state);
  check('the box tab is present in the game', state.tab === true);
  check('no uncaught error in the game', errors.length === 0, errors.slice(0, 4));
  const tabBox = await page.locator('#tgb-home-tab').boundingBox();
  check('the box tab sits at the top, under the safe area', Boolean(tabBox) && tabBox.y < 120, tabBox);
  await page.click('#tgb-home-tab');
  await page.waitForSelector('.tgb-home-confirm__leave', { timeout: 5000 });
  const askTitle = await page.locator('.tgb-home-confirm__title').innerText();
  check('the box tab asks before it leaves', /ロビー/.test(askTitle), askTitle);
  await page.click('.tgb-home-confirm__leave');
  await page.waitForURL((url) => !url.pathname.includes('/games/'), { timeout: 15000 });
  check('the box tab returns to the lobby after the answer', true);
  await context.close();
}

/* ------------------------------- IAI!! on the native StoreKit path --- */
/* IAI!! asks the native plugin for PRO instead of reading a storage flag, so
   the proxy in shared/bridge.js is what has to answer — not the store. */
{
  const context = await browser.newContext({
    ...devices['iPhone 13'],
    viewport: { width: 390, height: 844 },
    locale: 'ja-JP',
    serviceWorkers: 'block'
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript(bridgeMock({ purchased: true }));
  await page.goto(`${base}/games/iai/index.html?access=pro`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForFunction(() => typeof window.__iaiPro === 'function', null, { timeout: 90000 });
  const proOn = await page.evaluate(() => ({ mode: window.TGamesBox.mode, pro: window.__iaiPro() }));
  check('IAI!! reads PRO through the native store proxy', proOn.mode === 'native' && proOn.pro === true, proOn);
  await page.goto(`${base}/games/iai/index.html?access=basic`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForFunction(() => typeof window.__iaiPro === 'function', null, { timeout: 90000 });
  const proOff = await page.evaluate(() => window.__iaiPro());
  check('IAI!! follows the box access, not the store, in native mode', proOff === false, proOff);
  check('no uncaught error in IAI!!', errors.length === 0, errors.slice(0, 4));
  await context.close();
}

/* ------------------------------ ICE WOLF on the native StoreKit path --- */
/* ICE WOLF asks IceWolfStoreKit for PRO on both its 2D and 3D pages. In the box
   the bridge's native proxy answers from how the lobby opened the game: a
   ticket-only PRO launch (no pass) still unlocks 3D, and a normal-version
   launch stays locked even when the store says the pass is owned. */
{
  const context = await browser.newContext({
    ...devices['iPhone 13'],
    viewport: { width: 390, height: 844 },
    locale: 'ja-JP',
    serviceWorkers: 'block'
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript(bridgeMock({ purchased: false }));
  await page.addInitScript(() => {
    localStorage.setItem('tgb.settings.v1', JSON.stringify({ language: 'ja', sound: true, bgm: true, vibration: true, textSize: 'standard' }));
  });
  await page.goto(`${base}/games/ice-wolf/index.html?access=pro`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForFunction(() => window.TGamesBox && window.TGamesBox.gameId, null, { timeout: 30000 });
  await page.waitForTimeout(1200);
  const ticketPro = await page.evaluate(() => ({
    mode: window.TGamesBox.mode,
    pro: window.TGamesBox.entitlement.pro,
    locked: document.getElementById('play3d').classList.contains('locked'),
    cta: document.getElementById('cta3d').textContent,
    seeded: localStorage.getItem('iceWolfProOwned')
  }));
  check('ICE WOLF in native mode: a PRO launch opens 3D even without the pass (ticket window)', ticketPro.mode === 'native' && ticketPro.pro === true && ticketPro.locked === false && ticketPro.seeded === '1', ticketPro);
  await page.goto(`${base}/games/ice-wolf/3d/index.html?access=pro`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForFunction(() => window.TGamesBox && window.TGamesBox.gameId, null, { timeout: 30000 });
  await page.waitForTimeout(2500);
  const threePro = await page.evaluate(() => ({ mode: window.TGamesBox.mode, appPro: Boolean(window.iceWolf && window.iceWolf.pro), handle: (() => { const node = document.getElementById('iwModeReturn'); return node ? getComputedStyle(node).display : null; })() }));
  check('ICE WOLF 3D in native mode: the 3D game reads the box\'s PRO, not the store', threePro.mode === 'native' && threePro.appPro === true, threePro);
  check('ICE WOLF 3D in native mode: the ❄ モード handle is there on the menu', threePro.handle !== 'none', threePro);
  await page.goto(`${base}/games/ice-wolf/3d/index.html?access=basic`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForFunction(() => window.TGamesBox && window.TGamesBox.gameId, null, { timeout: 30000 });
  await page.waitForTimeout(2500);
  const threeBasic = await page.evaluate(() => ({ pro: window.TGamesBox.entitlement.pro, appPro: Boolean(window.iceWolf && window.iceWolf.pro), owned: localStorage.getItem('iceWolfProOwned') }));
  check('ICE WOLF 3D in native mode: a normal-version launch keeps PRO off', threeBasic.pro === false && threeBasic.appPro === false && threeBasic.owned !== '1', threeBasic);
  check('no uncaught error in ICE WOLF on iOS', errors.length === 0, errors.slice(0, 4));
  await context.close();
}

/* ------------------------------ a free title without the pass, on iOS --- */
{
  const context = await browser.newContext({
    ...devices['iPhone 13'],
    viewport: { width: 390, height: 844 },
    locale: 'ja-JP',
    serviceWorkers: 'block'
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await page.addInitScript(bridgeMock({ purchased: false }));
  await page.addInitScript(() => {
    localStorage.setItem('tgb.settings.v1', JSON.stringify({ language: 'ja', sound: true, bgm: true, vibration: true, textSize: 'standard' }));
  });
  await page.goto(`${base}/games/linezap/index.html?access=pro`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForSelector('.size-btn[data-size="5"]', { state: 'attached', timeout: 90000 });
  await page.waitForTimeout(1500);
  const free = await page.evaluate(() => {
    const five = document.querySelector('.size-btn[data-size="5"]');
    const six = document.querySelector('.size-btn[data-size="6"]');
    const pro = document.querySelector('#pro-label') ? document.querySelector('#pro-label').parentElement.className : null;
    return {
      five: five ? five.className : null,
      six: six ? six.className : null,
      pro: pro,
      purchases: (window.__IOS_CALLS__ && window.__IOS_CALLS__.purchase.length) || 0
    };
  });
  check('a free title keeps PRO on iOS without the pass', /is-owned/.test(free.five || '') && /is-owned/.test(free.six || ''), free);
  check('the game never opens the pass sheet for a free title', free.purchases === 0, free);
  check('no uncaught error in LINEZAP', errors.length === 0, errors.slice(0, 4));
  await context.close();
}

await browser.close();
server.close();

const failed = results.filter((result) => !result.ok);
await writeFile(join(ROOT, 'e2e', 'report-ios.json'), `${JSON.stringify({
  at: new Date().toISOString(),
  base,
  total: results.length,
  passed: results.length - failed.length,
  failed: failed.length,
  results
}, null, 2)}\n`);

console.log(`\n${results.length - failed.length}/${results.length} iOS WebView checks passed`);
process.exit(failed.length ? 1 : 0);
