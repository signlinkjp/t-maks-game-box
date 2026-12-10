#!/usr/bin/env node
/* A quick look at the lobby's four tabs (and the news sheet) at 390×844 with
 * iPhone insets, for a eyes-on check before a build. Screenshots only.
 *
 *   node tools/look-shots.mjs [outDir]
 */
import { readFile, mkdir } from 'node:fs/promises';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, devices } from 'playwright';
import { serve } from '../e2e/harness.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = resolve(process.argv[2] || join(ROOT, '..', '..', 'downloads', 'tbox-look'));
const server = await serve(join(ROOT, 'www'));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
const context = await browser.newContext({ ...devices['iPhone 13'], viewport: { width: 390, height: 844 }, locale: 'ja-JP', serviceWorkers: 'block' });
const page = await context.newPage();
await page.goto(`${base}/index.html`);
await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 20000 });
const session = await context.newCDPSession(page);
await session.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 59, left: 0, bottom: 34, right: 0 } });
await page.waitForTimeout(300);
await mkdir(OUT, { recursive: true });

const shot = async (name) => {
  await page.evaluate(() => { const t = document.getElementById('toast'); if (t) t.hidden = true; });
  await page.screenshot({ path: join(OUT, `${name}.png`) });
  console.log(join(OUT, `${name}.png`));
};

await shot('01-home');
await page.evaluate(() => window.scrollTo(0, 420));
await page.waitForTimeout(250);
await shot('02-home-scrolled');
await page.evaluate(() => window.scrollTo(0, 0));
await page.click('[data-tab="games"]');
await page.waitForTimeout(300);
await shot('03-games');
await page.click('[data-tab="records"]');
await page.waitForTimeout(300);
await shot('04-records');
await page.evaluate(() => window.scrollTo(0, 300));
await page.waitForTimeout(250);
await shot('05-records-scrolled');
await page.evaluate(() => window.scrollTo(0, 0));
await page.click('[data-tab="settings"]');
await page.waitForTimeout(300);
await shot('06-settings');
await page.evaluate(() => window.scrollTo(0, 260));
await page.waitForTimeout(200);
await shot('07-settings-scrolled');
await page.evaluate(() => window.scrollTo(0, 0));

// The news sheet, if this build has one.
const newsButton = await page.$('#open-news-row');
if (newsButton) {
  await newsButton.click();
  await page.waitForTimeout(350);
  await shot('08-news');
  await page.evaluate(() => document.querySelector('#sheet-news .sheet__card').scrollTo(0, 600));
  await page.waitForTimeout(200);
  await shot('09-news-scrolled');
}

await browser.close();
server.close();
