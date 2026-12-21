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
  // without moving the number: 1.6.0 says twenty-one games with TILTOTIL!! in.
  const advertised = catalog.games
    .filter((game) => game.status === 'playable' && !game.quiet).length;
  assert.equal(advertised, 21);
  assert.match(tables.ja['home.heroBody'], /21本/);
  assert.match(tables.en['home.heroBody'], /twenty-one games/i);
  assert.match(tables.ja['home.heroTitle'], /21本/);
  assert.match(tables.en['home.heroTitle'], /Twenty-one games/);
  assert.ok(!/20本|22本/.test(tables.ja['home.heroTitle']), 'the headline keeps the advertised count');
  for (const locale of catalog.locales) {
    // Every locale moved off the old twenty (digits or a spelled-out word).
    assert.ok(!/20本|20 juegos|20 jeux|20 Spiele|20 jogos|20 giochi|20 game|20款|20개|20 खेल/.test(tables[locale]['home.heroTitle']), `${locale} headline left twenty behind`);
  }
});

test('the standalone line names the count the App Store actually shows', () => {
  // Checked against App Store Connect: twenty-one games are on sale on their
  // own, and of those six carry no in-app purchase at all (PENTO BIRDS,
  // PENTO DINOS, PUZZLE de BINGO!!, PAZSPIN!!, MONBLO!!, STRESS BLAST!!).
  // 1.5.0 still said four; 1.6.0 corrects it.
  for (const locale of catalog.locales) {
    assert.match(tables[locale]['unlock.individualNote'], /21/, `${locale} names the twenty-one`);
  }
  assert.match(tables.ja['unlock.individualNote'], /完全無料・広告なしが6本/);
  assert.match(tables.en['unlock.individualNote'], /six are completely free with no ads/i);
  assert.ok(!/4本/.test(tables.ja['unlock.individualNote']), 'the old four count is gone');
  // The news item for 1.4.0 stays as shipped in every language.
  for (const locale of catalog.locales) {
    assert.ok(tables[locale]['news.dec15.title'].length > 8, `${locale} news title`);
    assert.ok(tables[locale]['news.dec15.body'].length > 80, `${locale} news body`);
    assert.match(tables[locale]['news.dec15.body'], /MONBLO/, `${locale} names MONBLO!!`);
    assert.match(tables[locale]['news.dec15.body'], /STRESS BLAST/, `${locale} names STRESS BLAST!!`);
  }
});

test('ICE WOLF\'s arrival is announced in all twelve languages', () => {
  for (const locale of catalog.locales) {
    assert.ok(tables[locale]['news.dec19.title'].length > 8, `${locale} ICE WOLF news title`);
    assert.ok(tables[locale]['news.dec19.body'].length > 80, `${locale} ICE WOLF news body`);
    assert.match(tables[locale]['news.dec19.body'], /ICE WOLF/, `${locale} names ICE WOLF`);
    assert.match(tables[locale]['news.dec19.body'], /2D/, `${locale} names the 2D classic`);
    assert.match(tables[locale]['news.dec19.body'], /3D/, `${locale} names the 3D adventure`);
    assert.match(tables[locale]['news.dec19.body'], /PRO/, `${locale} names PRO`);
    // The release plan now leads with TILTOTIL!! arrived and DOROKEI next.
    assert.match(tables[locale]['news.schedule.body'], /TILTOTIL/, `${locale} schedule names TILTOTIL!!`);
    assert.match(tables[locale]['news.schedule.body'], /DOROKEI/, `${locale} schedule keeps DOROKEI next`);
    // The ICE WOLF card says both modes are there.
    assert.match(tables[locale]['game.ice-wolf.desc'], /2D/, `${locale} card names 2D`);
    assert.match(tables[locale]['game.ice-wolf.desc'], /3D/, `${locale} card names 3D`);
  }
  assert.match(tables.ja['news.dec19.body'], /2D クラシック（無料）/);
  assert.match(tables.ja['news.dec19.body'], /3D アドベンチャー（PRO）/);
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


test('TILTOTIL!! arrival and the 1.6.0 syncs are announced in all twelve languages', () => {
  for (const locale of catalog.locales) {
    assert.ok(tables[locale]['news.dec22.title'].length > 8, `${locale} TILTOTIL news title`);
    assert.ok(tables[locale]['news.dec22.body'].length > 80, `${locale} TILTOTIL news body`);
    const body = tables[locale]['news.dec22.body'];
    assert.match(body, /TILTOTIL!!/, `${locale} names TILTOTIL!!`);
    assert.match(body, /PAZSPIN!! 0\.3\.0/, `${locale} names the PAZSPIN!! sync`);
    assert.match(body, /MONBLO!! 1\.0\.1/, `${locale} names the MONBLO!! sync`);
    assert.match(body, /SHOOTOUT 4 1\.0\.3/, `${locale} names the SHOOTOUT 4 sync`);
    assert.match(body, /Kachi Kachi Catch 1\.0\.4/, `${locale} names the Kachi sync`);
    assert.match(tables[locale]['game.tiltotil.desc'], /TILTOTIL|10|PRO/, `${locale} TILTOTIL card`);
    const advertised = catalog.games.filter((game) => game.status === 'playable' && !game.quiet).length;
    assert.ok(body.includes(String(advertised)), `${locale} news names the ${advertised} titles`);
  }
  assert.match(tables.ja['news.dec22.body'], /全10ステージは無料/);
  assert.match(tables.ja['news.dec22.body'], /完全無料・広告なしは6本/);
  assert.match(tables.ja['game.tiltotil.desc'], /全10ステージ無料/);
});
