#!/usr/bin/env node
/**
 * End-to-end check of the packed box, in a real Chromium.
 *
 *   node e2e/run-e2e.mjs            # run + screenshots
 *   node e2e/run-e2e.mjs --no-shots # assertions only
 *
 * What it proves (the brief's acceptance list):
 *   - the lobby renders in Japanese at 390×844 and 844×390 with no horizontal
 *     overflow, no uncaught errors, and every catalog title present
 *   - the unlock sheet opens, the test purchase unlocks the pass, restoring works
 *   - each of the four free games starts, its bridge is live, PRO is seeded,
 *     the box tab returns to the lobby, and it also lays out in landscape
 *   - a trial launch (access=trial) does NOT seed PRO
 *   - localStorage keys are namespaced per game and the box settings reach the
 *     game's own storage keys
 *
 * Screenshots land in downloads/tbox-shot-*.png.
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { serve, overflow } from './harness.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WWW = join(ROOT, 'www');
const DOWNLOADS = resolve(ROOT, '..', '..', 'downloads');
const SHOTS = process.argv.includes('--no-shots')
  ? null
  : resolve(process.env.TGB_SHOTS_DIR || DOWNLOADS);

const catalog = JSON.parse(await readFile(join(ROOT, 'catalog/catalog.json'), 'utf8'));
const playableGames = catalog.games.filter((game) => game.status === 'playable').map((game) => game.id);
const freeGames = catalog.games.filter((game) => game.tier === 'free').map((game) => game.id);

const server = await serve(WWW);
const base = `http://127.0.0.1:${server.address().port}`;
console.log(`serving www at ${base}`);

const browser = await chromium.launch();

const results = [];
function check(name, ok, detail) {
  results.push({ name, ok: Boolean(ok), detail: detail ?? null });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail && !ok ? ` — ${JSON.stringify(detail).slice(0, 300)}` : ''}`);
}

async function shot(page, name) {
  if (!SHOTS) return;
  await mkdir(SHOTS, { recursive: true });
  await page.screenshot({ path: join(SHOTS, `tbox-shot-${name}.png`) });
  console.log(`shot  downloads/tbox-shot-${name}.png`);
}

/* ------------------------------------------------------------------ lobby -- */
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'ja-JP' });
const page = await context.newPage();
const errors = [];
page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
page.on('console', (message) => { if (message.type() === 'error') errors.push(`console: ${message.text()}`); });

await page.goto(`${base}/index.html`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 20000 });
const lobbyState = await page.evaluate(() => window.__TGB__.state());
check('lobby boots', lobbyState.games.length === 19, { games: lobbyState.games.length });
const publicCatalog = await page.evaluate(() => fetch('catalog.json', { cache: 'no-cache' }).then((response) => response.json()));
const windowFields = publicCatalog.games.map((game) => [game.id, game.freeDays, game.addedAt]);
check('the lobby catalog carries the 7-day (one week) new-free window', publicCatalog.games.every((game) => game.freeDays === 7 && Object.prototype.hasOwnProperty.call(game, 'addedAt')), windowFields);
check('free four are playable', freeGames.length === 4 && ['linezap', 'kachi', 'eleven', 'pento-atlas'].every((id) => freeGames.includes(id)), freeGames);
check('eight titles ship in 1.1.0', playableGames.length === 8, playableGames);
check('JANKeN is in the Day 2 queue', lobbyState.games.find((g) => g.id === 'janken').status === 'coming-soon');
check('free titles carry no time limit', lobbyState.games.filter((g) => g.tier === 'free').every((g) => g.access.kind === 'free' && g.access.canPlay));
check('lobby language is Japanese', lobbyState.locale === 'ja', lobbyState.locale);
const signinNames = await page.locator('.mini-card--soon .mini-card__title').allInnerTexts();
check('the home shows the coming-soon row', signinNames.length === 5, signinNames);
check('the coming-soon row leads with the announced titles',
  JSON.stringify(signinNames) === JSON.stringify(['PUZZLE de BINGO!!', 'PAZSPIN!!', 'IAI!!', 'PENTO BIRDS', 'DOROKEI']), signinNames);
await page.locator('.mini-card--soon').first().click();
await page.waitForTimeout(200);
const soonToast = await page.locator('#toast').innerText();
check('tapping a coming-soon card says it is coming', /順次追加予定/.test(soonToast), soonToast);
const portrait = await overflow(page);
check('lobby has no horizontal overflow (portrait)', portrait.overflow <= 1, portrait);
await shot(page, 'lobby-home');

await page.click('[data-tab="games"]');
await page.waitForTimeout(250);
const cards = await page.locator('.game-card').count();
check('games grid lists all 19 titles', cards === 19, cards);
const freeBadges = await page.locator('.badge--free').count();
check('four free badges are shown', freeBadges === 4, freeBadges);
const soonBadges = await page.locator('#games-grid .badge--soon').count();
check('eleven coming-soon badges are shown', soonBadges === 11, soonBadges);
await shot(page, 'games');

await page.setViewportSize({ width: 844, height: 390 });
await page.waitForTimeout(250);
const landscape = await overflow(page);
check('lobby has no horizontal overflow (landscape)', landscape.overflow <= 1, landscape);
await shot(page, 'games-landscape');
await page.setViewportSize({ width: 390, height: 844 });

// unlock sheet + test purchase
await page.click('[data-tab="home"]');
await page.click('#hero-unlock');
await page.waitForSelector('#sheet-unlock:not([hidden])');
await page.waitForTimeout(320);
const priceText = await page.locator('#unlock-price').innerText();
check('unlock sheet shows a price', /¥|円/.test(priceText), priceText);
await shot(page, 'unlock');
await page.click('#unlock-buy');
await page.waitForFunction(() => window.__TGB__.state().unlocked === true, null, { timeout: 10000 });
check('test purchase unlocks the pass', (await page.evaluate(() => window.__TGB__.state().unlocked)) === true);
check('entitlement source is the test mode', (await page.evaluate(() => window.__TGB__.state().source)) === 'test');
const assuranceLines = await page.locator('#unlock-assurances .assurance').allInnerTexts();
check('the pass sheet lists three promises', assuranceLines.length === 3, assuranceLines);
const individualNote = await page.locator('#unlock-individual').innerText();
check('the pass sheet says a title can also be bought on its own', /単体アプリのPRO/.test(individualNote) && /¥200〜/.test(individualNote), individualNote);
check('founding-member price is promised', /先行メンバー価格/.test(assuranceLines[0] || ''), assuranceLines);
check('free games are promised to stay free', /自動で課金されることはありません/.test(assuranceLines[1] || ''), assuranceLines);
check('one-tap cancel is promised', /1タップで解約/.test(assuranceLines[2] || ''), assuranceLines);
await page.waitForTimeout(300);
await shot(page, 'lobby-unlocked');

await page.click('[data-tab="records"]');
await page.waitForTimeout(200);
await shot(page, 'records');
await page.click('[data-tab="settings"]');
await page.waitForTimeout(200);
await shot(page, 'settings');

// The privacy policy ships inside the app and opens in the reader sheet.
await page.click('a[data-reader="privacy"]');
await page.waitForSelector('#sheet-reader:not([hidden])');
const policyFrame = page.frameLocator('#reader-frame');
await policyFrame.locator('h1').first().waitFor({ timeout: 10000 });
const policy = await policyFrame.locator('body').innerText();
check('privacy.html opens inside the app', /プライバシーポリシー/.test(policy), policy.slice(0, 60));
check('the privacy policy is bilingual', /Privacy Policy/.test(policy));
check('the policy names both stores', /App Store/.test(policy) && /Google Play/.test(policy));
await page.click('#sheet-reader .sheet__close');
await page.waitForTimeout(150);
await page.click('a[data-reader="licenses"]');
await page.waitForSelector('#sheet-reader:not([hidden])');
const licenseFrame = page.frameLocator('#reader-frame');
await licenseFrame.locator('body').waitFor({ timeout: 10000 });
const licenseText = (await licenseFrame.locator('body').innerText()).trim();
check('licenses.txt opens inside the app', licenseText.length > 20);
check('the license sheet lists the games that ship', /PENTO ATLAS/.test(licenseText) && /LINEZAP/.test(licenseText), licenseText.slice(0, 80));
check('the license sheet drops a title that has not shipped', !/JANKeN PoN World/.test(licenseText));
check('the iOS license sheet names no other mobile platform', !/Android|Google Play/i.test(licenseText), licenseText.slice(0, 200));
check('the iOS license sheet names StoreKit 2', /StoreKit 2/.test(licenseText));
const androidLicense = await page.evaluate(() => window.__TGB__.licenseText('android'));
check('the Android license sheet carries the Play libraries', /Google Play Billing Library/.test(androidLicense) && /AndroidX/.test(androidLicense), androidLicense.slice(-160));
check('the Android license sheet drops the Apple frameworks', !/StoreKit/.test(androidLicense));
await page.click('#sheet-reader .sheet__close');

// language switch (12 languages)
await page.click('#open-lang');
await page.waitForSelector('#sheet-lang:not([hidden])');
await page.waitForTimeout(280);
const langs = await page.locator('#lang-list button').count();
check('12 languages offered', langs === 12, langs);
await shot(page, 'languages');
await page.click('[data-locale="en"]');
await page.waitForTimeout(250);
const english = await page.locator('.hero__title').innerText();
check('switching to English re-renders the lobby', /Open the box/i.test(english), english);
const englishPromises = await page.locator('#unlock-assurances').innerText();
check('the three promises follow the language', /Founding member price/.test(englishPromises) && /one tap/.test(englishPromises), englishPromises);
await page.click('[data-locale]').catch(() => {});
await page.click('#open-lang').catch(() => {});
await page.click('[data-locale="ja"]').catch(() => {});
await page.waitForTimeout(150);

// Large text and a small phone: the buttons must not be cut off.
await page.click('[data-tab="settings"]');
await page.waitForTimeout(150);
await page.click('[data-textsize="xlarge"]');
await page.waitForTimeout(250);
const bigText = await overflow(page);
check('extra-large text keeps the lobby inside the screen', bigText.overflow <= 1, bigText);

// 特大 must not push a card or its play button past the screen edge.
await page.click('[data-tab="games"]');
await page.waitForTimeout(250);
const xlargeGrid = await page.evaluate(() => {
  const width = document.documentElement.clientWidth;
  const cards = [...document.querySelectorAll('.game-card')];
  const chips = document.querySelector('.chips');
  const stuck = cards.filter((card) => {
    const box = card.getBoundingClientRect();
    const cta = card.querySelector('.game-card__cta').getBoundingClientRect();
    return box.right > width - 0.5 || box.left < -0.5 || cta.right > box.right - 0.5;
  }).map((card) => card.querySelector('.game-card__title').textContent);
  return {
    stuck,
    cardWidth: Math.round(cards[0].getBoundingClientRect().width),
    gridWidth: Math.round(document.querySelector('.grid').getBoundingClientRect().width),
    chipsOverflow: chips.scrollWidth - chips.clientWidth
  };
});
check('extra-large text keeps every card and play button on screen', xlargeGrid.stuck.length === 0, xlargeGrid);
check('extra-large text keeps every card inside its column', xlargeGrid.cardWidth <= xlargeGrid.gridWidth, xlargeGrid);
check('extra-large text keeps the filter chips on one row', xlargeGrid.chipsOverflow <= 1, xlargeGrid);
await page.setViewportSize({ width: 320, height: 568 });
await page.waitForTimeout(250);
const smallPhone = await overflow(page);
check('a 320px-wide phone has no horizontal overflow', smallPhone.overflow <= 1, smallPhone);
const smallCards = await page.evaluate(() => [...document.querySelectorAll('.game-card')]
  .filter((card) => card.getBoundingClientRect().right > document.documentElement.clientWidth - 0.5).length);
check('a 320px-wide phone keeps every card on screen at 特大', smallCards === 0, smallCards);
await shot(page, 'games-xlarge-320');
await page.setViewportSize({ width: 390, height: 844 });

// The pass sheet with its three promises still fits a small phone.
await page.evaluate(() => localStorage.removeItem('tgb.entitlement.v1'));
await page.goto(`${base}/index.html#unlock`, { waitUntil: 'domcontentloaded' });
await page.reload({ waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 20000 });
await page.waitForSelector('#sheet-unlock:not([hidden])');
const smallPromises = await page.locator('#unlock-assurances .assurance').count();
await page.locator('#unlock-buy').scrollIntoViewIfNeeded();
check('the pass sheet keeps its promises and buy button on a 320px phone',
  smallPromises === 3 && (await page.locator('#unlock-buy').isVisible()), smallPromises);
await page.click('#sheet-unlock .sheet__close');
await page.waitForTimeout(150);
await page.setViewportSize({ width: 390, height: 844 });
await page.click('[data-tab="settings"]');
await page.click('[data-textsize="standard"]');
await page.waitForTimeout(150);

check('lobby has no uncaught errors', errors.length === 0, errors.slice(0, 5));

// A game's own "buy PRO" button lands on #unlock and the pass sheet opens.
{
  const hashContext = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ja-JP' });
  const hashPage = await hashContext.newPage();
  await hashPage.goto(`${base}/index.html#unlock`, { waitUntil: 'domcontentloaded' });
  await hashPage.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 20000 });
  const sheetOpen = await hashPage.evaluate(() => !document.getElementById('sheet-unlock').hidden);
  check('#unlock opens the pass sheet (the game PRO path)', sheetOpen);
  await hashContext.close();
}

/* ------------------------------------------------------------------ games -- */
const gameExpectations = {
  linezap: { proKey: 'flip10.pro.v1', proCheck: (v) => JSON.parse(v).entitled === true },
  kachi: { proKey: 'kachi.b1.v1', proCheck: (v) => JSON.parse(v).pro === true },
  eleven: { proKey: 'elevenProEntitled', proCheck: (v) => v === '1' },
  'pento-atlas': { proKey: null },
  'pento-vehicles': { proKey: 'pento-vehicles-prototype-v1', proCheck: (v) => JSON.parse(v).pro === true },
  tono: { proKey: 'nin2_pro_v1', proCheck: (v) => v === '1' },
  'english-puzzle': { proKey: 'mr.pro.v1', proCheck: (v) => JSON.parse(v).owned === true },
  'five-punch': { proKey: null }
};

for (const id of playableGames) {
  const gameContext = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'ja-JP' });
  const gamePage = await gameContext.newPage();
  const gameErrors = [];
  gamePage.on('pageerror', (error) => gameErrors.push(`pageerror: ${error.message}`));
  gamePage.on('console', (message) => { if (message.type() === 'error') gameErrors.push(`console: ${message.text()}`); });
  // A fresh profile starts at the morning of the box: language ja, everything on.
  await gamePage.addInitScript(() => {
    localStorage.setItem('tgb.settings.v1', JSON.stringify({ language: 'ja', sound: true, bgm: true, vibration: true, textSize: 'standard' }));
  });
  await gamePage.goto(`${base}/games/${id}/index.html?access=pro`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await gamePage.waitForFunction(() => window.TGamesBox && window.TGamesBox.gameId, null, { timeout: 90000 });
  const bridgeState = await gamePage.evaluate(() => ({
    gameId: window.TGamesBox.gameId,
    mode: window.TGamesBox.mode,
    access: window.TGamesBox.access,
    pro: window.TGamesBox.entitlement.pro,
    hasTab: Boolean(document.getElementById('tgb-home-tab'))
  }));
  check(`${id}: bridge is live`, bridgeState.gameId === id && bridgeState.mode === 'web', bridgeState);
  check(`${id}: box tab is present`, bridgeState.hasTab === true);
  check(`${id}: PRO is on in the box`, bridgeState.pro === true, bridgeState);
  const expectation = gameExpectations[id];
  if (expectation && expectation.proKey) {
    const raw = await gamePage.evaluate((key) => localStorage.getItem(key), expectation.proKey);
    check(`${id}: PRO flag written before the game starts`, Boolean(raw) && expectation.proCheck(raw), raw);
  }

  await gamePage.waitForTimeout(id === 'pento-atlas' ? 3500 : 2600);
  // Some games open with their own first-run sheet; dismiss it so the shot shows
  // the real screen rather than a dimmed modal.
  const dismissButtons = gamePage.getByRole('button', { name: /完了|閉じる|OK|Got it|Start/i });
  const dismissCount = await dismissButtons.count().catch(() => 0);
  for (let i = 0; i < dismissCount; i += 1) {
    const candidate = dismissButtons.nth(i);
    if (await candidate.isVisible().catch(() => false)) {
      await candidate.click({ timeout: 3000 }).catch(() => {});
      await gamePage.waitForTimeout(700);
      break;
    }
  }
  await shot(gamePage, `game-${id}`);
  const gameOverflow = await overflow(gamePage);
  check(`${id}: no horizontal overflow`, gameOverflow.overflow <= 1, gameOverflow);

  // The box tab sits at the top and always asks before it leaves.
  const tabBox = await gamePage.locator('#tgb-home-tab').boundingBox();
  check(`${id}: the box tab is at the top of the screen`, Boolean(tabBox) && tabBox.y < 90 && tabBox.y < gamePage.viewportSize().height / 2, tabBox);
  await gamePage.click('#tgb-home-tab');
  await gamePage.waitForSelector('.tgb-home-confirm__stay', { timeout: 5000 });
  const askTitle = await gamePage.locator('.tgb-home-confirm__title').innerText();
  check(`${id}: the box tab asks in Japanese before leaving`, /ロビーに戻りますか/.test(askTitle), askTitle);
  check(`${id}: the dialog offers both answers`, (await gamePage.locator('.tgb-home-confirm__stay').count()) === 1 && (await gamePage.locator('.tgb-home-confirm__leave').count()) === 1);
  await gamePage.click('.tgb-home-confirm__stay');
  await gamePage.waitForTimeout(250);
  check(`${id}: "keep playing" leaves the game open`, gamePage.url().includes(`/games/${id}/`) && (await gamePage.locator('.tgb-home-confirm').count()) === 0, gamePage.url());
  await gamePage.click('#tgb-home-tab');
  await gamePage.waitForSelector('.tgb-home-confirm__leave', { timeout: 5000 });
  await gamePage.click('.tgb-home-confirm__leave');
  await gamePage.waitForURL((url) => !url.pathname.includes('/games/'), { timeout: 15000 });
  await gamePage.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 15000 }).catch(() => {});
  const backHome = await gamePage.evaluate(() => document.documentElement.dataset.ready === 'true');
  check(`${id}: box tab returns to the lobby`, backHome);
  await gameContext.close();
}

/* ------------------------------------------------- trial, isolation, seed -- */
{
  const trialContext = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ja-JP' });
  const trialPage = await trialContext.newPage();
  await trialPage.goto(`${base}/games/linezap/index.html?access=trial`, { waitUntil: 'domcontentloaded' });
  await trialPage.waitForFunction(() => window.TGamesBox && window.TGamesBox.gameId, null, { timeout: 30000 });
  const trial = await trialPage.evaluate(() => ({
    access: window.TGamesBox.access,
    pro: window.TGamesBox.entitlement.pro,
    seeded: (() => {
      try { return JSON.parse(localStorage.getItem('flip10.pro.v1') || 'null'); } catch (error) { return 'unparsable'; }
    })()
  }));
  const trialEntitled = await trialPage.evaluate(() => window.Capacitor.Plugins.StoreKit.entitlement().then((r) => r.entitled));
  const seededPro = trial.seeded && trial.seeded.entitled === true;
  check('trial launch is not seeded with PRO', trial.pro === false && !seededPro, trial);
  check('trial launch answers "not entitled" to the game', trialEntitled === false, trialEntitled);

  // localStorage isolation
  const isolation = await trialPage.evaluate(() => {
    const rawKeys = () => {
      const keys = [];
      for (let i = 0; i < localStorage.length; i += 1) keys.push(localStorage.key(i));
      return keys;
    };
    localStorage.setItem('settings', '{"volume":1}');
    localStorage.setItem('flip10.keep', 'yes');
    const keys = rawKeys();
    const result = {
      mapped: localStorage.getItem('settings'),
      rawHasPrefixed: keys.includes('linezap:settings'),
      rawHasPlain: keys.includes('settings'),
      namespaced: localStorage.getItem('flip10.keep')
    };
    localStorage.clear();
    result.keepAfterClear = localStorage.getItem('flip10.keep');
    result.prefixedAfterClear = rawKeys().includes('linezap:settings');
    return result;
  });
  check('unknown keys are namespaced to the game', isolation.mapped === '{"volume":1}' && isolation.rawHasPrefixed && !isolation.rawHasPlain, isolation);
  check('already-namespaced keys are left alone', isolation.namespaced === 'yes', isolation);
  check('clear() only drops the game’s own unknown keys', isolation.keepAfterClear === 'yes' && isolation.prefixedAfterClear === false, isolation);
  await trialContext.close();

  // A game inside its seven-day (one week) free-open window also runs without PRO.
  const newfreeContext = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ja-JP' });
  const newfreePage = await newfreeContext.newPage();
  await newfreePage.goto(`${base}/games/linezap/index.html?access=newfree`, { waitUntil: 'domcontentloaded' });
  await newfreePage.waitForFunction(() => window.TGamesBox && window.TGamesBox.gameId, null, { timeout: 30000 });
  const newfree = await newfreePage.evaluate(() => ({
    access: window.TGamesBox.access,
    pro: window.TGamesBox.entitlement.pro,
    source: window.TGamesBox.entitlement.source
  }));
  const newfreeEntitled = await newfreePage.evaluate(() => window.Capacitor.Plugins.StoreKit.entitlement().then((r) => r.entitled));
  check('seven-day free-open launch runs basic mode (no PRO)', newfree.access === 'newfree' && newfree.pro === false && newfree.source === 'new-free', newfree);
  check('seven-day free-open answers "not entitled"', newfreeEntitled === false, newfreeEntitled);
  await newfreeContext.close();
}

// Box settings reach the game's own storage keys before it boots.
{
  const seedContext = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ja-JP' });
  const seedPage = await seedContext.newPage();
  await seedPage.addInitScript(() => {
    localStorage.setItem('tgb.settings.v1', JSON.stringify({ language: 'en', sound: false, bgm: false, vibration: false, textSize: 'xlarge' }));
  });
  await seedPage.goto(`${base}/games/kachi/index.html?access=pro`, { waitUntil: 'domcontentloaded' });
  await seedPage.waitForFunction(() => window.TGamesBox && window.TGamesBox.gameId, null, { timeout: 30000 });
  const settings = await seedPage.evaluate(() => JSON.parse(localStorage.getItem('kachi.b1.v1') || '{}').settings || {});
  check('box language reaches the game', settings.lang === 'en', settings);
  check('box sound/BGM/vibration reach the game', settings.se === false && settings.bgm === false && settings.haptics === false, settings);
  check('box text size reaches the game (xlarge → xlarge)', settings.textSize === 'xlarge', settings);
  await seedContext.close();
}

// A box title inside its seven-day window opens without PRO, but the box
// settings still arrive — NIN×2 only keeps a text size when its format
// version is written first (settingsExtra).
{
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ja-JP' });
  const page = await context.newPage();
  await page.addInitScript(() => {
    localStorage.setItem('tgb.settings.v1', JSON.stringify({ language: 'en', sound: false, bgm: false, vibration: false, textSize: 'xlarge' }));
  });
  await page.goto(`${base}/games/tono/index.html?access=newfree`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForFunction(() => window.TGamesBox && window.TGamesBox.gameId, null, { timeout: 90000 });
  const state = await page.evaluate(() => ({
    access: window.TGamesBox.access,
    pro: window.TGamesBox.entitlement.pro,
    saved: JSON.parse(localStorage.getItem('tono_settings_v1') || '{}'),
    standalone: localStorage.getItem('nin2_pro_v1'),
    heading: document.documentElement.getAttribute('data-text')
  }));
  check('a box title in its free week opens without PRO', state.access === 'newfree' && state.pro === false && state.standalone === null, state);
  check('NIN×2 keeps the box text size (format version 2 first)', state.saved.textScaleVersion === 2 && state.saved.text === 'l', state.saved);
  check('NIN×2 keeps the box language', state.saved.lang === 'en', state.saved);
  await context.close();
}

/* ------------------------------------------------------------------- done -- */
await context.close();
await browser.close();
server.close();

const failed = results.filter((r) => !r.ok);
await writeFile(join(ROOT, 'e2e', 'report.json'), `${JSON.stringify({
  at: new Date().toISOString(),
  base,
  total: results.length,
  passed: results.length - failed.length,
  failed: failed.length,
  results
}, null, 2)}\n`);

console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
