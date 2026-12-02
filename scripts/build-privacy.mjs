#!/usr/bin/env node
/**
 * Copies privacy.html into www/ so the policy is part of the app bundle and
 * opens offline, in the WebView, on both iOS and Android.
 *
 * The root privacy.html stays the single source of the text (it is also what
 * GitHub Pages serves); this script only mirrors it into the shipped bundle.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = join(ROOT, 'privacy.html');
const target = join(ROOT, 'www', 'privacy.html');

const html = await readFile(source, 'utf8');
if (!/T-maks Game Box/.test(html) || !/Privacy Policy/.test(html) || !/プライバシーポリシー/.test(html)) {
  throw new Error('privacy.html does not look like the bilingual T-maks Game Box policy');
}
await writeFile(target, html);
console.log(`privacy.html → www/privacy.html (${html.length} bytes)`);
