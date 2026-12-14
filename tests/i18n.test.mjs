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
  // counts what the box advertises, so a quiet arrival (PENTO DINOS) plays
  // without moving the number: 1.4.0 says nineteen games, not "four free".
  const advertised = catalog.games
    .filter((game) => game.status === 'playable' && !game.quiet).length;
  assert.equal(advertised, 19);
  assert.match(tables.ja['home.heroBody'], /19本/);
  assert.match(tables.en['home.heroBody'], /nineteen games/i);
  assert.match(tables.ja['home.heroTitle'], /19本/);
  assert.ok(!/20本|21本/.test(tables.ja['home.heroTitle']), 'the headline keeps the advertised count');
});

test('the standalone line names the count the App Store actually shows', () => {
  // Checked one by one against App Store Connect on 2026-12-15: eighteen games
  // are on sale on their own, and of those four carry no in-app purchase at all
  // (PENTO BIRDS, PENTO DINOS, PUZZLE de BINGO!!, PAZSPIN!!).
  for (const locale of catalog.locales) {
    assert.match(tables[locale]['unlock.individualNote'], /18/, `${locale} names the eighteen`);
  }
  assert.match(tables.ja['unlock.individualNote'], /完全無料・広告なしが4本/);
  assert.match(tables.en['unlock.individualNote'], /four are completely free with no ads/i);
  // The news item for this build says the same thing in every language.
  for (const locale of catalog.locales) {
    assert.ok(tables[locale]['news.dec15.title'].length > 8, `${locale} news title`);
    assert.ok(tables[locale]['news.dec15.body'].length > 80, `${locale} news body`);
    assert.match(tables[locale]['news.dec15.body'], /MONBLO/, `${locale} names MONBLO!!`);
    assert.match(tables[locale]['news.dec15.body'], /STRESS BLAST/, `${locale} names STRESS BLAST!!`);
  }
  for (const locale of catalog.locales) {
    assert.match(tables[locale]['news.schedule.body'], /ICE WOLF/, `${locale} schedule keeps ICE WOLF next`);
  }
});

test('the two lines the owner asked for survive in every language', async () => {
  // His words, kept as written in Japanese (the app's own voice) and carried
  // into the other eleven languages with the same emoji.
  const monbloLine = 'テトリス✖️モンスターバトルの組み合わせ👾';
  const stressLine = 'これであなたもF気分…⁉️🪐☄️👈';
  assert.ok(tables.ja['news.dec15.body'].includes(monbloLine), 'MONBLO line in the news');
  assert.ok(tables.ja['news.dec15.body'].includes(stressLine), 'STRESS BLAST line in the news');
  assert.ok(tables.ja['game.monblo.desc'].includes('テトリス✖️モンスターバトル'), 'MONBLO card says what it is');
  assert.ok(tables.ja['game.stress-blast.desc'].includes(stressLine), 'STRESS BLAST card keeps his line');
  for (const locale of catalog.locales) {
    assert.ok(tables[locale]['news.dec15.body'].includes('✖️'), `${locale} keeps the ✖️ hook`);
    assert.ok(tables[locale]['news.dec15.body'].includes('👾'), `${locale} keeps the 👾 hook`);
    assert.match(tables[locale]['news.dec15.body'], /F/, `${locale} keeps the F`);
    assert.ok(tables[locale]['news.dec15.body'].includes('🪐'), `${locale} keeps the 🪐 hook`);
    assert.ok(tables[locale]['news.dec15.body'].includes('☄️'), `${locale} keeps the ☄️ hook`);
    assert.ok(tables[locale]['news.dec15.body'].includes('👈'), `${locale} keeps the 👈 hook`);
  }
});

test('Kachi 1.0.3 upgrade is spelled out', async () => {
  assert.ok(tables.ja['news.dec15.body'].includes('ベトナム語'), 'Vietnamese is named');
  assert.ok(tables.ja['news.dec15.body'].includes('62'), 'the 62 lines are named');
  assert.match(tables.ja['news.dec15.body'], /16言語/, 'the language count is named');
});
