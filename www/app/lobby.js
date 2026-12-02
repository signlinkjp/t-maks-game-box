/* ===========================================================================
 * T-maks Game Box — lobby
 *
 * Four tabs (home / games / records / settings), the unlock sheet and the
 * language sheet. No framework: everything is a small render function so the
 * whole shell stays readable on a phone and cheap in a WebView.
 * =========================================================================== */

import {
  KEYS, TEXT_SIZES, loadSettings, saveSettings, loadRecords, recordsSummary,
  formatDuration, loadEntitlement
} from './store.js';
import { accessFor, accessParam, loadTrials, markTrialUsed } from './entitlement.js';
import { createBilling } from './billing.js';

const I18N = window.TGB_I18N;
const LOCALE_LABELS = {
  ja: '日本語', en: 'English', ko: '한국어', 'zh-Hans': '简体中文', 'zh-Hant': '繁體中文',
  es: 'Español', fr: 'Français', de: 'Deutsch', pt: 'Português', it: 'Italiano',
  hi: 'हिन्दी', id: 'Bahasa Indonesia'
};
const GENRE_KEYS = { puzzle: 'filter.puzzle', versus: 'filter.versus', reflex: 'filter.reflex', '3d': 'filter.3d' };

const state = {
  catalog: null,
  settings: null,
  records: null,
  summary: null,
  entitlement: null,
  trials: {},
  tab: 'home',
  filter: 'all',
  sort: 'new',
  busy: false,
  unlockReason: 'default'
};

let billing = null;

/* ------------------------------------------------------------------ i18n -- */

function t(key, vars) {
  const table = (I18N.strings[state.settings && state.settings.language]) || I18N.strings[I18N.fallback] || {};
  let text = table[key];
  if (text === undefined) text = (I18N.strings[I18N.fallback] || {})[key];
  if (text === undefined) return key;
  if (vars) {
    for (const [name, value] of Object.entries(vars)) {
      text = text.split(`{${name}}`).join(String(value));
    }
  }
  return text;
}

function applyStaticTranslations() {
  document.documentElement.lang = state.settings.language;
  document.title = 'T-maks Game Box';
  for (const node of document.querySelectorAll('[data-i18n]')) {
    node.textContent = t(node.getAttribute('data-i18n'));
  }
  const langLabel = document.getElementById('lang-btn-label');
  if (langLabel) langLabel.textContent = LOCALE_LABELS[state.settings.language] || state.settings.language;
  document.getElementById('lang-btn').setAttribute('aria-label', t('settings.language'));
}

/* ----------------------------------------------------------------- utils -- */

const $ = (id) => document.getElementById(id);

function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

let toastTimer = 0;
function toast(message) {
  const node = $('toast');
  node.textContent = message;
  node.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { node.hidden = true; }, 2200);
}

function gameById(id) {
  return state.catalog.games.find((game) => game.id === id) || null;
}

function accessOf(game) {
  return accessFor(game, { unlocked: state.entitlement.unlocked, trials: state.trials });
}

function accessible(game) {
  return accessOf(game).canPlay;
}

function playableGames() {
  return state.catalog.games.filter((game) => game.gameStatus === 'playable');
}

function iconOf(game) {
  return game.icon;
}

function isNew(game) {
  // The last two additions carry a NEW badge until the next one ships.
  const ordered = playableGames().slice().sort((a, b) => b.releaseOrder - a.releaseOrder);
  return ordered.slice(0, 2).some((entry) => entry.id === game.id);
}

function dailyPick() {
  const pool = playableGames().filter((game) => accessOf(game).canPlay);
  if (!pool.length) return playableGames()[0] || state.catalog.games[0];
  const now = new Date();
  const key = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
  let hash = 0;
  for (let i = 0; i < key.length; i += 1) hash = (hash * 31 + key.charCodeAt(i)) % 100003;
  return pool[hash % pool.length];
}

function badge(text, kind) {
  return `<span class="badge badge--${kind}">${esc(text)}</span>`;
}

function badgesFor(game) {
  const access = accessOf(game);
  const out = [];
  if (access.kind === 'soon') out.push(badge(t('badge.soon'), 'soon'));
  if (isNew(game) && access.kind !== 'soon') out.push(badge(t('badge.new'), 'new'));
  if (access.kind === 'free') out.push(badge(t('badge.free'), 'free'));
  if (access.kind === 'unlocked') out.push(badge(t('unlock.ownedTitle'), 'owned'));
  if (access.kind === 'newfree') out.push(badge(t('badge.newfree', { n: access.daysLeft }), 'new'));
  if (access.kind === 'trial') out.push(badge(t('badge.trial'), 'popular'));
  if (access.kind === 'trial-used') out.push(badge(t('badge.trialUsed'), 'locked'));
  if (access.kind === 'trial-used') out.push(badge(t('badge.locked'), 'locked'));
  if (game.online) out.push(badge(t('badge.online'), 'online'));
  return out.join('');
}

function ctaFor(game) {
  const access = accessOf(game);
  const icon = '<svg class="icon icon--sm"><use href="#i-play"></use></svg>';
  if (access.kind === 'soon') return `<span class="game-card__cta game-card__cta--soon">${esc(t('card.soon'))}</span>`;
  if (access.kind === 'trial-used') return `<span class="game-card__cta game-card__cta--lock"><svg class="icon icon--sm"><use href="#i-lock"></use></svg>${esc(t('card.locked'))}</span>`;
  if (access.kind === 'newfree') return `<span class="game-card__cta">${icon}${esc(t('card.newfree'))}</span>`;
  if (access.kind === 'trial') return `<span class="game-card__cta">${icon}${esc(t('card.trial'))}</span>`;
  const played = state.records.games[game.id] && state.records.games[game.id].launches > 0;
  return `<span class="game-card__cta">${icon}${esc(played ? t('card.resume') : t('card.play'))}</span>`;
}

/* --------------------------------------------------------------- rendering -- */

function renderAll() {
  applyStaticTranslations();
  document.documentElement.dataset.textSize = state.settings.textSize;
  renderHome();
  renderGames();
  renderRecords();
  renderSettings();
}

function renderHome() {
  const panel = $('panel-home');
  const total = state.catalog.games.length;
  const summary = state.summary;
  const pick = dailyPick();
  const last = state.records.lastGame ? gameById(state.records.lastGame) : null;
  const lastPlayable = last && last.gameStatus === 'playable' ? last : null;
  const newest = playableGames().slice().sort((a, b) => b.releaseOrder - a.releaseOrder).slice(0, 3);
  const reco = playableGames().slice().sort((a, b) => b.popularity - a.popularity).slice(0, 3);
  const stampsDone = summary.stamps.filter((stamp) => stamp.done).length;

  const ownCount = state.catalog.games.filter((g) => g.tier === 'box' && g.gameStatus === 'playable').length;

  panel.innerHTML = `
    <section class="hero card">
      <img class="hero__img" src="${esc(state.catalog.brand.feature)}" alt="" fetchpriority="high" />
      <div class="hero__body">
        <p class="hero__eyebrow"><svg class="icon icon--sm"><use href="#i-sparkle"></use></svg>${esc(t('home.eyebrow'))}</p>
        <h1 class="hero__title">${esc(t('home.heroTitle'))}</h1>
        <p class="hero__text">${esc(state.entitlement.unlocked ? t('home.heroOwned') : t('home.heroBody'))}</p>
        <div class="hero__cta">
          ${state.entitlement.unlocked
            ? `<span class="badge badge--owned"><svg class="icon icon--sm"><use href="#i-check"></use></svg>${esc(t('unlock.ownedTitle'))}</span>`
            : `<button class="btn btn--primary" id="hero-unlock" type="button">${esc(t('home.heroCta'))}<span aria-hidden="true">→</span></button>`}
        </div>
      </div>
    </section>

    <div class="stats">
      <div class="stat"><span class="stat__value">${total}</span><span class="stat__label">${esc(t('home.statsGames'))}</span></div>
      <div class="stat"><span class="stat__value">${summary.playedCount}</span><span class="stat__label">${esc(t('home.statsPlayed'))}</span></div>
      <div class="stat"><span class="stat__value">${stampsDone}/${summary.stamps.length}</span><span class="stat__label">${esc(t('home.statsStamps'))}</span></div>
    </div>

    <section class="today card">
      <div class="today__row">
        <img class="today__icon" src="${esc(iconOf(pick))}" alt="" />
        <div>
          <p class="hero__eyebrow" style="margin-bottom:2px">${esc(t('home.todayTitle'))}</p>
          <h2 class="today__title">${esc(pick.title)}</h2>
          <p class="today__text">${esc(t('home.todayBody'))}</p>
        </div>
      </div>
      <button class="btn btn--gold btn--wide" type="button" data-open="${esc(pick.id)}">${esc(t('home.todayCta'))}</button>
    </section>

    <div class="section-head"><h2>${esc(t('home.continueTitle'))}</h2></div>
    ${lastPlayable
      ? `<button class="mini-card" type="button" data-open="${esc(lastPlayable.id)}">
           <img class="mini-card__icon" src="${esc(iconOf(lastPlayable))}" alt="" />
           <span><p class="mini-card__title">${esc(lastPlayable.title)}</p><p class="mini-card__sub">${esc(t('card.resume'))}</p></span>
         </button>`
      : `<p class="empty">${esc(t('home.continueNone'))}</p>`}

    <div class="section-head"><h2>${esc(t('home.newTitle'))}</h2><span class="section-head__note">${esc(t('games.count', { n: total }))}</span></div>
    <div class="scroller">${newest.map((game) => miniCard(game)).join('')}</div>

    <div class="section-head"><h2>${esc(t('home.recoTitle'))}</h2></div>
    <div class="scroller">${reco.map((game) => miniCard(game)).join('')}</div>
  `;
}

function miniCard(game) {
  const locked = !accessible(game) && game.gameStatus === 'playable';
  return `
    <button class="mini-card" type="button" data-open="${esc(game.id)}">
      <img class="mini-card__icon" src="${esc(iconOf(game))}" alt="" />
      <span>
        <p class="mini-card__title">${esc(game.title)}</p>
        <p class="mini-card__sub">${esc(t(`game.${game.id}.desc`))}</p>
      </span>
      ${locked ? '<svg class="icon" style="flex:none;color:#a03a00"><use href="#i-lock"></use></svg>' : ''}
    </button>`;
}

function renderGames() {
  const panel = $('panel-games');
  const filters = [
    ['all', t('filter.all')],
    ['puzzle', t('filter.puzzle')],
    ['versus', t('filter.versus')],
    ['reflex', t('filter.reflex')],
    ['3d', t('filter.3d')]
  ];
  const sorts = [
    ['new', t('sort.new')],
    ['popular', t('sort.popular')],
    ['name', t('sort.name')]
  ];
  panel.innerHTML = `
    <div class="chips" role="toolbar">
      ${filters.map(([id, label]) => `<button class="chip" type="button" data-filter="${id}" aria-pressed="${state.filter === id}">${esc(label)}</button>`).join('')}
    </div>
    <div class="sortbar">
      <span class="section-head__note">${esc(t('games.count', { n: state.catalog.games.length }))}</span>
      <select class="select" id="sort-select" aria-label="Sort">
        ${sorts.map(([id, label]) => `<option value="${id}" ${state.sort === id ? 'selected' : ''}>${esc(label)}</option>`).join('')}
      </select>
    </div>
    <div class="grid" id="games-grid"></div>
  `;
  renderGrid();
}

function renderGrid() {
  const grid = $('games-grid');
  if (!grid) return;
  let games = state.catalog.games.slice();
  if (state.filter !== 'all') games = games.filter((game) => game.genre.includes(state.filter));
  if (state.sort === 'new') games.sort((a, b) => b.releaseOrder - a.releaseOrder);
  if (state.sort === 'popular') games.sort((a, b) => b.popularity - a.popularity);
  if (state.sort === 'name') games.sort((a, b) => a.title.localeCompare(b.title));
  // Playable titles first; "coming soon" keeps the long tail visible.
  games.sort((a, b) => (a.gameStatus === 'playable' ? 0 : 1) - (b.gameStatus === 'playable' ? 0 : 1));

  grid.innerHTML = games.map((game) => `
    <button class="game-card${game.gameStatus === 'coming-soon' ? ' game-card--soon' : ''}${accessible(game) ? '' : ' game-card--locked'}" type="button" data-open="${esc(game.id)}">
      <img class="game-card__icon" src="${esc(iconOf(game))}" alt="" loading="lazy" />
      <span class="game-card__main">
        <span class="game-card__title">${esc(game.title)}</span>
        <span class="game-card__desc">${esc(t(`game.${game.id}.desc`))}</span>
        <span class="game-card__meta">${badgesFor(game)}</span>
      </span>
      ${ctaFor(game)}
    </button>`).join('');
}

function renderRecords() {
  const panel = $('panel-records');
  const summary = state.summary;
  const played = summary.played.slice().sort((a, b) => (state.records.games[b].ms || 0) - (state.records.games[a].ms || 0));

  panel.innerHTML = `
    <div class="big-stats">
      <div class="big-stat"><span class="big-stat__value">${esc(formatDuration(summary.totalMs))}</span><span class="big-stat__label">${esc(t('records.playtime'))}</span></div>
      <div class="big-stat"><span class="big-stat__value">${summary.launches}</span><span class="big-stat__label">${esc(t('records.launches'))}</span></div>
      <div class="big-stat"><span class="big-stat__value">${summary.playedCount}<span style="font-size:0.9rem;color:#8a6a44">/${playableGames().length}</span></span><span class="big-stat__label">${esc(t('records.clears'))}</span></div>
      <div class="big-stat"><span class="big-stat__value">${summary.streak}</span><span class="big-stat__label">${esc(t('records.streak'))}</span></div>
    </div>

    <div class="section-head"><h2>${esc(t('records.byGame'))}</h2><span class="section-head__note">${esc(t('records.today', { n: summary.today }))}</span></div>
    ${played.length ? played.map((id) => {
      const game = gameById(id);
      if (!game) return '';
      const entry = state.records.games[id];
      return `<div class="record-row">
        <img src="${esc(iconOf(game))}" alt="" />
        <span><span class="record-row__name">${esc(game.title)}</span><br><span class="record-row__meta">${esc(t('records.launches'))} ${entry.launches || 0}</span></span>
        <span class="record-row__time">${esc(formatDuration(entry.ms || 0))}</span>
      </div>`;
    }).join('') : `<p class="empty">${esc(t('records.empty'))}</p>`}

    <div class="section-head"><h2>${esc(t('records.stamps'))}</h2></div>
    <div class="stamps">
      ${summary.stamps.map((stamp) => `
        <div class="stamp${stamp.done ? '' : ' stamp--locked'}">
          <span class="stamp__seal">${stamp.done ? '済' : stamp.progress.split('/')[0]}</span>
          <span><span class="stamp__name">${esc(t(stamp.nameKey))}</span><br><span class="stamp__desc">${esc(t(stamp.descKey))}</span></span>
        </div>`).join('')}
    </div>
  `;
}

function renderSettings() {
  const panel = $('panel-settings');
  const s = state.settings;
  const isTest = billing.mode() === 'test';
  panel.innerHTML = `
    <div class="settings-group">
      <button class="setting setting--button" type="button" id="open-lang">
        <span class="setting__label">${esc(t('settings.language'))}</span>
        <span class="setting__value">${esc(LOCALE_LABELS[s.language])}<svg class="icon icon--sm"><use href="#i-chevron"></use></svg></span>
      </button>
      ${toggleRow('sound', t('settings.sound'), s.sound)}
      ${toggleRow('bgm', t('settings.bgm'), s.bgm)}
      ${toggleRow('vibration', t('settings.vibration'), s.vibration)}
      <div class="setting">
        <span class="setting__label">${esc(t('settings.textSize'))}</span>
        <span class="segmented" role="group">
          ${TEXT_SIZES.map((size) => `<button type="button" data-textsize="${size}" aria-pressed="${s.textSize === size}">${esc(t(size === 'standard' ? 'settings.textStandard' : size === 'large' ? 'settings.textLarge' : 'settings.textXLarge'))}</button>`).join('')}
        </span>
      </div>
    </div>

    <div class="settings-group">
      <button class="setting setting--button" type="button" id="restore-purchase">
        <span class="setting__label">${esc(t('settings.restore'))}</span>
        <span class="setting__value">${state.entitlement.unlocked ? esc(t('unlock.ownedTitle')) : ''}<svg class="icon icon--sm"><use href="#i-chevron"></use></svg></span>
      </button>
      ${isTest ? `<div class="setting"><span class="setting__label">${esc(t('settings.testMode'))}<span class="setting__hint">${esc(t('settings.testNote'))}</span></span>${switchHtml('testMode', s.testMode)}</div>` : ''}
    </div>

    <div class="settings-group">
      <a class="setting" href="privacy.html" data-reader="privacy" data-reader-title="settings.privacy">
        <span class="setting__label">${esc(t('settings.privacy'))}</span>
        <span class="setting__value"><svg class="icon icon--sm"><use href="#i-chevron"></use></svg></span>
      </a>
      <a class="setting" href="licenses.txt" data-reader="licenses" data-reader-title="settings.licenses">
        <span class="setting__label">${esc(t('settings.licenses'))}</span>
        <span class="setting__value"><svg class="icon icon--sm"><use href="#i-chevron"></use></svg></span>
      </a>
      <div class="setting">
        <span class="setting__label">${esc(t('settings.version'))}</span>
        <span class="setting__value">${esc(state.catalog.app.versionName)}</span>
      </div>
    </div>

    <div class="settings-group">
      <div class="about"><strong>${esc(t('settings.about'))}</strong><br>${esc(t('settings.aboutBody'))}</div>
    </div>
  `;
}

function toggleRow(key, label, on) {
  return `<div class="setting">
    <span class="setting__label">${esc(label)}</span>
    ${switchHtml(key, on)}
  </div>`;
}

function switchHtml(key, on) {
  return `<button class="switch" type="button" role="switch" aria-checked="${on ? 'true' : 'false'}" data-toggle="${key}" aria-label="${esc(key)}"></button>`;
}

/* ----------------------------------------------------------------- sheets -- */

function openSheet(id) {
  const sheet = $(id);
  if (!sheet) return;
  sheet.hidden = false;
  document.body.style.overflow = 'hidden';
  const focusable = sheet.querySelector('button, [href]');
  if (focusable) focusable.focus({ preventScroll: true });
}

function closeSheet(id) {
  const sheet = id ? $(id) : document.querySelector('.sheet:not([hidden])');
  if (!sheet) return;
  sheet.hidden = true;
  document.body.style.overflow = '';
  const frame = sheet.querySelector('iframe');
  if (frame) frame.src = 'about:blank';
}

function openReader(src, titleKey) {
  if (!src) return;
  const frame = $('reader-frame');
  const title = $('reader-title');
  if (title) title.textContent = t(titleKey || 'settings.privacy');
  if (frame) {
    frame.title = t(titleKey || 'settings.privacy');
    frame.src = src;
  }
  openSheet('sheet-reader');
}

function closeAllSheets() {
  for (const sheet of document.querySelectorAll('.sheet')) {
    sheet.hidden = true;
    const frame = sheet.querySelector('iframe');
    if (frame) frame.src = 'about:blank';
  }
  document.body.style.overflow = '';
}

function renderUnlockSheet() {
  const price = billing.price;
  const offers = billing.offers || {};
  const priceText = price.label || t('unlock.price', { price: price.now });
  const introLabel = price.introLabel || (price.intro ? `¥${price.intro}` : '');
  // Only promise the first-month price while the store says this account is
  // still eligible; a lapsed subscriber gets the win-back offer instead.
  const introEligible = price.introEligible !== false;
  const winBack = offers.winBack && offers.winBack.eligible ? offers.winBack : null;
  const lead = $('unlock-lead');
  if (lead) {
    lead.textContent = state.unlockReason === 'trial'
      ? t('unlock.fromTrial')
      : state.unlockReason === 'newfree'
        ? t('unlock.fromNewFree')
        : t('unlock.lead');
  }
  const priceNode = $('unlock-price');
  priceNode.innerHTML = state.entitlement.unlocked
    ? `<span class="price__now"><svg class="icon" style="color:#12744c"><use href="#i-check"></use></svg></span><span class="price__was">${esc(t('unlock.ownedTitle'))}</span>`
    : `<span class="price__now">${esc(priceText)}${esc(t('unlock.perMonth'))}</span>${winBack
        ? `<span class="price__intro price__intro--winback">${esc(t('unlock.offerWinBack', { price: winBack.label || `¥${winBack.price}` }))}</span>`
        : introEligible && introLabel ? `<span class="price__intro">${esc(t('unlock.priceIntro', { intro: introLabel }))}</span>` : ''}`;

  const noteNode = document.getElementById('unlock-price-note');
  if (noteNode) noteNode.textContent = t('unlock.priceNote');

  $('unlock-benefits').innerHTML = ['unlock.b1', 'unlock.b2', 'unlock.b3', 'unlock.b4']
    .map((key) => `<li><svg class="icon"><use href="#i-check"></use></svg><span>${esc(t(key))}</span></li>`).join('');

  // The three promises under the price: founding-member price, the free games
  // staying free, and a one-tap cancel. Same copy on iOS and Android.
  const assurances = $('unlock-assurances');
  if (assurances) {
    assurances.innerHTML = ['unlock.assurePrice', 'unlock.assureFree', 'unlock.assureCancel']
      .map((key) => `<p class="assurance" role="listitem"><svg class="icon icon--sm"><use href="#i-check"></use></svg><span>${esc(t(key))}</span></p>`).join('');
  }

  const buy = $('unlock-buy');
  buy.textContent = state.entitlement.unlocked ? t('unlock.ownedBody') : t('unlock.cta');
  buy.disabled = state.entitlement.unlocked || state.busy;

  const note = $('unlock-note');
  if (billing.mode() === 'test') {
    note.textContent = `${t('unlock.testBadge')} — ${t('unlock.testNote')}`;
  } else {
    note.textContent = '';
  }
}

/* ------------------------------------------------------------- navigation -- */

function launch(game) {
  const access = accessOf(game);
  if (access.kind === 'soon') {
    toast(t('card.soon'));
    return;
  }
  if (!access.canPlay) {
    state.unlockReason = access.kind === 'trial-used' ? 'trial' : 'default';
    renderUnlockSheet();
    openSheet('sheet-unlock');
    return;
  }
  if (access.kind === 'trial') {
    state.trials = markTrialUsed(game.id);
    try { sessionStorage.setItem('tgb.trialJustUsed', game.id); } catch (error) { /* ignore */ }
  }
  try {
    const records = loadRecords();
    records.lastGame = game.id;
    records.lastAt = Date.now();
    window.localStorage.setItem(KEYS.records, JSON.stringify(records));
    window.localStorage.setItem(KEYS.lastGame, JSON.stringify({ id: game.id, at: Date.now() }));
  } catch (error) { /* the launch matters more than the bookmark */ }
  location.href = `games/${game.id}/index.html?access=${accessParam(access)}`;
}

/* ----------------------------------------------------------------- events -- */

function onPanelClick(event) {
  const openTarget = event.target.closest('[data-open]');
  if (openTarget) {
    const game = gameById(openTarget.getAttribute('data-open'));
    if (game) launch(game);
    return;
  }
  const filter = event.target.closest('[data-filter]');
  if (filter) {
    state.filter = filter.getAttribute('data-filter');
    for (const chip of document.querySelectorAll('[data-filter]')) {
      chip.setAttribute('aria-pressed', String(chip === filter));
    }
    renderGrid();
    return;
  }
  const toggle = event.target.closest('[data-toggle]');
  if (toggle) {
    const key = toggle.getAttribute('data-toggle');
    state.settings[key] = !state.settings[key];
    saveSettings(state.settings);
    toggle.setAttribute('aria-checked', String(state.settings[key]));
    if (key === 'testMode') {
      state.entitlement = billing.entitlement;
      renderSettings();
    }
    return;
  }
  const size = event.target.closest('[data-textsize]');
  if (size) {
    state.settings.textSize = size.getAttribute('data-textsize');
    saveSettings(state.settings);
    document.documentElement.dataset.textSize = state.settings.textSize;
    renderSettings();
    return;
  }
  if (event.target.closest('#open-lang')) {
    renderLangList();
    openSheet('sheet-lang');
    return;
  }
  if (event.target.closest('#restore-purchase')) {
    restorePurchase();
    return;
  }
  const reader = event.target.closest('[data-reader]');
  if (reader) {
    event.preventDefault();
    openReader(reader.getAttribute('href'), reader.getAttribute('data-reader-title'));
  }
}

function renderLangList() {
  const list = $('lang-list');
  list.innerHTML = state.catalog.locales.map((locale) => `
    <button type="button" data-locale="${locale}" aria-pressed="${state.settings.language === locale}">
      <span>${esc(LOCALE_LABELS[locale] || locale)}</span>
      ${state.settings.language === locale ? '<svg class="icon icon--sm"><use href="#i-check"></use></svg>' : ''}
    </button>`).join('');
}

function setLocale(locale) {
  if (!state.catalog.locales.includes(locale)) return;
  state.settings.language = locale;
  saveSettings(state.settings);
  closeSheet('sheet-lang');
  renderAll();
  renderUnlockSheet();
  if (state.tab === 'settings') renderSettings();
}

async function buy() {
  if (state.busy || state.entitlement.unlocked) return;
  state.busy = true;
  renderUnlockSheet();
  $('unlock-note').textContent = t('unlock.working');
  const result = await billing.purchase();
  state.busy = false;
  state.entitlement = billing.entitlement;
  renderAll();
  renderUnlockSheet();
  if (result.ok) {
    closeSheet('sheet-unlock');
    toast(t('unlock.done'));
  } else {
    $('unlock-note').textContent = t('unlock.failed');
  }
}

async function restorePurchase() {
  const result = await billing.restore();
  state.entitlement = billing.entitlement;
  renderAll();
  toast(result.ok ? t('settings.restoreDone') : t('settings.restoreNone'));
}

function switchTab(tab) {
  state.tab = tab;
  for (const panel of document.querySelectorAll('[data-panel]')) {
    panel.hidden = panel.dataset.panel !== tab;
  }
  for (const button of document.querySelectorAll('[data-tab]')) {
    button.classList.toggle('is-active', button.dataset.tab === tab);
    button.setAttribute('aria-current', button.dataset.tab === tab ? 'page' : 'false');
  }
  if (tab === 'settings') renderSettings();
  if (tab === 'records') renderRecords();
  window.scrollTo({ top: 0 });
}

/* Android back: sheet → tab → exit (second press). */
let lastBackAt = 0;
function handleBack() {
  const sheet = document.querySelector('.sheet:not([hidden])');
  if (sheet) {
    closeSheet(sheet.id);
    return true;
  }
  if (state.tab !== 'home') {
    switchTab('home');
    return true;
  }
  const now = Date.now();
  if (now - lastBackAt < 1500) {
    exitApp();
  } else {
    lastBackAt = now;
    toast(t('toast.back'));
  }
  return true;
}

function exitApp() {
  const plugins = (window.Capacitor && window.Capacitor.Plugins) || {};
  if (plugins.TGamesShell && typeof plugins.TGamesShell.exitApp === 'function') {
    try { plugins.TGamesShell.exitApp(); return; } catch (error) { /* ignore */ }
  }
  toast(t('toast.back'));
}

/* ------------------------------------------------------------------- boot -- */

async function boot() {
  const catalog = await fetch('catalog.json', { cache: 'no-cache' }).then((response) => response.json());
  // `status` in the catalog is the packing state; the lobby reads `gameStatus`.
  catalog.games = catalog.games.map((game) => ({ ...game, gameStatus: game.status || 'playable' }));
  state.catalog = catalog;

  state.settings = loadSettings(catalog.locales, catalog.fallbackLocale);
  state.records = loadRecords();
  state.summary = recordsSummary(state.records, catalog);
  state.entitlement = loadEntitlement();
  state.trials = loadTrials();

  billing = createBilling({
    app: catalog.app,
    settings: state.settings,
    t: (key, vars) => t(key, vars)
  });
  billing.refresh().then(() => {
    state.entitlement = billing.entitlement;
    renderAll();
  });
  billing.loadPrice().then(() => renderUnlockSheet());

  renderAll();
  renderUnlockSheet();
  renderLangList();
  switchTab('home');

  // A game's "buy PRO" button lands here with #unlock: open the pass sheet.
  if (String(location.hash || '').startsWith('#unlock')) {
    state.unlockReason = 'default';
    renderUnlockSheet();
    openSheet('sheet-unlock');
    try { history.replaceState(null, '', location.pathname + location.search); } catch (error) { /* ignore */ }
  }

  // Coming back from the one allowed trial play.
  try {
    const justTried = sessionStorage.getItem('tgb.trialJustUsed');
    if (justTried) {
      sessionStorage.removeItem('tgb.trialJustUsed');
      setTimeout(() => toast(t('trial.usedToast')), 450);
    }
  } catch (error) { /* ignore */ }

  $('main').addEventListener('click', onPanelClick);
  $('lang-btn').addEventListener('click', () => { renderLangList(); openSheet('sheet-lang'); });
  $('unlock-buy').addEventListener('click', buy);
  $('unlock-restore').addEventListener('click', async () => {
    await restorePurchase();
    renderUnlockSheet();
  });
  $('lang-list').addEventListener('click', (event) => {
    const button = event.target.closest('[data-locale]');
    if (button) setLocale(button.getAttribute('data-locale'));
  });
  document.addEventListener('click', (event) => {
    if (event.target.closest('[data-close-sheet]')) closeAllSheets();
    const tab = event.target.closest('[data-tab]');
    if (tab) switchTab(tab.dataset.tab);
    if (event.target.closest('#hero-unlock')) {
      state.unlockReason = 'default';
      renderUnlockSheet();
      openSheet('sheet-unlock');
    }
    if (event.target.closest('#unlock-open')) {
      state.unlockReason = 'default';
      renderUnlockSheet();
      openSheet('sheet-unlock');
    }
  });
  document.addEventListener('change', (event) => {
    if (event.target.id === 'sort-select') {
      state.sort = event.target.value;
      renderGrid();
    }
  });

  window.addEventListener('tgamesboxBack', (event) => {
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    handleBack();
  });
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeAllSheets();
  });

  // Refreshed records (e.g. after coming back from a game with bfcache).
  window.addEventListener('pageshow', () => {
    state.records = loadRecords();
    state.summary = recordsSummary(state.records, catalog);
    state.entitlement = loadEntitlement();
    state.trials = loadTrials();
    renderAll();
  });

  // Testing / automation hook — read-only view plus explicit actions.
  window.__TGB__ = {
    ready: true,
    state: () => ({
      locale: state.settings.language,
      tab: state.tab,
      unlocked: state.entitlement.unlocked,
      source: state.entitlement.source,
      games: state.catalog.games.map((game) => ({
        id: game.id, title: game.title, status: game.gameStatus, tier: game.tier, icon: game.icon, genre: game.genre,
        access: accessOf(game)
      })),
      summary: {
        played: state.summary.playedCount, launches: state.summary.launches,
        totalMs: state.summary.totalMs, stamps: state.summary.stamps.filter((s) => s.done).length
      }
    }),
    setLocale,
    switchTab,
    buy,
    restore: restorePurchase,
    billing: () => ({ platform: billing.platform(), mode: billing.mode(), price: billing.price, offers: billing.offers }),
    launch: (id) => { const game = gameById(id); if (game) launch(game); },
    handleBack
  };
  document.documentElement.dataset.ready = 'true';
}

boot().catch((error) => {
  document.body.innerHTML = `<pre style="padding:20px;white-space:pre-wrap">T-maks Game Box failed to start.\n${esc(error && error.stack ? error.stack : error)}</pre>`;
  console.error(error);
});
