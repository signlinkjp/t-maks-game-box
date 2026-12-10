#!/usr/bin/env node
/* PENTO DOGS inside the box: the PRO page must follow the box, not the store.
 *
 *   node tools/check-dogs-pro.mjs
 */
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { serve } from '../e2e/harness.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const server = await serve(join(ROOT, 'www'));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();

async function open(access) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ja-JP' });
  const page = await context.newPage();
  await page.goto(`${base}/games/pento-dogs/index.html?access=${access}`);
  await page.waitForTimeout(2500);
  return { context, page };
}

// PRO: the game is told it owns PRO, so its own purchase sheet never appears.
{
  const { context, page } = await open('pro');
  const state = await page.evaluate(() => ({
    access: window.TGamesBox && window.TGamesBox.access,
    entitled: typeof window.dogProState === 'function'
  }));
  console.log('pro launch:', JSON.stringify(state));
  await page.evaluate(() => window.show('pro'));
  await page.waitForTimeout(400);
  const text = await page.locator('body').innerText();
  console.log('PRO page says purchased:', /購入済み/.test(text));
  console.log('PRO page hides the pass button:', !/パスを見る/.test(text));
  await page.screenshot({ path: join(ROOT, '..', '..', 'downloads', 'dogs-pro-page.png') });
  await context.close();
}

// Basic: the box's own pass is the way in, and the button goes to the lobby sheet.
{
  const { context, page } = await open('basic');
  await page.evaluate(() => window.show('pro'));
  await page.waitForTimeout(400);
  const text = await page.locator('body').innerText();
  console.log('basic page offers the box pass:', /パスを見る/.test(text));
  console.log('basic page drops the dead store line:', !/購入情報を取得できません/.test(text));
  await page.screenshot({ path: join(ROOT, '..', '..', 'downloads', 'dogs-pro-page-basic.png') });
  await page.click('text=パスを見る');
  await page.waitForTimeout(1200);
  const opened = await page.evaluate(() => {
    const sheet = document.getElementById('sheet-unlock');
    return { url: location.pathname, sheet: Boolean(sheet) && !sheet.hidden };
  });
  console.log('the pass button opens the lobby pass sheet:', opened.sheet, opened.url);
  await context.close();
}

await browser.close();
server.close();
