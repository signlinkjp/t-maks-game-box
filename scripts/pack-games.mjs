#!/usr/bin/env node
/**
 * Packs game repositories into www/games/{id}/ — read-only on the sources.
 *
 *   node scripts/pack-games.mjs                      # every game marked playable
 *   node scripts/pack-games.mjs --game=ice-wolf      # one game (add --publish to flip it live)
 *   node scripts/pack-games.mjs --all                # every entry that has a source
 *   node scripts/pack-games.mjs --clean              # remove www/games and the manifest
 *
 * For each game:
 *   1. copies source.localPath (+ source.path) into www/games/{id}
 *   2. drops development, iOS and Android folders
 *   3. writes tgb-game.js (the entry's config for the bridge)
 *   4. inserts tgb-game.js + shared/bridge.js before the game's first script
 *   5. converts large referenced PNG/JPEG to WebP and rewrites the references
 *   6. removes app icons / splash art that nothing references
 *   7. records size + sha256 in www/build-manifest.json
 */
import { readFile, writeFile, mkdir, rm, readdir, stat, copyFile, rename } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { dirname, join, resolve, relative, extname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const run = promisify(execFile);
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WORKSPACE = resolve(ROOT, '..', '..');
const WWW = join(ROOT, 'www');
const GAMES_DIR = join(WWW, 'games');
const CATALOG_PATH = join(ROOT, 'catalog', 'catalog.json');

const TEXT_EXT = new Set(['.html', '.htm', '.css', '.js', '.mjs', '.json', '.svg', '.txt']);
const SKIP_DIRS = new Set(['node_modules', '.git', 'ios', 'android', 'test', 'tests', 'e2e', 'docs', 'tools', 'scripts', '.github', 'build-logs', 'Pods', '.gradle']);
const SKIP_FILES = /(^|\/)(readme|license|changelog|\.ds_store|\.gitignore|package(-lock)?\.json|capacitor\.config\.(json|ts)|codemagic\.yaml|manifest\.webmanifest|sw\.js|service-worker\.js)$/i;
const ICONISH = /(icon|appicon|app-icon|splash|launch|screenshot|store)[^/]*\.(png|jpe?g|webp)$/i;

const args = process.argv.slice(2);
const flag = (name) => args.some((a) => a === `--${name}`);
const value = (name) => {
  const hit = args.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : null;
};

const clean = flag('clean');
const only = value('game');
const packAll = flag('all');
const publish = flag('publish');

const catalog = JSON.parse(await readFile(CATALOG_PATH, 'utf8'));

if (clean) {
  await rm(GAMES_DIR, { recursive: true, force: true });
  await rm(join(WWW, 'build-manifest.json'), { force: true });
  console.log('pack: removed www/games and www/build-manifest.json');
  process.exit(0);
}

const selected = catalog.games.filter((game) => {
  if (only) return game.id === only;
  if (packAll) return Boolean(game.source && game.source.localPath);
  return game.status === 'playable';
});

if (!selected.length) {
  console.error(only ? `pack: no catalog entry "${only}"` : 'pack: nothing selected');
  process.exit(1);
}

/** Recursive copy with the development folders filtered out. */
async function copyTree(from, to) {
  await mkdir(to, { recursive: true });
  const entries = await readdir(from, { withFileTypes: true });
  let files = 0;
  for (const entry of entries) {
    const src = join(from, entry.name);
    const dst = join(to, entry.name);
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name) || entry.name.startsWith('.')) continue;
      files += await copyTree(src, dst);
    } else if (entry.isFile()) {
      if (SKIP_FILES.test(entry.name)) continue;
      if (entry.name.startsWith('.')) continue;
      await copyFile(src, dst);
      files += 1;
    }
  }
  return files;
}

async function listFiles(dir) {
  const out = [];
  async function walk(current) {
    for (const entry of await readdir(current, { withFileTypes: true })) {
      const full = join(current, entry.name);
      if (entry.isDirectory()) await walk(full);
      else out.push(full);
    }
  }
  await walk(dir);
  return out;
}

const IMAGE_REF = /(["'(=\s])((?:\.{0,2}\/)?[\w./@%+-]+)\.(png|jpe?g)(?=["')\s?#])/gi;

/** Finds image references in the game's text files. */
function findImageRefs(text) {
  const refs = new Set();
  let match;
  IMAGE_REF.lastIndex = 0;
  while ((match = IMAGE_REF.exec(text))) {
    refs.add(`${match[2]}.${match[3]}`);
  }
  return refs;
}

async function convertImages(dir, log) {
  const files = await listFiles(dir);
  const textFiles = files.filter((f) => TEXT_EXT.has(extname(f).toLowerCase()));
  const texts = new Map();
  for (const file of textFiles) texts.set(file, await readFile(file, 'utf8'));

  const referenced = new Map(); // absolute path -> times referenced
  for (const [, text] of texts) {
    for (const ref of findImageRefs(text)) {
      let clean = ref.replace(/^\.\//, '');
      if (clean.startsWith('/')) clean = clean.slice(1);
      const abs = resolve(dir, clean);
      if (!abs.startsWith(dir)) continue;
      referenced.set(abs, (referenced.get(abs) || 0) + 1);
    }
  }

  const conversions = [];
  for (const [abs, count] of referenced) {
    if (!existsSync(abs)) continue;
    if (!/\.(png|jpe?g)$/i.test(abs)) continue;
    const info = await stat(abs);
    if (info.size < 80 * 1024) continue; // small art is not worth a rewrite
    conversions.push({ abs, count, size: info.size });
  }

  if (!conversions.length) return { converted: 0, saved: 0 };

  // One Python process for the whole batch (Pillow is available in this image;
  // sharp is not). It writes .webp next to each source.
  const payload = JSON.stringify(conversions.map((c) => c.abs));
  const script = `
import json, sys
from PIL import Image
paths = json.loads(sys.argv[1])
out = []
for p in paths:
    try:
        with Image.open(p) as img:
            if img.mode not in ("RGB", "RGBA"):
                img = img.convert("RGBA")
            img.save(p.rsplit(".", 1)[0] + ".webp", "WEBP", quality=84, method=6)
        out.append(p)
    except Exception as e:
        print("skip", p, e, file=sys.stderr)
print(json.dumps(out))
`;
  const { stdout } = await run('python3', ['-c', script, payload], { maxBuffer: 16 * 1024 * 1024 });
  const done = new Set(JSON.parse(stdout.trim() || '[]'));

  let converted = 0;
  let saved = 0;
  for (const file of done) {
    const before = (await stat(file)).size;
    const after = (await stat(file.replace(/\.(png|jpe?g)$/i, '.webp'))).size;
    if (after >= before) {
      await rm(file.replace(/\.(png|jpe?g)$/i, '.webp'));
      continue;
    }
    saved += before - after;
    converted += 1;
    await rm(file);
  }

  if (converted) {
    for (const [file, text] of texts) {
      let next = text;
      for (const file2 of done) {
        const rel = relative(dir, file2).split('\\').join('/');
        const webp = rel.replace(/\.(png|jpe?g)$/i, '.webp');
        if (next.includes(rel)) {
          next = next.split(rel).join(webp);
          next = next.split(basename(rel)).join(basename(webp));
        }
      }
      if (next !== text) await writeFile(file, next);
    }
  }
  log(`  images: ${converted} converted, ${(saved / 1024 / 1024).toFixed(2)} MB saved`);
  return { converted, saved };
}

/** Removes store icons and splash files that no file refers to any more. */
async function pruneStoreArt(dir, log) {
  const files = await listFiles(dir);
  const textFiles = files.filter((f) => TEXT_EXT.has(extname(f).toLowerCase()));
  const haystack = (await Promise.all(textFiles.map((f) => readFile(f, 'utf8')))).join('\n');
  let removed = 0;
  let freed = 0;
  for (const file of files) {
    const rel = relative(dir, file).split('\\').join('/');
    if (!ICONISH.test(rel)) continue;
    if (haystack.includes(rel) || haystack.includes(basename(rel))) continue;
    const info = await stat(file);
    removed += 1;
    freed += info.size;
    await rm(file);
  }
  if (removed) log(`  store art: ${removed} unused files removed (${(freed / 1024).toFixed(0)} KB)`);
  return removed;
}

/**
 * The box is a native app: a web app manifest and a service worker only make
 * sense for the game's own website, and inside the WebView a service worker
 * would keep serving the old assets after an app update. Both are dropped from
 * the packed copy; the source repository keeps them for its web build.
 * `sw.js` itself is already skipped by the copy filter, so a registration that
 * survives would just 404.
 */
async function defusePwa(dir, log) {
  const files = (await listFiles(dir)).filter((f) => TEXT_EXT.has(extname(f).toLowerCase()));
  let manifests = 0;
  let workers = 0;
  for (const file of files) {
    const before = await readFile(file, 'utf8');
    let text = before;
    text = text.replace(/<link\b[^>]*\brel\s*=\s*["']manifest["'][^>]*>\s*/gi, () => {
      manifests += 1;
      return '';
    });
    const registrations = text.match(/navigator\s*\.\s*serviceWorker\s*\.\s*register\s*\(/g);
    if (registrations) {
      workers += registrations.length;
      // Promise.resolve() keeps any trailing .catch()/then() chain harmless.
      text = text.replace(/navigator\s*\.\s*serviceWorker\s*\.\s*register\s*\(/g, 'Promise.resolve(');
    }
    if (text !== before) await writeFile(file, text);
  }
  if (manifests || workers) log(`  pwa: ${manifests} manifest link(s) removed, ${workers} service worker registration(s) defused`);
  return { manifests, workers };
}

/**
 * Adds the bridge as the first script of one page. `depth` is how many folders
 * the page sits below games/{id}/: 0 for the entry, 1 for a page such as
 * 2d/index.html. A game with more than one screen (ICE WOLF: the mode
 * launcher at the root, the 2D and 3D games under 2d/ and 3d/) lists those
 * pages in `bridgePages` so every screen gets the same box tab, settings and
 * PRO answers, with the script paths that match its folder.
 */
async function injectBridgePage(dir, game, relative, depth) {
  const page = join(dir, relative);
  if (!existsSync(page)) throw new Error(`${game.id}: bridge page ${relative} not found`);
  let html = await readFile(page, 'utf8');
  if (html.includes('shared/bridge.js')) return false;
  const tags = [
    `<script src="${'../'.repeat(depth)}tgb-game.js"></script>`,
    `<script src="${'../'.repeat(depth + 2)}shared/bridge.js" data-game="${game.id}"></script>`
  ].join('\n');
  if (/<head[^>]*>/i.test(html)) {
    html = html.replace(/<head([^>]*)>/i, (m) => `${m}\n${tags}`);
  } else {
    html = `${tags}\n${html}`;
  }
  await writeFile(page, html);
  return true;
}

/** Adds the bridge as the first script of the document (and any bridge pages). */
async function injectBridge(dir, game) {
  const entryRel = game.entry || 'index.html';
  if (!existsSync(join(dir, entryRel))) throw new Error(`${game.id}: entry ${entryRel} not found`);
  const injected = await injectBridgePage(dir, game, entryRel, 0);
  let extra = 0;
  for (const relative of game.bridgePages || []) {
    if (await injectBridgePage(dir, game, relative, relative.split('/').length - 1)) extra += 1;
  }
  if (extra) console.log(`  bridge: also injected into ${extra} page(s)`);
  return injected;
}

async function gameConfig(game) {
  return {
    id: game.id,
    title: game.title,
    version: game.version,
    orientation: game.orientation || 'portrait',
    tier: game.tier,
    online: Boolean(game.online),
    // Titles played by tilting ask the bridge for the Web motion sensor.
    motion: Boolean(game.motion),
    storagePrefixes: game.storagePrefixes || [],
    proSeed: game.proSeed || [],
    settingsMap: game.settingsMap || {},
    // Values the game's own save format needs before the box settings make
    // sense (NIN×2 only honours a text size when its format version is 2).
    settingsExtra: game.settingsExtra || [],
    app: { storeUrl: catalog.app.storeUrl, id: catalog.app.id }
  };
}

/**
 * Build-time text patches, applied only to the packed copy (never to the source
 * repository). Used where a game ships a development-preview build that needs
 * to be handed to the box as a finished product; every patch is listed in the
 * catalog so the change is auditable, and a patch that no longer matches stops
 * the build instead of drifting silently.
 *
 * A patch changes the entry document unless it names its own `file` (a path
 * inside the packed folder, e.g. "native.js"), which is how a game whose PRO
 * flag lives in its own script can still follow the box's access.
 */
async function applyPatches(dir, game, log) {
  const patches = game.patches || [];
  if (!patches.length) return 0;
  const byFile = new Map();
  for (const patch of patches) {
    const name = patch.file || game.entry || 'index.html';
    if (!byFile.has(name)) byFile.set(name, []);
    byFile.get(name).push(patch);
  }
  let applied = 0;
  for (const [name, list] of byFile) {
    const path = join(dir, name);
    if (!existsSync(path)) throw new Error(`${game.id}: patch file not found: ${name}`);
    let text = await readFile(path, 'utf8');
    for (const patch of list) {
      if (patch.regex) {
        const regex = new RegExp(patch.regex, patch.flags || 'g');
        const before = text;
        text = text.replace(regex, patch.replace ?? '');
        if (text === before) throw new Error(`${game.id}: patch did not match in ${name}: ${patch.regex.slice(0, 70)}`);
        applied += 1;
      } else {
        if (!text.includes(patch.find)) throw new Error(`${game.id}: patch did not match in ${name}: ${String(patch.find).slice(0, 70)}`);
        text = text.split(patch.find).join(patch.replace ?? '');
        applied += 1;
      }
    }
    await writeFile(path, text);
  }
  log(`  patches: ${applied} applied to the packed copy`);
  return applied;
}

async function packGame(game) {
  if (!game.source || !game.source.localPath) throw new Error(`${game.id}: no source.localPath`);
  // source.localPath is the exact folder (it already includes source.path when
  // the repo keeps its web root in a subfolder), so nothing else is appended.
  const sourceDir = resolve(WORKSPACE, game.source.localPath);
  const target = join(GAMES_DIR, game.id);
  // A CI checkout (and any fresh clone) has no work/ folder: the packed copy
  // committed under www/games/{id} is what those builds ship. Keep it instead
  // of failing, and leave the build-manifest row alone so `check` still proves
  // the committed output. An explicit --game/--all run always insists on the
  // source, so an old copy can never pass itself off as a fresh pack.
  if (!existsSync(sourceDir)) {
    if (!only && !packAll && existsSync(join(target, game.entry || 'index.html'))) {
      return { kept: true, path: game.source.localPath };
    }
    throw new Error(`${game.id}: source not found at ${sourceDir}`);
  }

  await rm(target, { recursive: true, force: true });
  await mkdir(target, { recursive: true });

  // A single-file game (PENTO ATLAS ships as one self-contained HTML) is copied
  // straight to its entry name.
  if (game.source.file) {
    const single = join(sourceDir, game.source.file);
    if (!existsSync(single)) throw new Error(`${game.id}: source file not found at ${single}`);
    await copyFile(single, join(target, game.entry || 'index.html'));
  } else {
    await copyTree(sourceDir, target);
  }
  const copied = (await listFiles(target)).length;

  const log = (line) => console.log(line);
  // A case-insensitive checkout (the macOS runner) cannot hold two files whose
  // names differ only by case, so a game that ships A.json and a.json loses one
  // of each pair before the pack even starts. The catalog lists the pairs under
  // `renames`; the packed copy gives the lower-case ones a distinct name and a
  // catalog patch points the game's own reference at it.
  for (const [from, to] of Object.entries(game.renames || {})) {
    const srcPath = join(target, from);
    if (!existsSync(srcPath)) throw new Error(`${game.id}: rename source not found: ${from}`);
    await rename(srcPath, join(target, to));
    log(`  renamed ${from} → ${to}`);
  }
  const patches = await applyPatches(target, game, log);
  const config = await gameConfig(game);
  await writeFile(join(target, 'tgb-game.js'), `/* generated by scripts/pack-games.mjs */\nwindow.__TGB_GAME__ = ${JSON.stringify(config, null, 2)};\n`);
  const injected = await injectBridge(target, game);
  const pwa = await defusePwa(target, log);
  const images = await convertImages(target, log);
  const pruned = await pruneStoreArt(target, log);

  const files = await listFiles(target);
  let bytes = 0;
  const hash = createHash('sha256');
  for (const file of files.sort()) {
    const info = await stat(file);
    bytes += info.size;
    hash.update(relative(target, file));
    hash.update(await readFile(file));
  }

  return {
    id: game.id,
    title: game.title,
    version: game.version,
    tier: game.tier,
    status: game.status,
    orientation: game.orientation,
    online: Boolean(game.online),
    files: files.length,
    copied,
    bridgeInserted: injected,
    pwaDefused: pwa,
    bytes,
    webpConverted: images.converted,
    storeArtRemoved: pruned,
    bridgePages: (game.bridgePages || []).length,
    patchesApplied: patches,
    sha256: hash.digest('hex').slice(0, 16),
    builtAt: new Date().toISOString()
  };
}

await mkdir(GAMES_DIR, { recursive: true });

const results = [];
const kept = [];
for (const game of selected) {
  process.stdout.write(`pack: ${game.id} … `);
  try {
    const result = await packGame(game);
    if (result && result.kept) {
      kept.push(game.id);
      console.log(`kept the committed pack (no source at ${result.path} in this checkout)`);
      continue;
    }
    results.push(result);
    console.log(`${(result.bytes / 1024 / 1024).toFixed(2)} MB, ${result.files} files, sha ${result.sha256}`);
  } catch (error) {
    console.log('FAILED');
    console.error(`  ${error.message}`);
    process.exitCode = 1;
  }
}

if (publish && only) {
  const game = catalog.games.find((g) => g.id === only);
  game.status = 'playable';
  await writeFile(CATALOG_PATH, `${JSON.stringify(catalog, null, 2)}\n`);
  console.log(`catalog: ${only} is now playable`);
}

// The lobby reads a public copy of the catalog: no repo paths, no PRO seeds
// (those are baked into each game's tgb-game.js instead).
const publicCatalog = {
  app: catalog.app,
  locales: catalog.locales,
  defaultLocale: catalog.defaultLocale,
  fallbackLocale: catalog.fallbackLocale,
  brand: { feature: 'brand/feature.webp', icon: 'brand/icon-192.png' },
  games: catalog.games.map((game) => ({
    id: game.id,
    title: game.title,
    genre: game.genre,
    orientation: game.orientation,
    icon: game.icon,
    version: game.version,
    tier: game.tier,
    status: game.status,
    online: Boolean(game.online),
    releaseOrder: game.releaseOrder,
    popularity: game.popularity,
    accent: game.accent,
    // Order of the announced titles on the home "coming soon" row.
    announceRank: game.announceRank ?? null,
    // A quiet arrival plays in the box but is never pushed to the front.
    quiet: Boolean(game.quiet),
    // The renewal of a shipped title in this box build (version badge + news).
    renewal: game.renewal ?? null,
    // The new-release free window: the lobby's EntitlementManager needs the
    // day a title arrived and how many days it stays open (7 = one week).
    addedAt: game.addedAt ?? null,
    freeDays: game.freeDays
  }))
};
await writeFile(join(WWW, 'catalog.json'), `${JSON.stringify(publicCatalog, null, 2)}\n`);

// Merge with the previous manifest so packing one game never erases the others.
let manifest = { app: catalog.app, games: {} };
try {
  manifest = JSON.parse(await readFile(join(WWW, 'build-manifest.json'), 'utf8'));
  manifest.app = catalog.app;
  manifest.games = manifest.games || {};
} catch (error) { /* first run */ }
for (const result of results) manifest.games[result.id] = result;
manifest.generatedAt = new Date().toISOString();
manifest.totalBytes = Object.values(manifest.games).reduce((sum, g) => sum + (g.bytes || 0), 0);
manifest.totalFiles = Object.values(manifest.games).reduce((sum, g) => sum + (g.files || 0), 0);
await writeFile(join(WWW, 'build-manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);

console.log(`pack: ${results.length} game(s) packed, ${kept.length} kept from the repository, ${(manifest.totalBytes / 1024 / 1024).toFixed(2)} MB in total`);
