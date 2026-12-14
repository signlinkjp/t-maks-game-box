import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WORKSPACE = resolve(ROOT, '..', '..');
const catalog = JSON.parse(await readFile(join(ROOT, 'catalog/catalog.json'), 'utf8'));

test('app identity is the settled one', () => {
  assert.equal(catalog.app.id, 'jp.signlink.tgamesbox');
  assert.equal(catalog.app.name, 'T-maks Game Box');
  assert.equal(catalog.app.passProductId, 'jp.signlink.tgamesbox.pass');
  assert.equal(catalog.app.basePlanId, 'monthly');
  assert.equal(catalog.app.introOfferId, 'intro-100');
  assert.equal(catalog.app.price.monthlyJpy, 300);
  assert.equal(catalog.app.price.introJpy, 100);
  assert.equal(catalog.app.price.introMonths, 1);
  assert.equal(catalog.app.price.currency, 'JPY');
  assert.match(catalog.app.storeUrl, /id=jp\.signlink\.tgamesbox/);
});

test('the catalog carries every title (20 playable, 19 advertised, 2 announced) with unique ids', () => {
  assert.equal(catalog.games.length, 22);
  assert.equal(catalog.games.filter((game) => game.status === 'playable').length, 20);
  // PENTO DINOS is playable but quiet, so the box advertises nineteen.
  assert.equal(catalog.games.filter((game) => game.status === 'playable' && !game.quiet).length, 19);
  assert.equal(catalog.games.filter((game) => game.status === 'coming-soon').length, 2);
  const ids = catalog.games.map((game) => game.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const game of catalog.games) {
    assert.ok(game.title, `${game.id} needs a title`);
    assert.ok(game.icon, `${game.id} needs an icon`);
    assert.ok(['portrait', 'landscape', 'auto'].includes(game.orientation), `${game.id} orientation`);
    assert.ok(['free', 'box'].includes(game.tier), `${game.id} tier`);
    assert.ok(['playable', 'coming-soon'].includes(game.status), `${game.id} status`);
  }
});

test('the always-free titles are the ones sold without a PRO unlock', () => {
  // Free tier = the whole game is open in the box with no pass. PENTO ATLAS is
  // kept here as a founding gift; PENTO BIRDS, PAZSPIN!!, PUZZLE de BINGO!!,
  // MONBLO!! and STRESS BLAST!! ship with no in-app purchase at all, so nothing
  // is held back in the box.
  const free = catalog.games.filter((game) => game.tier === 'free').map((game) => game.id).sort();
  assert.deepEqual(free, ['eleven', 'kachi', 'linezap', 'monblo', 'pazspin', 'pento-atlas', 'pento-birds', 'pento-dinos', 'puzdebi', 'stress-blast']);
  for (const game of catalog.games.filter((g) => g.tier === 'free')) {
    assert.equal(game.status, 'playable', `${game.id} must be playable`);
  }
});

test('JANKeN and CODE DUEL joined 1.1.0 with their own PRO formats', () => {
  const janken = catalog.games.find((game) => game.id === 'janken');
  assert.equal(janken.status, 'playable');
  assert.equal(janken.tier, 'box');
  assert.ok(janken.addedAt, 'JANKeN has its arrival day');
  // The game keeps PRO twice: its own store cache, and the profile flag the UI
  // reads. Both must follow the box, or a ticket that ended leaves PRO on.
  assert.equal(janken.proSeed.length, 2);
  assert.deepEqual(janken.proSeed[1], { type: 'localStorage-json', key: 'janken-pon.profile.v1', path: 'pro', value: true });
  assert.equal(janken.settingsMap.textSize.path, 'textScale');

  const duel = catalog.games.find((game) => game.id === 'code-duel');
  assert.equal(duel.status, 'playable');
  assert.ok(duel.addedAt, 'CODE DUEL has its arrival day');
  assert.deepEqual(duel.proSeed[0], { type: 'localStorage-json', key: 'codeDuel.pro', value: { entitled: true, productId: 'jp.diamondcodeduel.app.pro' } });
  assert.deepEqual(duel.settingsMap.sound, { type: 'localStorage', key: 'codeDuel.sound', valueMap: { true: 'on', false: 'off' } });
  assert.equal(duel.settingsMap.textSize.valueMap.xlarge, 'xl');
  assert.equal(duel.settingsMap.language.key, 'codeDuel.language');
});

test('every title carries the 7-day free window metadata', () => {
  for (const game of catalog.games) {
    assert.equal(game.freeDays, 7, `${game.id} freeDays`);
    assert.ok(Object.prototype.hasOwnProperty.call(game, 'addedAt'), `${game.id} addedAt`);
    if (game.status === 'coming-soon') assert.equal(game.addedAt, null, `${game.id} is not added yet`);
    else assert.ok(Number.isFinite(Date.parse(game.addedAt)), `${game.id} addedAt parses`);
  }
});

test('playable titles have a real source that exists', async () => {
  for (const game of catalog.games.filter((g) => g.status === 'playable')) {
    assert.ok(game.source && game.source.localPath, `${game.id} source`);
    const dir = resolve(WORKSPACE, game.source.localPath);
    const info = await stat(dir).catch(() => null);
    if (!info || !info.isDirectory()) {
      // A store build (CI, TestFlight, Play) checks this repository out without
      // work/: the packed copy committed under www/games is what it ships, and
      // check-pack + the pack tests prove that copy.
      const packed = await stat(join(ROOT, 'www', 'games', game.id, 'index.html')).catch(() => null);
      assert.ok(packed, `${game.id}: no source at ${game.source.localPath} and no packed copy either`);
      continue;
    }
    if (game.source.file) {
      const file = await stat(join(dir, game.source.file)).catch(() => null);
      assert.ok(file && file.isFile(), `${game.id} single-file source`);
    }
  }
});

test('THE PRO seeds match each game\'s own storage format', () => {
  const byId = Object.fromEntries(catalog.games.map((game) => [game.id, game]));
  const linezap = byId.linezap.proSeed[0];
  assert.equal(linezap.key, 'flip10.pro.v1');
  assert.equal(linezap.value.productId, 'jp.signlink.Flip10.pro');
  assert.equal(linezap.value.entitled, true);

  const kachi = byId.kachi.proSeed[0];
  assert.equal(kachi.key, 'kachi.b1.v1');
  assert.equal(kachi.path, 'pro');
  assert.equal(kachi.value, true);

  const eleven = byId.eleven.proSeed[0];
  assert.deepEqual(eleven, { type: 'localStorage', key: 'elevenProEntitled', value: '1' });
});

test('the four titles added in 1.1.0 carry their own PRO and settings formats', () => {
  const byId = Object.fromEntries(catalog.games.map((game) => [game.id, game]));

  const vehicles = byId['pento-vehicles'];
  assert.equal(vehicles.status, 'playable');
  assert.deepEqual(vehicles.proSeed[0], { type: 'localStorage-json', key: 'pento-vehicles-prototype-v1', path: 'pro', value: true });
  assert.equal(vehicles.settingsMap.textSize.valueMap.xlarge, 'xlarge');

  const nin = byId.tono;
  assert.equal(nin.title, 'NIN×2');
  assert.equal(nin.status, 'playable');
  assert.deepEqual(nin.proSeed[0], { type: 'localStorage', key: 'nin2_pro_v1', value: '1' });
  assert.deepEqual(nin.settingsExtra[0], { key: 'tono_settings_v1', path: 'textScaleVersion', value: 2 });
  assert.equal(nin.settingsMap.language.valueMap['zh-Hans'], 'zh-CN');
  assert.equal(nin.settingsMap.textSize.valueMap.xlarge, 'l');

  const english = byId['english-puzzle'];
  assert.equal(english.status, 'playable');
  assert.deepEqual(english.proSeed[0], { type: 'localStorage-json', key: 'mr.pro.v1', path: 'owned', value: true });
  assert.equal(english.settingsMap.vibration.path, 'vibe');

  const five = byId['five-punch'];
  assert.equal(five.status, 'playable');
  // The Build 116 tree gates Room, QR and the Tournament behind PRO.
  assert.deepEqual(five.proSeed[0], { type: 'localStorage-json', key: 'fivepunch.pro.v1', path: 'owned', value: true });
  assert.equal(five.settingsMap.textSize.valueMap.standard, 'std');
  assert.match(five.source.localPath, /five-punch-b116/, 'the PRO build is what ships in the box');

  for (const id of ['ice-wolf', 'dorokei']) {
    assert.equal(byId[id].status, 'coming-soon', `${id} is announced only`);
    assert.equal(byId[id].addedAt, null, `${id} is not in the box yet`);
  }
  assert.equal(byId.dorokei.status, 'coming-soon', 'DOROKEI stays out until its hand-over is done');
  assert.equal(byId['ice-wolf'].announceRank, 2, 'ICE WOLF leads the coming-soon row now that IAI!! is in');
});

test('IAI!! ships the submitted Build 18 and takes PRO from the box', () => {
  const iai = catalog.games.find((game) => game.id === 'iai');
  assert.equal(iai.status, 'playable');
  assert.equal(iai.tier, 'box');
  assert.equal(iai.online, true, 'room battles are a network feature');
  assert.match(iai.source.localPath, /iai-game-build18/);
  assert.equal(iai.source.commit, '2e7d9fc', 'the 2D room battle build submitted as 1.0, not the 3D work in progress');
  assert.deepEqual(iai.storagePrefixes, ['setsuna_']);
  assert.equal(iai.settingsMap.textSize.valueMap.xlarge, 'lg');
  assert.equal(iai.settingsMap.language.valueMap.hi, 'en');
  assert.equal(iai.proSeed, undefined, 'IAI!! keeps PRO only in its StoreKit plugin');
  // Both PRO reads have to follow the box, or the game locks itself again, and
  // the battle HUD needs room for the lobby tab above its round number.
  assert.equal(iai.patches.length, 3);
  for (const patch of iai.patches) {
    assert.ok(patch.why, 'every patch says why');
  }
  const proPatches = iai.patches.filter((patch) => /proEntitled/.test(patch.find));
  assert.equal(proPatches.length, 2);
  for (const patch of proPatches) assert.match(patch.replace, /TGamesBox/);
  const hud = iai.patches.find((patch) => /\.hud-center/.test(patch.find));
  assert.match(hud.replace, /padding-top/, 'the round number clears the box tab');
  assert.match(iai.addedAt, /^2026-12-13/, 'IAI!! arrived with this update');
});

test('the 12 locales are the ones the games already speak', () => {
  assert.deepEqual(catalog.locales, ['ja', 'en', 'ko', 'zh-Hans', 'zh-Hant', 'es', 'fr', 'de', 'pt', 'it', 'hi', 'id']);
  assert.equal(catalog.defaultLocale, 'ja');
  assert.equal(catalog.fallbackLocale, 'en');
});

test('every packed copy with patches says why it needs one', () => {
  for (const game of catalog.games.filter((entry) => (entry.patches || []).length)) {
    for (const patch of game.patches) {
      assert.ok(patch.why, `${game.id} patch needs a why`);
      assert.ok(patch.find || patch.regex, `${game.id} patch needs a matcher`);
      if (patch.file) assert.ok(patch.file !== 'index.html', `${game.id}: the entry patch needs no file`);
    }
  }
});

test('1.3.0 syncs each title to the build that shipped', () => {
  const byId = Object.fromEntries(catalog.games.map((game) => [game.id, game]));
  const expected = {
    kachi: { version: '1.0.3', status: 'playable' },
    'pento-dogs': { version: '1.0.2', status: 'playable' },
    'pento-cats': { version: '1.0.2', status: 'playable' },
    'pento-birds': { version: '1.1.0', status: 'playable' },
    'pento-vehicles': { version: '1.0.2', status: 'playable' },
    'english-puzzle': { version: '1.0.1', status: 'playable' },
    iai: { version: '1.0.0', status: 'playable' },
    pazspin: { version: '1.0', status: 'playable' },
    puzdebi: { version: '1.0', status: 'playable' }
  };
  for (const [id, want] of Object.entries(expected)) {
    assert.equal(byId[id].version, want.version, `${id} version`);
    assert.equal(byId[id].status, want.status, `${id} status`);
    assert.ok(byId[id].source && byId[id].source.localPath, `${id} keeps a source to re-pack from`);
  }
  // The three 3D parks come from the repositories that carry their 1.0.2 build.
  assert.match(byId['pento-dogs'].source.localPath, /dog-puzzle-world-game/);
  assert.match(byId['pento-cats'].source.localPath, /pento-cats-3d/, 'the 1.0.2 clone of signlinkjp-buzz-puzzle-game');
  assert.match(byId['pento-birds'].source.localPath, /pento-birds-game/);
  assert.equal(byId['pento-birds'].tier, 'free', 'PENTO BIRDS has no in-app purchase');
  // Every title that shipped today opens its new-title PRO window from today.
  for (const id of ['pento-dogs', 'pento-cats', 'pento-birds', 'pazspin', 'puzdebi']) {
    assert.match(byId[id].addedAt, /^2026-12-11/, `${id} arrival day`);
  }
});

test('PENTO ATLAS packs the 1.0.1 single-file build with audited patches', () => {
  const pento = catalog.games.find((game) => game.id === 'pento-atlas');
  assert.equal(pento.version, '1.0.1', 'the build now on the App Store');
  assert.match(pento.source.localPath, /pento-atlas-v029/);
  assert.equal(pento.source.file, 'PENTO-ATLAS-v0.29.0.html');
  assert.ok(Array.isArray(pento.patches) && pento.patches.length >= 4, 'patches are declared in the catalog');
  for (const patch of pento.patches) {
    assert.ok(patch.why, 'every patch says why');
    assert.ok(patch.find || patch.regex, 'every patch has a matcher');
  }
});

test('PENTO DINOS joins the box quietly, playable but never announced', () => {
  const dinos = catalog.games.find((game) => game.id === 'pento-dinos');
  assert.ok(dinos, 'PENTO DINOS is in the catalog');
  assert.equal(dinos.version, '1.0.0');
  assert.equal(dinos.status, 'playable');
  assert.equal(dinos.tier, 'free');
  assert.equal(dinos.quiet, true, 'no NEW badge, no home "new" row, no news item');
  assert.equal(dinos.source.repo, 'signlinkjp/pento-dinos-game');
  assert.equal(dinos.settingsMap.language.key, 'pento-dinos-v1');

  // The home row and NEW badge look at the two latest non-quiet arrivals.
  const ordered = catalog.games
    .filter((game) => game.status === 'playable' && !game.quiet)
    .sort((a, b) => b.releaseOrder - a.releaseOrder);
  assert.ok(!ordered.slice(0, 2).some((game) => game.id === 'pento-dinos'));
  assert.ok(!ordered.slice(0, 4).some((game) => game.id === 'pento-dinos'));
});

test('the renewed title carries the version now on the App Store', () => {
  const byId = Object.fromEntries(catalog.games.map((game) => [game.id, game]));
  assert.equal(byId['pento-birds'].version, '1.1.0');
  assert.equal(byId.kachi.version, '1.0.3');
  assert.equal(byId['pento-vehicles'].version, '1.0.2');
  // Only Kachi Kachi Catch is renewed in 1.4.0, so only it wears the version
  // badge; the 1.3.0 renewals keep their note as history.
  for (const id of ['kachi', 'pento-atlas']) {
    const renewal = byId[id].renewal;
    assert.equal(renewal.version, byId[id].version, `${id} renewal version`);
    assert.equal(renewal.boxVersion, catalog.app.versionName, `${id} belongs to this box build`);
  }
  for (const id of ['pento-birds', 'pento-vehicles']) {
    assert.ok(byId[id].renewal, `${id} keeps its renewal note`);
    assert.equal(byId[id].renewal.version, byId[id].version, `${id} renewal version`);
    assert.equal(byId[id].renewal.boxVersion, '1.3.0', `${id} belongs to the previous box build`);
  }
  const renewed = catalog.games.filter((game) => game.renewal).map((game) => game.id).sort();
  assert.deepEqual(renewed, ['kachi', 'pento-atlas', 'pento-birds', 'pento-vehicles']);
});

test('MONBLO!! and STRESS BLAST!! arrive free, and SHOOTOUT 4 brings its PRO', async () => {
  const byId = Object.fromEntries(catalog.games.map((game) => [game.id, game]));

  const monblo = byId.monblo;
  assert.equal(monblo.title, 'MONBLO!!');
  assert.equal(monblo.status, 'playable');
  assert.equal(monblo.tier, 'free', 'D10 removed every purchase, so the box holds nothing back');
  assert.equal(monblo.source.file, 'dist/MONBLO.html', 'the single-file build is what ships');
  assert.match(monblo.source.note, /se-map\.json/, 'the catalog says why the MP3s are left out');
  assert.equal(monblo.proSeed, undefined, 'there is no PRO to seed');
  // The only touch is the box tab's clearance over MONBLO's brand mark; the
  // game's own code and layout are untouched.
  assert.equal(monblo.patches.length, 1, 'one audited patch');
  assert.match(monblo.patches[0].find, /gameScreen \.topbar/);
  assert.match(monblo.patches[0].replace, /padding-top:28px/);
  assert.ok(monblo.patches[0].why);
  assert.equal(monblo.settingsMap.textSize.valueMap.xlarge, 'xl');
  // The public repository gets the generated-SE build only: no MP3 anywhere.
  const monbloHtml = await readFile(join(ROOT, 'www/games/monblo/index.html'), 'utf8');
  assert.ok(!/\.mp3/.test(monbloHtml), 'the packed MONBLO carries no MP3 sample');
  assert.ok(!/window\.MONBLO_SE\s*=/.test(monbloHtml), 'no sample map is inlined');
  assert.match(monbloHtml, /viewport-fit=cover/);

  const stress = byId['stress-blast'];
  assert.equal(stress.title, 'STRESS BLAST!!');
  assert.equal(stress.status, 'playable');
  assert.equal(stress.tier, 'free', 'STRESS BLAST has no in-app purchase at all');
  assert.equal(stress.source.file, 'index.html', 'the game is one self-contained HTML file');
  assert.equal(stress.settingsMap.textSize.valueMap.xlarge, 'xlarge');
  // The source is self-contained, but the packed copy may externalize seven
  // audited images. Validate their actual bytes and reconstruct the original
  // embedded size before applying the old completeness guard.
  const stressDir = join(ROOT, 'www/games/stress-blast');
  const stressHtml = await readFile(join(stressDir, 'index.html'), 'utf8');
  const assetMatch = stressHtml.match(/^const C_ASSETS=(\{[^\r\n]*\});[ \t]*$/m);
  assert.ok(assetMatch, 'STRESS BLAST asset dictionary must exist');
  const assets = JSON.parse(assetMatch[1]);
  const imageKeys = ['atlas','sky','clouds','night','earth','handFallback','handPhoto'];
  const imageMime = {png:'image/png',jpg:'image/jpeg',webp:'image/webp'};
  for (const key of imageKeys) {
    const src = assets[key];
    assert.equal(typeof src, 'string', key + ' image must exist');
    const external = src.match(/^assets\/tgb-inline\/([a-f0-9]{64})\.(png|jpg|webp)$/);
    const inline = src.match(/^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/);
    assert.ok(external || inline, key + ' image reference');
    let bytes, ext;
    if (external) {
      bytes = await readFile(join(stressDir, src));
      ext = external[2];
      assert.equal(createHash('sha256').update(bytes).digest('hex'), external[1], key + ' exact asset hash');
      assets[key] = 'data:' + imageMime[ext] + ';base64,' + bytes.toString('base64');
    } else {
      ext = inline[1] === 'jpeg' ? 'jpg' : inline[1];
      bytes = Buffer.from(inline[2], 'base64');
      assert.equal(bytes.toString('base64'), inline[2], key + ' canonical image data');
    }
    const valid = ext === 'png'
      ? bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))
      : ext === 'jpg' ? bytes[0] === 255 && bytes[1] === 216 && bytes.at(-2) === 255 && bytes.at(-1) === 217
      : bytes.toString('ascii',0,4) === 'RIFF' && bytes.toString('ascii',8,12) === 'WEBP';
    assert.ok(valid, key + ' image signature');
  }
  const reconstructed = Buffer.byteLength(stressHtml) - Buffer.byteLength(assetMatch[1]) + Buffer.byteLength(JSON.stringify(assets));
  assert.ok(reconstructed > 9 * 1024 * 1024 && reconstructed < 60 * 1024 * 1024, reconstructed + ' reconstructed bytes');

  const shootout = byId.shootout;
  assert.equal(shootout.status, 'playable', 'SHOOTOUT 4 graduated from the coming-soon row');
  assert.equal(shootout.tier, 'box', 'IPKSF membership is the title\'s PRO');
  assert.equal(shootout.orientation, 'landscape');
  assert.equal(shootout.online, true);
  assert.equal(shootout.version, '1.0.2', 'the build now on the App Store');
  assert.equal(shootout.proSeed[0].key, 'shootout4.pro.v1');
  assert.equal(shootout.proSeed[0].value.productId, 'jp.signlink.Shootout4.pro');
  assert.equal(shootout.settingsMap.textSize.valueMap.xlarge, 'extra');
  assert.equal(shootout.settingsMap.language.valueMap.hi, 'en');
  assert.equal(shootout.announceRank, undefined, 'it is no longer announced only');
  assert.equal(shootout.patches.length, 1, 'the tab clearance over its screen titles');
  assert.equal(shootout.patches[0].file, 'styles.css');
  assert.match(shootout.patches[0].replace, /padding: 34px 12px 8px/);

  // The three arrivals are the newest titles, so the home row and NEW badges
  // pick them up (the two newest carry the badge by design).
  for (const id of ['monblo', 'stress-blast', 'shootout']) {
    assert.match(byId[id].addedAt, /^2026-12-15/, `${id} arrived with this box build`);
  }
  const ordered = catalog.games
    .filter((game) => game.status === 'playable' && !game.quiet)
    .sort((a, b) => b.releaseOrder - a.releaseOrder)
    .slice(0, 2)
    .map((game) => game.id);
  assert.deepEqual(ordered, ['shootout', 'stress-blast']);
});
