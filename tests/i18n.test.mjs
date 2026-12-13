import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const catalog = JSON.parse(await readFile(join(ROOT, 'catalog/catalog.json'), 'utf8'));

const tables = {};
for (const locale of catalog.locales) {
  tables[locale] = JSON.parse(await readFile(join(ROOT, 'catalog/i18n', `${locale}.json`), 'utf8'));
}

const baseKeys = Object.keys(tables[catalog.fallbackLocale]).sort();

test('every locale carries exactly the same keys', () => {
  for (const locale of catalog.locales) {
    const keys = Object.keys(tables[locale]).sort();
    assert.deepEqual(keys, baseKeys, `${locale} key set`);
  }
});

test('no translation is empty or left as a placeholder', () => {
  for (const locale of catalog.locales) {
    for (const [key, value] of Object.entries(tables[locale])) {
      assert.equal(typeof value, 'string', `${locale}.${key} type`);
      assert.ok(value.trim().length > 0, `${locale}.${key} is empty`);
      assert.ok(!/TODO|FIXME|undefined/.test(value), `${locale}.${key} looks unfinished`);
    }
  }
});

test('placeholder tokens survive translation', () => {
  const tokens = (text) => [...String(text).matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort();
  for (const key of baseKeys) {
    const expected = tokens(tables[catalog.fallbackLocale][key]);
    for (const locale of catalog.locales) {
      assert.deepEqual(tokens(tables[locale][key]), expected, `${locale}.${key} tokens`);
    }
  }
});

test('the pass sheet promises exist in all 12 languages', () => {
  for (const key of ['unlock.assurePrice', 'unlock.assureFree', 'unlock.assureCancel']) {
    for (const locale of catalog.locales) {
      assert.ok(tables[locale][key], `${locale} is missing ${key}`);
      assert.ok(tables[locale][key].length > 10, `${locale}.${key} is too short to be the promise`);
    }
  }
});

test('the Japanese promises say exactly what the brief asked', () => {
  assert.equal(
    tables.ja['unlock.assurePrice'],
    '先行メンバー価格：2月末までのご加入は、解約しない限り同じ価格でずっと継続します（3月以降の新規ご加入は通常価格になります）'
  );
  assert.equal(
    tables.ja['unlock.assureFree'],
    '配信中のゲームの通常版は、登録なしでもずっと無料のまま、自動で課金されることはありません'
  );
  assert.equal(tables.ja['unlock.assureCancel'], '毎月自動更新・いつでも1タップで解約できます');
});

test('every catalog title has a one-line description in all 12 languages', () => {
  for (const game of catalog.games) {
    const key = `game.${game.id}.desc`;
    for (const locale of catalog.locales) {
      assert.ok(tables[locale][key], `${locale} is missing ${key}`);
      assert.ok(tables[locale][key].length <= 160, `${locale} ${key} is too long for a card`);
    }
  }
});

test('the generated bundle matches the source files', async () => {
  const bundle = await readFile(join(ROOT, 'www/app/i18n-data.js'), 'utf8');
  assert.match(bundle, /window\.TGB_I18N = /);
  const json = JSON.parse(bundle.slice(bundle.indexOf('{'), bundle.lastIndexOf('}') + 1));
  assert.deepEqual(json.locales, catalog.locales);
  assert.deepEqual(json.strings.ja, tables.ja);
  for (const locale of catalog.locales) {
    const file = JSON.parse(await readFile(join(ROOT, 'www/shared/i18n', `${locale}.json`), 'utf8'));
    assert.deepEqual(file, tables[locale], `${locale} served file drifted — run npm run build:i18n`);
  }
});

test('every ticket sentence carries its countdown token in all 12 languages', () => {
  for (const locale of catalog.locales) {
    for (const key of ['ticket.left', 'ticket.leftD', 'ticket.leftHm', 'ticket.leftM']) {
      assert.ok(tables[locale][key], `${locale} is missing ${key}`);
    }
    assert.match(tables[locale]['ticket.left'], /\{d\}/, `${locale} ticket.left days`);
    assert.match(tables[locale]['ticket.leftD'], /\{d\}/, `${locale} ticket.leftD days`);
    assert.match(tables[locale]['ticket.leftHm'], /\{h\}/, `${locale} ticket.leftHm hours`);
    assert.match(tables[locale]['ticket.leftM'], /\{m\}/, `${locale} ticket.leftM minutes`);
  }
});

test('the lobby copy names the settled free lineup', () => {
  // Every shipped title plays in its normal version without paying. The hero
  // counts what the box advertises, so a quiet arrival (PENTO DINOS in 1.3.0)
  // plays without moving the number: it still says sixteen games, not "four
  // free".
  const advertised = catalog.games
    .filter((game) => game.status === 'playable' && !game.quiet).length;
  assert.equal(advertised, 16);
  assert.match(tables.ja['home.heroBody'], /16本/);
  assert.match(tables.en['home.heroBody'], /sixteen games/i);
  assert.match(tables.ja['home.heroTitle'], /16本/);
  assert.ok(!/17/.test(tables.ja['home.heroTitle']), 'the headline keeps the advertised count');
});
