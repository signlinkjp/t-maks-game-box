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
import { accessFor, accessParam, splitLeft, ticketAt } from './entitlement.js';
import { currentTicket, syncTicket, useTicket } from './ticket.js';
import { bestTicket, currentReward, syncReward, useReward, rewardReady, stampsComplete } from './reward.js';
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
  ticket: null,
  reward: null,
  ticketKind: 'standard',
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
  // Either ticket (the one-shot one or the stamp reward) opens PRO while it runs.
  return accessFor(game, { unlocked: state.entitlement.unlocked, ticket: bestTicket(state.ticket, state.reward) });
}

function ticketState() {
  return ticketAt(state.ticket);
}

function rewardState() {
  return ticketAt(state.reward);
}

/** "あと2日5時間" in the player's language. */
function leftText(ms) {
  const left = splitLeft(ms);
  if (left.days > 0) return left.hours > 0 ? t('ticket.left', { d: left.days, h: left.hours }) : t('ticket.leftD', { d: left.days });
  if (left.hours > 0) return t('ticket.leftHm', { h: left.hours, m: left.minutes });
  return t('ticket.leftM', { m: Math.max(1, left.minutes) });
}

function accessible(game) {
  return accessOf(game).canPlay;
}

function playableGames() {
  return state.catalog.games.filter((game) => game.gameStatus === 'playable');
}

/** Titles announced for the next updates, in the order the catalog ranks them. */
function upcomingGames() {
  return state.catalog.games
    .filter((game) => game.gameStatus === 'coming-soon' && Number.isFinite(game.announceRank))
    .sort((a, b) => a.announceRank - b.announceRank);
}

function otherSoonCount() {
  return state.catalog.games.filter((game) => game.gameStatus === 'coming-soon' && !Number.isFinite(game.announceRank)).length;
}

function iconOf(game) {
  return game.icon;
}

function isNew(game) {
  // Every title that arrived with the newest arrival carries a NEW badge until
  // a later build brings in something newer. A build that adds three titles at
  // once (1.4.0) marks all three, not just the two newest by release order; the
  // badge follows the arrival day, which is what the player sees as "new".
  // A title marked `quiet` arrived without an announcement, so it never takes
  // the badge.
  if (game.quiet || !game.addedAt) return false;
  const arrivals = playableGames().filter((entry) => !entry.quiet && entry.addedAt);
  if (!arrivals.length) return false;
  const newest = arrivals.reduce(
    (latest, entry) => (Date.parse(entry.addedAt) > Date.parse(latest) ? entry.addedAt : latest),
    arrivals[0].addedAt
  );
  return Date.parse(game.addedAt) === Date.parse(newest);
}

function dailyPick() {
  // Quiet titles are never pulled forward into the day's spotlight.
  const pool = playableGames().filter((game) => accessOf(game).canPlay && !game.quiet);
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

/** A title renewed in this box build carries its version until the next build. */
function renewed(game) {
  return Boolean(game.renewal && game.renewal.boxVersion === state.catalog.app.versionName);
}

function badgesFor(game) {
  const access = accessOf(game);
  const out = [];
  if (access.kind === 'soon') out.push(badge(t('badge.soon'), 'soon'));
  if (isNew(game) && access.kind !== 'soon' && access.kind !== 'newpro') out.push(badge(t('badge.new'), 'new'));
  if (access.kind === 'free') out.push(badge(t('badge.free'), 'free'));
  if (access.kind === 'unlocked') out.push(badge(t('unlock.ownedTitle'), 'owned'));
  if (access.kind === 'ticket') out.push(badge(t('badge.pro'), 'pro'));
  if (access.kind === 'newpro') out.push(badge(t('badge.newpro', { d: Math.max(1, Math.ceil(access.leftMs / (24 * 60 * 60 * 1000))) }), 'pro'));
  if (renewed(game)) out.push(badge(`${t('badge.updated')} v${game.renewal.version}`, 'update'));
  if (game.online) out.push(badge(t('badge.online'), 'online'));
  return out.join('');
}

function ctaFor(game) {
  const access = accessOf(game);
  const icon = '<svg class="icon icon--sm"><use href="#i-play"></use></svg>';
  if (access.kind === 'soon') return `<span class="game-card__cta game-card__cta--soon">${esc(t('card.soon'))}</span>`;
  if (access.pro && access.kind !== 'free') return `<span class="game-card__cta game-card__cta--pro"><svg class="icon icon--sm"><use href="#i-star"></use></svg>${esc(t('card.pro'))}</span>`;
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
  // "収録" counts every title the box ships, quiet arrivals included; announced
  // titles still to come are a separate row and are not counted here.
  const total = playableGames().length;
  const summary = state.summary;
  const pick = dailyPick();
  const last = state.records.lastGame ? gameById(state.records.lastGame) : null;
  const lastPlayable = last && last.gameStatus === 'playable' ? last : null;
  const newest = playableGames().filter((game) => !game.quiet)
    .sort((a, b) => b.releaseOrder - a.releaseOrder).slice(0, 4);
  const reco = playableGames().slice().sort((a, b) => b.popularity - a.popularity).slice(0, 3);
  const stampsDone = summary.stamps.filter((stamp) => stamp.done).length;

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

    ${ticketCard()}
    ${rewardCard()}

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

    ${newsCard()}

    <div class="section-head"><h2>${esc(t('home.continueTitle'))}</h2></div>
    ${lastPlayable
      ? `<button class="mini-card" type="button" data-open="${esc(lastPlayable.id)}">
           <img class="mini-card__icon" src="${esc(iconOf(lastPlayable))}" alt="" />
           <span><p class="mini-card__title">${esc(lastPlayable.title)}</p><p class="mini-card__sub">${esc(t('card.resume'))}</p></span>
         </button>`
      : `<p class="empty">${esc(t('home.continueNone'))}</p>`}

    <div class="section-head"><h2>${esc(t('home.newTitle'))}</h2><span class="section-head__note">${esc(t('games.count', { n: total }))}</span></div>
    <div class="scroller">${newest.map((game) => miniCard(game)).join('')}</div>

    <div class="section-head"><h2>${esc(t('home.upcomingTitle'))}</h2><span class="section-head__note">${esc(t('home.upcomingNote'))}</span></div>
    <div class="scroller">${upcomingGames().map((game) => upcomingCard(game)).join('')}</div>
    ${otherSoonCount() ? `<p class="upcoming__more">${esc(t('home.upcomingMore', { n: otherSoonCount() }))}</p>` : ''}

    <div class="section-head"><h2>${esc(t('home.recoTitle'))}</h2></div>
    <div class="scroller">${reco.map((game) => miniCard(game)).join('')}</div>
  `;
}

/** The one-shot ticket: untouched, running with its countdown, or spent. */
function ticketCard() {
  if (state.entitlement.unlocked) return '';
  const ticket = ticketState();

  if (ticket.status === 'active') {
    return `
    <section class="ticket ticket--active card" id="ticket-card" data-ticket-state="active">
      <div class="ticket__stub" aria-hidden="true">
        <svg class="ticket__stub-icon" aria-hidden="true"><use href="#i-star"></use></svg>
        <span class="ticket__stub-label">PRO</span>
      </div>
      <div class="ticket__body">
        <p class="ticket__kicker">${esc(t('ticket.activeKicker'))}</p>
        <h2 class="ticket__title">${esc(t('ticket.activeTitle'))}</h2>
        <p class="ticket__text">${esc(t('ticket.activeBody', { left: leftText(ticket.leftMs) }))}</p>
        <div class="ticket__row">
          <span class="badge badge--pro" id="ticket-left"><svg class="icon icon--sm"><use href="#i-sparkle"></use></svg>${esc(leftText(ticket.leftMs))}</span>
          <button class="btn btn--sm btn--primary" type="button" data-ticket-unlock>${esc(t('ticket.activeCta'))}</button>
        </div>
      </div>
    </section>`;
  }

  if (ticket.status === 'expired') {
    return `
    <section class="ticket ticket--expired card" id="ticket-card" data-ticket-state="expired">
      <div class="ticket__stub" aria-hidden="true">
        <svg class="ticket__stub-icon" aria-hidden="true"><use href="#i-star"></use></svg>
        <span class="ticket__stub-label">PRO</span>
      </div>
      <div class="ticket__body">
        <p class="ticket__kicker">${esc(t('ticket.expiredKicker'))}</p>
        <h2 class="ticket__title">${esc(t('ticket.expiredTitle'))}</h2>
        <p class="ticket__text">${esc(t('ticket.expiredBody'))}</p>
        <div class="ticket__row">
          <span class="badge badge--locked">${esc(t('ticket.usedBadge'))}</span>
          <button class="btn btn--sm btn--primary" type="button" data-ticket-unlock>${esc(t('ticket.expiredCta'))}</button>
        </div>
      </div>
    </section>`;
  }

  return `
    <section class="ticket card" id="ticket-card" data-ticket-state="unused">
      <div class="ticket__stub" aria-hidden="true">
        <svg class="ticket__stub-icon" aria-hidden="true"><use href="#i-star"></use></svg>
        <span class="ticket__stub-label">PRO</span>
      </div>
      <div class="ticket__body">
        <p class="ticket__kicker">${esc(t('ticket.kicker'))}</p>
        <h2 class="ticket__title">${esc(t('ticket.title'))}</h2>
        <p class="ticket__text">${esc(t('ticket.body'))}</p>
        <button class="btn btn--gold btn--wide" type="button" id="ticket-use" data-ticket-use><svg class="icon icon--sm" aria-hidden="true"><use href="#i-star"></use></svg>${esc(t('ticket.useCta'))}</button>
      </div>
    </section>`;
}

/* ------------------------------------------------------------------ 1.2.0 --
 * The news column, the request box and the stamp-completion reward ticket.
 *
 * The announcements are the 1.2.0 copy the brief asked for: IAI!!'s PRO
 * renewal, the promise that every game keeps growing, and the release plan.
 * They live here (not in the catalog) because each one is written copy, not a
 * per-title fact: `NEWS` only orders them and dates them, `news.<id>.title` /
 * `news.<id>.body` carry the words in all twelve languages.
 */

const NEWS = [
  { id: 'dec28', date: '2026.12.28' },
  { id: 'dec22', date: '2026.12.22' },
  { id: 'dec19', date: '2026.12.19' },
  { id: 'dec15', date: '2026.12.15' },
  { id: 'renewals', date: '2026.12.14' },
  { id: 'iai', date: '2026.12.11' },
  { id: 'grow', date: '2026.12.11' },
  { id: 'schedule', date: '2026.12.14' }
];

function newsItemHtml(item) {
  const body = t(`news.${item.id}.body`);
  return `<article class="news-item">
      <span class="news-item__date">${esc(item.date)}</span>
      <h3 class="news-item__title">${esc(t(`news.${item.id}.title`))}</h3>
      <p class="news-item__body">${esc(body)}</p>
    </article>`;
}

/** The home column: the newest announcement, then a way into the whole sheet. */
function newsCard() {
  return `<section class="news-card card" id="home-news">
    <div class="news-card__head">
      <h2 class="news-card__title"><svg class="icon icon--sm" aria-hidden="true"><use href="#i-sparkle"></use></svg>${esc(t('news.title'))}</h2>
      <button class="news-more" type="button" id="open-news">${esc(t('news.more'))}</button>
    </div>
    ${NEWS.slice(0, 1).map(newsItemHtml).join('')}
  </section>`;
}

/**
 * The request box. The button is a mail draft on the player's own phone: the
 * box has no server and sends nothing itself, and the player decides whether
 * the mail leaves.
 */
function requestBlock() {
  const to = 't.maks.ts@gmail.com';
  const subject = encodeURIComponent(t('request.subject'));
  const body = encodeURIComponent(`${t('request.body')}\n\n— T-maks Game Box ${state.catalog.app.versionName}`);
  return `<h2>${esc(t('request.title'))}</h2>
    <p>${esc(t('request.body'))}</p>
    <a class="btn btn--primary" href="mailto:${to}?subject=${subject}&body=${body}" id="request-mail">${esc(t('request.cta'))}</a>
    <p class="request-note">${esc(t('request.note'))}</p>`;
}

function renderNewsSheet() {
  $('news-list').innerHTML = NEWS.map(newsItemHtml).join('');
  $('news-request').innerHTML = requestBlock();
}

function openNews() {
  renderNewsSheet();
  openSheet('sheet-news');
}

/* ------------------------------------------------------- the reward ticket -- */

function rewardCard() {
  if (state.entitlement.unlocked) return '';
  const running = rewardState();
  const ready = rewardReady(state.summary, state.reward);

  if (running.status === 'active') {
    return `
    <section class="ticket ticket--reward card" id="reward-card" data-reward-state="active">
      <div class="ticket__stub" aria-hidden="true">
        <svg class="ticket__stub-icon"><use href="#i-star"></use></svg>
        <span class="ticket__stub-label">3日</span>
      </div>
      <div class="ticket__body">
        <p class="ticket__kicker">${esc(t('ticket.activeKicker'))}</p>
        <h2 class="ticket__title">${esc(t('stamp.rewardTitle'))}</h2>
        <p class="ticket__text">${esc(t('ticket.activeBody', { left: leftText(running.leftMs) }))}</p>
        <div class="ticket__row">
          <span class="badge badge--pro">${esc(leftText(running.leftMs))}</span>
          <button class="btn btn--sm btn--primary" type="button" data-ticket-unlock>${esc(t('ticket.activeCta'))}</button>
        </div>
      </div>
    </section>`;
  }

  if (!ready) return '';

  return `
    <section class="ticket ticket--reward card" id="reward-card" data-reward-state="unused">
      <div class="ticket__stub" aria-hidden="true">
        <svg class="ticket__stub-icon"><use href="#i-star"></use></svg>
        <span class="ticket__stub-label">3日</span>
      </div>
      <div class="ticket__body">
        <p class="ticket__kicker">${esc(t('home.statsStamps'))} 5/5</p>
        <h2 class="ticket__title">${esc(t('stamp.rewardTitle'))}</h2>
        <p class="ticket__text">${esc(t('stamp.rewardBody'))}</p>
        <button class="btn btn--gold btn--wide" type="button" data-reward-use><svg class="icon icon--sm" aria-hidden="true"><use href="#i-star"></use></svg>${esc(t('stamp.rewardCta'))}</button>
      </div>
    </section>`;
}

/** The line under the stamps on the records tab. */
function rewardRow() {
  const running = rewardState();
  const ready = rewardReady(state.summary, state.reward);
  const done = state.summary.stamps.filter((stamp) => stamp.done).length;
  if (!ready && running.status !== 'active' && !stampsComplete(state.summary)) {
    return `<p class="empty">${esc(t('stamp.rewardBody'))}</p>`;
  }
  if (ready) {
    return `<button class="stamp-reward card card--pressable" type="button" data-reward-use>
      <span class="stamp-reward__seal">5/5</span>
      <span><span class="stamp__name">${esc(t('stamp.rewardTitle'))}</span><br><span class="stamp__desc">${esc(t('stamp.rewardBody'))}</span></span>
    </button>`;
  }
  const text = running.status === 'active'
    ? t('ticket.activeBody', { left: leftText(running.leftMs) })
    : t('stamp.rewardUsed');
  return `<div class="stamp-reward card">
    <span class="stamp-reward__seal">${done}/5</span>
    <span><span class="stamp__name">${esc(t('stamp.rewardTitle'))}</span><br><span class="stamp__desc">${esc(text)}</span></span>
  </div>`;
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

function upcomingCard(game) {
  return `
    <button class="mini-card mini-card--soon" type="button" data-soon="${esc(game.id)}">
      <img class="mini-card__icon" src="${esc(iconOf(game))}" alt="" loading="lazy" />
      <span>
        <p class="mini-card__title">${esc(game.title)}</p>
        <p class="mini-card__sub">${badge(t('badge.soon'), 'soon')}</p>
      </span>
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
      <span class="section-head__note">${esc(t('games.count', { n: playableGames().length }))}</span>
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
        <span class="game-card__title${game.title.length > 9 ? ' game-card__title--long' : ''}">${esc(game.title)}</span>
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
    <div class="section-head"><h2>${esc(t('stamp.rewardTitle'))}</h2></div>
    ${rewardRow()}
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
      <button class="setting setting--button" type="button" id="open-news-row">
        <span class="setting__label">${esc(t('news.title'))}</span>
        <span class="setting__value"><svg class="icon icon--sm"><use href="#i-chevron"></use></svg></span>
      </button>
      <button class="setting setting--button" type="button" id="open-request-row">
        <span class="setting__label">${esc(t('request.menu'))}</span>
        <span class="setting__value"><svg class="icon icon--sm"><use href="#i-chevron"></use></svg></span>
      </button>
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
      <div class="about"><strong>${esc(t('settings.about'))}</strong><br>${esc(t('settings.aboutBody'))}<br><span class="about__note">${esc(t('unlock.individualNote'))}</span></div>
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
  resetReader();
}

function openReader(src, titleKey) {
  if (!src) return;
  const frame = $('reader-frame');
  const title = $('reader-title');
  if (title) title.textContent = t(titleKey || 'settings.privacy');
  if (frame) {
    frame.title = t(titleKey || 'settings.privacy');
    frame.removeAttribute('srcdoc');
    frame.src = src;
  }
  openSheet('sheet-reader');
}

function resetReader() {
  const frame = $('reader-frame');
  if (!frame) return;
  frame.removeAttribute('srcdoc');
  frame.src = 'about:blank';
}

/* --------------------------------------------------------------- licenses --
 * The license sheet is the one screen Apple reads line by line: it must not
 * name another store or another mobile platform. So the shared text lives in
 * licenses.txt and the platform's own libraries live in licenses-ios.txt or
 * licenses-android.txt, and only the running platform's file is added. */

const PLATFORM_LICENSES = { ios: 'licenses-ios.txt', android: 'licenses-android.txt' };

function readerPlatform() {
  const kind = billing && typeof billing.platform === 'function' ? billing.platform() : 'test';
  // Android shows what the Play build carries; the iOS build and the web
  // preview show the Apple frameworks instead.
  return kind === 'android' ? 'android' : 'ios';
}

async function licenseText(platform) {
  const wanted = PLATFORM_LICENSES[platform] ? platform : readerPlatform();
  const shared = await fetch('licenses.txt', { cache: 'no-cache' }).then((response) => response.text());
  let extra = '';
  try {
    extra = await fetch(PLATFORM_LICENSES[wanted], { cache: 'no-cache' }).then((response) => response.text());
  } catch (error) { /* the shared notices still stand on their own */ }
  const text = shared.trim();
  return extra.trim() ? `${text}\n\n${extra.trim()}\n` : `${text}\n`;
}

/** A .txt shown as a page instead of a monospace dump that breaks mid-word. */
function textReaderHtml(text) {
  const lines = String(text || '').split('\n');
  const title = (lines.shift() || '').trim();
  const blocks = lines.join('\n').trim().split(/\n{2,}/).map((block) => block.replace(/\s+$/, '')).filter(Boolean);
  const body = blocks.map((block) => {
    const blockLines = block.split('\n');
    // A block whose lines all start with two spaces is a list of credits.
    const list = blockLines.every((line) => /^ {2}\S/.test(line));
    const value = (list ? blockLines.map((line) => line.replace(/^ {2}/, '')) : blockLines).join('\n');
    // A short single line is a section label, not a sentence.
    if (!list && blockLines.length === 1 && value.length <= 36 && !/[.!?]$/.test(value)) return `<p class="doc__head">${esc(value)}</p>`;
    return `<p class="doc__${list ? 'list' : 'text'}">${esc(value)}</p>`;
  }).join('');
  return `<!doctype html><html lang="${esc(state.settings.language)}"><head><meta charset="utf-8" />`
    + '<meta name="viewport" content="width=device-width, initial-scale=1" />'
    + '<style>'
    + 'html{-webkit-text-size-adjust:100%}'
    + 'body{margin:0;padding:16px 18px 30px;background:#fffdf6;color:#3f2a14;'
    + 'font:15px/1.62 "Noto Sans JP","Hiragino Sans","Hiragino Kaku Gothic ProN",system-ui,-apple-system,sans-serif;font-weight:500}'
    + '.doc__title{margin:0 0 14px;font-size:17px;font-weight:900;line-height:1.35;color:#40260f}'
    + 'p{margin:0 0 10px;white-space:pre-wrap;overflow-wrap:break-word}'
    + '.doc__head{margin:16px 0 6px;font-size:14.5px;font-weight:900;color:#40260f}'
    + '.doc__list{padding-left:14px}'
    + '</style></head><body>'
    + `<p class="doc__title">${esc(title)}</p>${body}`
    + '</body></html>';
}

async function openLicenses() {
  const title = $('reader-title');
  if (title) title.textContent = t('settings.licenses');
  openSheet('sheet-reader');
  let text = '';
  try { text = await licenseText(); } catch (error) { text = t('settings.licenses'); }
  const frame = $('reader-frame');
  if (!frame) return;
  frame.title = t('settings.licenses');
  frame.removeAttribute('src');
  frame.srcdoc = textReaderHtml(text);
}

function closeAllSheets() {
  for (const sheet of document.querySelectorAll('.sheet')) {
    sheet.hidden = true;
  }
  resetReader();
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
  if (lead) lead.textContent = t('unlock.lead');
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

  // The player can also buy a favourite as its own app; the box pass is not the
  // only way in. Same sentence in the settings sheet and the store copy memo.
  const individual = $('unlock-individual');
  if (individual) individual.textContent = t('unlock.individualNote');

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

/* ---------------------------------------------------------------- ticket --
 * One ticket per device: the sheet asks before the 72 hours start, because a
 * press cannot be taken back. */

function renderTicketSheet() {
  // The same sheet presses either ticket; only the words change.
  const reward = state.ticketKind === 'reward';
  $('ticket-sheet-title').textContent = reward ? t('stamp.rewardTitle') : t('ticket.confirmTitle');
  $('ticket-sheet-body').textContent = reward ? t('stamp.rewardBody') : t('ticket.confirmBody');
  $('ticket-sheet-note').textContent = reward ? t('stamp.rewardConfirmNote') : t('ticket.confirmNote');
  $('ticket-sheet-use').textContent = reward ? t('stamp.rewardCta') : t('ticket.confirmUse');
  $('ticket-sheet-later').textContent = t('ticket.confirmLater');
}

function openTicketConfirm(kind = 'standard') {
  state.ticketKind = kind;
  renderTicketSheet();
  openSheet('sheet-ticket');
}

async function useTicketNow() {
  closeSheet('sheet-ticket');
  if (state.ticketKind === 'reward') {
    state.reward = await useReward();
    renderAll();
    toast(t('ticket.usedToast'));
    return;
  }
  const before = ticketState().status;
  state.ticket = await useTicket();
  renderAll();
  if (before !== 'active') toast(t('ticket.usedToast'));
}

/* ------------------------------------------------------------- navigation -- */

function launch(game) {
  const access = accessOf(game);
  if (access.kind === 'soon') {
    toast(t('card.soon'));
    return;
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
  const soonTarget = event.target.closest('[data-soon]');
  if (soonTarget) {
    const game = gameById(soonTarget.getAttribute('data-soon'));
    toast(game ? `${game.title} — ${t('card.soon')}` : t('card.soon'));
    return;
  }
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
  // The news sheet is reachable from the home column, the settings row and the
  // request row (which opens on the request box, the last thing in the sheet).
  if (event.target.closest('#open-news') || event.target.closest('#open-news-row') || event.target.closest('#open-request-row')) {
    openNews();
    return;
  }
  if (event.target.closest('#restore-purchase')) {
    restorePurchase();
    return;
  }
  if (event.target.closest('[data-ticket-use]')) {
    openTicketConfirm('standard');
    return;
  }
  if (event.target.closest('[data-reward-use]')) {
    openTicketConfirm('reward');
    return;
  }
  if (event.target.closest('[data-ticket-unlock]')) {
    state.unlockReason = 'default';
    renderUnlockSheet();
    openSheet('sheet-unlock');
    return;
  }
  const reader = event.target.closest('[data-reader]');
  if (reader) {
    event.preventDefault();
    if (reader.getAttribute('data-reader') === 'licenses') {
      openLicenses();
    } else {
      openReader(reader.getAttribute('href'), reader.getAttribute('data-reader-title'));
    }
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

/* -------------------------------------------------------------- safe area --
 * iOS draws the box's WebView under the status bar (the box paints its own
 * insets), and in that setup `env(safe-area-inset-top)` can come back as 0,
 * which leaves the brand row — and any section head scrolled to the top —
 * behind the clock and the Dynamic Island. The native view knows the real
 * inset, so it is asked once at boot and the answer is written onto
 * --tgb-safe-*; the CSS environment value stays the fallback everywhere else
 * (the web preview, an iPhone browser, Android).
 */

function envInset(side) {
  const probe = document.createElement('div');
  probe.style.cssText = `position:fixed;left:-9999px;top:-9999px;width:0;height:0;padding-${side}:env(safe-area-inset-${side}, 0px)`;
  document.body.appendChild(probe);
  const style = getComputedStyle(probe);
  const value = parseFloat(style[`padding${side[0].toUpperCase()}${side.slice(1)}`]) || 0;
  probe.remove();
  return value;
}

async function applySafeArea() {
  const cap = window.Capacitor;
  if (!cap || typeof cap.isNativePlatform !== 'function' || !cap.isNativePlatform()) return;
  document.documentElement.dataset.shell = 'native';
  const sides = ['top', 'right', 'bottom', 'left'];
  const values = {};
  for (const side of sides) values[side] = envInset(side);

  const shell = cap.Plugins && cap.Plugins.TGamesShell;
  if (shell && typeof shell.safeArea === 'function') {
    try {
      const answer = await shell.safeArea();
      if (answer) {
        for (const side of sides) {
          const value = Number(answer[side]);
          if (Number.isFinite(value)) values[side] = Math.max(values[side], value);
        }
      }
    } catch (error) { /* the environment values stand */ }
  }

  // An iPhone in portrait always has a status bar to clear, even when neither
  // the environment nor an older native build reports one: 20px is the smallest
  // status bar iOS has used. (Android's WebView is inset by the system, so its
  // environment value is already the truth.)
  const platform = typeof cap.getPlatform === 'function' ? cap.getPlatform() : 'ios';
  if (platform === 'ios' && window.innerHeight >= window.innerWidth && values.top < 20) values.top = 20;

  // The values are minimums, not replacements: the CSS takes whichever is
  // larger (the environment or this), so a rotation or a split-screen resize
  // still follows the system.
  const root = document.documentElement.style;
  for (const side of sides) {
    if (values[side] > 0) root.setProperty(`--tgb-safe-${side}`, `${values[side]}px`);
  }
}

/** The top bar gets its edge only once something is scrolling under it. */
function watchTopbar() {
  const bar = document.querySelector('.topbar');
  if (!bar) return;
  const sync = () => bar.classList.toggle('is-scrolled', window.scrollY > 4);
  window.addEventListener('scroll', sync, { passive: true });
  sync();
}

/* The reward ticket is a surprise, so it is announced once per device. */
const REWARD_NOTICE = 'tgb.rewardNotice.v1';

function announceReward() {
  if (!rewardReady(state.summary, state.reward)) return;
  try {
    if (window.localStorage.getItem(REWARD_NOTICE)) return;
    window.localStorage.setItem(REWARD_NOTICE, '1');
  } catch (error) { return; }
  setTimeout(() => toast(t('stamp.rewardEarned')), 700);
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
  // The Keychain copy is the truth after a reinstall; on the web this is just
  // the local record. Reading it before the first render avoids a flash of an
  // unused ticket on a device that already spent it.
  state.ticket = currentTicket();
  try { state.ticket = await syncTicket() || state.ticket; } catch (error) { /* local copy stands */ }
  // The stamp reward ticket is a second, independent 72-hour window.
  state.reward = currentReward();
  try { state.reward = await syncReward() || state.reward; } catch (error) { /* local copy stands */ }
  applySafeArea();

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

  // Coming back from a game.
  if (String(location.hash || '').startsWith('#unlock')) {
    state.unlockReason = 'default';
    renderUnlockSheet();
    openSheet('sheet-unlock');
    try { history.replaceState(null, '', location.pathname + location.search); } catch (error) { /* ignore */ }
  }

  $('main').addEventListener('click', onPanelClick);
  $('lang-btn').addEventListener('click', () => { renderLangList(); openSheet('sheet-lang'); });
  watchTopbar();
  announceReward();
  $('unlock-buy').addEventListener('click', buy);
  $('unlock-restore').addEventListener('click', async () => {
    await restorePurchase();
    renderUnlockSheet();
  });
  $('ticket-sheet-use').addEventListener('click', useTicketNow);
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
    state.ticket = currentTicket();
    state.reward = currentReward();
    renderAll();
  });

  // A running ticket counts down on screen, and ends without a reload.
  let lastTicketStatus = ticketState().status;
  setInterval(() => {
    const status = ticketState().status;
    const changed = status !== lastTicketStatus;
    lastTicketStatus = status;
    if (changed) { renderAll(); return; }
    if (status !== 'active') return;
    const card = $('ticket-card');
    const stamp = ticketState();
    if (card) {
      const badgeNode = card.querySelector('#ticket-left');
      if (badgeNode) badgeNode.textContent = leftText(stamp.leftMs);
      const text = card.querySelector('.ticket__text');
      if (text) text.textContent = t('ticket.activeBody', { left: leftText(stamp.leftMs) });
    }
  }, 30000);

  // Testing / automation hook — read-only view plus explicit actions.
  window.__TGB__ = {
    ready: true,
    state: () => ({
      locale: state.settings.language,
      tab: state.tab,
      unlocked: state.entitlement.unlocked,
      source: state.entitlement.source,
      ticket: ticketState(),
      reward: rewardState(),
      rewardReady: rewardReady(state.summary, state.reward),
      games: state.catalog.games.map((game) => ({
        id: game.id, title: game.title, status: game.gameStatus, tier: game.tier, icon: game.icon, genre: game.genre,
        announceRank: game.announceRank ?? null, quiet: Boolean(game.quiet),
        renewal: game.renewal ?? null, access: accessOf(game)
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
    useTicket: useTicketNow,
    openTicketConfirm,
    openNews,
    rewardReady: () => rewardReady(state.summary, state.reward),
    billing: () => ({ platform: billing.platform(), mode: billing.mode(), price: billing.price, offers: billing.offers }),
    launch: (id) => { const game = gameById(id); if (game) launch(game); },
    licenseText: (platform) => licenseText(platform),
    openLicenses,
    handleBack
  };
  document.documentElement.dataset.ready = 'true';
}

boot().catch((error) => {
  document.body.innerHTML = `<pre style="padding:20px;white-space:pre-wrap">T-maks Game Box failed to start.\n${esc(error && error.stack ? error.stack : error)}</pre>`;
  console.error(error);
});
