import { collectionPage } from './core/collection-pages.js';
/** PENTO CATS — screens, input and progress. */
import { CONFIG } from './config.js';
import * as Store from './storage.js';
import { translate, LANGUAGES, LANGUAGE_NAMES, LANGUAGE_TAGS } from './i18n.js';
import * as Audio from './audio.js';
import * as IAP from './platform/iap.js';
import * as Game from './core/game.js';
import { rotate, flip, valid, occupancy, solved, canonicalSolution, normalize } from './core/engine.js';
import * as Progress from './core/progress.js';
import { portraitFor, earnedPortraits } from '../data/portraits.js';
import { attachPortrait, attachSpeciesPhoto, openPortrait, portraitText, portraitURL, speciesPortrait, speciesPhotoURL } from './render/portraits.js';
import { drawBreedIcon } from './render/breed-icons.js';
import * as Park from './park3d.js';
import { drawSprite, drawBoardSprite, drawBoard, drawTrayPiece, drawPiece, cellInk, usesPieceInk } from './render/art.js';

const { STAGES, BREEDS, SPECIES, POSES, CAT_STAGES, HOUSE_STAGES, BIG_STAGES, PENT_STAGES,
  CAT_BOARDS, BOARD_STAGES, LEVELS, breedOf, speciesOf, stageOpen, levelOf, levelName,
  stageTier, beginnerCleared, beginnerProgress, intermediateOpen, BEGINNER_STAGES, INTERMEDIATE_STAGES,
  parkName, parkFavorites, parkDecorations, noHintStages, QUIZ_TIERS } = Progress;

/** Badge for a stage or a cat that is not open yet: Intermediate or PRO. */
const lockedLabel = (st) => (stageTier(st) === 'intermediate' ? t('intermediate') : 'PRO');

const $ = (sel) => document.querySelector(sel);
const app = $('#app');
const nav = $('#nav');
const dialog = $('#celebrate');

let save = Store.load();
/* 1.0.2: cats that came to the park before the EXPERT rule stay there. The
   migration runs once per older save (storage marks it with parkLegacy: null). */
if (!Array.isArray(save.parkLegacy)) {
  Progress.migratePark(save);
  persist();
}
let page = 'home';
let pageArg = null;
let pageOptions = null;
let game = null;
let stage = null;
let observer = null;
let quizIndex = 0;
let quizTier = 'beginner';
let bookFilter = 'all';
let trayNote = '';
let audioStarted = false;

const lang = () => save.settings.lang;
const t = (key) => translate(lang(), key);
const L = (ja, en) => (lang() === 0 ? ja : en);
const breedName = (b) => (!b ? '' : lang() === 0 ? b.nameJa : b.nameEn);
const speciesName = (sp) => (!sp ? '' : lang() === 0 ? sp.ja : sp.en);
const poseName = (pose) => t(Progress.poseName(pose));
const TRAITS = {
  stripes: ['縞模様', 'Stripes'], spots: ['斑点', 'Spots'], patches: ['まだら', 'Patches'],
  solid: ['単色', 'Solid'], point: ['ポイント', 'Points'], fluffy: ['長毛', 'Fluffy'],
  curly: ['縮れ毛', 'Curly'], hairless: ['無毛', 'Hairless'], mane: ['たてがみ', 'Mane'],
  wild: ['野生', 'Wild'],
};
function flagBadge(breed) {
  const chars = [...(breed?.flag || '')];
  if (chars.length === 2 && chars.every((c) => c.codePointAt(0) >= 0x1f1e6 && c.codePointAt(0) <= 0x1f1ff)) {
    return String.fromCharCode(...chars.map((c) => c.codePointAt(0) - 127397));
  }
  return '';
}
function flagChip(flag) {
  const code = flagBadge({ flag });
  return code ? el('span', { class: 'flag-chip', 'aria-hidden': 'true' }, code)
    : el('span', { class: 'flag-emoji', 'aria-hidden': 'true' }, flag || '🌐');
}
const traitLabel = (trait) => (TRAITS[trait] ? (lang() === 0 ? TRAITS[trait][0] : TRAITS[trait][1]) : trait);

/* ------------------------------------------------------------- helpers */
function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key === 'class') node.className = value;
    else if (key === 'text') node.textContent = value;
    else if (key === 'html') node.innerHTML = value;
    else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (value !== null && value !== undefined) node.setAttribute(key, value);
  }
  for (const child of children.flat()) {
    if (child === null || child === undefined || child === false) continue;
    node.append(child.nodeType ? child : document.createTextNode(String(child)));
  }
  return node;
}

function button(label, onClick, parent, cls = '') {
  const node = el('button', { type: 'button', class: cls }, label);
  node.addEventListener('click', onClick);
  parent?.append(node);
  return node;
}

let toastTimer = null;
function toast(message) {
  const node = $('#toast');
  node.textContent = message;
  node.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    node.hidden = true;
  }, 2200);
}

function persist() {
  if (!Store.save(save)) toast(t('saveFailed'));
}

function settingsStyle() {
  document.documentElement.lang = LANGUAGE_TAGS[lang()] || 'ja';
  document.documentElement.style.fontSize = [16, 18, 21][save.settings.size] + 'px';
  document.body.classList.toggle('reduced', Boolean(save.settings.motion));
  Audio.setBgm(save.settings.bgm);
  Audio.setSfx(save.settings.sfx);
  $('#top-settings').setAttribute('aria-label', t('settingsTitle'));
  $('#brand-name').textContent = t('appTitle');
  $('#top-pro').textContent = save.pro ? 'PRO ✓' : 'PRO';
}

function startAudio() {
  if (audioStarted) return;
  audioStarted = true;
  Audio.unlock();
}

/* ---------------------------------------------------------------- nav */
const NAV = [
  ['play', '◆', 'playTitle'],
  ['book', '▤', 'catBook'],
  ['collection', '★', 'collection'],
  ['park', '❀', 'catPark'],
];

function renderNav() {
  nav.replaceChildren();
  for (const [id, icon, key] of NAV) {
    const item = el('button', { type: 'button' }, el('span', { 'aria-hidden': 'true' }, icon), t(key));
    item.addEventListener('click', () => {
      Audio.ui();
      show(id);
    });
    if (page === id || (page === 'play-cat' && id === 'play') || (page === 'book-cat' && id === 'book') || (page === 'game' && id === 'play')) {
      item.setAttribute('aria-current', 'page');
    }
    nav.append(item);
  }
}

/* -------------------------------------------------------------- router */
function show(next, arg = null, options = null) {
  const settingsScroll = next === 'settings' && page === 'settings' ? app.scrollTop : 0;
  // Same screen and argument → keep the scroll position (park filters, book rows).
  const scrollTop = next === page && arg === pageArg && next !== 'game' ? app.scrollTop : settingsScroll;
  closeGame();
  Park.unmount();
  parkApi = null;
  document.body.classList.remove('park-mode');
  page = next;
  pageArg = arg;
  pageOptions = options;
  document.body.classList.toggle('playing', next === 'game');
  document.body.classList.toggle('settings-page', next === 'settings');
  app.replaceChildren();
  renderNav();
  settingsStyle();
  window.scrollTo(0, 0);
  const screens = {
    home: renderHome,
    play: renderPlay,
    'play-cat': renderPlayCat,
    game: renderGame,
    book: renderBook,
    'book-cat': renderBookCat,
    collection: renderCollection,
    park: renderPark,
    map: renderMap,
    'map-region': renderMapRegion,
    challenge: renderChallenge,
    achievements: renderAchievements,
    pent: renderPent,
    daily: renderDaily,
    quiz: renderQuiz,
    settings: renderSettings,
    intermediate: renderIntermediate,
    pro: renderPro,
    rules: renderRules,
    privacy: renderPrivacy,
  };
  (screens[next] || renderHome)(arg);
  app.scrollTop = scrollTop;
}

function closeGame() {
  if (observer) observer.disconnect();
  observer = null;
  disposeDrag(game?.drag);
  game = null;
  stage = null;
}

function header(title, back = 'home', backLabel = null) {
  const row = el('div', { class: 'header-row' });
  const backBtn = el('button', { type: 'button', class: 'back' }, backLabel || t('back'));
  backBtn.addEventListener('click', () => {
    Audio.ui();
    show(back);
  });
  row.append(backBtn, el('h1', {}, title));
  app.append(row);
  return row;
}

/* ---------------------------------------------------------------- home */
function renderHome() {
  const last = save.last ? Progress.lastStage(save) : null;
  const lastBreed = last ? breedOf.get(last.species) : null;
  const firstClear = Object.keys(save.clears).length === 0;
  const stats = Progress.collectionStats(save);
  const book = Progress.bookProgress(save);
  const hero = el('section', { class: 'hero' });
  const text = el('div', {});
  text.append(el('h1', {}, t('welcomeTagline')));
  text.append(el('p', {}, t('catsAndPoses')));
  const resume = el('button', { type: 'button', class: 'btn primary big' },
    firstClear ? t('startFirstPuzzle') : last ? t('continueStage') : t('playHero'));
  const caption = el('p', { class: 'hero-last' }, last
    ? `${lastBreed ? breedName(lastBreed) : ''} · ${poseName(last.pose)} · ${levelName(last)}`
    : `${t('playHero')} · ${levelName(STAGES.find((s) => s.id === 'mike-0'))}`);
  resume.addEventListener('click', () => {
    Audio.ui();
    startStage(last || STAGES.find((s) => s.id === 'mike-0'), firstClear ? { practice: true } : {});
  });
  const practice = el('button', { type: 'button', class: 'btn soft' }, t('practiceTitle'));
  practice.addEventListener('click', () => {
    Audio.ui();
    startStage(STAGES.find((s) => s.id === 'mike-0'), { practice: true });
  });
  const row = el('div', { class: 'hero-actions' });
  row.append(resume, practice);
  shareButton(shareHomeText(stats, book), row);
  text.append(caption, row);
  const art = el('div', { class: 'hero-art' });
  const canvas = el('canvas', { 'aria-hidden': 'true' });
  art.append(canvas);
  hero.append(text, art);
  app.append(hero);
  requestAnimationFrame(() => catPhoto(canvas, last?.species || 'mike', { thumbnail: false, label: lastBreed ? breedName(lastBreed) : '' }));

  const mini = el('div', { class: 'mini-progress' });
  const chip1 = el('div', { class: 'chip' });
  chip1.append(el('span', {}, `${t('bookProgress')} ${book.found} / ${book.total}`));
  chip1.append(el('progress', { max: book.total, value: book.found }));
  const chip2 = el('div', { class: 'chip' });
  chip2.append(el('span', {}, `${t('stagesCleared')} ${stats.cleared} / ${stats.total}`));
  chip2.append(el('progress', { max: stats.total, value: stats.cleared }));
  mini.append(chip1, chip2);
  app.append(mini);

  const head = el('div', { class: 'section-head' }, el('h2', {}, t('menuTitle')), el('span', {}, t('catalogHint')));
  app.append(head);
  const tiles = el('div', { class: 'tiles' });
  const entries = [
    ['play', '◆', 'playTitle', 'chooseCat', null],
    ['map', '◎', 'worldMap', 'mapSub', null],
    ['book', '▤', 'catBook', 'bookSub', null],
    ['collection', '★', 'collection', 'posesCollected', null],
    ['park', '❀', 'catPark', 'catParkDesc', null],
    ['pent', '⬡', 'pentomino', 'pentDesc', null],
    ['challenge', '⚑', 'challengeTitle', 'challengeSub', null],
    ['achievements', '✧', 'achievementsTitle', 'achievementsSub', Progress.achievementCount(save).done + '' ],
    ['daily', '☀', 'dailyPuzzle', 'dailyDesc', null],
    ['quiz', '?', 'quiz', 'quizTitle', null],
    ['settings', '⚙', 'settingsTitle', 'settingsSub', null],
  ];
  for (const [id, icon, title, sub, badge] of entries) {
    const tile = el('button', { type: 'button', class: 'tile' });
    tile.append(el('span', { class: 'symbol', 'aria-hidden': 'true' }, icon));
    tile.append(el('strong', {}, t(title)), el('small', {}, t(sub)));
    if (badge) tile.append(el('span', { class: 'badge' }, badge));
    tile.addEventListener('click', () => {
      Audio.ui();
      show(id);
    });
    tiles.append(tile);
  }
  app.append(tiles);
}

/* ---------------------------------------------------------------- play */
function breedProgress(species) {
  const stages = Progress.breedStages(species);
  const done = stages.filter((s) => save.clears[s.id]).length;
  return { done, total: stages.length };
}

function renderPlay(arg) {
  header(t('playTitle'), 'home');
  app.append(el('p', { class: 'muted note' }, t('chooseCat')));
  app.append(el('p', { class: 'muted note', id: 'tier-note' }, intermediateOpen(save)
    ? `${t('intermediateOpen')} · ${INTERMEDIATE_STAGES.length}/${INTERMEDIATE_STAGES.length}`
    : `${t('intermediateHint')} · ${beginnerProgress(save)}/${BEGINNER_STAGES.length}`));
  const kind = arg?.kind === 'big' ? 'big' : 'house';
  const row = el('div', { class: 'filters-row' });
  for (const [id, label] of [['house', L('家猫', 'House cats')], ['big', L('大型ネコ科', 'Big cats')]]) {
    row.append(el('button', { type: 'button', class: 'chip', 'aria-pressed': String(kind === id), onclick: () => show('play', { kind: id, index: 0 }) }, label));
  }
  app.append(row);
  const list = BREEDS.filter(b => Boolean(b.big) === (kind === 'big'));
  const batch = collectionPage(list, arg?.index ?? 0, 24);
  const grid = el('div', { class: 'grid two' });
  app.append(grid);
  const canvases = [];
  for (const breed of batch.items) {
    const prog = breedProgress(breed.species);
    const locked = !Progress.breedStages(breed.species).some(st => stageOpen(st, save));
    const card = el('button', { type: 'button', class: `card${locked ? ' locked' : ''}` });
    const lockedTierStage = Progress.breedStages(breed.species)[0];
    const canvas = el('canvas', { 'aria-hidden': 'true' });
    card.append(canvas, el('strong', {}, breedName(breed)), el('small', {}, `${flagBadge(breed)} ${breed.country[lang() === 0 ? 0 : 1]} · ${prog.done}/${prog.total}`));
    if (locked) card.append(el('span', { class: 'badge' }, lockedLabel(lockedTierStage)));
    if (prog.done === prog.total && prog.total) card.append(el('span', { class: 'check' }, '✓'));
    card.addEventListener('click', () => { Audio.ui(); show('play-cat', breed.species); });
    grid.append(card);
    canvases.push([canvas, Progress.breedStages(breed.species).find(s => s.pose === 0) || Progress.breedStages(breed.species)[0], locked]);
  }
  const controls = el('div', { class: 'row portrait-pages' });
  controls.append(el('button', { class: 'btn soft', type: 'button', onclick: () => show('play', {kind, index: batch.page - 1}) }, `‹ ${t('back')}`), el('span', {'aria-live':'polite'}, `${batch.page+1} / ${batch.pages}`), el('button', { class: 'btn soft', type: 'button', onclick: () => show('play', {kind, index: batch.page + 1}) }, `${t('next')} ›`));
  controls.firstChild.disabled = batch.page === 0;
  controls.lastChild.disabled = batch.page + 1 === batch.pages;
  if (batch.pages > 1) app.append(controls);
  // "Choose a cat" keeps the vector breed icons of Build 7; the photos stay in
  // the book, the breed page and the other cat lists.
  requestAnimationFrame(() => { for (const [cv, st, locked] of canvases) if (cv.isConnected && st) drawBreedIcon(cv, st.species, { locked, padding: 3, fallback: st }); });
}

function renderPlayCat(species) {
  const breed = breedOf.get(species);
  if (!breed) return show('play');
  header(breedName(breed), 'play', t('playTitle'));
  const info = el('div', { class: 'detail' });
  const art = el('div', { class: 'art play-cat-art' });
  const canvas = el('canvas', { 'aria-hidden': 'true' });
  art.append(canvas);
  info.append(art);
  // The breed introduction opens with its real photo, not a drawing.
  requestAnimationFrame(() => { if (canvas.isConnected) catPhoto(canvas, species, { thumbnail: false, label: breedName(breed) }); });
  if (speciesPortrait(species)) art.append(portraitButton(catPhotoStage(species), breedName(breed)));
  info.append(el('h2', {}, breedName(breed)));
  info.append(el('p', { class: 'sub' }, `${flagBadge(breed)} ${lang() === 0 ? breed.country[0] : breed.country[1]} · ${lang() === 0 ? breed.size[0] : breed.size[1]}`));
  info.append(el('p', {}, lang() === 0 ? breed.history[0] : breed.history[1]));
  app.append(info);

  app.append(el('div', { class: 'section-head' }, el('h2', {}, t('choosePose')), el('span', {}, `${breedProgress(species).done} / ${breedProgress(species).total}`)));
  const list = el('div', { class: 'list' });
  app.append(list);
  // The pose list keeps the playable geometry; the identity picture above is the photo.
  const stages = Progress.breedStages(species);
  for (const st of stages) {
    const cleared = Boolean(save.clears[st.id]);
    const locked = !stageOpen(st, save);
    const btn = el('button', { type: 'button' });
    const left = el('span', {});
    left.append(el('strong', {}, poseName(st.pose)));
    left.append(el('small', {}, ` · ${levelName(st)} · ${st.solution.length} ${t('piecesCount')} · ${st.w}×${st.h}`));
    if (levelOf(st) === Progress.PARK_TIER) left.append(el('small', { class: 'park-unlock' }, ` · ★ ${t('parkUnlock')}`));
    btn.append(left);
    btn.append(el('span', { class: 'muted' }, cleared ? `✓ ${t('clearedMark')}` : locked ? lockedLabel(st) : '›'));
    btn.addEventListener('click', () => {
      Audio.ui();
      if (locked) return show('pro', { from: 'play', species, pose: st.pose });
      startStage(st);
    });
    list.append(btn);
  }
}

/* ---------------------------------------------------------------- game */
function startStage(st, options = {}) {
  if (!st) return;
  if (!stageOpen(st, save)) return show('pro', { from: 'stage', stage: st.id });
  save.stats.plays += 1;
  save.last = st.id;
  persist();
  show('game', st, options);
}

function renderGame(st) {
  stage = st || pageArg;
  if (!stage) return show('play');
  stage = Game.stageForSavedBoard(stage, save.boards[stage.id]);
  game = Game.createGame(stage, { hints: CONFIG.hintsPerStage, mode: pageOptions?.mode || 'play' });
  game.pieces = Game.restorePieces(stage, game.mask, save.boards[stage.id]);
  game.board = stage.id;
  /* Whether this cat was already in the park before this board was cleared. */
  game.parkBefore = stage.species ? Progress.parkUnlocked(save, stage.species) : true;

  const wrapper = el('div', { class: `game${stage.id === 'mike-0' ? ' intro-stage' : ''}` });
  app.append(wrapper);

  const head = el('div', { class: 'stage-head' });
  const back = el('button', { type: 'button', class: 'back' }, t('back'));
  back.addEventListener('click', () => {
    Audio.ui();
    show(stage.big ? 'play' : stage.catBoard || stage.challenge ? 'pent' : 'play-cat', stage.species);
  });
  const title = el('h1', {}, stageTitle(stage));
  const badge = el('span', { class: 'badge' }, pageOptions?.mode === 'nohint' ? t('noHintBadge') : levelName(stage));
  head.append(back, title, badge);
  if (pageOptions?.practice) {
    const skip = button(t('skipPractice'), () => {
      Audio.ui();
      show('home');
    }, head, 'secondary');
    skip.classList.add('practice-skip');
  }
  wrapper.append(head);

  const wrap = el('div', { class: 'board-wrap' });
  const canvas = el('canvas', { id: 'board', tabindex: '0' });
  canvas.setAttribute('aria-label', t('boardLabel'));
  const zoom = el('div', { class: 'zoom' });
  const zoomOut = button('−', () => setZoom(game.zoom / 1.35), zoom);
  zoomOut.setAttribute('aria-label', t('zoomHint'));
  const zoomIn = button('+', () => setZoom(game.zoom * 1.35), zoom);
  const resetView = button('⤢', () => {
    game.pan = [0, 0];
    setZoom(1);
  }, zoom);
  resetView.setAttribute('aria-label', t('resetView'));
  wrap.append(canvas, zoom);
  wrapper.append(wrap);

  const guide = el('p', { class: 'guide', id: 'guide', role: 'status' });
  guide.textContent = pageOptions?.practice ? t('practiceStep1')
    : pageOptions?.mode === 'nohint' ? t('noHintGuide') : t('guidePlace');
  if (pageOptions?.practice) wrapper.classList.add('practice');
  wrapper.append(guide);

  const traybar = el('div', { class: 'traybar' });
  const preview = el('canvas', { width: 104, height: 78, 'aria-hidden': 'true' });
  const left = el('strong', {});
  const expand = el('button', { type: 'button', class: 'secondary' }, t('expandTray'));
  traybar.append(preview, left, expand);
  wrapper.append(traybar);

  const filters = el('details', { class: 'filters' });
  filters.append(el('summary', {}, t('unusedOnly')));
  const filterRow = el('div', {});
  const unusedLabel = el('label', {});
  const unused = el('input', { type: 'checkbox' });
  unused.checked = game.tray.unused;
  unused.addEventListener('change', () => {
    game.tray.unused = unused.checked;
    renderTray();
  });
  unusedLabel.append(unused, t('unusedOnly'));
  const sortLabel = el('label', {}, t('sortBySize'));
  const sort = el('select', {});
  sort.append(el('option', { value: 'original' }, L('初期順', 'Original')));
  sort.append(el('option', { value: 'size' }, t('sortBySize')));
  sort.selectedIndex = game.tray.sort === 'size' ? 1 : 0;
  sort.addEventListener('change', () => {
    game.tray.sort = sort.value;
    renderTray();
  });
  sortLabel.append(sort);
  filterRow.append(unusedLabel, sortLabel);
  filters.append(filterRow);
  wrapper.append(filters);

  const tray = el('div', { class: 'tray', id: 'tray' });
  tray.setAttribute('aria-label', t('trayLabel'));
  wrapper.append(tray);
  expand.addEventListener('click', () => {
    game.tray.expanded = !game.tray.expanded;
    tray.classList.toggle('expanded', game.tray.expanded);
    expand.textContent = game.tray.expanded ? t('collapseTray') : t('expandTray');
    expand.setAttribute('aria-expanded', String(game.tray.expanded));
  });
  expand.setAttribute('aria-expanded', 'false');
  expand.setAttribute('aria-controls', 'tray');

  const controls = el('div', { class: 'controls' });
  const actions = [
    ['rotate', '⟳', t('rotateLeft'), () => transform('rotate')],
    ['flip-x', '⇆', t('flipLR'), () => transform('flip', false)],
    ['flip-y', '⇅', t('flipUD'), () => transform('flip', true)],
    ['undo', '↶', t('undo'), undo],
    ['remove', '⊖', t('removePiece'), remove],
    ['hint', '✦', t('hint'), hint],
    ['restart', '⟲', t('restart'), restart],
  ];
  for (const [id, icon, label, fn] of actions) {
    const control = el('button', { type: 'button', id });
    control.append(el('strong', { 'aria-hidden': 'true' }, icon), label);
    control.addEventListener('click', () => {
      Audio.ui();
      fn();
    });
    controls.append(control);
  }
  wrapper.append(controls);
  wrapper.append(el('p', { class: 'muted', style: 'font-size:.76rem;font-weight:700;margin:6px 2px' }, t('zoomHint')));

  bindBoard(canvas);
  observer = new ResizeObserver(() => drawBoard(canvas, game));
  observer.observe(canvas);
  renderTray();
  drawBoard(canvas, game);
  status();
  window.__game = game;
}

function stageTitle(st) {
  if (st.challenge && /×/.test(st.challenge)) return st.challenge;
  const breed = breedOf.get(st.species);
  const name = breedName(breed) || st.species;
  if (st.catBoard) return `${name} · ${t('catBoardLabel')}`;
  return `${name} · ${poseName(st.pose)}`;
}

function status(message = '') {
  if (!game) return;
  const placed = game.pieces.filter((p) => p.at).length;
  const guide = $('#guide');
  if (guide) {
    const base = pageOptions?.practice
      ? (placed === 0 ? t('practiceStep1') : t('practiceStep2'))
      : game.mode === 'nohint' ? t('noHintGuide') : t('guidePlace');
    guide.textContent = `${placed}/${game.pieces.length} · ${message || base}`;
  }
  const selected = game.selected >= 0 ? game.pieces[game.selected] : null;
  for (const id of ['rotate', 'flip-x', 'flip-y']) {
    const node = document.getElementById(id);
    if (node) node.disabled = !selected || Boolean(selected.at);
  }
  const removeBtn = document.getElementById('remove');
  if (removeBtn) removeBtn.disabled = !selected?.at;
  const undoBtn = document.getElementById('undo');
  if (undoBtn) undoBtn.disabled = !game.history.length;
  const hintBtn = document.getElementById('hint');
  if (hintBtn) hintBtn.disabled = game.hintsLeft <= 0;
}

function selectPiece(index) {
  Game.select(game, index);
  for (const tile of $('#tray').children) {
    tile.setAttribute('aria-pressed', String(index === Number(tile.dataset.piece)));
  }
  previewPiece();
  drawBoard($('#board'), game);
  status();
}

function refresh(message = '') {
  if (!game) return;
  renderTray();
  drawBoard($('#board'), game);
  status(message);
}

function renderTray() {
  if (!game) return;
  const tray = $('#tray');
  if (!tray) return;
  const scroll = tray.scrollLeft;
  const scrollTop = tray.scrollTop;
  tray.replaceChildren();
  for (const [i, piece] of Game.trayEntries(game)) {
    const tile = el('button', {
      type: 'button',
      class: `piece${piece.at ? ' used' : ''}`,
      'aria-pressed': String(i === game.selected),
      'aria-label': `${t('piecesCount')} ${i + 1}${piece.at ? ', ' + t('puzzleDone') : ''} ${piece.label}`,
    });
    tile.dataset.piece = i;
    const canvas = el('canvas', { 'aria-hidden': 'true' });
    tile.append(canvas, el('small', {}, piece.at ? '✓' : piece.label));
    drawTrayPiece(canvas, stage, piece, undefined, 2, { ink: usesPieceInk(stage, game.mode) });
    tile.addEventListener('pointerdown', (event) => {
      if (!game || !event.isPrimary || event.button !== 0) return;
      selectPiece(i);
      try { tile.setPointerCapture(event.pointerId); } catch { /* synthetic pointer */ }
      game.drag = { id: event.pointerId, index: i, start: [event.clientX, event.clientY], fromTray: true,
        startScroll: tray.scrollLeft, startScrollTop: tray.scrollTop };
    });
    tile.addEventListener('click', (event) => { if (event.detail === 0) selectPiece(i); });
    tile.addEventListener('pointermove', dragMove);
    tile.addEventListener('pointerup', dragEnd);
    tile.addEventListener('pointercancel', cancelDrag);
    tile.addEventListener('lostpointercapture', cancelDrag);
    tray.append(tile);
  }
  tray.scrollLeft = scroll;
  tray.scrollTop = scrollTop;
  previewPiece();
}

function previewPiece() {
  const preview = $('.traybar canvas');
  const label = $('.traybar strong');
  if (!preview || !label || !game) return;
  label.textContent = `${t('remainingPieces')} ${Game.remaining(game)}`;
  const ctx = preview.getContext('2d');
  ctx.clearRect(0, 0, preview.width, preview.height);
  const piece = game.pieces[game.selected];
  preview.style.visibility = piece ? 'visible' : 'hidden';
  if (!piece) return;
  drawTrayPiece(preview, stage, piece, undefined, 2, { ink: usesPieceInk(stage, game.mode) });
}

function transform(kind, vertical) {
  if (!game) return;
  if (!Game.transform(game, kind, vertical)) return;
  Audio.snap();
  saveBoard();
  refresh();
  const tile = $('#tray')?.querySelector(`[data-piece="${game.selected}"]`);
  tile?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

function undo() {
  if (!game) return;
  if (!Game.undo(game)) return;
  Audio.pop();
  saveBoard();
  refresh();
}

function remove() {
  if (!game) return;
  if (!Game.removeSelected(game)) return;
  Audio.pop();
  saveBoard();
  refresh();
}

function hint() {
  if (!game) return;
  const result = Game.hint(game);
  if (!result.ok) {
    toast(result.reason === 'empty' ? t('noHintLeft') : t('hintOccupied'));
    return;
  }
  Audio.meow(1.1);
  saveBoard();
  refresh(t('placeHint'));
  $('#tray')?.querySelector(`[data-piece="${result.index}"]`)?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

function restart() {
  if (!game) return;
  if (!window.confirm(t('restartAsk'))) return;
  Game.restart(game);
  saveBoard();
  refresh();
}

function saveBoard() {
  if (!game) return;
  Game.persistBoard(game, save);
  persist();
}

function setZoom(value, anchor) {
  if (!game) return;
  const geom = game.geom;
  const next = Math.max(1, Math.min(4.5, value));
  const factor = next / game.zoom;
  if (anchor && geom) {
    const origin = [geom.width / 2, geom.height / 2 + 6];
    game.pan = game.pan.map((p, i) => (p + origin[i] - anchor[i]) * factor + anchor[i] - origin[i]);
  }
  game.zoom = next;
  limitPan();
  drawBoard($('#board'), game);
}

function limitPan() {
  if (!game?.geom) return;
  const { width, height } = game.geom;
  game.pan = game.zoom === 1 ? [0, 0] : game.pan.map((p, i) => {
    const max = (i ? height : width) * game.zoom * 0.55;
    return Math.min(max, Math.max(-max, p));
  });
}

function local(clientX, clientY) {
  const rect = $('#board').getBoundingClientRect();
  return [clientX - rect.x, clientY - rect.y];
}

function coord(clientX, clientY) {
  const [x, y] = local(clientX, clientY);
  const { x0, y0, cell } = game.geom;
  return [Math.floor((x - x0) / cell), Math.floor((y - y0) / cell)];
}

function disposeDrag(drag) {
  if (!drag) return;
  if (drag.frame != null) cancelAnimationFrame(drag.frame);
  drag.frame = null;
  drag.ghost?.remove();
  if (drag.returning) setReturnHover(drag, false);
}

// Return intent follows the finger, not the lifted piece image. The entire
// area from the lower board edge through the tray is a forgiving drop zone.
function isReturnDrop(drag, event) {
  if (drag.fromTray || !game?.pieces[drag.index]?.at) return false;
  const board = $('#board')?.getBoundingClientRect();
  const tray = $('#tray')?.getBoundingClientRect();
  const bar = $('.traybar')?.getBoundingClientRect();
  if (!board || !tray || !bar || tray.height <= 0) return false;
  const x = event.clientX, y = event.clientY;
  return x >= Math.min(tray.left, bar.left) - 12 &&
    x <= Math.max(tray.right, bar.right) + 12 &&
    y >= board.bottom && y <= Math.max(tray.bottom, bar.bottom) + 8;
}

function setReturnHover(drag, returning) {
  if (Boolean(drag.returning) === returning) return;
  drag.returning = returning;
  $('#tray')?.classList.toggle('return-target', returning);
  $('.traybar')?.classList.toggle('return-target', returning);
}

function dragMove(event) {
  const drag = game?.drag;
  if (!drag || event.pointerId !== drag.id || !game.geom) return;
  const dx = event.clientX - drag.start[0], dy = event.clientY - drag.start[1];
  if (!drag.active && !drag.scrolling && Math.hypot(dx, dy) < 6) return;
  const tray = $('#tray');
  if (!drag.active && drag.fromTray && event.pointerType === 'touch' && tray) {
    const rect = tray.getBoundingClientRect?.();
    const insideTray = Boolean(rect) && event.clientY >= rect.top - 6 && event.clientY <= rect.bottom + 6;
    const canScrollY = Boolean(tray.classList?.contains?.('expanded')) && tray.scrollHeight > tray.clientHeight + 1;
    // Expanded tray: a vertical swipe that stays on the list scrolls it. Once
    // the finger leaves the tray (towards the board) the piece drag takes over.
    if (canScrollY && insideTray && Math.abs(dy) >= Math.abs(dx)) {
      if (drag.scrolling !== 'y') { drag.scrolling = 'y'; drag.startScrollTop = tray.scrollTop; }
      tray.scrollTop = drag.startScrollTop - dy;
      drag.scrolled = true;
      return;
    }
    if (drag.scrolling === 'y' && !insideTray) drag.scrolling = false;
    if (tray.scrollWidth > tray.clientWidth && (drag.scrolling === 'x' || Math.abs(dx) > Math.abs(dy) * 1.6)) {
      if (drag.scrolling !== 'x') { drag.scrolling = 'x'; drag.startScroll = tray.scrollLeft; }
      tray.scrollLeft = drag.startScroll - dx;
      drag.scrolled = true;
      return;
    }
  }
  drag.active = true;
  drag.latest = { clientX: event.clientX, clientY: event.clientY, pointerType: event.pointerType };
  if (drag.frame == null) drag.frame = requestAnimationFrame(() => {
    drag.frame = null;
    if (game?.drag === drag) paintDrag(drag);
  });
}

function paintDrag(drag, redraw = true) {
  const event = drag.latest;
  if (!event || !game?.geom) return;
  const piece = game.pieces[drag.index];
  const { x0, y0, cell } = game.geom;
  const w = Math.max(...piece.cells.map(c => c[0])) + 1;
  const h = Math.max(...piece.cells.map(c => c[1])) + 1;
  const ox = drag.fromTray ? w * cell / 2 : (drag.grab[0] + 0.5) * cell;
  const lift = [10, 24, 38][save.settings.lift ?? 1];
  const oy = drag.fromTray ? h * cell + (event.pointerType === 'touch' ? lift + 4 : lift) : (drag.grab[1] + 0.5) * cell + (event.pointerType === 'touch' ? lift : 0);
  const [x, y] = local(event.clientX, event.clientY);
  const first = !drag.ghost;
  if (first) {
    drag.ghost = document.createElement('canvas');
    drag.ghost.className = 'drag-ghost';
    drag.ghost.setAttribute('aria-hidden', 'true');
    document.body.append(drag.ghost);
  }
  const ghost = drag.ghost;
  if (first || drag.cell !== cell) {
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const pad = 2;
    ghost.width = Math.ceil((w * cell + pad * 2) * dpr);
    ghost.height = Math.ceil((h * cell + pad * 2) * dpr);
    ghost.style.width = `${w * cell + pad * 2}px`;
    ghost.style.height = `${h * cell + pad * 2}px`;
    const ctx = ghost.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawPiece(ctx, stage, piece, pad, pad, cell, { ink: usesPieceInk(stage, game.mode) });
    drag.cell = cell;
  }
  ghost.style.transform = `translate3d(${event.clientX - ox - 2}px, ${event.clientY - oy - 2}px, 0)`;
  const returning = isReturnDrop(drag, event);
  const wasReturning = Boolean(drag.returning);
  setReturnHover(drag, returning);
  if (returning) {
    const hadHover = Boolean(game.hover);
    game.hover = null;
    if (redraw && (first || hadHover || !wasReturning)) drawBoard($('#board'), game);
    return;
  }
  const target = Game.snap(game, drag.index, (x - ox - x0) / cell, (y - oy - y0) / cell, save.settings.snap ?? 1);
  const changed = !game.hover || game.hover[0] !== target[0] || game.hover[1] !== target[1];
  game.hover = target;
  if (redraw && (first || changed)) drawBoard($('#board'), game);
}

function cancelDrag(event) {
  if (!game || (event && game.drag?.id !== event.pointerId)) return;
  disposeDrag(game.drag);
  game.drag = null;
  game.hover = null;
  drawBoard($('#board'), game);
}

function dragEnd(event) {
  const drag = game?.drag;
  if (!drag || event.pointerId !== drag.id) return;
  // Returning a placed piece takes precedence over board snapping, including
  // releases before the queued animation frame has had a chance to run.
  if (drag.active && isReturnDrop(drag, event)) {
    disposeDrag(drag);
    game.drag = null;
    game.hover = null;
    if (game.selected !== drag.index) Game.select(game, drag.index);
    remove(); // existing undo, save, audio and tray refresh path
    $('#tray')?.querySelector(`[data-piece="${drag.index}"]`)
      ?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
    return;
  }
  if (drag.active) {
    drag.latest = { clientX: event.clientX, clientY: event.clientY, pointerType: event.pointerType };
    paintDrag(drag, false);
  }
  const target = game.hover;
  const placed = drag.active && target;
  cancelDrag();
  if (!placed) return;
  const [x, y] = local(event.clientX, event.clientY);
  const { width, height, cell } = game.geom;
  if (x >= 0 && x <= width && y >= 0 && y <= height + cell * 5 + 14) {
    attemptPlace(drag.index, target);
  }
}

function attemptPlace(index, target) {
  const result = Game.place(game, index, target, save);
  if (!result.ok) {
    Audio.error();
    toast(t('cannotPlace'));
    const wrap = $('.board-wrap');
    wrap?.classList.add('invalid-drop');
    setTimeout(() => wrap?.classList.remove('invalid-drop'), 520);
    if (save.settings.vibration && navigator.vibrate) navigator.vibrate(18);
    return;
  }
  if (result.complete) {
    finishStage(result.first);
    return;
  }
  Audio.snap();
  saveBoard();
  refresh();
}

function pinchInfo() {
  const [[ax, ay], [bx, by]] = [...game.pointers.values()];
  return { center: [(ax + bx) / 2, (ay + by) / 2], distance: Math.max(1, Math.hypot(ax - bx, ay - by)) };
}

function bindBoard(canvas) {
  canvas.onpointerdown = (event) => {
    if (event.button !== 0) return;
    try { canvas.setPointerCapture(event.pointerId); } catch { /* synthetic pointer */ }
    game.pointers ||= new Map();
    game.pointers.set(event.pointerId, local(event.clientX, event.clientY));
    if (game.pointers.size === 2) {
      cancelDrag();
      game.panDrag = null;
      game.pinch = pinchInfo();
      return;
    }
    if (game.pointers.size !== 1) return;
    const [x, y] = coord(event.clientX, event.clientY);
    const index = Game.pieceAt(game, x, y);
    if (index >= 0) {
      selectPiece(index);
      const at = game.pieces[index].at;
      game.drag = {
        id: event.pointerId,
        index,
        start: [event.clientX, event.clientY],
        grab: [x - at[0], y - at[1]],
      };
    } else {
      game.panDrag = { start: local(event.clientX, event.clientY), pan: [...game.pan] };
    }
  };
  canvas.onpointermove = (event) => {
    if (!game?.pointers?.has(event.pointerId)) return;
    game.pointers.set(event.pointerId, local(event.clientX, event.clientY));
    if (game.pointers.size === 2 && game.pinch) {
      const next = pinchInfo();
      const previous = game.pinch;
      game.pinch = next;
      setZoom(game.zoom * (next.distance / previous.distance), previous.center);
      game.pan = game.pan.map((p, i) => p + next.center[i] - previous.center[i]);
      limitPan();
      drawBoard(canvas, game);
    } else if (game.drag) {
      dragMove(event);
    } else if (game.panDrag) {
      const delta = local(event.clientX, event.clientY).map((p, i) => p - game.panDrag.start[i]);
      if (Math.hypot(...delta) > 5) game.panDrag.moved = true;
      if (game.zoom > 1 && game.panDrag.moved) {
        game.pan = game.panDrag.pan.map((p, i) => p + delta[i]);
        limitPan();
        drawBoard(canvas, game);
      }
    }
  };
  canvas.onpointerup = (event) => {
    game?.pointers?.delete(event.pointerId);
    if (game?.pinch) {
      if (!game.pointers.size) game.pinch = null;
      return;
    }
    if (game?.drag) {
      dragEnd(event);
      return;
    }
    if (game?.panDrag && !game.panDrag.moved && game.selected >= 0) {
      const [x, y] = coord(event.clientX, event.clientY);
      attemptPlace(game.selected, Game.snap(game, game.selected, x, y, save.settings.snap ?? 1));
    }
    if (game) game.panDrag = null;
  };
  canvas.onpointercancel = (event) => {
    game?.pointers?.delete(event.pointerId);
    if (game && !game.pointers.size) game.pinch = null;
    if (game) game.panDrag = null;
    cancelDrag();
  };
  canvas.onlostpointercapture = (event) => {
    if (game?.drag?.id === event.pointerId) cancelDrag(event);
  };
  canvas.onkeydown = (event) => {
    const moves = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (!game || game.selected < 0 || (!moves[event.key] && event.key !== 'Enter')) return;
    event.preventDefault();
    const pos = game.hover || game.pieces[game.selected].at || [0, 0];
    if (event.key === 'Enter') {
      attemptPlace(game.selected, pos);
      return;
    }
    game.hover = pos.map((p, i) => p + moves[event.key][i]);
    drawBoard(canvas, game);
  };
}

function finishStage(isNew = false) {
  // Game.finish already records this clear.
  persist();
  const board = $('.board-wrap');
  board?.classList.add('glow');
  Audio.fanfare();
  if (save.settings.vibration && navigator.vibrate) navigator.vibrate([30, 40, 50]);
  const current = game;
  current.completing = 0.001;
  const reduce = save.settings.motion || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const skip = el('button', { type: 'button', class: 'skip' }, t('skipAnimation'));
  skip.addEventListener('click', () => end());
  board?.append(skip);
  const started = performance.now();
  let frame = 0;
  function end() {
    if (!current.completing) return;
    cancelAnimationFrame(frame);
    current.completing = 0;
    skip.remove();
    drawBoard($('#board'), current);
    celebrate(isNew);
  }
  function animate(now) {
    if (game !== current) return;
    const progress = (now - started) / 700;
    if (progress >= 1) {
      end();
      return;
    }
    current.completing = Math.max(0.001, progress);
    drawBoard($('#board'), current);
    frame = requestAnimationFrame(animate);
  }
  if (reduce) {
    end();
  } else {
    frame = requestAnimationFrame(animate);
  }
}

function celebrate(isNew = false) {
  $('#toast').hidden = true;
  dialog.replaceChildren();
  dialog.className = stage.challenge ? '' : 'first-find';
  const breed = breedOf.get(stage.species);
  const sp = speciesOf.get(stage.species);
  const practice = Boolean(pageOptions?.practice);
  const noHint = pageOptions?.mode === 'nohint';
  const title = practice
    ? t('practiceComplete')
    : stage.catBoard || (stage.challenge && /×/.test(stage.challenge))
      ? t('boardComplete')
      : noHint ? t('noHintClear') : isNew
        ? t('newCatFound')
        : t('puzzleComplete');
  dialog.append(el('h2', {}, title));
  if (!(/×/.test(stage.challenge || ''))) {
    const canvas = el('canvas', { 'aria-hidden': 'true' });
    dialog.append(canvas);
    const completedStage = stage;
    const hasPortrait = attachPortrait(canvas, completedStage, { label: portraitLabel(completedStage) });
    const extra = sp && sp[lang() === 0 ? 'ja' : 'en'] !== breedName(breed) ? ` · ${sp[lang() === 0 ? 'ja' : 'en']}` : '';
    const info = el('p', {}, `${breedName(breed)} · ${poseName(stage.pose)}${extra}`);
    dialog.append(info);
    if (hasPortrait) {
      dialog.append(el('p', { class: 'portrait-meta' }, [breed?.country?.[lang() === 0 ? 0 : 1], breed?.coat?.[lang() === 0 ? 0 : 1], portraitText(lang())[1]].filter(Boolean).join(' · ')));
    }
  } else {
    const count = save.solutions[stage.id]?.length || 0;
    dialog.append(el('p', {}, `${stage.challenge} · ${t('solutionsFound')} ${count}`));
  }
  /* 1.0.2: clearing EXPERT (12 pieces) brings that cat into the 3D park. */
  if (!practice && stage.species && !game.parkBefore && Progress.parkUnlocked(save, stage.species)) {
    dialog.append(el('p', { class: 'park-joined' }, `★ ${t('parkJoined')}`));
  }
  const row = el('div', { class: 'row' });
  if (practice) {
    const next = el('button', { type: 'button', class: 'btn primary' }, t('nextStage'));
    next.addEventListener('click', () => {
      dialog.close();
      show('play');
    });
    row.append(next);
  }
  if (!stage.catBoard && !(/×/.test(stage.challenge || ''))) {
    const book = el('button', { type: 'button', class: 'btn primary' }, t('openBook'));
    book.addEventListener('click', () => {
      dialog.close();
      show('book-cat', stage.species);
    });
    if (!practice) row.append(book);
  }
  const next = el('button', { type: 'button', class: 'btn soft' }, t('chooseStage'));
  next.addEventListener('click', () => {
    dialog.close();
    show(stage.big ? 'play' : stage.catBoard || stage.challenge ? 'pent' : 'play-cat', stage.species);
  });
  row.append(next);
  dialog.append(row);
  shareButton(shareResultText(stage), dialog, 'btn soft share');
  if (portraitFor(stage)) dialog.append(portraitButton(stage));
  if (noHint) {
    const best = save.records?.[stage.id];
    dialog.append(el('p', { class: 'fineprint' }, `${t('bestMoves')} ${best || game.moves}`));
  }
  dialog.showModal();
}

// Portraits are rewards for the exact completed stage, never substitute another pose.
function portraitLabel(st) {
  return `${breedName(breedOf.get(st.species)) || speciesName(speciesOf.get(st.species))} · ${poseName(st.pose)}`;
}
function portraitButton(st, label = portraitLabel(st)) {
  return el('button', { type: 'button', class: 'btn soft portrait-open', onclick: () => openPortrait(st, lang(), label) }, portraitText(lang())[0]);
}

// The encyclopedia and every cat list show the real photo of all 130 cats.
// The preview picture and the species name are public (Build 9); an unfound cat
// keeps only its dimmed card and its progress line hidden behind the detail note.
function catPhotoStage(species) {
  return { id: `${species}-0`, species, pose: 0 };
}
function catPhoto(canvas, species, { thumbnail = true, label = '', locked = false } = {}) {
  const fallback = () => { if (canvas.isConnected) drawBreedIcon(canvas, species, { locked, padding: 4 }); };
  const mounted = attachSpeciesPhoto(canvas, species, { thumbnail, label, onError: fallback });
  if (!mounted) requestAnimationFrame(fallback);
  return mounted;
}
function earnedPortraitGrid(stages, parent) {
  const earned = earnedPortraits(stages, save);
  if (!earned.length) return;
  parent.append(el('div', { class: 'section-head' }, el('h2', {}, portraitText(lang())[3]), el('span', {}, String(earned.length))));
  const grid = el('div', { class: 'grid portrait-grid' });
  parent.append(grid);
  const controls = el('div', { class: 'row portrait-pages' });
  const prev = el('button', { type: 'button', class: 'btn soft' }, `‹ ${t('back')}`);
  const next = el('button', { type: 'button', class: 'btn soft' }, `${t('next')} ›`);
  const status = el('span', { 'aria-live': 'polite' });
  controls.append(prev, status, next);
  parent.append(controls);
  let page = 0;
  function render(index) {
    const batch = collectionPage(earned, index);
    page = batch.page;
    grid.replaceChildren();
    controls.hidden = batch.pages <= 1;
    prev.disabled = page === 0;
    next.disabled = page + 1 === batch.pages;
    status.textContent = `${page + 1} / ${batch.pages}`;
    for (const st of batch.items) {
      const card = el('button', { type: 'button', class: 'card', onclick: () => openPortrait(st, lang(), portraitLabel(st)) });
      const canvas = el('canvas', { 'aria-hidden': 'true' });
      card.append(canvas, el('strong', {}, portraitLabel(st)), el('small', {}, portraitText(lang())[1]));
      grid.append(card);
      attachPortrait(canvas, st, { thumbnail: true, label: portraitLabel(st) });
    }
  }
  prev.addEventListener('click', () => render(page - 1));
  next.addEventListener('click', () => render(page + 1));
  render(0);
}

/* ---------------------------------------------------------------- book */
function renderBook(arg) {
  header(t('catBook'), 'home');
  const progress = Progress.bookProgress(save);
  const stat = el('div', { class: 'stat' });
  stat.append(el('strong', {}, `${t('bookProgress')} ${progress.found} / ${progress.total} · ${progress.percent}%`));
  stat.append(el('progress', { max: progress.total, value: progress.found }));
  app.append(stat);

  const row = el('div', { class: 'filters-row' });
  const filters = [
    ['all', L('すべて', 'All')],
    ['house', L('家猫', 'House')],
    ['big', L('大型ネコ科', 'Big cats')],
    ['found', L('発見済み', 'Found')],
  ];
  for (const [id, label] of filters) {
    const chip = el('button', { type: 'button', class: 'chip', 'aria-pressed': String(bookFilter === id) }, label);
    chip.addEventListener('click', () => {
      bookFilter = id;
      show('book');
    });
    row.append(chip);
  }
  app.append(row);

  const found = new Set(Progress.discoveredSpecies(save));
  const list = SPECIES.filter((sp) => {
    if (bookFilter === 'house') return sp.family === 'house';
    if (bookFilter === 'big') return sp.family === 'big';
    if (bookFilter === 'found') return found.has(sp.id);
    return true;
  });
  const grid = el('div', { class: 'book-grid' });
  app.append(grid);
  const pending = [];
  const batch = collectionPage(list, arg?.index ?? 0);
  for (const sp of batch.items) {
    const known = Progress.bookEntryVisible(sp, save);
    const item = el('button', { type: 'button', class: `book-item${known ? '' : ' locked'}` });
    const canvas = el('canvas', { 'aria-hidden': 'true' });
    item.append(canvas, el('strong', {}, speciesName(sp)));
    item.append(el('small', {}, known ? (lang() === 0 ? sp.origin[0] : sp.origin[1]) : `${'★'.repeat(sp.rarity)}`));
    const owned = breedProgress(sp.id);
    if (owned.total) item.append(el('small', {}, `${t('posesOwned')} ${owned.done} / ${owned.total}`));
    if (found.has(sp.id)) item.append(el('span', { class: 'check', 'aria-label': t('clearedMark') }, '✓'));
    item.addEventListener('click', () => {
      Audio.ui();
      show('book-cat', sp.id);
    });
    grid.append(item);
    pending.push([canvas, sp, !known]);
  }
  if (batch.pages > 1) {
    const controls = el('div', {class:'row portrait-pages'});
    controls.append(el('button',{type:'button',class:'btn soft',onclick:()=>show('book',{index:batch.page-1})},`‹ ${t('back')}`),el('span',{'aria-live':'polite'},`${batch.page+1} / ${batch.pages}`),el('button',{type:'button',class:'btn soft',onclick:()=>show('book',{index:batch.page+1})},`${t('next')} ›`));
    controls.firstChild.disabled = batch.page === 0; controls.lastChild.disabled = batch.page+1 === batch.pages; app.append(controls);
  }
  requestAnimationFrame(() => {
    for (const [canvas, sp, locked] of pending) {
      catPhoto(canvas, sp.id, { thumbnail: true, label: speciesName(sp), locked });
    }
  });
}

function renderBookCat(species) {
  const sp = speciesOf.get(species);
  if (!sp) return show('book');
  const known = Progress.bookEntryVisible(sp, save);
  // The species name is always shown (Build 9): the book never masks it.
  header(speciesName(sp), 'book', t('catBook'));
  const sheet = el('section', { class: 'detail' });
  const art = el('div', { class: 'art' });
  const canvas = el('canvas', { 'aria-hidden': 'true' });
  art.append(canvas);
  sheet.append(art);
  sheet.append(el('h2', {}, speciesName(sp)));
  sheet.append(el('p', { class: 'sub' }, `${sp.family === 'big' ? L('大型ネコ科', 'Big cat') : L('家猫', 'House cat')} · ${'★'.repeat(sp.rarity)}`));
  // The encyclopedia picture is the cat's real photo, public for all 130 cats
  // like the dog book; it opens the full-screen viewer with the ×2 zoom.
  requestAnimationFrame(() => catPhoto(canvas, sp.id, { thumbnail: false, label: speciesName(sp), locked: !known }));
  if (speciesPortrait(sp.id)) {
    art.append(portraitButton(catPhotoStage(sp.id), speciesName(sp)));
    art.append(el('p', { class: 'portrait-meta' }, portraitText(lang())[1]));
  }
  if (known) {
    const rows = [
      [t('origin'), lang() === 0 ? sp.origin[0] : sp.origin[1]],
      [t('traits'), traitLabel(sp.trait)],
      [t('fact'), lang() === 0 ? sp.fact[0] : sp.fact[1]],
      [t('source'), L('猫種標準・各種資料', 'Breed standards and reference works')],
    ];
    const rowsWrap = el('div', { class: 'rows' });
    for (const [label, value] of rows) {
      const row = el('div', { class: 'row' });
      row.append(el('b', {}, label), el('span', {}, value));
      rowsWrap.append(row);
    }
    sheet.append(rowsWrap);
    const breed = breedOf.get(sp.id);
    if (breed) {
      const poses = Progress.breedStages(sp.id).filter((s) => save.clears[s.id]).map((s) => poseName(s.pose));
      const row = el('div', { class: 'row' });
      row.append(el('b', {}, t('posesOwned')), el('span', {}, poses.length ? poses.join(L('、', ', ')) : t('notYet')));
      sheet.append(row);
      const go = el('button', { type: 'button', class: 'btn coral', style: 'width:100%;margin-top:12px' }, t('playThisCat'));
      go.addEventListener('click', () => {
        Audio.ui();
        if (!breed.free && !save.pro) return show('pro', { from: 'book', species: sp.id });
        show('play-cat', sp.id);
      });
      sheet.append(go);
    }
  } else {
    // An unfound cat explains itself by its own tier: a free cat opens with a
    // cleared puzzle, only a PRO-only cat points at the Premium purchase.
    const breed = breedOf.get(sp.id);
    if (breed && !breed.free) {
      const intermediateCat = stageTier(Progress.breedStages(sp.id)[0]) === 'intermediate';
      sheet.append(el('p', {}, intermediateCat && !intermediateOpen(save) ? t('intermediateLockedNote') : t('proUnlockNote')));
      const go = el('button', { type: 'button', class: 'btn primary', style: 'width:100%;margin-top:10px' }, intermediateCat && !intermediateOpen(save) ? t('seeIntermediate') : t('seePro'));
      go.addEventListener('click', () => show(intermediateCat && !intermediateOpen(save) ? 'intermediate' : 'pro', { from: 'book', species: sp.id }));
      sheet.append(go);
    } else {
      sheet.append(el('p', {}, t('freeUnlockNote')));
      if (breed) {
        const go = el('button', { type: 'button', class: 'btn coral', style: 'width:100%;margin-top:10px' }, t('playThisCat'));
        go.addEventListener('click', () => { Audio.ui(); show('play-cat', sp.id); });
        sheet.append(go);
      }
    }
  }
  app.append(sheet);
  // No duplicate gallery here: a species has one photo, already shown above.
}

/* ---------------------------------------------------------- collection */
function renderCollection() {
  header(t('collectionTitle'), 'home');
  const stats = Progress.collectionStats(save);
  const box = el('div', {});
  for (const [label, value, total] of [
    [t('catsCollected'), stats.cats, stats.catsTotal],
    [t('posesCollected'), stats.poses, stats.posesTotal],
    [t('stagesCleared'), stats.cleared, stats.total],
  ]) {
    const stat = el('div', { class: 'stat' });
    stat.append(el('strong', {}, `${label}　${value} / ${total}`));
    stat.append(el('progress', { max: total, value }));
    box.append(stat);
  }
  app.append(box);

  app.append(el('div', { class: 'section-head' }, el('h2', {}, t('byPose'))));
  const sheet = el('div', { class: 'sheet' });
  for (const row of Progress.poseProgress(save)) {
    const line = el('div', { class: 'row' });
    line.append(el('span', {}, row.ja ? t(Progress.poseName(row.pose)) : row.en));
    line.append(el('span', { class: 'muted' }, `${row.done} / ${row.total}`));
    sheet.append(line);
  }
  app.append(sheet);

  app.append(el('div', { class: 'section-head' }, el('h2', {}, t('byLevel'))));
  const levelSheet = el('div', { class: 'sheet' });
  for (const row of stats.levels) {
    const line = el('div', { class: 'row' });
    line.append(el('span', { class: `level level-${row.index}` }, row.name));
    line.append(el('span', { class: 'muted' }, `${row.done} / ${row.total}`));
    levelSheet.append(line);
  }
  app.append(levelSheet);

  earnedPortraitGrid(CAT_STAGES, app);
  const favorites = parkFavorites(save);
  app.append(el('div', { class: 'section-head' }, el('h2', {}, t('favorites')),
    el('span', {}, `${favorites.length}`)));
  if (favorites.length) {
    const favGrid = el('div', { class: 'grid' });
    app.append(favGrid);
    const pendingFav = [];
    for (const breed of favorites) {
      const owned = Progress.breedStages(breed.species).filter((s) => save.clears[s.id]);
      const chosen = owned.find((s) => s.species === breed.species) || owned[0];
      const card = el('button', { type: 'button', class: 'card' });
      const canvas = el('canvas', { 'aria-hidden': 'true' });
      card.append(canvas, el('strong', {}, parkName(save, breed.species) || breedName(breed)), el('small', {}, poseName(chosen.pose)));
      card.addEventListener('click', () => show('book-cat', breed.species));
      favGrid.append(card);
      pendingFav.push([canvas, chosen, parkName(save, breed.species) || breedName(breed)]);
    }
    requestAnimationFrame(() => {
      for (const [canvas, st, label] of pendingFav) catPhoto(canvas, st.species, { thumbnail: true, label });
    });
  } else {
    app.append(el('p', { class: 'muted note' }, t('favoritesHint')));
  }
  const next = Progress.CAT_STAGES.filter((s) => stageOpen(s, save) && !save.clears[s.id])
    .sort((a, b) => levelOf(a) - levelOf(b) || a.solution.length - b.solution.length)[0];
  if (next) {
    const go = el('button', { type: 'button', class: 'btn coral wide' },
      `${t('tryNext')} · ${breedName(breedOf.get(next.species))} · ${poseName(next.pose)} · ${levelName(next)}`);
    go.addEventListener('click', () => startStage(next));
    app.append(go);
  }

  const cleared = BREEDS.filter((b) => breedProgress(b.species).done > 0);
  app.append(el('div', { class: 'section-head' }, el('h2', {}, t('catsCollected')), el('span', {}, `${cleared.length} / ${BREEDS.length}`)));
  const grid = el('div', { class: 'grid' });
  app.append(grid);
  const pending = [];
  for (const breed of cleared) {
    const prog = breedProgress(breed.species);
    const card = el('button', { type: 'button', class: 'card' });
    const canvas = el('canvas', { 'aria-hidden': 'true' });
    card.append(canvas, el('strong', {}, breedName(breed)));
    card.append(el('small', {}, `${prog.done} / ${prog.total}`));
    card.addEventListener('click', () => show('book-cat', breed.species));
    grid.append(card);
    pending.push([canvas, Progress.breedStages(breed.species).find(s => save.clears[s.id]) || Progress.breedStages(breed.species)[0], breedName(breed)]);
  }
  if (!cleared.length) {
    const empty = el('div', { class: 'park-empty' });
    empty.append(el('p', {}, t('parkEmpty')));
    const go = el('button', { type: 'button', class: 'btn primary' }, t('playHero'));
    go.addEventListener('click', () => startStage(STAGES.find((s) => s.id === 'mike-0')));
    empty.append(go);
    app.append(empty);
  }
  requestAnimationFrame(() => {
    for (const [canvas, st, label] of pending) if (st) catPhoto(canvas, st.species, { thumbnail: true, label });
  });
}

/* ---------------------------------------------------------------- park */
/* 3Dのねこパーク。地形・水・植生・小道具は park3d/world.js、カメラ操作・猫・
   カード・エリアピンは park3d.js が受け持つ。ここは画面と設定シートだけ。 */
let parkApi = null;
const parkPose = new Map();
/* エリアごとのいつもの姿: テラスは伏せ、タワーはおすわり、竹の小径は歩き、
   花の丘は伏せ、池のほとりはおすわり、大猫の岩山は立ち。 */
const PARK_DEFAULT_POSE = { terrace: 2, tower: 0, forest: 3, flower: 2, pond: 0, rock: 1 };
/* エリア名はロケールキーで持つ（12言語をアプリ全体と同じ仕組みで解決する）。 */
const PARK_ZONE_KEY = {
  terrace: 'parkZone_terrace', tower: 'parkZone_tower', forest: 'parkZone_forest',
  flower: 'parkZone_flower', pond: 'parkZone_pond', rock: 'parkZone_rock',
};
const PARK_POSE_CHOICES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

function parkRegionLabel(breed) {
  const row = Progress.REGIONS[breed.region] || [];
  return (lang() === 0 ? row[0] : row[1]) || breed.region || '';
}
function parkCatData() {
  return Progress.parkCats(save).map((breed) => {
    const id = breed.species;
    const sp = speciesOf.get(id) || {};
    const regionKey = sp.region || 'worldwide';
    const big = Boolean(breed.big || sp.big);
    const zone = Park.zoneFor({ regionKey, big });
    const cleared = [...new Set(Progress.breedStages(id).filter((st) => save.clears[st.id]).map((st) => st.pose))];
    const picked = parkPose.get(id);
    const pose = picked !== undefined ? picked
      : (cleared.includes(PARK_DEFAULT_POSE[zone]) ? PARK_DEFAULT_POSE[zone] : (cleared[0] ?? 0));
    return {
      id,
      name: breedName(breed),
      nickname: parkName(save, id),
      favorite: Boolean(save.park['fav-' + id]),
      regionKey,
      region: parkRegionLabel({ region: regionKey }),
      line: `${poseName(pose)} · ${breed.coat[lang() === 0 ? 0 : 1] || ''}`,
      photo: speciesPhotoURL(id) || '',
      pose,
      size: breed.size[1],
      big,
      cleared,
    };
  });
}
function parkDecorData() {
  return parkDecorations(save).map((deco) => ({
    id: deco.id,
    shown: deco.earned && save.park['decor-' + deco.id] !== 'off',
  }));
}

function renderPark() {
  document.body.classList.add('park-mode');
  const cats = Progress.parkCats(save);
  const total = Progress.BREEDS.length;

  const page = el('section', { class: 'park3d-page' });
  const stage = el('div', { class: 'park3d-stage', id: 'parkStage' });
  page.append(stage);
  page.append(el('div', { class: 'park3d-veil', 'aria-hidden': 'true' }));

  const status = el('div', { class: 'park3d-status', id: 'parkStatus' },
    cats.length ? t('tapCatHint') : t('parkEmptyTitle'));

  const back = el('button', { type: 'button', class: 'park3d-back', 'aria-label': t('back') }, '←');
  back.addEventListener('click', () => { Audio.ui(); show('home'); });
  const title = el('div', { class: 'park3d-title' },
    el('strong', {}, t('catPark')),
    el('span', {}, `${cats.length} / ${total} 🐾`)
  );
  const zoomOut = el('button', { type: 'button', 'aria-label': t('parkZoomOut') }, '−');
  const zoomIn = el('button', { type: 'button', 'aria-label': t('parkZoomIn') }, '＋');
  const seeAll = el('button', { type: 'button', 'aria-label': t('parkSeeAll') }, '⤢');
  seeAll.addEventListener('click', () => { parkApi?.resetView(); paintChips(''); });
  zoomOut.addEventListener('click', () => parkApi?.zoom(1.22));
  zoomIn.addEventListener('click', () => parkApi?.zoom(0.82));
  page.append(el('div', { class: 'park3d-top' }, back, title,
    el('div', { class: 'park3d-zoom' }, seeAll, zoomOut, zoomIn)));

  const chipRow = el('div', { class: 'park3d-chips' });
  const counts = {};
  for (const cat of parkCatData()) counts[Park.zoneFor({ regionKey: cat.regionKey, big: cat.big })] = (counts[Park.zoneFor({ regionKey: cat.regionKey, big: cat.big })] || 0) + 1;
  const chips = new Map();
  for (const zone of Park.zones()) {
    const chip = el('button', { type: 'button', class: 'park3d-chip', 'data-zone': zone.key },
      t(PARK_ZONE_KEY[zone.key]),
      counts[zone.key] ? el('i', {}, String(counts[zone.key])) : null);
    chip.addEventListener('click', () => {
      Audio.ui();
      paintChips(zone.key);
      parkApi?.flyTo(zone.key);
      status.textContent = `${t(PARK_ZONE_KEY[zone.key])} ・ ${counts[zone.key] || 0} / ${cats.length}`;
    });
    chips.set(zone.key, chip);
    chipRow.append(chip);
  }
  function paintChips(active) {
    for (const [key, chip] of chips) chip.classList.toggle('active', key === active);
  }

  const playAll = el('button', { type: 'button', class: 'park3d-play' }, '🐾 ' + t('parkPlayAll'));
  playAll.addEventListener('click', () => {
    Audio.ui();
    parkApi?.playAll();
    status.textContent = t('parkPlayAllDone');
  });
  const sheetBtn = el('button', { type: 'button', class: 'park3d-sheet-open' }, '⚙ ' + t('parkSheetTitle'));
  page.append(el('div', { class: 'park3d-bottom' },
    status,
    el('div', { class: 'park3d-actions' }, playAll, sheetBtn),
    chipRow));

  const hint = el('div', { class: 'park3d-hint' }, t('parkHint3d'));
  page.append(hint);
  setTimeout(() => hint.classList.add('fade'), 7000);

  if (!cats.length) {
    const empty = el('div', { class: 'park3d-empty' },
      el('strong', {}, t('parkEmptyTitle')),
      el('span', {}, t('parkEmpty')));
    const go = el('button', { type: 'button', class: 'btn primary' }, t('playHero'));
    go.addEventListener('click', () => startStage(STAGES.find((st) => st.id === 'mike-0')));
    empty.append(go);
    page.append(empty);
  }
  app.append(page);

  parkApi = Park.mountOnce(stage, {
    tr: (key) => t(key),
    zoneKey: (key) => PARK_ZONE_KEY[key],
    cats: parkCatData(),
    decorations: parkDecorData(),
    reducedMotion: Boolean(save.settings.motion),
    onOpenBook: (id) => { show('book-cat', id); },
    onSelect: (cat) => {
      status.textContent = `${cat.nickname || cat.name}：${cat.line}`;
    },
    onFavorite: (id, on) => {
      save.park['fav-' + id] = on;
      persist();
      paintSheet();
    },
    onPlayAll: () => Audio.meow(1),
  });
  if (parkApi) parkApi.setDecorations(parkDecorData());

  /* --- settings sheet ------------------------------------------------ */
  const sheet = el('dialog', { class: 'park3d-sheet', 'aria-label': t('parkSheetTitle') });
  page.append(sheet);

  function paintSheet() {
    sheet.replaceChildren();
    const close = el('button', { type: 'button', class: 'park3d-sheet-close', 'aria-label': t('close') }, '×');
    close.addEventListener('click', () => sheet.close());
    sheet.append(el('div', { class: 'park3d-sheet-head' }, el('strong', {}, t('parkSheetTitle')), close));

    const list = el('div', { class: 'park3d-sheet-list' });
    for (const breed of Progress.parkCats(save)) {
      const id = breed.species;
      const row = el('label', { class: 'park3d-cat-row' });
      const box = el('input', { type: 'checkbox' });
      box.checked = save.park[id] !== false;
      box.addEventListener('change', () => {
        save.park[id] = box.checked;
        persist();
        applyCats();
      });
      row.append(el('span', { class: 'park3d-cat-name' }, breedName(breed)), box);
      list.append(row);

      const controls = el('div', { class: 'park3d-cat-controls' });
      const nickname = el('input', { type: 'text', maxlength: '28', placeholder: t('nameYourCat'), 'aria-label': `${breedName(breed)} · ${t('nameYourCat')}` });
      nickname.value = typeof save.park['name-' + id] === 'string' ? save.park['name-' + id] : '';
      nickname.addEventListener('change', () => {
        save.park['name-' + id] = nickname.value.trim().slice(0, 28);
        persist();
        applyCats();
      });
      const fav = el('button', { type: 'button', class: 'secondary' });
      const writeFav = () => {
        const on = Boolean(save.park['fav-' + id]);
        fav.setAttribute('aria-pressed', String(on));
        fav.textContent = `${on ? '★ ' : '☆ '}${t('favorite')}`;
      };
      fav.addEventListener('click', () => {
        save.park['fav-' + id] = !save.park['fav-' + id];
        writeFav();
        persist();
        applyCats();
      });
      writeFav();
      const pose = el('select', { 'aria-label': `${breedName(breed)} ${t('choosePose')}` });
      pose.append(el('option', { value: '' }, t('parkActivities')));
      const cleared = [...new Set(Progress.breedStages(id).filter((st) => save.clears[st.id]).map((st) => st.pose))];
      for (const value of PARK_POSE_CHOICES) {
        const sp = speciesOf.get(id) || {};
        if (!cleared.includes(value) && value !== PARK_DEFAULT_POSE[Park.zoneFor({ regionKey: sp.region || 'worldwide', big: Boolean(breed.big || sp.big) })]) continue;
        pose.append(el('option', { value: String(value) }, poseName(value)));
      }
      pose.value = parkPose.has(id) ? String(parkPose.get(id)) : '';
      pose.addEventListener('change', () => {
        if (pose.value === '') parkPose.delete(id);
        else parkPose.set(id, Number(pose.value));
        applyCats();
      });
      controls.append(nickname, fav, pose);
      list.append(controls);
    }
    sheet.append(list);

    sheet.append(el('p', { class: 'park3d-sheet-note' }, t('parkExpertNote')));
    sheet.append(el('p', { class: 'park3d-sheet-note' }, t('parkDecoHint')));
    const decor = el('div', { class: 'park3d-sheet-list' });
    for (const deco of parkDecorations(save)) {
      const row = el('label', { class: 'park3d-cat-row' });
      row.append(el('span', {}, `${deco.icon} ${t(deco.name)}`));
      const select = el('select', { 'aria-label': t(deco.name) });
      const values = deco.earned ? [['off', t('storeAway')], ['on', t('decorShow')]] : [['off', t('locked')]];
      for (const [value, text] of values) select.append(el('option', { value }, text));
      select.disabled = !deco.earned;
      select.value = deco.earned && save.park['decor-' + deco.id] !== 'off' ? 'on' : 'off';
      select.addEventListener('change', () => {
        save.park['decor-' + deco.id] = select.value === 'on' ? 'center' : 'off';
        persist();
        parkApi?.setDecorations(parkDecorData());
      });
      row.append(select);
      decor.append(row);
    }
    sheet.append(decor);
  }

  function applyCats() {
    const data = parkCatData();
    parkApi?.setCats(data);
    const nextCounts = {};
    for (const cat of data) {
      const key = Park.zoneFor({ regionKey: cat.regionKey, big: cat.big });
      nextCounts[key] = (nextCounts[key] || 0) + 1;
    }
    for (const [key, chip] of chips) {
      const badge = chip.querySelector('i');
      if (nextCounts[key]) {
        if (badge) badge.textContent = String(nextCounts[key]);
        else chip.append(el('i', {}, String(nextCounts[key])));
      } else if (badge) badge.remove();
    }
  }

  paintSheet();
  sheetBtn.addEventListener('click', () => {
    Audio.ui();
    paintSheet();
    if (sheet.showModal) sheet.showModal();
  });
}

/* -------------------------------------------------------------- world map *//* -------------------------------------------------------------- world map */
const MAP_POINTS = {
  jp: [492, 138], asia: [424, 186], eurasia: [336, 96], europe: [292, 92],
  middle_east: [356, 152], africa: [338, 214], north_america: [148, 112],
  south_america: [212, 226], oceania: [524, 240], worldwide: [560, 58],
};

function paintMap(canvas, regions, numbers) {
  canvas.width = 640;
  canvas.height = 300;
  const ctx = canvas.getContext('2d');
  const sea = ctx.createLinearGradient(0, 0, 0, 300);
  sea.addColorStop(0, '#d9eee6');
  sea.addColorStop(1, '#c6e4dc');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 0, 640, 300);
  const land = [
    [[36, 66], [88, 34], [140, 30], [176, 52], [206, 70], [196, 96], [156, 118], [120, 132], [92, 120], [58, 100]],
    [[150, 130], [186, 142], [200, 168], [228, 190], [222, 226], [188, 258], [160, 246], [146, 210], [134, 172]],
    [[252, 62], [300, 40], [356, 34], [402, 20], [470, 24], [540, 34], [596, 52], [600, 84], [552, 100], [512, 116],
     [470, 104], [438, 122], [404, 112], [372, 128], [334, 112], [300, 118], [268, 104]],
    [[286, 112], [332, 118], [366, 146], [352, 178], [330, 214], [300, 202], [286, 168], [262, 138]],
    [[462, 210], [500, 196], [548, 204], [590, 226], [566, 252], [514, 258], [474, 242]],
  ];
  for (const shape of land) {
    ctx.beginPath();
    shape.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.fillStyle = '#b3d9a6';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#7fb28e';
    ctx.stroke();
  }
  for (const region of regions) {
    const [x, y] = MAP_POINTS[region.id] || [320, 150];
    const done = region.found > 0;
    ctx.beginPath();
    ctx.arc(x, y, 16, 0, Math.PI * 2);
    ctx.fillStyle = done ? '#2f7f66' : '#8aa79b';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(numbers.get(region.id) || ''), x, y + 1);
  }
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#4d7c6a';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('NEKOMINO', 16, 286);
}

function renderMap() {
  header(t('worldMap'), 'home');
  const map = Progress.mapProgress(save);
  const numbers = new Map(map.regions.map((r, i) => [r.id, i + 1]));
  const canvas = el('canvas', { class: 'map-art', 'aria-hidden': 'true' });
  app.append(canvas);
  paintMap(canvas, map.regions, numbers);
  const stat = el('div', { class: 'stat' });
  stat.append(el('strong', {}, `${t('mapVisited')} ${map.visited} / ${map.total} · ${t('mapSpecies')} ${map.species} / ${map.speciesTotal}`));
  stat.append(el('progress', { max: map.speciesTotal, value: map.species }));
  app.append(stat);

  const found = new Set(Progress.discoveredSpecies(save));
  const flags = [...new Set(SPECIES.filter((sp) => found.has(sp.id)).map((sp) => sp.flag))];
  const shelf = el('div', { class: 'sheet row flag-shelf' });
  shelf.append(el('strong', {}, t('collectedFlags')));
  if (flags.length) {
    for (const code of flags.slice(0, 24)) shelf.append(flagChip(code));
  } else {
    shelf.append(el('span', { class: 'muted' }, t('noFlags')));
  }
  app.append(shelf);

  const list = el('div', { class: 'map-list' });
  app.append(list);
  for (const region of map.regions) {
    const card = el('button', { type: 'button', class: `map-card${region.found ? ' visited' : ''}` });
    card.append(el('span', { class: 'map-index', 'aria-hidden': 'true' }, String(numbers.get(region.id))));
    const text = el('span', { class: 'map-text' });
    text.append(el('strong', {}, lang() === 0 ? region.label[0] : region.label[1]));
    text.append(el('small', {}, `${t('mapRegionFound')} ${region.found} / ${region.total}`));
    text.append(el('progress', { max: region.total, value: region.found }));
    card.append(text);
    card.addEventListener('click', () => {
      Audio.ui();
      show('map-region', region.id);
    });
    list.append(card);
  }
}

function renderMapRegion(id) {
  const regions = Progress.worldRegions(save);
  const region = regions.find((r) => r.id === id);
  if (!region) return show('map');
  header(lang() === 0 ? region.label[0] : region.label[1], 'map', t('worldMap'));
  app.append(el('p', { class: 'muted note' },
    `${t('mapRegionFound')} ${region.found} / ${region.total}`));
  const found = new Set(Progress.discoveredSpecies(save));
  const grid = el('div', { class: 'book-grid' });
  app.append(grid);
  const pending = [];
  for (const sp of region.species) {
    const known = Progress.bookEntryVisible(sp, save);
    const item = el('button', { type: 'button', class: `book-item${known ? '' : ' locked'}` });
    const canvas = el('canvas', { 'aria-hidden': 'true' });
    item.append(canvas, el('strong', {}, speciesName(sp)));
    const meta = el('small', {});
    meta.append(flagChip(sp.flag), ' ', known ? (lang() === 0 ? sp.origin[0] : sp.origin[1]) : '');
    item.append(meta);
    item.addEventListener('click', () => {
      Audio.ui();
      show('book-cat', sp.id);
    });
    grid.append(item);
    pending.push([canvas, sp, !known]);
  }
  requestAnimationFrame(() => {
    for (const [canvas, sp, locked] of pending) {
      catPhoto(canvas, sp.id, { thumbnail: true, label: speciesName(sp), locked });
    }
  });
}

/* ------------------------------------------------------------- challenge */
function renderChallenge() {
  header(t('challengeTitle'), 'home');
  const groups = Progress.challengeGroups(save);
  app.append(el('div', { class: 'section-head' }, el('h2', {}, t('challengeBig')),
    el('span', {}, `${groups.big.filter((b) => b.done).length} / ${groups.big.length}`)));
  const grid = el('div', { class: 'grid two' });
  app.append(grid);
  const pending = [];
  for (const { stage: st, done, breed } of groups.big) {
    const locked = st.pro && !save.pro;
    const card = el('button', { type: 'button', class: `card${locked ? ' locked' : ''}` });
    const canvas = el('canvas', { 'aria-hidden': 'true' });
    card.append(canvas, el('strong', {}, breedName(breed)));
    card.append(el('small', {}, `${poseName(st.pose)} · ${st.w}×${st.h} · ${st.solution.length} ${t('piecesCount')}`));
    if (locked) card.append(el('span', { class: 'badge' }, 'PRO'));
    if (done) card.append(el('span', { class: 'check' }, '✓'));
    card.addEventListener('click', () => {
      Audio.ui();
      if (locked) return show('pro', { from: 'challenge', species: st.species });
      startStage(st);
    });
    grid.append(card);
    pending.push([canvas, st, locked, breedName(breed)]);
  }
  requestAnimationFrame(() => {
    for (const [canvas, st, locked, label] of pending) catPhoto(canvas, st.species, { thumbnail: true, label, locked });
  });

  app.append(el('div', { class: 'section-head' }, el('h2', {}, t('challengeBoards')),
    el('span', {}, `${groups.boards.filter((b) => b.done).length} / ${groups.boards.length}`)));
  const boards = el('div', { class: 'list' });
  app.append(boards);
  for (const { stage: st, done, solutions } of groups.boards) {
    const breed = st.species ? breedOf.get(st.species) : null;
    const btn = el('button', { type: 'button' });
    btn.append(el('span', {}, el('strong', {}, st.catBoard ? `${breedName(breed)} · ${t('catBoardLabel')}` : st.challenge)));
    btn.append(el('small', { class: 'muted' }, `${t('solutionsFound')} ${solutions}${done ? ' ✓' : ''}`));
    btn.addEventListener('click', () => {
      Audio.ui();
      if (st.pro && !save.pro) return show('pro', { from: 'pent', stage: st.id });
      startStage(st);
    });
    boards.append(btn);
  }

  const noHint = noHintStages();
  const records = save.records || {};
  app.append(el('div', { class: 'section-head' }, el('h2', {}, t('noHintChallenge')),
    el('span', {}, `${Object.keys(records).length} / ${noHint.length}`)));
  app.append(el('p', { class: 'muted note' }, t('noHintDesc')));
  const noHintList = el('div', { class: 'list' });
  app.append(noHintList);
  for (const st of noHint) {
    const breed = breedOf.get(st.species);
    const best = records[st.id];
    const locked = !stageOpen(st, save);
    const btn = el('button', { type: 'button' });
    btn.append(el('span', {}, `${breedName(breed)} · ${poseName(st.pose)}`));
    btn.append(el('small', { class: 'muted' }, locked ? 'PRO' : best ? `${t('bestMoves')} ${best}` : t('noHintStart')));
    btn.addEventListener('click', () => {
      Audio.ui();
      if (locked) return show('pro', { from: 'challenge', species: st.species });
      startStage(st, { mode: 'nohint' });
    });
    noHintList.append(btn);
  }
  app.append(el('div', { class: 'section-head' }, el('h2', {}, t('challengeAll'))));
  const sheet = el('div', { class: 'sheet' });
  for (const row of groups.breeds) {
    const line = el('div', { class: 'row' });
    line.append(el('span', {}, breedName(row.breed)));
    line.append(el('span', { class: 'muted' }, `${row.done} / ${row.total}${row.done === row.total ? ' ✓' : ''}`));
    sheet.append(line);
  }
  app.append(sheet);
}

/* ---------------------------------------------------------- achievements */
function renderAchievements() {
  header(t('achievementsTitle'), 'home');
  const list = Progress.achievements(save);
  const count = list.filter((a) => a.done).length;
  const stat = el('div', { class: 'stat' });
  stat.append(el('strong', {}, `${t('achievementsEarned')} ${count} / ${list.length}`));
  stat.append(el('progress', { max: list.length, value: count }));
  app.append(stat);
  const grid = el('div', { class: 'badge-grid' });
  app.append(grid);
  for (const badge of list) {
    const card = el('div', { class: `badge-card${badge.done ? ' done' : ''}` });
    card.append(el('span', { class: 'badge-icon', 'aria-hidden': 'true' }, badge.icon));
    card.append(el('strong', {}, t(badge.key)));
    card.append(el('small', {}, t(`${badge.key}Desc`)));
    grid.append(card);
  }
}

/* ----------------------------------------------------------- pentomino */
function boardCard(st, list) {
  const locked = st.pro && !save.pro;
  const count = save.solutions[st.id]?.length || 0;
  const btn = el('button', { type: 'button', class: `card board-card${locked ? ' locked' : ''}` });
  const canvas = el('canvas', { 'aria-hidden': 'true' });
  btn.append(canvas);
  const breed = st.species ? breedOf.get(st.species) : null;
  btn.append(el('strong', {}, st.catBoard
    ? `${breedName(breed)} · ${t('catBoardLabel')}`
    : st.challenge));
  const extra = count > 0 ? ` · ✓ ${count}` : '';
  btn.append(el('small', {}, `${st.w}×${st.h} · 12 ${t('piecesCount')}${extra}`));
  if (locked) btn.append(el('span', { class: 'badge' }, 'PRO'));
  if (save.clears[st.id]) btn.append(el('span', { class: 'check' }, '✓'));
  btn.addEventListener('click', () => {
    Audio.ui();
    if (locked) return show('pro', { from: 'pent', stage: st.id });
    startStage(st);
  });
  list.append(btn);
  requestAnimationFrame(() => {
    if (st.image) drawSprite(canvas, st, { padding: 4, locked });
    else drawBoardSprite(canvas, st, { locked, padding: 6 });
  });
  return btn;
}

function renderPent() {
  header(t('pentTitle'), 'home');
  app.append(el('p', { class: 'muted note' }, t('pentDesc')));
  app.append(el('div', { class: 'section-head' }, el('h2', {}, t('pentRect')),
    el('span', {}, `${PENT_STAGES.filter((b) => save.clears[b.id]).length} / ${PENT_STAGES.length}`)));
  const rects = el('div', { class: 'grid two' });
  app.append(rects);
  for (const st of PENT_STAGES) boardCard(st, rects);

  app.append(el('div', { class: 'section-head' }, el('h2', {}, t('pentCat')),
    el('span', {}, `${CAT_BOARDS.filter((b) => save.clears[b.id]).length} / ${CAT_BOARDS.length}`)));
  app.append(el('p', { class: 'muted note' }, t('pentCatHint')));
  const cats = el('div', { class: 'grid two' });
  app.append(cats);
  for (const st of CAT_BOARDS) boardCard(st, cats);

  const comeback = el('button', { type: 'button', class: 'btn soft wide' }, t('playTitle'));
  comeback.addEventListener('click', () => show('play'));
  app.append(comeback);
}

/* --------------------------------------------------------------- daily */
function renderDaily() {
  header(t('dailyPuzzle'), 'home');
  const daily = Progress.dailyStage(save);
  const st = daily.stage;
  const sheet = el('div', { class: 'detail' });
  const art = el('div', { class: 'art' });
  const canvas = el('canvas', { 'aria-hidden': 'true' });
  art.append(canvas);
  sheet.append(art);
  const breed = breedOf.get(st.species);
  sheet.append(el('h2', {}, `${breedName(breed)} · ${poseName(st.pose)}`));
  sheet.append(el('p', { class: 'sub' }, `${daily.key} · ${st.solution.length} ${t('piecesCount')}`));
  requestAnimationFrame(() => catPhoto(canvas, st.species, { thumbnail: false, label: breedName(breed) }));
  const go = el('button', { type: 'button', class: 'btn coral', style: 'width:100%;margin-top:8px' }, daily.done ? t('replay') : t('dailyPlay'));
  go.addEventListener('click', () => startStage(st));
  sheet.append(go);
  app.append(sheet);
}

/* ------------------------------------------------------------- sharing */
// Web Share where the device has it (iOS Safari / WKWebView), clipboard copy
// everywhere else, so the button never ends in a dead tap.
async function copyToClipboard(text) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch { /* fall through to the old copy path */ }
  try {
    const area = el('textarea', { readonly: '', 'aria-hidden': 'true' });
    area.value = text;
    area.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

function shareButton(text, parent, cls = 'btn soft share') {
  const node = el('button', { type: 'button', class: cls }, `↗ ${t('share')}`);
  node.addEventListener('click', async () => {
    Audio.ui();
    if (navigator.share) {
      try {
        await navigator.share({ title: t('appTitle'), text });
        return;
      } catch (error) {
        if (error && (error.name === 'AbortError' || error.name === 'NotAllowedError')) return;
      }
    }
    toast(await copyToClipboard(text) ? t('shareCopied') : t('shareFailed'));
  });
  parent?.append(node);
  return node;
}

function shareHomeText(stats, book) {
  return [
    t('appTitle'),
    t('catsAndPoses'),
    `${t('bookProgress')} ${book.found} / ${book.total} · ${t('stagesCleared')} ${stats.cleared} / ${stats.total}`,
  ].join('\n');
}

function shareResultText(st) {
  const name = breedName(breedOf.get(st.species));
  const line = st.challenge && /×/.test(st.challenge)
    ? `${st.challenge} · ${t('solutionsFound')} ${save.solutions[st.id]?.length || 0}`
    : st.catBoard ? `${name} · ${t('catBoardLabel')}`
      : `${name} · ${poseName(st.pose)}`;
  return [t('appTitle'), line, t('puzzleComplete')].join('\n');
}

/* ---------------------------------------------------------------- quiz */
function renderQuiz() {
  header(t('quizTitle'), 'home');
  const owned = BREEDS.filter((b) => Progress.breedStages(b.species).some((s) => save.clears[s.id]));
  if (!owned.length) {
    const empty = el('div', { class: 'park-empty' });
    empty.append(el('p', {}, t('quizLocked')));
    const go = el('button', { type: 'button', class: 'btn primary' }, t('playHero'));
    go.addEventListener('click', () => startStage(STAGES.find((s) => s.id === 'mike-0')));
    empty.append(go);
    app.append(empty);
    return;
  }
  const tierBar = el('div', { class: 'row quiz-tiers' });
  app.append(tierBar);
  for (const [id, key] of [['beginner', 'quizBeginner'], ['advanced', 'quizAdvanced']]) {
    const choice = button(t(key), () => {
      quizTier = id;
      quizIndex = 0;
      Audio.ui();
      show('quiz');
    }, tierBar, 'secondary');
    choice.setAttribute('aria-pressed', String(quizTier === id));
  }
  const q = Progress.quizQuestion(save, quizIndex, lang(), quizTier);
  const card = el('div', { class: 'quiz-card' });
  card.append(el('h2', {}, t(q.question)));
  const sp = q.species;
  const showPicture = ['quizName', 'quizSilhouette', 'quizOrigin', 'quizTrait', 'quizFamily', 'quizRegion', 'quizRarity', 'quizFlag'].includes(q.variant);
  if (showPicture) {
    // The question is always asked from the species' real photo (the same
    // 130-photo catalogue the book and the collection use), never a drawing.
    const photo = portraitFor({ id: `${sp.id}-0`, species: sp.id, pose: 0 });
    if (photo) {
      const img = el('img', { class: 'quiz-photo', alt: '', decoding: 'async' });
      img.src = portraitURL(photo);
      card.append(img);
    } else {
      const canvas = el('canvas', { 'aria-hidden': 'true' });
      card.append(canvas);
      requestAnimationFrame(() => drawBreedIcon(canvas, sp.id, { padding: 4 }));
    }
  }
  if (q.reveal) card.append(el('p', { class: 'muted' }, speciesName(sp)));
  const label = (value) => (typeof value === 'string' && value.startsWith('quiz') ? t(value) : value);
  const options = el('div', { class: 'quiz-options' });
  card.append(options);
  for (const option of q.options) {
    const btn = el('button', { type: 'button' }, label(option));
    btn.addEventListener('click', () => {
      for (const child of options.children) {
        child.disabled = true;
        if (child.dataset.value === q.correct) child.classList.add('correct');
        else if (child === btn) child.classList.add('wrong');
      }
      save.quiz.answered += 1;
      if (option === q.correct) {
        save.quiz.correct += 1;
        Audio.register(1.2);
      } else Audio.error();
      persist();
      const scoreLine = document.getElementById('quiz-score');
      if (scoreLine) {
        scoreLine.textContent = `${t('quizProgress')} ${quizIndex + 1} · ${L('こたえた', 'Answered')} ${save.quiz.answered} · ${L('せいかい', 'correct')} ${save.quiz.correct}`;
      }
      const answer = el('div', { class: 'answer' });
      answer.append(el('strong', {}, option === q.correct ? t('correctAnswer') : `${t('answerIs')}${label(q.correct)}」`));
      answer.append(el('span', {}, q.fact));
      const next = el('button', { type: 'button', class: 'btn soft' }, t('next') || 'Next');
      next.addEventListener('click', () => {
        quizIndex += 1;
        show('quiz');
      });
      answer.append(next);
      card.append(answer);
      next.focus();
    });
    btn.dataset.value = option;
    options.append(btn);
  }
  app.append(card);
  app.append(el('p', { class: 'muted note', id: 'quiz-score' },
    `${t('quizProgress')} ${quizIndex + 1} · ${L('こたえた', 'Answered')} ${save.quiz.answered} · ${L('せいかい', 'correct')} ${save.quiz.correct}`));
}

/* ------------------------------------------------------------ settings */
function renderSettings() {
  header(t('settingsTitle'), 'home');
  const sheet = el('div', { class: 'sheet' });
  const langRow = el('label', {}, t('language'));
  const select = el('select', {});
  LANGUAGE_NAMES.forEach((name, i) => select.append(el('option', { value: String(i) }, name)));
  select.value = String(save.settings.lang);
  select.addEventListener('change', () => {
    save.settings.lang = Number(select.value);
    persist();
    settingsStyle();
    show('settings');
  });
  langRow.append(select);
  sheet.append(langRow);

  const sizeRow = el('div', { class: 'row' }, t('textSize'));
  const seg = el('div', { class: 'seg' });
  [[0, 'standard'], [1, 'large'], [2, 'xlarge']].forEach(([i, key]) => {
    const btn = el('button', { type: 'button', 'aria-pressed': String(save.settings.size === i) }, t(key));
    btn.addEventListener('click', () => {
      save.settings.size = i;
      persist();
      settingsStyle();
      show('settings');
    });
    seg.append(btn);
  });
  sizeRow.append(seg);
  sheet.append(sizeRow);

  for (const [key, label, options] of [
    ['lift', t('pieceLift'), [t('liftLow'), t('liftNormal'), t('liftHigh')]],
    ['snap', t('snapSensitivity'), [t('snapLow'), t('snapNormal'), t('snapHigh')]],
  ]) {
    const row = el('label', {}, label);
    const select = el('select', {});
    options.forEach((text, i) => select.append(el('option', { value: String(i) }, text)));
    select.value = String(save.settings[key] ?? 1);
    select.addEventListener('change', () => {
      save.settings[key] = Number(select.value);
      persist();
    });
    row.append(select);
    sheet.append(row);
  }

  for (const [key, label] of [['bgm', 'BGM'], ['sfx', t('sfx')], ['vibration', t('vibration')], ['motion', t('reduceMotion')]]) {
    const row = el('label', {});
    const box = el('input', { type: 'checkbox' });
    box.checked = Boolean(save.settings[key]);
    box.addEventListener('change', () => {
      save.settings[key] = box.checked;
      persist();
      settingsStyle();
    });
    row.append(label, box);
    sheet.append(row);
  }
  app.append(sheet);

  const links = el('div', { class: 'sheet' });
  const items = [
    ['rules', t('rules')],
    ['privacy', t('privacy')],
    ['pro', t('pro')],
  ];
  for (const [id, label] of items) {
    const row = el('button', { type: 'button', class: 'row' }, el('span', {}, label), el('span', {}, '›'));
    row.style.cssText = 'width:100%;background:none;border-bottom:1px solid #f2e7d5;border-radius:0';
    row.addEventListener('click', () => show(id));
    links.append(row);
  }
  const restore = el('button', { type: 'button', class: 'row' }, el('span', {}, t('restore')), el('span', {}, '›'));
  restore.style.cssText = 'width:100%;background:none;border-bottom:1px solid #f2e7d5;border-radius:0';
  restore.addEventListener('click', async () => {
    const result = await IAP.restore(lang());
    if (result.entitled) {
      save.pro = true;
      persist();
      toast(t('proBought'));
      show('settings');
    } else toast(t('purchaseFailed') || t('restore'));
  });
  links.append(restore);
  app.append(links);

  const danger = el('div', { class: 'sheet' });
  const reset = el('button', { type: 'button', class: 'row danger' }, el('span', {}, t('resetProgress')), el('span', {}, '›'));
  reset.style.cssText = 'width:100%;background:none;border-radius:0';
  reset.addEventListener('click', () => {
    if (!window.confirm(t('confirmReset'))) return;
    save = JSON.parse(JSON.stringify(Store.DEFAULTS));
    Store.clear();
    persist();
    settingsStyle();
    toast(t('resetDone'));
    show('home');
  });
  danger.append(reset);
  app.append(danger);

  renderTransfer(app);
  app.append(el('p', { class: 'fineprint' }, `${t('version') || 'Version'} ${CONFIG.version} (${CONFIG.build}) · ${CONFIG.bundleId}`));
}

function renderTransfer(parent) {
  const panel = el('details', { class: 'sheet' });
  panel.append(el('summary', {}, t('transferTitle')));
  const area = el('textarea', { rows: '4', 'aria-label': t('transferTitle') });
  area.style.cssText = 'width:100%;margin:10px 0;font:inherit;border-radius:10px;border:1px solid var(--line);padding:8px';
  panel.append(area);
  panel.append(button(t('exportData'), () => {
    area.value = JSON.stringify(save);
    area.select();
  }, panel, 'btn soft'));
  panel.append(button(t('importData'), () => {
    try {
      const data = JSON.parse(area.value);
      if (!data || typeof data !== 'object') throw new Error('bad');
      save = { ...save, ...data, settings: { ...save.settings, ...(data.settings || {}) } };
      /* A save exported before 1.0.2 has no parkLegacy: let the one-time
         migration keep the cats it already earned. */
      if (data.parkLegacy === undefined && !(Number(data.version) >= 3)) save.parkLegacy = null;
      Progress.migratePark(save);
      persist();
      settingsStyle();
      toast(t('imported'));
      show('settings');
    } catch {
      toast(t('importFailed'));
    }
  }, panel, 'btn soft'));
  parent.append(panel);
}

/* -------------------------------------------------------- intermediate */
function renderIntermediate(arg) {
  header(t('intermediate'), 'play');
  const sheet = el('div', { class: 'sheet' });
  sheet.append(el('h2', {}, t('intermediate')), el('p', {}, t('tierIntermediateLine')));
  const bar = el('div', { class: 'progress' }, el('i', { style: `width:${BEGINNER_STAGES.length ? Math.round((beginnerProgress(save) * 100) / BEGINNER_STAGES.length) : 0}%` }));
  sheet.append(bar, el('p', { class: 'muted' }, `${t('beginner')} · ${beginnerProgress(save)} / ${BEGINNER_STAGES.length} · ${t('intermediateHint')}`));
  const go = el('button', { type: 'button', class: 'btn coral', style: 'width:100%;margin-top:12px' }, t('playBeginner'));
  go.addEventListener('click', () => { Audio.ui(); show('play', { kind: 'house', index: 0 }); });
  sheet.append(go);
  const buy = el('button', { type: 'button', class: 'btn primary', style: 'width:100%;margin-top:8px' }, t('seePro'));
  buy.addEventListener('click', () => { Audio.ui(); show('pro', arg?.from || 'play'); });
  sheet.append(buy);
  app.append(sheet);
}

/* ----------------------------------------------------------------- pro */
function renderPro(arg) {
  header(t('pro'), arg?.from || 'home');
  const card = el('div', { class: 'pro-card' });
  card.append(el('div', { class: 'pro-crown' }, '👑'));
  card.append(el('h2', {}, t('proTitle')));
  card.append(el('p', {}, t('proTaglineCats')));
  const canvas = el('canvas', { 'aria-hidden': 'true' });
  card.append(canvas);
  const list = el('ul', { class: 'benefits' });
  for (const key of Progress.proBenefits()) list.append(el('li', {}, t(key)));
  card.append(list);
  if (save.pro) {
    card.append(el('p', { style: 'font-weight:900' }, t('proBought')));
  } else {
    const price = IAP.priceFor(LANGUAGES[lang()]);
    const buy = el('button', { type: 'button', class: 'btn primary big' }, `${t('buy') || 'Buy'}${lang() === 0 ? '' : ' · ' + price}`);
    buy.addEventListener('click', async () => {
      Audio.ui();
      const result = await IAP.purchase();
      if (result.status === 'success') {
        save.pro = true;
        persist();
        Audio.fanfare();
        toast(t('proBought'));
        show('pro', arg);
      } else if (result.status === 'cancelled') toast(t('cancelled') || 'Cancelled');
      else toast(t('purchaseFailed') || 'Purchase failed');
    });
    card.append(buy);
    const restore = el('button', { type: 'button', class: 'btn ghost' }, t('restorePurchase'));
    restore.addEventListener('click', async () => {
      const result = await IAP.restore(lang());
      if (result.entitled) {
        save.pro = true;
        persist();
        toast(t('proBought'));
        show('pro', arg);
      } else toast(t('restorePurchase'));
    });
    card.append(restore);
  }
  const tiers = el('div', { class: 'benefits', id: 'tier-summary' });
  for (const line of [
    `${t('beginner')} · ${t('tierBeginnerLine')}`,
    `${t('intermediate')} · ${t('tierIntermediateLine')}${intermediateOpen(save) ? ' ✓' : ''}`,
    `${t('pro')} · ${t('tierProLine')}`,
  ]) tiers.append(el('p', { style: 'margin:6px 0;font-weight:800' }, line));
  card.append(tiers);
  const note = el('p', { class: 'fineprint', style: 'margin-top:10px' }, t('freeTierCats'));
  card.append(note);
  app.append(card);
  requestAnimationFrame(() => drawBreedIcon(canvas, 'maine_coon', { padding: 4 }));
}

function renderRules() {
  header(t('rulesTitle') || t('rules'), 'settings', t('settingsTitle'));
  const sheet = el('div', { class: 'sheet' });
  for (const key of ['rule1', 'rule2', 'rule3', 'rule4', 'rule5', 'rule6', 'rule7']) {
    const row = el('div', { class: 'row' }, el('span', {}, t(key)));
    row.style.cssText = 'display:block;padding:10px 0;font-weight:700;font-size:.88rem;line-height:1.5';
    sheet.append(row);
  }
  app.append(sheet);
}

function renderPrivacy() {
  header(t('privacy'), 'settings', t('settingsTitle'));
  const sheet = el('div', { class: 'detail' });
  sheet.append(el('p', { style: 'font-size:.9rem;line-height:1.65' }, t('privacyBody')));
  sheet.append(el('p', { style: 'margin-top:10px;font-weight:800' }, CONFIG.contact));
  sheet.append(el('p', { class: 'fineprint' }, CONFIG.repo));
  app.append(sheet);
}

/* ---------------------------------------------------------------- boot */
function boot() {
  settingsStyle();
  renderNav();
  show('home');
  const opening = $('#opening');
  const openingCat = document.getElementById('opening-cat');
  if (openingCat) requestAnimationFrame(() => drawBreedIcon(openingCat, 'mike', { padding: 6 }));
  const close = () => opening.classList.add('gone');
  $('#opening-skip').addEventListener('click', close);
  setTimeout(close, CONFIG.openingMs);
  $('#brand').addEventListener('click', () => show('home'));
  $('#top-settings').addEventListener('click', () => show('settings'));
  $('#top-pro').addEventListener('click', () => show('pro'));
  document.addEventListener('pointerdown', startAudio, { once: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) Audio.pauseAll();
    else Audio.resumeAll();
  });
  window.addEventListener('error', (event) => {
    console.error('buzz-puzzle error', event.message);
  });
}

/* A tiny hook for the Playwright run (?e2e): it uses the same code paths as
   a tap, so the review screens are produced by the real game. */
if (new URLSearchParams(location.search).has('e2e')) {
  window.__e2e = {
    state: () => ({
      page,
      stage: stage?.id || null,
      placed: game ? game.pieces.filter((p) => p.at).length : 0,
      total: game ? game.pieces.length : 0,
      done: Boolean(game?.done),
      pieces: game ? game.pieces.map((p) => ({ label: p.label, cells: p.cells, at: p.at })) : [],
      solution: stage ? stage.solution : null,
      clears: Object.keys(save.clears).length,
      pro: save.pro,
    }),
    solve: () => {
      if (!game || game.done) return false;
      let first = false;
      game.pieces.forEach((piece, index) => {
        if (piece.at) return;
        const pts = stage.solution[index][1];
        const at = [Math.min(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1]))];
        Game.applySolution(piece, stage, index);
        const result = Game.place(game, index, at, save);
        if (result.first) first = true;
      });
      if (game.done) finishStage(first);
      return game.done;
    },
    solveStage: (id) => {
      const target = STAGES.find((s) => s.id === id);
      if (!target) return false;
      startStage(target);
      return true;
    },
    clearStage: (id) => {
      const target = STAGES.find((s) => s.id === id);
      if (!target) return false;
      save.clears[id] = { moves: target.solution.length, time: 60, at: '2026-11-28' };
      save.boards[id] && delete save.boards[id];
      persist();
      return true;
    },
    open: (pageName, arg) => { show(pageName, arg); return true; },
    setPro: (value = true) => { save.pro = Boolean(value); persist(); return save.pro; },
    stages: () => STAGES.map((s) => ({ id: s.id, species: s.species || null, pose: s.pose ?? null, pro: Boolean(s.pro), challenge: s.challenge || null, catBoard: Boolean(s.catBoard) })),
    species: () => SPECIES.map((sp) => sp.id),
    park: () => Progress.parkCats(save).map((b) => b.species),
    parkLegacy: () => [...(save.parkLegacy || [])],
    portrait: (id) => Boolean(portraitFor(STAGES.find((s) => s.id === id))),
    select: (i) => { selectPiece(i); return true; },
    target: (i) => {
      if (!stage) return null;
      const points = stage.solution[i][1];
      return [Math.min(...points.map((p) => p[0])), Math.min(...points.map((p) => p[1]))];
    },
    placeSelected: (at) => { attemptPlace(game.selected, at); return true; },
    placeSome: (count) => {
      if (!game) return false;
      let placed = 0;
      game.pieces.forEach((piece, index) => {
        if (placed >= count || piece.at) return;
        const pts = stage.solution[index][1];
        const at = [Math.min(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1]))];
        Game.applySolution(piece, stage, index);
        if (Game.place(game, index, at, save).ok) placed += 1;
      });
      saveBoard();
      refresh();
      return placed;
    },
  };
}

boot();
