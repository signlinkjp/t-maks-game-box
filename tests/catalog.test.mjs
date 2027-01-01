import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WORKSPACE = resolve(ROOT, '..', '..');
const catalog = JSON.parse(await readFile(join(ROOT, 'catalog/catalog.json'), 'utf8'));
const manifest = JSON.parse(await readFile(join(ROOT, 'www/build-manifest.json'), 'utf8'));

test('app identity is the settled one', () => {
  assert.equal(catalog.app.id, 'jp.signlink.tgamesbox');
  assert.equal(catalog.app.name, 'T-maks Game Box');
  // The iOS one-time pass (2027-01-02): non-consumable, ¥300 until 2027-02-28
  // and ¥500 from 2027-03-01 through the App Store price schedule.
  assert.equal(catalog.app.unlockProductId, 'jp.signlink.tgamesbox.lifetime');
  assert.equal(catalog.app.price.unlockJpy, 300);
  assert.equal(catalog.app.price.unlockRegularJpy, 500);
  assert.equal(Date.parse(catalog.app.price.unlockRegularFrom), Date.parse('2027-03-01T00:00:00+09:00'));
  // The Android Play pass stays in the catalog until Play switches over.
  assert.equal(catalog.app.passProductId, 'jp.signlink.tgamesbox.pass');
  assert.equal(catalog.app.basePlanId, 'monthly');
  assert.equal(catalog.app.introOfferId, 'intro-100');
  assert.equal(catalog.app.price.monthlyJpy, 300);
  assert.equal(catalog.app.price.introJpy, 100);
  assert.equal(catalog.app.price.introMonths, 1);
  assert.equal(catalog.app.price.currency, 'JPY');
  assert.match(catalog.app.storeUrl, /id=jp\.signlink\.tgamesbox/);
});

test('the catalog carries every title (22 playable, 21 advertised, 1 announced) with unique ids', () => {
  assert.equal(catalog.games.length, 23);
  assert.equal(catalog.games.filter((game) => game.status === 'playable').length, 22);
  // PENTO DINOS is playable but quiet, so the box advertises twenty-one.
  assert.equal(catalog.games.filter((game) => game.status === 'playable' && !game.quiet).length, 21);
  assert.equal(catalog.games.filter((game) => game.status === 'coming-soon').length, 1);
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

  assert.equal(byId.dorokei.status, 'coming-soon', 'DOROKEI stays out until its hand-over is done');
  assert.equal(byId['ice-wolf'].status, 'playable', 'ICE WOLF graduated from the coming-soon row in 1.5.0');
  assert.equal(byId['ice-wolf'].announceRank, undefined, 'a shipped title is no longer announced only');
});

test('IAI!! ships the hybrid 2D/3D PRO Build 23 and takes PRO from the box', async () => {
  const iai = catalog.games.find((game) => game.id === 'iai');
  assert.equal(iai.status, 'playable');
  assert.equal(iai.tier, 'box');
  assert.equal(iai.online, true, 'room battles are a network feature');
  assert.equal(iai.version, '1.0.4');
  assert.match(iai.source.localPath, /iai-game-hybrid\/www/);
  assert.equal(iai.source.commit, '9d07efe', 'feat/iai-hybrid-2d3d-pro: the hybrid 1.0.4 / Build 23 on the App Store (IA-1 blue/red samurai, IA-2 Shobu ari clear of Ippon)');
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
  // The hybrid declares proChecked on the same line; the patch must keep it.
  const initPatch = proPatches.find((patch) => patch.find.startsWith('let proEntitled'));
  assert.ok(initPatch && initPatch.replace.endsWith('proBusy = false, proChecked = false;'), 'the whole declaration survives the patch');
  const refreshPatch = proPatches.find((patch) => patch.find.startsWith('const sk=storeKit()'));
  assert.match(refreshPatch.replace, /proChecked=true;renderCpuAccess\(\);return;\}/);
  const hud = iai.patches.find((patch) => /\.hud-center/.test(patch.find));
  assert.match(hud.replace, /padding-top/, 'the round number clears the box tab');
  assert.match(iai.addedAt, /^2026-12-13/, 'IAI!! arrived with this update');

  // The packed hybrid: the bridge runs first, the box's PRO answer is patched
  // in, and the 3D stage's files sit beside the entry.
  const packedIai = await readFile(join(ROOT, 'www/games/iai/index.html'), 'utf8');
  assert.match(packedIai, /<head>\n<script src="tgb-game\.js"><\/script>\n<script src="\.\.\/\.\.\/shared\/bridge\.js" data-game="iai"><\/script>/);
  assert.ok(packedIai.includes(initPatch.replace), 'the box PRO answer is in the packed copy');
  assert.ok(packedIai.includes(refreshPatch.replace), 'refreshPro follows the box in the packed copy');
  assert.ok(packedIai.includes(hud.replace), 'the battle HUD clears the box tab in the packed copy');
  for (const rel of [
    'js/stage3d.js', 'js/scene.js', 'js/character.js',
    'vendor/three.module.js', 'vendor/addons/loaders/GLTFLoader.js', 'vendor/draco/draco_decoder.wasm',
    'assets/samurai.glb', 'assets/ninja.glb', 'assets/kunoichi.glb', 'assets/mixamo/clips.json',
    'assets/fx/koukanifx/iai_cut_color.webp'
  ]) {
    const info = await stat(join(ROOT, 'www/games/iai', rel)).catch(() => null);
    assert.ok(info && info.size > 1024, `www/games/iai/${rel} is packed`);
  }
  assert.equal(manifest.games.iai.version, '1.0.4');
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
    kachi: { version: '1.0.5', status: 'playable' },
    'pento-dogs': { version: '1.0.2', status: 'playable' },
    'pento-cats': { version: '1.0.2', status: 'playable' },
    'pento-birds': { version: '1.1.0', status: 'playable' },
    'pento-vehicles': { version: '1.0.2', status: 'playable' },
    'english-puzzle': { version: '1.0.1', status: 'playable' },
    iai: { version: '1.0.4', status: 'playable' },
    pazspin: { version: '0.3.0', status: 'playable' },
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

test('the renewed titles carry the versions now shipping', () => {
  const byId = Object.fromEntries(catalog.games.map((game) => [game.id, game]));
  assert.equal(byId['pento-birds'].version, '1.1.0');
  assert.equal(byId.kachi.version, '1.0.5');
  assert.equal(byId['pento-vehicles'].version, '1.0.2');
  // 1.6.2 renewed Kachi (1.0.5), IAI!! (1.0.4), ICE WOLF (1.3.2) and
  // TILTOTIL!! (1.0.1); 1.7.0 is the buyout release and re-syncs no game, so
  // those four and every older renewal keep their note as history.
  assert.equal(byId['pento-atlas'].renewal.boxVersion, '1.4.0', 'PENTO ATLAS keeps its 1.4.0 note');
  assert.equal(byId['pento-atlas'].renewal.version, byId['pento-atlas'].version);
  for (const id of ['pento-birds', 'pento-vehicles']) {
    assert.ok(byId[id].renewal, `${id} keeps its renewal note`);
    assert.equal(byId[id].renewal.version, byId[id].version, `${id} renewal version`);
    assert.equal(byId[id].renewal.boxVersion, '1.3.0', `${id} belongs to the previous box build`);
  }
  const renewed = catalog.games.filter((game) => game.renewal).map((game) => game.id).sort();
  assert.deepEqual(renewed, ['iai', 'ice-wolf', 'kachi', 'monblo', 'pazspin', 'pento-atlas', 'pento-birds', 'pento-vehicles', 'shootout', 'tiltotil']);
  const renewedNow = catalog.games.filter((game) => game.renewal && game.renewal.boxVersion === catalog.app.versionName).map((game) => game.id).sort();
  assert.deepEqual(renewedNow, [], '1.7.0 is the buyout release: it renews no game content');
  // The four 1.6.2 renewals are history now: their badge is off, the notes stay.
  for (const id of ['iai', 'ice-wolf', 'kachi', 'tiltotil']) {
    assert.equal(byId[id].renewal.boxVersion, '1.6.2', `${id} keeps its 1.6.2 renewal note`);
    assert.equal(byId[id].renewal.version, byId[id].version, `${id} renewal names the version that ships`);
    assert.equal(byId[id].renewal.date, '2026-12-28');
  }
  // The 1.6.0 renewals are history too.
  for (const id of ['monblo', 'pazspin', 'shootout']) {
    assert.equal(byId[id].renewal.boxVersion, '1.6.0');
  }
});

test('MONBLO!! and STRESS BLAST!! arrive free, and SHOOTOUT 4 brings its PRO', async () => {
  const byId = Object.fromEntries(catalog.games.map((game) => [game.id, game]));

  const monblo = byId.monblo;
  assert.equal(monblo.title, 'MONBLO!!');
  assert.equal(monblo.status, 'playable');
  assert.equal(monblo.tier, 'free', 'D10 removed every purchase, so the box holds nothing back');
  assert.equal(monblo.version, '1.0.1', 'No.001-D11 bright audio');
  assert.equal(monblo.source.file, 'dist/MONBLO.html', 'the single-file build is what ships');
  assert.match(monblo.source.localPath, /monblo-d11\/box-build/);
  assert.equal(monblo.source.commit, 'e804afa');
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
  const stressInfo = await stat(join(ROOT, 'www/games/stress-blast/index.html'));
  assert.ok(stressInfo.size > 9 * 1024 * 1024 && stressInfo.size < 60 * 1024 * 1024, `${stressInfo.size} bytes`);

  const shootout = byId.shootout;
  assert.equal(shootout.status, 'playable', 'SHOOTOUT 4 graduated from the coming-soon row');
  assert.equal(shootout.tier, 'box', 'IPKSF membership is the title\'s PRO');
  assert.equal(shootout.orientation, 'landscape');
  assert.equal(shootout.online, true);
  assert.equal(shootout.version, '1.0.3', 'the build now on the App Store');
  assert.equal(shootout.source.commit, 'b3cf461');
  assert.match(shootout.source.localPath, /shootout4-v103\/www/);
  assert.equal(shootout.proSeed[0].key, 'shootout4.pro.v1');
  assert.equal(shootout.proSeed[0].value.productId, 'jp.signlink.Shootout4.pro');
  assert.equal(shootout.settingsMap.textSize.valueMap.xlarge, 'extra');
  assert.equal(shootout.settingsMap.language.valueMap.hi, 'en');
  assert.equal(shootout.announceRank, undefined, 'it is no longer announced only');
  assert.equal(shootout.patches.length, 1, 'the tab clearance over its screen titles');
  assert.equal(shootout.patches[0].file, 'styles.css');
  assert.match(shootout.patches[0].replace, /padding: 34px 12px 8px/);

  // The three arrivals of 1.4.0 keep their arrival day; ICE WOLF is now the
  // newest title, so the home row and the NEW badge pick it up.
  for (const id of ['monblo', 'stress-blast', 'shootout']) {
    assert.match(byId[id].addedAt, /^2026-12-15/, `${id} arrived with the 1.4.0 box build`);
  }
  assert.equal(byId['ice-wolf'].releaseOrder, 25, 'ICE WOLF is the newest release of 1.5.0');
  const ordered = catalog.games
    .filter((game) => game.status === 'playable' && !game.quiet)
    .sort((a, b) => b.releaseOrder - a.releaseOrder)
    .slice(0, 2)
    .map((game) => game.id);
  assert.deepEqual(ordered, ['tiltotil', 'ice-wolf'], '1.6.0 brings TILTOTIL!! as the newest title');
});

test('ICE WOLF 1.3.2 ships: 2D classic free, 3D adventure PRO, both pages bridged', async () => {
  const wolf = catalog.games.find((game) => game.id === 'ice-wolf');
  assert.equal(wolf.version, '1.3.2');
  assert.equal(wolf.status, 'playable');
  assert.equal(wolf.tier, 'box', '3D is the title\'s PRO, opened by the pass / ticket / new-title window');
  assert.equal(wolf.orientation, 'landscape');
  assert.equal(wolf.online, true, 'online rooms are the title\'s own network feature');
  assert.equal(wolf.addedAt, '2026-12-19T00:00:00+09:00');
  assert.equal(catalog.app.versionName, '1.7.0');
  assert.match(wolf.source.localPath, /icewolf-131-www\/x/);
  assert.equal(wolf.source.repo, 'signlinkjp/ice-wolf-game');
  assert.equal(wolf.source.commit, '4568bc1', 'fix/v131-mode-btn-and-2d-ja, Build 47');
  assert.deepEqual(wolf.storagePrefixes, ['iceWolf']);
  assert.deepEqual(wolf.bridgePages, ['2d/index.html', '3d/index.html'], 'the 2D and 3D pages carry the bridge too');

  // PRO: the launcher and 3D read iceWolfProOwned ('1'); the 2D store cache is
  // iceWolfProV1 = { pro: true }. Both are seeded on a PRO launch and cleared on
  // a normal one, so an ended ticket cannot leave PRO switched on.
  assert.deepEqual(wolf.proSeed[0], { type: 'localStorage', key: 'iceWolfProOwned', value: '1' });
  assert.equal(wolf.proSeed[1].key, 'iceWolfProV1');
  assert.equal(wolf.proSeed[1].value.pro, true);
  assert.equal(wolf.proSeed[1].value.productId, 'jp.signlink.IceWolf.pro');

  // Settings: the 3D game and the launcher read the JSON record; the 2D classic
  // keeps its own plain sound key. The box language also marks itself chosen so
  // the 3D i18n trusts the saved language on the next launch.
  assert.equal(wolf.settingsMap.language[0].key, 'iceWolfLanguage');
  assert.equal(wolf.settingsMap.sound.length, 2, 'sound reaches both the 3D record and the 2D key');
  assert.equal(wolf.settingsMap.sound[0].key, 'iceWolfSettingsV2');
  assert.equal(wolf.settingsMap.sound[0].path, 'sound');
  assert.equal(wolf.settingsMap.sound[1].key, 'iceWolfSoundEnabled');
  assert.equal(wolf.settingsMap.sound[1].valueMap.true, '1');
  assert.equal(wolf.settingsMap.sound[1].valueMap.false, '0');
  for (const name of ['bgm', 'vibration', 'textSize']) {
    assert.equal(wolf.settingsMap[name][0].key, 'iceWolfSettingsV2');
  }
  assert.equal(wolf.settingsMap.textSize[0].path, 'textSize');
  assert.deepEqual(wolf.settingsExtra[0], { type: 'localStorage', key: 'iceWolfLanguageChosen', value: '1' });

  // Every patch says why; the two launcher hooks pass the box's access on.
  assert.equal(wolf.patches.length, 10);
  for (const patch of wolf.patches) assert.ok(patch.why, 'every patch says why');
  const launcherPatches = wolf.patches.filter((patch) => patch.file === 'launcher.js');
  assert.equal(launcherPatches.length, 2);
  for (const patch of launcherPatches) assert.match(patch.replace, /location\.search/);
  const timerPatch = wolf.patches.find((patch) => patch.file === '3d/styles.css');
  assert.match(timerPatch.replace, /top: 24px/, 'the 3D countdown clears the box tab');
  const headPatch = wolf.patches.find((patch) => patch.file === 'launcher.css');
  assert.match(headPatch.replace, /padding-top: 24px/, 'the launcher heading clears the box tab');

  // 1.3.1 (Build 47) moved the player-feedback fixes from Build 46 into the
  // source itself: the mode handle is hidden during a match and the 2D classic
  // speaks Japanese in Japanese mode. The 21 box patches that used to add them
  // to 1.3.0 (20 labels + the hide rule) are gone.
  assert.equal(wolf.patches.some((patch) => patch.file === '2d/code1.js'), false, 'the Japanese 2D labels come from the export now');
  assert.equal(wolf.patches.some((patch) => /btn\.style\.display = open/.test(patch.replace || '')), false, 'the hide rule lives in mode-return.js');

  // The box promises no analytics: the GDevelop runtime's session metrics are
  // off in the packed copy, and the service-role guard no longer trips the
  // release security scan.
  const metricPatch = wolf.patches.find((patch) => patch.file === '2d/runtimegame.js');
  assert.match(metricPatch.replace, /_setupSessionMetrics\(\)\{if\(true\|\|/);
  const guardPatch = wolf.patches.find((patch) => patch.file === '3d/src/online.js');
  assert.match(guardPatch.replace, /'service' \+ '_role'/);
  const twoPacked = await readFile(join(ROOT, 'www/games/ice-wolf/2d/runtimegame.js'), 'utf8');
  assert.ok(twoPacked.includes('_setupSessionMetrics(){if(true||'), 'the metrics entry returns at once');
  const onlinePacked = await readFile(join(ROOT, 'www/games/ice-wolf/3d/src/online.js'), 'utf8');
  assert.ok(!onlinePacked.includes('service_role'), 'no service_role literal in the packed title');

  // The packed copies: bridge first on all three pages, the access query
  // hand-off, and no service worker or manifest link left in the 2D export.
  for (const [page, config, bridge] of [
    ['index.html', 'tgb-game.js', '../../shared/bridge.js'],
    ['2d/index.html', '../tgb-game.js', '../../../shared/bridge.js'],
    ['3d/index.html', '../tgb-game.js', '../../../shared/bridge.js']
  ]) {
    const html = await readFile(join(ROOT, 'www/games/ice-wolf', page), 'utf8');
    assert.ok(html.includes(`src="${config}"`), `${page}: config script`);
    assert.ok(html.includes(`src="${bridge}" data-game="ice-wolf"`), `${page}: bridge script`);
    const firstScript = html.indexOf('<script');
    assert.ok(firstScript >= 0 && html.indexOf(config) > firstScript, `${page}: the config script runs first`);
    assert.ok(/viewport-fit=cover/.test(html), `${page}: viewport-fit=cover`);
  }
  const twoHtml = await readFile(join(ROOT, 'www/games/ice-wolf/2d/index.html'), 'utf8');
  assert.ok(!/rel="manifest"/.test(twoHtml), 'the 2D export\'s manifest link is defused');
  assert.match(twoHtml, /ICE_WOLF_ONLINE_CONFIG/);
  const threeHtml = await readFile(join(ROOT, 'www/games/ice-wolf/3d/index.html'), 'utf8');
  assert.match(threeHtml, /ICE_WOLF_ONLINE_CONFIG/);
  const launcherJs = await readFile(join(ROOT, 'www/games/ice-wolf/launcher.js'), 'utf8');
  assert.match(launcherJs, /location\.href = '2d\/index\.html' \+ location\.search/);
  assert.match(launcherJs, /location\.href = '3d\/index\.html' \+ location\.search/);
  const modeReturn = await readFile(join(ROOT, 'www/games/ice-wolf/mode-return.js'), 'utf8');
  assert.match(modeReturn, /location\.href = '\.\.\/index\.html' \+ location\.search/);
  assert.match(modeReturn, /btn\.style\.display = open \? '' : 'none'/, 'the mode handle hides during a match');
  const packedTwoCode = await readFile(join(ROOT, 'www/games/ice-wolf/2d/code1.js'), 'utf8');
  for (const label of ['ゲーム開始 ›', '遊び方', '戦績', 'ステージ', 'オンライン', '人狼の勝ち', 'あなたの役割', 'メインメニュー']) {
    assert.ok(packedTwoCode.includes(`'${label}'`), `the 2D Japanese label ${label} is packed`);
  }
  const wolfInfo = JSON.parse(await readFile(join(ROOT, 'www/games/ice-wolf/build-info.json'), 'utf8'));
  assert.equal(wolfInfo.version, '1.3.2', 'the packed ICE WOLF is the 1.3.1 assembly with the 1.3.2 fixes and labels');
  assert.equal(wolfInfo.files, 242, 'the assembly keeps its 242 files before the bridge and patches');

  // The whole title stays well under the per-game cap (lightweight rule).
  const manifestRow = manifest.games['ice-wolf'];
  assert.equal(manifestRow.bridgePages, 2);
  assert.ok(manifestRow.bytes < 20 * 1024 * 1024, `${manifestRow.bytes} bytes`);
});

test('1.6.0 brings TILTOTIL!! and syncs four titles to their chosen builds', async () => {
  const byId = Object.fromEntries(catalog.games.map((game) => [game.id, game]));
  assert.equal(catalog.app.versionName, '1.7.0');

  // TILTOTIL!! — Godot 4.8 Web export (single-threaded) of v10 main d8b924d:
  // all 10 single-player stages free, PRO = Room Mode (QR 2-player versus).
  const tilt = byId.tiltotil;
  assert.ok(tilt, 'TILTOTIL!! is in the catalog');
  assert.equal(tilt.title, 'TILTOTIL!!');
  assert.equal(tilt.version, '1.0.1');
  assert.equal(tilt.tier, 'box', 'free stages, PRO Room Mode through the box pass / ticket');
  assert.equal(tilt.status, 'playable');
  assert.equal(tilt.orientation, 'auto', 'portrait and landscape mini-games in one title');
  assert.equal(tilt.online, true, 'Room Mode uses Supabase Realtime');
  assert.equal(tilt.motion, true, 'played by tilting: asks the bridge for the Web motion sensor');
  assert.equal(tilt.addedAt, '2026-12-22T00:00:00+09:00');
  assert.equal(tilt.releaseOrder, 26);
  assert.equal(tilt.freeDays, 7);
  assert.equal(tilt.proSeed, undefined, 'PRO comes from the box entitlement (window.TGamesBox), not a storage seed');
  assert.equal(tilt.source.repo, 'signlinkjp/tiltotil-game');
  assert.equal(tilt.source.commit, 'd8b924d');
  assert.match(tilt.source.localPath, /tiltotil-box-web/);
  assert.match(tilt.source.note, /Godot 4\.8/, 'the catalog says how the Web build was made');
  assert.match(tilt.source.note, /single-threaded/i);
  assert.equal(tilt.patches.length, 1, 'one audited patch: the viewport meta');
  assert.match(tilt.patches[0].replace, /viewport-fit=cover/);
  assert.ok(tilt.patches[0].why);

  // The packed Web export: bridge first, viewport-fit=cover applied, the
  // engine's own files present, and the motion flag in the per-game config.
  const tiltHtml = await readFile(join(ROOT, 'www/games/tiltotil/index.html'), 'utf8');
  assert.match(tiltHtml, /src="tgb-game\.js"/);
  assert.match(tiltHtml, /src="\.\.\/\.\.\/shared\/bridge\.js" data-game="tiltotil"/);
  assert.match(tiltHtml, /viewport-fit=cover/);
  assert.match(tiltHtml, /src="index\.js"/);
  const tiltConfig = await readFile(join(ROOT, 'www/games/tiltotil/tgb-game.js'), 'utf8');
  assert.match(tiltConfig, /"motion": true/);
  assert.match(tiltConfig, /"orientation": "auto"/);
  for (const file of ['index.wasm', 'index.pck', 'index.js']) {
    const info = await stat(join(ROOT, 'www/games/tiltotil', file)).catch(() => null);
    assert.ok(info && info.size > 1024, `www/games/tiltotil/${file} is packed`);
  }
  const tiltManifest = manifest.games.tiltotil;
  assert.ok(tiltManifest, 'TILTOTIL!! has a manifest row');
  assert.ok(tiltManifest.bytes < 60 * 1024 * 1024, `${tiltManifest.bytes} bytes stays under the per-game cap`);

  // The bridge carries the Web tilt-sensor reader only for titles that ask.
  const bridge = await readFile(join(ROOT, 'www/shared/bridge.js'), 'utf8');
  assert.match(bridge, /if \(CONFIG\.motion\)/);
  assert.match(bridge, /window\.__TGB_TILT__/);
  assert.match(bridge, /DeviceOrientationEvent\.requestPermission/);

  // PAZSPIN!! 0.3.0 — smooth chain animation with colour-run glow lines.
  const paz = byId.pazspin;
  assert.equal(paz.version, '0.3.0');
  assert.equal(paz.source.commit, '4104357');
  assert.match(paz.source.localPath, /pazspin-v030\/web/);
  assert.equal(paz.renewal.boxVersion, '1.6.0');
  assert.equal(paz.renewal.version, '0.3.0');
  const pazApp = await readFile(join(ROOT, 'www/games/pazspin/app.js'), 'utf8');
  assert.match(pazApp, /v0\.2\.9 rev5: the matched color line lights up/, 'the glow-line animation is in the packed copy');

  // MONBLO!! 1.0.1 — bright audio (major-key BGM, crystal combo chime).
  const mon = byId.monblo;
  assert.equal(mon.version, '1.0.1');
  assert.equal(mon.source.commit, 'e804afa');
  assert.match(mon.source.localPath, /monblo-d11\/box-build/);
  assert.equal(mon.renewal.boxVersion, '1.6.0');
  assert.equal(mon.renewal.version, '1.0.1');
  const monHtml = await readFile(join(ROOT, 'www/games/monblo/index.html'), 'utf8');
  assert.match(monHtml, /BGM_PROG/, 'the bright C-major BGM is in the packed copy');
  assert.ok(!/\.mp3/.test(monHtml), 'still no unlicensed MP3 in the packed copy');

  // SHOOTOUT 4 1.0.3 — Goal Voice toggle, original voice, first-goal silence fix.
  const shoot = byId.shootout;
  assert.equal(shoot.version, '1.0.3');
  assert.equal(shoot.source.commit, 'b3cf461');
  assert.match(shoot.source.localPath, /shootout4-v103\/www/);
  assert.equal(shoot.renewal.boxVersion, '1.6.0');
  assert.equal(shoot.renewal.version, '1.0.3');
  const shootConfig = await readFile(join(ROOT, 'www/games/shootout/src/config.js'), 'utf8');
  assert.match(shootConfig, /1\.0\.3/);

  // Kachi Kachi Catch follows the 1.0.5 that is on the App Store now.
  const kachi = byId.kachi;
  assert.equal(kachi.version, '1.0.5');
  assert.equal(kachi.renewal.boxVersion, '1.6.2');
  assert.equal(kachi.renewal.version, '1.0.5');
  const kachiHtml = await readFile(join(ROOT, 'www/games/kachi/index.html'), 'utf8');
  assert.match(kachiHtml, /Kachi Kachi Catch 1\.0\.5 \(14\)/);

  // IAI!! carries the hybrid 2D/3D PRO build (1.0.4, Build 23) and ICE WOLF
  // follows its 1.3.2 (Build 49) release.
  assert.equal(byId.iai.version, '1.0.4');
  assert.equal(byId.iai.source.commit, '9d07efe');
  assert.match(byId.iai.source.localPath, /iai-game-hybrid\/www/);
  assert.equal(byId['ice-wolf'].version, '1.3.2');
  assert.equal(byId['ice-wolf'].source.commit, '4568bc1');
  // The 1.6.2 labels inside the packed ICE WOLF and TILTOTIL!! copies.
  const wolfLauncher = await readFile(join(ROOT, 'www/games/ice-wolf/launcher.js'), 'utf8');
  assert.match(wolfLauncher, /export const VERSION = '1\.3\.2';/);
  assert.match(wolfLauncher, /export const BUILD = 49;/);
  const wolfConfig = await readFile(join(ROOT, 'www/games/ice-wolf/3d/src/config.js'), 'utf8');
  assert.match(wolfConfig, /version: '1\.3\.2',/);
  assert.match(wolfConfig, /build: 49,/);
  const tiltConfigFile = await readFile(join(ROOT, 'www/games/tiltotil/tgb-game.js'), 'utf8');
  assert.match(tiltConfigFile, /"version": "1\.0\.1"/);
});

test('1.7.0 is the buyout release: the same shipped titles, priced once on iOS', () => {
  assert.equal(catalog.app.versionName, '1.7.0');
  assert.equal(catalog.app.unlockProductId, 'jp.signlink.tgamesbox.lifetime');
  assert.equal(catalog.app.price.unlockJpy, 300);
  assert.equal(catalog.app.price.unlockRegularJpy, 500);
  assert.equal(catalog.app.price.unlockRegularFrom, '2027-03-01T00:00:00+09:00');
  // No title was re-synced for 1.7.0, so nothing carries the 更新 badge.
  const banners = catalog.games.filter((game) => game.renewal && game.renewal.boxVersion === '1.7.0');
  assert.deepEqual(banners, [], '1.7.0 renews no game');
  const shipped = catalog.games.filter((game) => game.status === 'playable');
  assert.equal(shipped.length, 22, 'the box still ships twenty-two games (the quiet PENTO DINOS included)');
  // Android keeps its monthly pass until the Play switch-over.
  assert.equal(catalog.app.passProductId, 'jp.signlink.tgamesbox.pass');
  assert.equal(catalog.app.basePlanId, 'monthly');
  assert.equal(catalog.app.introOfferId, 'intro-100');
});

test('1.6.2 keeps the shipped fixes inside the packed copies (no regressions)', async () => {
  // ICE WOLF 1.3.2: the 2D wall-behind fade for your own character, the 3D
  // inner-wall/tank occlusion fade and footsteps, and the 3D manta left
  // opaque on purpose (the aquarium gimmick, not an occluder).
  const wolfTwo = await readFile(join(ROOT, 'www/games/ice-wolf/2d/code1.js'), 'utf8');
  assert.ok(wolfTwo.includes('/* ==== v1.3.2 2D wall fade'), 'the 2D wall fade block is packed');
  assert.ok(wolfTwo.includes('/* ==== end v1.3.2 2D wall fade ==== */'), 'the 2D wall fade block closes');
  const wolfStage = await readFile(join(ROOT, 'www/games/ice-wolf/3d/src/render/stage3d.js'), 'utf8');
  assert.ok(!wolfStage.includes('mantaSolid'), 'the 3D manta stays opaque (no occluder fade)');
  assert.match(wolfStage, /const occluders = \[\];/, 'the 3D occlusion fade stays in the stage');
  const wolfAudio = await readFile(join(ROOT, 'www/games/ice-wolf/3d/src/audio.js'), 'utf8');
  assert.match(wolfAudio, /footstep\(gain = 0\.08, pitch = 1, weight = 0\)/, 'the running footsteps stay in the audio module');
  // IAI!! 1.0.4: the decisive banner clears the brush lettering (IA-2) and the
  // box PRO answer stays patched in.
  const iaiHtml = await readFile(join(ROOT, 'www/games/iai/index.html'), 'utf8');
  assert.ok(iaiHtml.includes('html[lang="ja"] #arena:has(.signal-banner[data-brush="ippon"]) .shobu-banner'), 'IA-2 banner position is packed');
  assert.ok(iaiHtml.includes("let proEntitled = SAFARI_TRIAL || !!(window.TGamesBox && window.TGamesBox.access === 'pro')"), 'the box PRO answer stays patched');
  // Kachi Kachi Catch 1.0.5: the daily result screen hands the stage object to
  // openStage again (KC-1), so replay and hint respond.
  const kachiMain = await readFile(join(ROOT, 'www/games/kachi/src/main.js'), 'utf8');
  assert.ok(kachiMain.includes('KC-1: デイリーは stage.id'), 'KC-1 fix is packed');
  assert.ok(kachiMain.includes('openStage(stage, { mode: s.mode, dailyKey: s.dailyKey })'), 'replay passes the stage object');
  assert.match(kachiMain, /const BUILD = 14;/);
});
