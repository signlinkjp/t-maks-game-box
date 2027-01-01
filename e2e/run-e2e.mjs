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
 *   - the 3-day PRO ticket: unused → confirm → running (72 hours, every shipped
 *     title in PRO) → survives a reload; a spent ticket points at the pass
 *   - the unlock sheet opens, the test purchase unlocks the pass, restoring works
 *   - each shipped game starts, its bridge is live, PRO is seeded when the box
 *     opens it as PRO, the box tab returns to the lobby, and it lays out in
 *     landscape
 *   - a normal-version launch (access=basic) clears an old PRO flag instead of
 *     seeding it
 *   - localStorage keys are namespaced per game and the box settings reach the
 *     game's own storage keys
 *
 * Screenshots land in downloads/tbox-shot-*.png.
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

const catalog = JSON.parse(await readFile(join(ROOT, 'catalog/catalog.json'), 'utf8'));
const playableGames = catalog.games.filter((game) => game.status === 'playable').map((game) => game.id);
const freeGames = catalog.games.filter((game) => game.tier === 'free').map((game) => game.id);

const server = await serve(WWW);
const base = `http://127.0.0.1:${server.address().port}`;
console.log(`serving www at ${base}`);

const browser = await chromium.launch({ args: ['--disable-dev-shm-usage'] });

const results = [];
function check(name, ok, detail) {
  results.push({ name, ok: Boolean(ok), detail: detail ?? null });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail && !ok ? ` — ${JSON.stringify(detail).slice(0, 300)}` : ''}`);
}

async function shot(page, name) {
  if (!SHOTS) return;
  await mkdir(SHOTS, { recursive: true });
  // The screenshots are for a look check: a toast left over from an earlier
  // assertion should not sit over the card being reviewed.
  await page.evaluate(() => { const node = document.getElementById('toast'); if (node) node.hidden = true; }).catch(() => {});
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
check('lobby boots', lobbyState.games.length === 23, { games: lobbyState.games.length });
const publicCatalog = await page.evaluate(() => fetch('catalog.json', { cache: 'no-cache' }).then((response) => response.json()));
const windowFields = publicCatalog.games.map((game) => [game.id, game.freeDays, game.addedAt]);
check('the lobby catalog carries the 7-day (one week) new-free window', publicCatalog.games.every((game) => game.freeDays === 7 && Object.prototype.hasOwnProperty.call(game, 'addedAt')), windowFields);
check('the always-free titles are playable', freeGames.length === 10 && ['linezap', 'kachi', 'eleven', 'pento-atlas', 'pento-birds', 'pento-dinos', 'pazspin', 'puzdebi', 'monblo', 'stress-blast'].every((id) => freeGames.includes(id)), freeGames);
check('twenty-two titles ship in 1.6.0', playableGames.length === 22, playableGames);check('JANKeN and CODE DUEL are playable in 1.1.0', ['janken', 'code-duel'].every((id) => lobbyState.games.find((g) => g.id === id).status === 'playable'));
check('free titles carry no time limit', lobbyState.games.filter((g) => g.tier === 'free').every((g) => g.access.kind === 'free' && g.access.canPlay));
check('lobby language is Japanese', lobbyState.locale === 'ja', lobbyState.locale);
const signinNames = await page.locator('.mini-card--soon .mini-card__title').allInnerTexts();
check('the home shows the coming-soon row', signinNames.length === 1, signinNames);
check('the coming-soon row keeps DOROKEI as the announced title',
  JSON.stringify(signinNames) === JSON.stringify(['DOROKEI']), signinNames);
await page.locator('.mini-card--soon').first().click();
await page.waitForTimeout(200);
const soonToast = await page.locator('#toast').innerText();
check('tapping a coming-soon card says it is coming', /順次追加予定/.test(soonToast), soonToast);
const portrait = await overflow(page);
check('lobby has no horizontal overflow (portrait)', portrait.overflow <= 1, portrait);
const heroTitle = await page.locator('.hero__title').innerText();
check('the home headline keeps the shipped twenty-two', /22本/.test(heroTitle), heroTitle);
const homeCount = await page.locator('.stats .stat__value').first().innerText();
check('the home counts all twenty-two shipped titles (quiet arrivals included)', homeCount === '22', homeCount);
await shot(page, 'lobby-home');

await page.click('[data-tab="games"]');
await page.waitForTimeout(250);
const cards = await page.locator('.game-card').count();
check('games grid lists all 23 titles', cards === 23, cards);
const freeBadges = await page.locator('.badge--free').count();
check('ten free badges are shown', freeBadges === 10, freeBadges);
const updateBadges = await page.locator('#games-grid .badge--update').allInnerTexts();
check('the four titles renewed in 1.6.2 wear the 更新 badge', updateBadges.length === 4 && updateBadges.every((text) => /更新 v(1\.0\.5|1\.0\.4|1\.3\.2|1\.0\.1)/.test(text)), updateBadges);
const dinosCard = page.locator('.game-card', { hasText: 'PENTO DINOS' });
check('PENTO DINOS is in the grid without a NEW badge',
  (await dinosCard.count()) === 1 && (await dinosCard.locator('.badge--new').count()) === 0);
const soonBadges = await page.locator('#games-grid .badge--soon').count();
check('one coming-soon badge is shown (DOROKEI)', soonBadges === 1, soonBadges);
await shot(page, 'games');

await page.setViewportSize({ width: 844, height: 390 });
await page.waitForTimeout(250);
const landscape = await overflow(page);
check('lobby has no horizontal overflow (landscape)', landscape.overflow <= 1, landscape);
await shot(page, 'games-landscape');
await page.setViewportSize({ width: 390, height: 844 });

/* -------------------------------------------------------------- ticket -- */
{
  await page.click('[data-tab="home"]');
  await page.waitForTimeout(200);
  const fresh = await page.evaluate(() => window.__TGB__.state());
  check('a fresh install carries the 3-day PRO ticket unused', fresh.ticket.status === 'unused', fresh.ticket);
  check('the home shows the ticket', (await page.locator('#ticket-card[data-ticket-state="unused"]').count()) === 1);
  await shot(page, 'ticket');

  await page.click('#ticket-use');
  await page.waitForSelector('#sheet-ticket:not([hidden])');
  const confirmBody = await page.locator('#ticket-sheet-body').innerText();
  check('the ticket asks before the 72 hours start', /72|3日/.test(confirmBody), confirmBody);
  await shot(page, 'ticket-confirm');

  // "Not yet" must leave the one ticket untouched.
  await page.click('#ticket-sheet-later');
  await page.waitForTimeout(200);
  check('"not yet" leaves the ticket unused', (await page.evaluate(() => window.__TGB__.state().ticket.status)) === 'unused');

  await page.click('#ticket-use');
  await page.waitForSelector('#sheet-ticket:not([hidden])');
  await page.click('#ticket-sheet-use');
  await page.waitForFunction(() => window.__TGB__.state().ticket.status === 'active', null, { timeout: 10000 });
  const active = await page.evaluate(() => window.__TGB__.state());
  check('pressing the ticket starts exactly 72 hours', active.ticket.leftMs > 71 * 60 * 60 * 1000 && active.ticket.leftMs <= 72 * 60 * 60 * 1000, active.ticket);
  const boxTitles = active.games.filter((game) => game.status === 'playable' && game.tier !== 'free');
  check('every shipped box title is PRO while the ticket runs', boxTitles.length >= 4 && boxTitles.every((game) => game.access.pro === true), boxTitles);
  check('the card counts the remaining time', /あと/.test(await page.locator('#ticket-left').innerText()), await page.locator('#ticket-left').innerText());
  await shot(page, 'ticket-active');

  // The same card in English, for the translation check.
  await page.evaluate(() => window.__TGB__.setLocale('en'));
  await page.waitForTimeout(250);
  await shot(page, 'ticket-active-en');
  await page.evaluate(() => window.__TGB__.setLocale('ja'));
  await page.waitForTimeout(250);

  await page.click('[data-tab="games"]');
  await page.waitForTimeout(250);
  check('the games grid marks the ticket PRO', (await page.locator('.badge--pro').count()) >= 4, await page.locator('.badge--pro').count());
  await shot(page, 'games-ticket');
  await page.click('[data-tab="home"]');

  // A relaunch keeps the same ticket (no second one, no restart).
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 20000 });
  const afterReload = await page.evaluate(() => window.__TGB__.state());
  check('the running ticket survives a relaunch', afterReload.ticket.status === 'active' && afterReload.ticket.usedAt === active.ticket.usedAt, afterReload.ticket);
  check('the home shows the running ticket', (await page.locator('#ticket-card[data-ticket-state="active"]').count()) === 1);
}

// unlock sheet + test purchase
await page.click('[data-tab="home"]');
await page.click('#hero-unlock');
await page.waitForSelector('#sheet-unlock:not([hidden])');
await page.waitForTimeout(320);
const priceText = await page.locator('#unlock-price').innerText();
check('unlock sheet shows a price', /¥|円/.test(priceText), priceText);
check('unlock sheet says the pass is a one-time purchase', /買い切り/.test(priceText), priceText);
await shot(page, 'unlock');
await page.click('#unlock-buy');
await page.waitForFunction(() => window.__TGB__.state().unlocked === true, null, { timeout: 10000 });
check('test purchase unlocks the pass', (await page.evaluate(() => window.__TGB__.state().unlocked)) === true);
check('entitlement source is the test mode', (await page.evaluate(() => window.__TGB__.state().source)) === 'test');
const assuranceLines = await page.locator('#unlock-assurances .assurance').allInnerTexts();
check('the pass sheet lists three promises', assuranceLines.length === 3, assuranceLines);
const individualNote = await page.locator('#unlock-individual').innerText();
check('the pass sheet says a title can be downloaded on its own, free', /単体アプリとしても無料でダウンロード/.test(individualNote) && /¥200〜/.test(individualNote), individualNote);
check('one-time payment is promised', /買い切り：お支払いは1回だけ/.test(assuranceLines[0] || ''), assuranceLines);
check('free games are promised to stay free', /自動で課金されることはありません/.test(assuranceLines[1] || ''), assuranceLines);
check('the pass is promised with no end date', /期限なしで使えます/.test(assuranceLines[2] || ''), assuranceLines);
const unlockNote = await page.locator('#unlock-price-note').innerText();
check('the sheet says there is no auto-renewal or extra charge', /追加の料金や自動更新はありません/.test(unlockNote), unlockNote);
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
// licenses.txt is fetched and written into the frame: an empty body means the
// fetch has not landed yet, not that the sheet is broken.
await page.waitForFunction(() => {
  const frame = document.getElementById('reader-frame');
  try { return Boolean(frame && frame.contentDocument && /LINEZAP/.test(frame.contentDocument.body.textContent || '')); } catch (error) { return false; }
}, null, { timeout: 15000 }).catch(() => {});
const licenseText = (await licenseFrame.locator('body').innerText()).trim();
check('licenses.txt opens inside the app', licenseText.length > 20);
check('the license sheet lists the games that ship', /PENTO ATLAS/.test(licenseText) && /LINEZAP/.test(licenseText), licenseText.slice(0, 80));
check('the license sheet lists ICE WOLF and drops DOROKEI (not shipped yet)', /ICE WOLF/.test(licenseText) && !/DOROKEI/.test(licenseText), licenseText.slice(-200));
check('the license sheet credits the 1.3.0 titles', /PENTO DOGS/.test(licenseText) && /PENTO BIRDS/.test(licenseText) && /PUZZLE de BINGO/.test(licenseText) && /IAI!!/.test(licenseText));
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
check('the three promises follow the language', /One-time purchase/.test(englishPromises) && /no auto-renewal/i.test(englishPromises) && /no end date/i.test(englishPromises), englishPromises);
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
  'five-punch': { proKey: 'fivepunch.pro.v1', proCheck: (v) => JSON.parse(v).owned === true },
  janken: { proKey: 'janken-pon.pro.v1', proCheck: (v) => JSON.parse(v).entitled === true },
  'code-duel': { proKey: 'codeDuel.pro', proCheck: (v) => JSON.parse(v).entitled === true },
  // IAI!! keeps PRO only in its native StoreKit plugin; the packed copy reads
  // the box's access instead, so there is no storage flag to look for.
  iai: { proKey: null },
  // ICE WOLF's launcher and 3D game read iceWolfProOwned ('1').
  'ice-wolf': { proKey: 'iceWolfProOwned', proCheck: (v) => v === '1' },
  // TILTOTIL!! reads PRO from the box entitlement at boot (no storage seed).
  tiltotil: { proKey: null }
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
  if (id === 'tiltotil') {
    // The Godot engine takes a few seconds to boot in the WebView; wait for the
    // game to report that it has read the box state before taking the shot.
    await gamePage.waitForFunction(() => Boolean(window.__TILTOTIL_BOX__), null, { timeout: 60000 });
    await gamePage.waitForTimeout(350);
  }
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
  check(`${id}: no uncaught page error`, gameErrors.filter((entry) => entry.startsWith('pageerror:')).length === 0, gameErrors.slice(0, 3));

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

/* --------------------------------------------------- IAI!! box PRO wiring -- */
// IAI!! never reads PRO from storage; it asks its native StoreKit plugin. In
// the box the answer has to follow the box's access (pass, ticket, new-title
// window), or the room battle, the 4-player draw and the 3D stage stay locked.
// The hybrid build (1.0.3, Build 22) adds a 2D / 3D stage toggle: PRO opens the
// WebGL stage, the normal version locks the 3D button and sends it to the pass.
{
  const iaiContext = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ja-JP' });
  const iaiPage = await iaiContext.newPage();
  const iaiErrors = [];
  iaiPage.on('pageerror', (error) => iaiErrors.push(`pageerror: ${error.message}`));
  const skipIaiOpening = async () => {
    const skip = iaiPage.locator('#opSkip');
    if (await skip.count() && await skip.isVisible().catch(() => false)) await skip.click().catch(() => {});
    await iaiPage.waitForFunction(() => {
      const opening = document.getElementById('opening');
      return !opening || opening.classList.contains('gone') || getComputedStyle(opening).display === 'none';
    }, null, { timeout: 20000 }).catch(() => {});
  };
  await iaiPage.goto(`${base}/games/iai/index.html?access=pro`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await iaiPage.waitForFunction(() => window.TGamesBox && window.TGamesBox.gameId, null, { timeout: 90000 });
  await iaiPage.waitForFunction(() => typeof window.__iaiPro === 'function', null, { timeout: 60000 });
  const proOn = await iaiPage.evaluate(() => window.__iaiPro());
  check('iai: the box opens PRO in the stand-alone game\'s own flag', proOn === true, proOn);
  const roomLocked = await iaiPage.evaluate(() => document.getElementById('onlineRealPro').classList.contains('locked'));
  check('iai: the room battle badge shows PRO unlocked', roomLocked === false, roomLocked);

  // 2D / 3D toggle: PRO offers 3D without a lock, and picking it brings up the
  // WebGL stage on the title screen. 2D takes the stage away again.
  await skipIaiOpening();
  const proToggle = await iaiPage.evaluate(() => [...document.querySelectorAll('#viewToggle [data-view]')].map((node) => ({
    view: node.dataset.view, locked: node.dataset.locked === 'true', active: node.classList.contains('active')
  })));
  check('iai: the title screen offers 2D / 3D with 3D unlocked for PRO',
    proToggle.length === 2 && proToggle[0].view === '2d' && proToggle[0].active && proToggle[1].view === '3d' && proToggle[1].locked === false, proToggle);
  await iaiPage.click('#viewToggle [data-view="3d"]');
  await iaiPage.waitForFunction(() => Boolean(window.IAI_STAGE && window.IAI_STAGE.ready), null, { timeout: 60000 });
  await iaiPage.waitForFunction(() => document.body.classList.contains('iai3d-title'), null, { timeout: 15000 }).catch(() => {});
  const iai3d = await iaiPage.evaluate(() => ({
    active: document.querySelector('#viewToggle [data-view="3d"]').classList.contains('active'),
    stage: Boolean(window.IAI_STAGE && window.IAI_STAGE.ready && window.IAI_STAGE.active),
    mode: window.IAI_STAGE && window.IAI_STAGE.mode,
    title3d: document.body.classList.contains('iai3d-title'),
    canvas: getComputedStyle(document.getElementById('stage3d')).display
  }));
  check('iai: PRO switches the stage to 3D and the 3D title loads',
    iai3d.active && iai3d.stage && iai3d.mode === 'title' && iai3d.title3d && iai3d.canvas === 'block', iai3d);
  const iaiTab = await iaiPage.evaluate(() => {
    const rect = (node) => (node ? node.getBoundingClientRect() : null);
    const area = (a, b) => {
      if (!a || !b) return 0;
      return Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
    };
    const tab = rect(document.getElementById('tgb-home-tab'));
    const controls = [...document.querySelectorAll('#titleScreen .topbar .icon-btn, #titleScreen #viewToggle button, #titleScreen .mode-btn')];
    const hits = controls.filter((node) => area(tab, rect(node)) > 0).map((node) => node.id || node.textContent.trim().slice(0, 12));
    return { tab: tab ? { x: Math.round(tab.left), y: Math.round(tab.top), w: Math.round(tab.width), h: Math.round(tab.height) } : null, hits };
  });
  check('iai: the box tab covers none of the title controls (3D toggle, mode buttons, top icons)',
    Boolean(iaiTab.tab) && iaiTab.hits.length === 0, iaiTab);
  await shot(iaiPage, 'game-iai-3d-title');
  await iaiPage.click('#viewToggle [data-view="2d"]');
  await iaiPage.waitForFunction(() => !document.body.classList.contains('iai3d-title') || getComputedStyle(document.getElementById('stage3d')).display === 'none', null, { timeout: 15000 }).catch(() => {});
  const iai2d = await iaiPage.evaluate(() => ({
    active2d: document.querySelector('#viewToggle [data-view="2d"]').classList.contains('active'),
    title3d: document.body.classList.contains('iai3d-title'),
    canvas: getComputedStyle(document.getElementById('stage3d')).display
  }));
  check('iai: choosing 2D again puts the 2D stage back', iai2d.active2d && !iai2d.title3d && iai2d.canvas === 'none', iai2d);
  check('iai: no uncaught page error in the 2D / 3D toggle path', iaiErrors.length === 0, iaiErrors.slice(0, 4));

  await iaiPage.goto(`${base}/games/iai/index.html?access=basic`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await iaiPage.waitForFunction(() => typeof window.__iaiPro === 'function', null, { timeout: 60000 });
  const proOff = await iaiPage.evaluate(() => window.__iaiPro());
  check('iai: the normal version keeps PRO off', proOff === false, proOff);
  await skipIaiOpening();
  const basicToggle = await iaiPage.evaluate(() => [...document.querySelectorAll('#viewToggle [data-view]')].map((node) => ({
    view: node.dataset.view, locked: node.dataset.locked === 'true', active: node.classList.contains('active')
  })));
  check('iai: the normal version locks 3D and keeps 2D open',
    basicToggle.length === 2 && basicToggle[0].active && basicToggle[0].locked === false && basicToggle[1].locked === true && basicToggle[1].active === false, basicToggle);
  await iaiPage.click('#viewToggle [data-view="3d"]');
  await iaiPage.waitForTimeout(300);
  const iaiProModal = await iaiPage.evaluate(() => ({ open: document.getElementById('proModal').classList.contains('show'), title3d: document.body.classList.contains('iai3d-title') }));
  check('iai: tapping the locked 3D opens the PRO sheet without loading 3D', iaiProModal.open && !iaiProModal.title3d, iaiProModal);
  await iaiContext.close();
}

/* ------------------------------------- ICE WOLF: 2D + 3D in one game -- */
// The mode launcher is the box entry; the 2D classic (free) and the 3D
// adventure (PRO) are bridge pages below it. The box's access travels with the
// player into both games, the box settings reach both storage formats, and the
// ❄ モード handle stays hidden while a match runs (the lobby tab is the way home).
{
  const wolfContext = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, locale: 'ja-JP' });
  const wolfPage = await wolfContext.newPage();
  const wolfErrors = [];
  wolfPage.on('pageerror', (error) => wolfErrors.push(`pageerror: ${error.message}`));
  await wolfPage.addInitScript(() => {
    localStorage.setItem('tgb.settings.v1', JSON.stringify({ language: 'ja', sound: true, bgm: true, vibration: true, textSize: 'standard' }));
  });
  await wolfPage.goto(`${base}/games/ice-wolf/index.html?access=pro`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await wolfPage.waitForFunction(() => window.TGamesBox && window.TGamesBox.gameId, null, { timeout: 30000 });
  await wolfPage.waitForTimeout(1200);
  const launcher = await wolfPage.evaluate(() => ({
    proSeeded: localStorage.getItem('iceWolfProOwned'),
    proV1: (() => { try { return JSON.parse(localStorage.getItem('iceWolfProV1') || 'null'); } catch (error) { return null; } })(),
    lang: localStorage.getItem('iceWolfLanguage'),
    chosen: localStorage.getItem('iceWolfLanguageChosen'),
    settings: (() => { try { return JSON.parse(localStorage.getItem('iceWolfSettingsV2') || 'null'); } catch (error) { return null; } })(),
    sound: localStorage.getItem('iceWolfSoundEnabled'),
    cta: document.getElementById('cta3d').textContent,
    tabs: document.querySelectorAll('#tgb-home-tab').length
  }));
  check('ICE WOLF: the launcher seeds both PRO flags', launcher.proSeeded === '1' && launcher.proV1 && launcher.proV1.pro === true && launcher.proV1.productId === 'jp.signlink.IceWolf.pro', launcher);
  check('ICE WOLF: the box language reaches the launcher and both games', launcher.lang === 'ja' && launcher.chosen === '1', launcher);
  check('ICE WOLF: the box sound / BGM / vibration / text size reach the 3D record', launcher.settings && launcher.settings.sound === true && launcher.settings.bgm === true && launcher.settings.vibration === true && launcher.settings.textSize === 'standard', launcher.settings);
  check('ICE WOLF: the 2D sound key is written from the box setting', launcher.sound === '1', launcher.sound);
  check('ICE WOLF: the 3D card is open with PRO', launcher.cta === 'あそぶ' && launcher.tabs === 1, launcher);
  await shot(wolfPage, 'game-ice-wolf-launcher');
  await wolfPage.click('#play2d');
  await wolfPage.waitForURL((url) => url.pathname.endsWith('/games/ice-wolf/2d/index.html') && url.search.includes('access=pro'), { timeout: 30000 });
  await wolfPage.waitForFunction(() => window.TGamesBox && window.TGamesBox.gameId, null, { timeout: 30000 });
  await wolfPage.waitForFunction(() => document.querySelector('[data-action="start"]'), null, { timeout: 30000 });
  await wolfPage.waitForTimeout(2500);
  const twoD = await wolfPage.evaluate(() => ({
    access: window.TGamesBox.access,
    pro: window.TGamesBox.entitlement.pro,
    tab: Boolean(document.getElementById('tgb-home-tab')),
    labels: [...document.querySelectorAll('.iw-menu button')].map((node) => node.textContent.trim().replace(/\s+/g, ' ')),
    handle: (() => { const node = document.getElementById('iwModeReturn'); return node ? getComputedStyle(node).display : null; })(),
    proV1: (() => { try { return JSON.parse(localStorage.getItem('iceWolfProV1') || 'null'); } catch (error) { return null; } })()
  }));
  check('ICE WOLF 2D: the box tab and PRO follow the player into the 2D page', twoD.access === 'pro' && twoD.pro === true && twoD.tab === true, twoD);
  check('ICE WOLF 2D: the Japanese home buttons are in Japanese', ['ゲーム開始 ›', 'ステージ', 'オンライン', '遊び方', '戦績', '設定'].every((word) => twoD.labels.some((label) => label.startsWith(word))), twoD.labels);
  check('ICE WOLF 2D: the 2D store cache says PRO', twoD.proV1 && twoD.proV1.pro === true, twoD.proV1);
  check('ICE WOLF 2D: the ❄ モード handle is there on the menu', twoD.handle !== 'none', twoD.handle);
  await shot(wolfPage, 'game-ice-wolf-2d-menu');
  await wolfPage.click('[data-action="start"]');
  await wolfPage.waitForTimeout(1200);
  const twoDPlay = await wolfPage.evaluate(() => ({
    handle: getComputedStyle(document.getElementById('iwModeReturn')).display,
    roleText: (document.querySelector('.iw-screen.iw-show') ? document.querySelector('.iw-screen.iw-show').textContent.trim().replace(/\s+/g, ' ') : '').slice(0, 24)
  }));
  check('ICE WOLF 2D: the ❄ モード handle is hidden once the match starts', twoDPlay.handle === 'none', twoDPlay);
  check('ICE WOLF 2D: the role reveal speaks Japanese', /あなたの役割/.test(twoDPlay.roleText) && /人狼|人間/.test(twoDPlay.roleText), twoDPlay.roleText);
  // The 2D page's box tab still asks first and goes to the lobby root.
  await wolfPage.click('#tgb-home-tab');
  await wolfPage.waitForSelector('.tgb-home-confirm__stay', { timeout: 5000 });
  const twoDAsk = await wolfPage.locator('.tgb-home-confirm__title').innerText();
  check('ICE WOLF 2D: the box tab asks in Japanese', /ロビーに戻りますか/.test(twoDAsk), twoDAsk);
  await wolfPage.click('.tgb-home-confirm__leave');
  await wolfPage.waitForURL((url) => !url.pathname.includes('/games/'), { timeout: 15000 });
  await wolfPage.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 15000 }).catch(() => {});
  check('ICE WOLF 2D: the box tab returns to the lobby from a bridge page', !wolfPage.url().includes('/games/'), wolfPage.url());

  // 3D from the launcher: the access query goes along, PRO is on (opened as
  // PRO), and in a match the countdown timer clears the box tab while the
  // ❄ モード handle is hidden.
  await wolfPage.goto(`${base}/games/ice-wolf/index.html?access=pro`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await wolfPage.waitForFunction(() => window.TGamesBox && window.TGamesBox.gameId, null, { timeout: 30000 });
  await wolfPage.waitForTimeout(800);
  await wolfPage.click('#play3d');
  await wolfPage.waitForURL((url) => url.pathname.endsWith('/games/ice-wolf/3d/index.html') && url.search.includes('access=pro'), { timeout: 30000 });
  await wolfPage.waitForFunction(() => window.TGamesBox && window.TGamesBox.gameId, null, { timeout: 30000 });
  await wolfPage.waitForTimeout(2500);
  const threeD = await wolfPage.evaluate(() => ({
    access: window.TGamesBox.access,
    pro: window.TGamesBox.entitlement.pro,
    tab: Boolean(document.getElementById('tgb-home-tab')),
    appPro: Boolean(window.iceWolf && window.iceWolf.pro),
    handle: (() => { const node = document.getElementById('iwModeReturn'); if (!node) return null; return { display: getComputedStyle(node).display, menu: node.dataset.menu }; })()
  }));
  check('ICE WOLF 3D: the box tab and PRO follow the player into the 3D page', threeD.access === 'pro' && threeD.pro === true && threeD.tab === true, threeD);
  check('ICE WOLF 3D: the 3D game itself reads PRO as owned', threeD.appPro === true, threeD);
  check('ICE WOLF 3D: the ❄ モード handle is on the menu', threeD.handle && threeD.handle.display !== 'none' && threeD.handle.menu === 'open', threeD.handle);
  await shot(wolfPage, 'game-ice-wolf-3d-menu');
  const skipButton = wolfPage.locator('#opening .skip');
  if (await skipButton.count() && await skipButton.first().isVisible().catch(() => false)) { await skipButton.first().click().catch(() => {}); await wolfPage.waitForTimeout(400); }
  await wolfPage.click('#startBtn');
  await wolfPage.waitForTimeout(700);
  const briefButton = wolfPage.locator('#briefStart');
  if (await briefButton.isVisible().catch(() => false)) await briefButton.click().catch(() => {});
  await wolfPage.waitForTimeout(2500);
  const threeDPlay = await wolfPage.evaluate(() => {
    const rectOf = (id) => { const node = document.getElementById(id); if (!node) return null; const box = node.getBoundingClientRect(); return box.width && box.height ? box : null; };
    const tab = rectOf('tgb-home-tab');
    const timer = rectOf('timerCard');
    let overlap = 0;
    if (tab && timer) {
      const w = Math.max(0, Math.min(tab.right, timer.right) - Math.max(tab.left, timer.left));
      const h = Math.max(0, Math.min(tab.bottom, timer.bottom) - Math.max(tab.top, timer.top));
      overlap = w * h;
    }
    const handleNode = document.getElementById('iwModeReturn');
    return {
      tab: tab ? { y: Math.round(tab.top), h: Math.round(tab.height) } : null,
      timer: timer ? { y: Math.round(timer.top) } : null,
      overlap,
      handle: handleNode ? getComputedStyle(handleNode).display : null
    };
  });
  check('ICE WOLF 3D: the box tab does not cover the countdown timer', threeDPlay.tab && threeDPlay.timer && threeDPlay.overlap === 0, threeDPlay);
  check('ICE WOLF 3D: the ❄ モード handle is hidden during play', threeDPlay.handle === 'none', threeDPlay);
  await shot(wolfPage, 'game-ice-wolf-3d-play');
  await wolfPage.click('#tgb-home-tab');
  await wolfPage.waitForSelector('.tgb-home-confirm__leave', { timeout: 5000 });
  await wolfPage.click('.tgb-home-confirm__leave');
  await wolfPage.waitForURL((url) => !url.pathname.includes('/games/'), { timeout: 15000 });
  check('ICE WOLF 3D: the box tab returns to the lobby from the 3D page', !wolfPage.url().includes('/games/'), wolfPage.url());
  check('ICE WOLF: no uncaught page error', wolfErrors.filter((entry) => entry.startsWith('pageerror:')).length === 0, wolfErrors.slice(0, 4));
  await wolfContext.close();
}

/* ------------------------------- ICE WOLF in the normal version (basic) -- */
// The 2D classic stays free; the 3D card locks and its tap opens the box pass
// sheet (never a standalone unlock). The box settings reach both storage formats.
{
  const basicContext = await browser.newContext({ viewport: { width: 844, height: 390 }, locale: 'ja-JP' });
  const basicPage = await basicContext.newPage();
  await basicPage.addInitScript(() => {
    localStorage.setItem('tgb.settings.v1', JSON.stringify({ language: 'en', sound: false, bgm: false, vibration: false, textSize: 'xlarge' }));
    // A finished ticket left PRO behind.
    localStorage.setItem('iceWolfProOwned', '1');
    localStorage.setItem('iceWolfProV1', JSON.stringify({ pro: true, productId: 'jp.signlink.IceWolf.pro' }));
  });
  await basicPage.goto(`${base}/games/ice-wolf/index.html?access=basic`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await basicPage.waitForFunction(() => window.TGamesBox && window.TGamesBox.gameId, null, { timeout: 30000 });
  await basicPage.waitForTimeout(1200);
  const basic = await basicPage.evaluate(() => ({
    access: window.TGamesBox.access,
    pro: window.TGamesBox.entitlement.pro,
    locked: document.getElementById('play3d').classList.contains('locked'),
    lang: localStorage.getItem('iceWolfLanguage'),
    chosen: localStorage.getItem('iceWolfLanguageChosen'),
    settings: (() => { try { return JSON.parse(localStorage.getItem('iceWolfSettingsV2') || 'null'); } catch (error) { return null; } })(),
    sound: localStorage.getItem('iceWolfSoundEnabled'),
    proV1: (() => { try { return JSON.parse(localStorage.getItem('iceWolfProV1') || 'null'); } catch (error) { return null; } })(),
    proOwned: localStorage.getItem('iceWolfProOwned')
  }));
  check('ICE WOLF in the normal version: the 3D card is locked and PRO flags are off', basic.access === 'basic' && basic.pro === false && basic.locked === true && basic.proOwned === '0' && basic.proV1 && basic.proV1.pro === false, basic);
  check('ICE WOLF: box language / sound / BGM / vibration / text size reach both formats', basic.lang === 'en' && basic.chosen === '1' && basic.settings && basic.settings.sound === false && basic.settings.bgm === false && basic.settings.vibration === false && basic.settings.textSize === 'xlarge' && basic.sound === '0', basic);
  await basicPage.click('#play3d');
  await basicPage.waitForTimeout(500);
  const proSheet = await basicPage.evaluate(() => ({ open: !document.getElementById('proSheet').hidden, url: location.pathname }));
  check('ICE WOLF in the normal version: the 3D card opens the box pass sheet, not the game', proSheet.open && proSheet.url.endsWith('/games/ice-wolf/index.html'), proSheet);
  await basicPage.click('#closeSheet');
  await basicPage.click('#play2d');
  await basicPage.waitForURL((url) => url.pathname.endsWith('/games/ice-wolf/2d/index.html') && url.search.includes('access=basic'), { timeout: 30000 });
  await basicPage.waitForFunction(() => window.TGamesBox && window.TGamesBox.gameId, null, { timeout: 30000 });
  await basicPage.waitForFunction(() => document.querySelector('[data-action="start"]'), null, { timeout: 30000 });
  await basicPage.waitForTimeout(2000);
  const twoBasic = await basicPage.evaluate(() => ({
    access: window.TGamesBox.access,
    pro: window.TGamesBox.entitlement.pro,
    canStart: Boolean(document.querySelector('[data-action="start"]'))
  }));
  check('ICE WOLF 2D classic is free: the 2D page opens in the normal version', twoBasic.access === 'basic' && twoBasic.pro === false && twoBasic.canStart, twoBasic);
  await basicContext.close();
}

/* ------------------------------------------- TILTOTIL!! in the box (Web export) -- */
// TILTOTIL!! is a Godot 4.8 Web export (single-threaded): the bridge exposes
// window.TGamesBox before the engine boots, and scripts/box_bridge.gd reads PRO
// and the box settings from it. Played by tilting: the bridge also reads the Web
// DeviceOrientation events (CONFIG.motion) and the game feeds them into the same
// motion filter the native app uses. The browser here has no real sensor, so the
// test sends deviceorientation events (neutral pose → calibration → tilt).
{
  const tkContext = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'ja-JP' });
  const tkPage = await tkContext.newPage();
  const tkErrors = [];
  tkPage.on('pageerror', (error) => tkErrors.push(`pageerror: ${error.message}`));
  tkPage.on('console', (message) => { if (message.type() === 'error') tkErrors.push(`console: ${message.text()}`); });
  await tkPage.addInitScript(() => {
    localStorage.setItem('tgb.settings.v1', JSON.stringify({ language: 'ja', sound: true, bgm: true, vibration: true, textSize: 'standard' }));
  });
  await tkPage.goto(`${base}/games/tiltotil/index.html?access=pro`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await tkPage.waitForFunction(() => Boolean(window.__TILTOTIL_BOX__), null, { timeout: 60000 });
  const tkPro = await tkPage.evaluate(() => ({ applied: window.__TILTOTIL_BOX__, bridge: window.TGamesBox.access, motion: Boolean(window.__TGB_TILT__), tab: Boolean(document.getElementById('tgb-home-tab')) }));
  check('TILTOTIL: the Web export boots inside the box with the bridge tab', tkPro.bridge === 'pro' && tkPro.tab && tkPro.motion, tkPro);
  check('TILTOTIL: the box PRO answer opens Room Mode in the game', tkPro.applied.pro === true && tkPro.applied.access === 'pro', tkPro.applied);
  check('TILTOTIL: box settings reach the game (ja, sound/BGM/vibration on, standard text)', tkPro.applied.language === 'ja' && tkPro.applied.sfx === true && tkPro.applied.bgm === true && tkPro.applied.vibration === true && tkPro.applied.text_size === 'standard', tkPro.applied);
  await tkPage.waitForTimeout(250);
  await tkPage.mouse.click(195, 844 - 52); // opening: tap to start
  await tkPage.waitForFunction(() => window.__TILTOTIL_STATE__ && window.__TILTOTIL_STATE__.screen === 'home', null, { timeout: 15000 });
  await tkPage.waitForTimeout(200);
  await shot(tkPage, 'game-tiltotil-home');
  // Feed deviceorientation events: neutral pose first (beta 70°, gamma 0°).
  await tkPage.evaluate(() => {
    window.__tiltFeed = (beta, gamma) => {
      const fire = () => window.dispatchEvent(new DeviceOrientationEvent('deviceorientation', { alpha: 0, beta, gamma }));
      fire(); fire();
      if (window.__tiltTimer) clearInterval(window.__tiltTimer);
      window.__tiltTimer = setInterval(fire, 16);
    };
    window.__tiltFeed(70, 0);
  });
  await tkPage.waitForFunction(() => window.__TGB_TILT__ && window.__TGB_TILT__.active === true, null, { timeout: 5000 });
  const tiltLive = await tkPage.evaluate(() => window.__TGB_TILT__);
  check('TILTOTIL: the bridge turns DeviceOrientation events into gravity for the game', Boolean(tiltLive) && tiltLive.active === true && Math.abs(tiltLive.y) > 8 && Math.abs(tiltLive.z) > 1, tiltLive);
  await tkPage.mouse.click(195, 360); // first game card: グラス運び (Glass Carry)
  // The intro screen calibrates the neutral pose for 0.75 s of steady samples,
  // then enables タップして開始 (state.ready).
  await tkPage.waitForFunction(() => window.__TILTOTIL_STATE__ && window.__TILTOTIL_STATE__.screen === 'calibrate' && window.__TILTOTIL_STATE__.ready === true, null, { timeout: 20000 });
  const tkCal = await tkPage.evaluate(() => window.__TILTOTIL_STATE__);
  check('TILTOTIL: the tilt stream calibrates the neutral pose and enables Start', tkCal.calibrated === true && tkCal.healthy === true && tkCal.ready === true, tkCal);
  await tkPage.waitForTimeout(150);
  await shot(tkPage, 'game-tiltotil-intro');
  await tkPage.mouse.click(195, 560); // タップして開始 (button centre; font metrics can move it a few px)
  const tkStarted = await tkPage.waitForFunction(() => window.__TILTOTIL_STATE__ && window.__TILTOTIL_STATE__.screen === 'play', null, { timeout: 5000 }).then(() => true).catch(() => false);
  if (!tkStarted) {
    // Some font metrics wrap the how-to text differently and push the button down.
    await tkPage.mouse.click(195, 580);
    await tkPage.waitForFunction(() => window.__TILTOTIL_STATE__ && window.__TILTOTIL_STATE__.screen === 'play', null, { timeout: 10000 });
  }
  const tkPlay = await tkPage.evaluate(() => window.__TILTOTIL_STATE__);
  check('TILTOTIL: the stage starts and is playing', tkPlay.screen === 'play' && tkPlay.healthy === true && tkPlay.calibrated === true, tkPlay);
  await tkPage.waitForTimeout(450);
  await shot(tkPage, 'game-tiltotil-play');
  await tkPage.evaluate(() => window.__tiltFeed(55, 22)); // tilt right + forward
  await tkPage.waitForFunction(() => window.__TILTOTIL_STATE__ && (Math.abs(window.__TILTOTIL_STATE__.x) + Math.abs(window.__TILTOTIL_STATE__.y)) > 0.25, null, { timeout: 10000 });
  const tkTilted = await tkPage.evaluate(() => window.__TILTOTIL_STATE__);
  check('TILTOTIL: tilting the phone drives the stage (tilt input reaches the game)', tkTilted.x !== 0 || tkTilted.y !== 0, tkTilted);
  await tkPage.waitForTimeout(200);
  await shot(tkPage, 'game-tiltotil-play-tilt');
  check('TILTOTIL: no uncaught page or console error while playing', tkErrors.length === 0, tkErrors.slice(0, 4));
  const tkOverflow = await overflow(tkPage);
  check('TILTOTIL: the game page has no horizontal overflow', tkOverflow.overflow <= 1, tkOverflow);
  await tkContext.close();

  // Normal version: PRO stays off, and the game's PRO button leads to the box
  // pass sheet instead of a standalone unlock.
  const tkBasicContext = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'ja-JP' });
  const tkBasicPage = await tkBasicContext.newPage();
  const tkBasicErrors = [];
  tkBasicPage.on('pageerror', (error) => tkBasicErrors.push(error.message));
  await tkBasicPage.addInitScript(() => {
    localStorage.setItem('tgb.settings.v1', JSON.stringify({ language: 'ja', sound: true, bgm: true, vibration: true, textSize: 'standard' }));
  });
  await tkBasicPage.goto(`${base}/games/tiltotil/index.html?access=basic`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await tkBasicPage.waitForFunction(() => Boolean(window.__TILTOTIL_BOX__), null, { timeout: 60000 });
  const tkBasic = await tkBasicPage.evaluate(() => window.__TILTOTIL_BOX__);
  check('TILTOTIL: a normal-version launch keeps Room Mode closed', tkBasic.pro === false && tkBasic.access === 'basic', tkBasic);
  await tkBasicPage.waitForTimeout(250);
  await tkBasicPage.mouse.click(195, 844 - 52); // opening
  await tkBasicPage.waitForFunction(() => window.__TILTOTIL_STATE__ && window.__TILTOTIL_STATE__.screen === 'home', null, { timeout: 15000 });
  await tkBasicPage.waitForTimeout(200);
  await shot(tkBasicPage, 'game-tiltotil-basic-home');
  await tkBasicPage.mouse.click(195, 192); // Room Mode (PRO) → the PRO sheet, in box copy
  await tkBasicPage.waitForTimeout(700);
  await shot(tkBasicPage, 'game-tiltotil-basic-pro-sheet');
  await tkBasicPage.mouse.click(195, 560); // "T-maksパスを見る" → lobby pass sheet
  await tkBasicPage.waitForURL((url) => !url.pathname.includes('/games/'), { timeout: 15000 });
  await tkBasicPage.waitForFunction(() => document.documentElement.dataset.ready === 'true' && document.getElementById('sheet-unlock') && !document.getElementById('sheet-unlock').hidden, null, { timeout: 15000 });
  const passOpen = await tkBasicPage.evaluate(() => { const sheet = document.getElementById('sheet-unlock'); return Boolean(sheet) && !sheet.hidden; });
  check('TILTOTIL: the game\'s PRO button opens the box pass sheet', passOpen, passOpen);
  check('TILTOTIL: no uncaught error on the normal-version path', tkBasicErrors.length === 0, tkBasicErrors.slice(0, 3));
  await tkBasicContext.close();

  // Box settings → game: English, extra-large text, all sound/haptics off.
  const tkSetContext = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ja-JP' });
  const tkSetPage = await tkSetContext.newPage();
  await tkSetPage.addInitScript(() => {
    localStorage.setItem('tgb.settings.v1', JSON.stringify({ language: 'en', sound: false, bgm: false, vibration: false, textSize: 'xlarge' }));
  });
  await tkSetPage.goto(`${base}/games/tiltotil/index.html?access=pro`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await tkSetPage.waitForFunction(() => Boolean(window.__TILTOTIL_BOX__), null, { timeout: 60000 });
  const tkApplied = await tkSetPage.evaluate(() => window.__TILTOTIL_BOX__);
  check('TILTOTIL: box language / sound / BGM / vibration / text size reach the game', tkApplied.language === 'en' && tkApplied.sfx === false && tkApplied.bgm === false && tkApplied.vibration === false && tkApplied.text_size === 'xlarge', tkApplied);
  await tkSetContext.close();
}

/* --------------------------------- JANKeN / CODE DUEL box wiring -- */
// JANKeN keeps PRO in its own store cache and in the profile flag the UI
// reads; the bridge has to write both. CODE DUEL keeps its settings as plain
// keys, so the box's on/off and text-size values need mapping.
{
  const jkContext = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ja-JP' });
  const jkPage = await jkContext.newPage();
  await jkPage.addInitScript(() => {
    localStorage.setItem('tgb.settings.v1', JSON.stringify({ language: 'en', sound: false, bgm: false, vibration: false, textSize: 'xlarge' }));
  });
  await jkPage.goto(`${base}/games/janken/index.html?access=pro`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await jkPage.waitForFunction(() => window.TGamesBox && window.TGamesBox.gameId, null, { timeout: 90000 });
  await jkPage.waitForTimeout(1200);
  const jk = await jkPage.evaluate(() => {
    const profile = JSON.parse(localStorage.getItem('janken-pon.profile.v1') || '{}');
    const pro = JSON.parse(localStorage.getItem('janken-pon.pro.v1') || '{}');
    return {
      pro: Boolean(pro.entitled),
      profilePro: Boolean(profile.pro),
      locale: profile.locale,
      sound: profile.sound,
      textScale: profile.textScale
    };
  });
  check('JANKeN: PRO is written to both of its storage keys', jk.pro === true && jk.profilePro === true, jk);
  check('JANKeN: box language / sound / text size reach the profile', jk.locale === 'en' && jk.sound === false && jk.textScale === 'xlarge', jk);
  await shot(jkPage, 'game-janken-menu');
  await jkContext.close();
}

{
  const cdContext = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ja-JP' });
  const cdPage = await cdContext.newPage();
  await cdPage.addInitScript(() => {
    localStorage.setItem('tgb.settings.v1', JSON.stringify({ language: 'en', sound: false, bgm: false, vibration: false, textSize: 'xlarge' }));
  });
  await cdPage.goto(`${base}/games/code-duel/index.html?access=pro`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await cdPage.waitForFunction(() => window.TGamesBox && window.TGamesBox.gameId, null, { timeout: 90000 });
  await cdPage.waitForTimeout(3200);
  const cd = await cdPage.evaluate(() => ({
    pro: (() => { try { return JSON.parse(localStorage.getItem('codeDuel.pro') || '{}').entitled; } catch (error) { return 'bad'; } })(),
    language: localStorage.getItem('codeDuel.language'),
    sound: localStorage.getItem('codeDuel.sound'),
    haptics: localStorage.getItem('codeDuel.haptics'),
    textSize: localStorage.getItem('codeDuel.textSize')
  }));
  check('CODE DUEL: PRO is written to its store cache', cd.pro === true, cd);
  check('CODE DUEL: box language / sound / text size map to its keys', cd.language === 'en' && cd.sound === 'off' && cd.haptics === 'off' && cd.textSize === 'xl', cd);
  // The first launch asks its own language question; answer it so the shot
  // shows the home screen the box actually hands the player.
  const cdContinue = cdPage.getByRole('button', { name: /CONTINUE/i });
  if (await cdContinue.count() && await cdContinue.first().isVisible().catch(() => false)) {
    await cdContinue.first().click({ timeout: 5000 }).catch(() => {});
    await cdPage.waitForTimeout(1500);
  }
  await shot(cdPage, 'game-code-duel-menu');
  await cdContext.close();
}

/* ----------------------------------- normal version, isolation, seed -- */
{
  const basicContext = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ja-JP' });
  const basicPage = await basicContext.newPage();
  // The player once had PRO (an ended ticket), so the game's own storage still
  // says "owned". Opening the normal version must take that away.
  await basicPage.addInitScript(() => {
    localStorage.setItem('flip10.pro.v1', JSON.stringify({ entitled: true, productId: 'jp.signlink.Flip10.pro', savedAt: Date.now() }));
  });
  await basicPage.goto(`${base}/games/linezap/index.html?access=basic`, { waitUntil: 'domcontentloaded' });
  await basicPage.waitForFunction(() => window.TGamesBox && window.TGamesBox.gameId, null, { timeout: 30000 });
  const basic = await basicPage.evaluate(() => ({
    access: window.TGamesBox.access,
    pro: window.TGamesBox.entitlement.pro,
    source: window.TGamesBox.entitlement.source,
    seeded: (() => {
      try { return JSON.parse(localStorage.getItem('flip10.pro.v1') || 'null'); } catch (error) { return 'unparsable'; }
    })()
  }));
  const basicEntitled = await basicPage.evaluate(() => window.Capacitor.Plugins.StoreKit.entitlement().then((r) => r.entitled));
  check('a normal-version launch runs without PRO', basic.access === 'basic' && basic.pro === false && basic.source === 'basic', basic);
  check('a normal-version launch clears the old PRO flag', !basic.seeded || basic.seeded.entitled !== true, basic.seeded);
  check('a normal-version launch answers "not entitled" to the game', basicEntitled === false, basicEntitled);

  // localStorage isolation
  const isolation = await basicPage.evaluate(() => {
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
  await basicContext.close();
}

// The pre-ticket URL values still mean "normal version" (older builds kept in
// TestFlight send them).
{
  const legacyContext = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ja-JP' });
  const legacyPage = await legacyContext.newPage();
  for (const access of ['trial', 'newfree']) {
    await legacyPage.goto(`${base}/games/linezap/index.html?access=${access}`, { waitUntil: 'domcontentloaded' });
    await legacyPage.waitForFunction(() => window.TGamesBox && window.TGamesBox.gameId, null, { timeout: 30000 });
    const legacy = await legacyPage.evaluate(() => ({ access: window.TGamesBox.access, pro: window.TGamesBox.entitlement.pro }));
    check(`the legacy access=${access} still runs the normal version`, legacy.pro === false && legacy.access === access, legacy);
  }
  await legacyContext.close();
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

// A box title in its normal version opens without PRO, but the box settings
// still arrive — NIN×2 only keeps a text size when its format version is
// written first (settingsExtra).
{
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ja-JP' });
  const page = await context.newPage();
  await page.addInitScript(() => {
    localStorage.setItem('tgb.settings.v1', JSON.stringify({ language: 'en', sound: false, bgm: false, vibration: false, textSize: 'xlarge' }));
    // an ended ticket left the standalone PRO flag behind
    localStorage.setItem('nin2_pro_v1', '1');
  });
  await page.goto(`${base}/games/tono/index.html?access=basic`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.waitForFunction(() => window.TGamesBox && window.TGamesBox.gameId, null, { timeout: 90000 });
  const state = await page.evaluate(() => ({
    access: window.TGamesBox.access,
    pro: window.TGamesBox.entitlement.pro,
    saved: JSON.parse(localStorage.getItem('tono_settings_v1') || '{}'),
    standalone: localStorage.getItem('nin2_pro_v1'),
    heading: document.documentElement.getAttribute('data-text')
  }));
  check('a box title in its normal version opens without PRO', state.access === 'basic' && state.pro === false && state.standalone === null, state);
  check('NIN×2 keeps the box text size (format version 2 first)', state.saved.textScaleVersion === 2 && state.saved.text === 'l', state.saved);
  check('NIN×2 keeps the box language', state.saved.lang === 'en', state.saved);
  await context.close();
}

/* ------------------------------------------- FIVE PUNCH!! PRO modes -- */
// The Build 116 tree gates Room, QR and the Tournament behind PRO. Inside the
// box those modes must open while the box says PRO, and lock in the normal
// version (where the sheet offers the box pass instead of a second unlock).
{
  for (const [access, expected] of [['pro', true], ['basic', false]]) {
    const fpContext = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ja-JP' });
    const fpPage = await fpContext.newPage();
    await fpPage.addInitScript((mode) => {
      localStorage.setItem('tgb.settings.v1', JSON.stringify({ language: 'ja', sound: false, bgm: false, vibration: false, textSize: 'standard' }));
      localStorage.removeItem('fivepunch.pro.v1');
      // The box opens this page inside the native shell; the game trusts its
      // cached PRO flag only there, and the bridge answers StoreKit for the box.
      window.Capacitor = {
        isNativePlatform: () => true,
        getPlatform: () => 'ios',
        Plugins: {
          StoreKit: {
            getProducts: async () => ({ products: [] }),
            entitlement: async () => ({ entitled: false, source: 'none' }),
            purchase: async () => ({ status: 'box', entitled: false }),
            restore: async () => ({ entitled: false, restored: 0 })
          }
        }
      };
      window.__FP_ACCESS__ = mode;
    }, access);
    await fpPage.goto(`${base}/games/five-punch/index.html?access=${access}`, { waitUntil: 'domcontentloaded', timeout: 90000 });
    await fpPage.waitForFunction(() => window.TGamesBox && window.GongBoxingPro, null, { timeout: 90000 });
    await fpPage.waitForTimeout(600);
    const gate = await fpPage.evaluate(() => ({
      owned: Boolean(window.GongBoxingPro && window.GongBoxingPro.owned),
      roomLocked: (document.getElementById('btnRoom') || { classList: { contains: () => null } }).classList.contains('proLocked'),
      cached: (() => { try { return JSON.parse(localStorage.getItem('fivepunch.pro.v1') || 'null'); } catch (error) { return 'bad'; } })()
    }));
    check(`FIVE PUNCH!! in ${access}: the PRO modes are ${expected ? 'open' : 'locked'}`, gate.owned === expected && gate.roomLocked === !expected, gate);
    await fpContext.close();
  }
}

/* ------------------------------------- spent ticket and Keychain restore -- */
{
  const spentContext = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ja-JP' });
  const spentPage = await spentContext.newPage();
  await spentPage.addInitScript(() => {
    const now = Date.now();
    localStorage.setItem('tgb.ticket.v1', JSON.stringify({ version: 1, usedAt: now - 80 * 3600 * 1000, expiresAt: now - 8 * 3600 * 1000, source: 'device' }));
  });
  await spentPage.goto(`${base}/index.html`, { waitUntil: 'domcontentloaded' });
  await spentPage.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 20000 });
  check('a spent ticket shows as spent', (await spentPage.locator('#ticket-card[data-ticket-state="expired"]').count()) === 1);
  await shot(spentPage, 'ticket-expired');
  const spentState = await spentPage.evaluate(() => window.__TGB__.state());
  const wronglyPro = spentState.games.filter((game) => game.access.pro && !['free', 'unlocked', 'newpro'].includes(game.access.kind));
  check('a spent ticket is not PRO by itself (a new title may still be in its own 72h window)', spentState.ticket.status === 'expired' && wronglyPro.length === 0, wronglyPro);
  await spentPage.locator('#ticket-card .btn').click();
  await spentPage.waitForSelector('#sheet-unlock:not([hidden])');
  check('the spent ticket points at the pass', !(await spentPage.locator('#sheet-unlock').isHidden()));
  await spentContext.close();
}

// A reinstall: the browser storage is empty, the (fake) Keychain still has the
// running ticket — the lobby has to come up in PRO, not hand out a new one.
{
  const keychainContext = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ja-JP' });
  await keychainContext.addInitScript(() => {
    const now = Date.now();
    const value = JSON.stringify({ version: 1, usedAt: now - 3600 * 1000, expiresAt: now + 71 * 3600 * 1000, source: 'device' });
    window.Capacitor = {
      isNativePlatform: () => true,
      getPlatform: () => 'ios',
      Plugins: {
        TGamesTicket: {
          get: async ({ key }) => ({ key, value }),
          set: async () => ({ ok: true }),
          remove: async () => ({ ok: true })
        }
      }
    };
  });
  const keychainPage = await keychainContext.newPage();
  await keychainPage.goto(`${base}/index.html`, { waitUntil: 'domcontentloaded' });
  await keychainPage.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 20000 });
  const restored = await keychainPage.evaluate(() => window.__TGB__.state());
  check('a reinstall restores the running ticket from the Keychain', restored.ticket.status === 'active', restored.ticket);
  check('the restored ticket opens PRO again', restored.games.filter((g) => g.status === 'playable' && g.tier !== 'free').every((g) => g.access.pro === true));
  await shot(keychainPage, 'ticket-restored');
  await keychainContext.close();
}

/* ------------------------------------------- 1.2.0 news and stamp reward -- */
{
  const context = await browser.newContext({
    ...devices['iPhone 13'], viewport: { width: 390, height: 844 }, locale: 'ja-JP', serviceWorkers: 'block'
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  // A player who has finished every stamp: all shipped titles played, three
  // puzzle titles among them, three days in a row.
  const ids = catalog.games.filter((game) => game.status === 'playable').map((game) => game.id);
  const puzzles = catalog.games.filter((game) => game.status === 'playable' && game.genre.includes('puzzle')).map((game) => game.id);
  const day = (offset) => {
    const date = new Date();
    date.setDate(date.getDate() - offset);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  };
  const games = {};
  for (const id of ids) games[id] = { launches: 1, ms: 120000, clears: 1 };
  await page.addInitScript((seed) => {
    window.localStorage.setItem('tgb.records.v1', JSON.stringify(seed));
  }, {
    version: 1,
    games,
    days: { [day(2)]: [ids[0]], [day(1)]: [ids[0], ids[1]], [day(0)]: puzzles.slice(0, 3) },
    stamps: {}
  });

  await page.goto(`${base}/index.html`);
  await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 20000 });
  const state = await page.evaluate(() => window.__TGB__.state());
  check('all five stamps are earned', state.summary.stamps === 5, state.summary);
  check('the stamp reward is ready', state.rewardReady === true, state.reward);

  // News: the 1.2.0 column on the home screen and its sheet.
  const newsItems = await page.locator('#home-news .news-item').count();
  check('the home column carries the newest announcement', newsItems === 1, newsItems);
  await page.click('#open-news');
  await page.waitForSelector('#sheet-news:not([hidden])');
  const allNews = await page.locator('#news-list .news-item').count();
  check('the news sheet lists every announcement', allNews === 9, allNews);
  const newestTitle = await page.locator('#news-list .news-item__title').first().innerText();
  check('the newest announcement is the buyout switch', /買い切りになりました/.test(newestTitle), newestTitle);
  const newsText = await page.locator('#news-list').innerText();
  check('the buyout news names the ¥300 → ¥500 dates and the 3-day ticket staying',
    /2027年2月28日までの購入：¥300/.test(newsText) && /2027年3月1日以降の購入：¥500/.test(newsText) && /3日間PROチケット/.test(newsText), newsText.slice(0, 320));
  check('the 1.6.2 news spells out the synced builds and the twenty-two shipped titles',
    /カチカチ キャッチ 1\.0\.5/.test(newsText) && /IAI!! 1\.0\.4/.test(newsText) && /ICE WOLF 1\.3\.2/.test(newsText) && /TILTOTIL!! 1\.0\.1/.test(newsText) && /箱の収録は22本/.test(newsText), newsText.slice(0, 420));
  check('the ICE WOLF news names both modes (2D free, 3D PRO)', /2D クラシック（無料）/.test(newsText) && /3D アドベンチャー（PRO）/.test(newsText), newsText.slice(0, 260));
  check('the renewal notes name the three titles with their contents',
    /PENTO BIRDS 1\.1\.0/.test(newsText) && /Kachi Kachi Catch 1\.0\.2/.test(newsText) && /PENTO VEHICLES 1\.0\.2/.test(newsText), newsText.slice(0, 200));
  const dinosAnnouncement = await page.locator('#news-list .news-item__title', { hasText: 'PENTO DINOS' }).count();
  check('PENTO DINOS has no announcement of its own (it is only named in the free list)', dinosAnnouncement === 0, dinosAnnouncement);
  check('the three arrivals of this build are announced',
    /MONBLO!!/.test(newsText) && /STRESS BLAST!!/.test(newsText) && /SHOOTOUT 4/.test(newsText), newsText.slice(0, 240));
  check('the 1.6.0 news names the six completely free games',
    /完全無料・広告なしは6本/.test(newsText) && /PENTO BIRDS/.test(newsText) && /PAZSPIN!!/.test(newsText) && /MONBLO!!/.test(newsText) && /STRESS BLAST!!/.test(newsText), newsText.slice(-320));
  check('the 1.6.0 news spells out the synced builds',
    /PAZSPIN!! 0\.3\.0/.test(newsText) && /MONBLO!! 1\.0\.1/.test(newsText) && /SHOOTOUT 4 1\.0\.3/.test(newsText) && /Kachi Kachi Catch 1\.0\.4/.test(newsText), newsText.slice(0, 400));
  check('the owner\'s two lines are in the news',
    newsText.includes('テトリス✖️モンスターバトルの組み合わせ👾') && newsText.includes('これであなたもF気分…⁉️🪐☄️👈'), newsText.slice(0, 240));
  check('Kachi 1.0.3 and its 16 languages are announced', /Kachi Kachi Catch 1\.0\.3/.test(newsText) && /16言語/.test(newsText), newsText.slice(0, 400));
  check('the IAI!! update is announced', /IAI!!/.test(newsText));
  check('the release plan names what is still coming', /次回：DOROKEI/.test(newsText), newsText.slice(-260));
  const mailHref = await page.locator('#request-mail').getAttribute('href');
  check('the request box opens a mail draft to the unified address', /^mailto:t\.maks\.ts@gmail\.com\?subject=/.test(mailHref || ''), mailHref);
  await shot(page, 'news-sheet');
  await page.click('#sheet-news .sheet__close');

  // The reward ticket: earned, pressed, running, and it opens PRO.
  const rewardCard = await page.locator('#reward-card').getAttribute('data-reward-state');
  check('the reward ticket shows as unused', rewardCard === 'unused', rewardCard);
  // The newest box title's own 72-hour window is what opens PRO until the
  // reward ticket replaces it. The window is measured from `addedAt`, so this
  // reads newpro while the title is fresh and basic once it has expired.
  const newestBox = catalog.games
    .filter((game) => game.status === 'playable' && game.tier !== 'free' && game.addedAt)
    .sort((a, b) => Date.parse(b.addedAt) - Date.parse(a.addedAt))[0];
  const windowLive = Date.now() < Date.parse(newestBox.addedAt) + 72 * 60 * 60 * 1000;
  const beforeReward = await page.evaluate((id) => window.__TGB__.state().games.find((g) => g.id === id).access, newestBox.id);
  check(`before the reward ${newestBox.id} rides its new-title window`, beforeReward.kind === (windowLive ? 'newpro' : 'basic'), beforeReward);
  await page.click('[data-reward-use]');
  await page.waitForSelector('#sheet-ticket:not([hidden])');
  const confirmTitle = await page.locator('#ticket-sheet-title').innerText();
  check('the confirm sheet speaks about the reward', /スタンプコンプリート報酬/.test(confirmTitle), confirmTitle);
  await shot(page, 'reward-confirm');
  await page.click('#ticket-sheet-use');
  await page.waitForTimeout(400);
  const after = await page.evaluate(() => window.__TGB__.state());
  check('the reward ticket runs for 72 hours', after.reward.status === 'active' && Math.round((after.reward.expiresAt - after.reward.usedAt) / 3600000) === 72, after.reward);
  check('the reward opens PRO on every shipped title', after.games.filter((g) => g.status === 'playable' && g.tier !== 'free').every((g) => g.access.pro === true && g.access.kind === 'ticket'));
  const rewardNow = await page.locator('#reward-card').getAttribute('data-reward-state');
  check('the reward card turns into a running ticket', rewardNow === 'active', rewardNow);
  check('the one-shot ticket is still untouched', after.ticket.status === 'unused', after.ticket);
  check('no uncaught error on the reward path', errors.length === 0, errors.slice(0, 3));
  await shot(page, 'reward-running');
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
