/* ===========================================================================
 * T-maks Game Box — bridge (games/{id}/index.html loads this first)
 *
 * Runs as a classic script in <head>, before any game module, so that:
 *   1. localStorage keys that are not already namespaced get "{gameId}:" added
 *   2. the game's PRO flag is written (in the box every game is PRO)
 *   3. the box settings (language / sound / BGM / vibration / text size) are
 *      pushed into the game's own storage keys
 *   4. a small "box" tab is added so the player can always get back
 *   5. share links point at the box, not at the game's old store page
 *   6. window.TGamesBox exists for games that want it
 *
 * The game's own files are never edited — this is the only insert.
 * =========================================================================== */
(function () {
  'use strict';

  var CONFIG = window.__TGB_GAME__ || {};
  var script = document.currentScript;
  var gameId = CONFIG.id || (script && script.getAttribute('data-game')) || '';
  if (!gameId) {
    var path = String(location.pathname || '');
    var match = path.match(/games\/([^/]+)\//);
    gameId = match ? match[1] : 'unknown';
  }

  var nativePlatform = !!(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform());
  var MODE = nativePlatform ? 'native' : 'web';

  var BACK_LABEL = {
    ja: 'ロビーに戻る', en: 'Back to the lobby', ko: '로비로 돌아가기', 'zh-Hans': '返回大厅', 'zh-Hant': '返回大廳',
    es: 'Volver al vestíbulo', fr: 'Retour au hall', de: 'Zurück zur Lobby', pt: 'Voltar ao saguão',
    it: 'Torna alla lobby', hi: 'लॉबी पर लौटें', id: 'Kembali ke lobi'
  };

  // The box tab and its confirm dialog, in the box's twelve languages. The tab
  // sits at the top of the screen (clear of the games' corner controls) and
  // never leaves in one tap: a game's unsaved progress is worth one question.
  // Its short "back" word sits next to a house icon, so the way home reads at
  // a glance and the pill stays narrow enough not to cover the games' headers.
  var CHROME = {
    ja: { tab: '戻る', ask: 'ロビーに戻りますか？', note: 'いまのゲームの進行は保存されません。', stay: 'ゲームを続ける', leave: 'ロビーに戻る' },
    en: { tab: 'Back', ask: 'Back to the lobby?', note: 'Your progress in this game is not saved.', stay: 'Keep playing', leave: 'Back to lobby' },
    ko: { tab: '뒤로', ask: '로비로 돌아갈까요?', note: '지금 게임의 진행 상황은 저장되지 않습니다.', stay: '계속 플레이', leave: '로비로 돌아가기' },
    'zh-Hans': { tab: '返回', ask: '返回大厅吗？', note: '当前游戏的进度不会被保存。', stay: '继续游戏', leave: '返回大厅' },
    'zh-Hant': { tab: '返回', ask: '返回大廳嗎？', note: '目前遊戲的進度不會被儲存。', stay: '繼續遊戲', leave: '返回大廳' },
    es: { tab: 'Atrás', ask: '¿Volver al vestíbulo?', note: 'El progreso de esta partida no se guarda.', stay: 'Seguir jugando', leave: 'Volver al vestíbulo' },
    fr: { tab: 'Retour', ask: 'Retourner au hall ?', note: 'La progression de cette partie n’est pas enregistrée.', stay: 'Continuer à jouer', leave: 'Retour au hall' },
    de: { tab: 'Zurück', ask: 'Zurück zur Lobby?', note: 'Der Fortschritt dieses Spiels wird nicht gespeichert.', stay: 'Weiterspielen', leave: 'Zurück zur Lobby' },
    pt: { tab: 'Voltar', ask: 'Voltar ao saguão?', note: 'O progresso desta partida não é salvo.', stay: 'Continuar jogando', leave: 'Voltar ao saguão' },
    it: { tab: 'Indietro', ask: 'Tornare alla lobby?', note: 'I progressi di questa partita non vengono salvati.', stay: 'Continua a giocare', leave: 'Torna alla lobby' },
    hi: { tab: 'वापस', ask: 'लॉबी पर वापस जाएँ?', note: 'इस खेल की प्रगति सहेजी नहीं जाएगी।', stay: 'खेलना जारी रखें', leave: 'लॉबी पर लौटें' },
    id: { tab: 'Lobi', ask: 'Kembali ke lobi?', note: 'Kemajuan permainan ini tidak disimpan.', stay: 'Lanjut bermain', leave: 'Kembali ke lobi' }
  };
  var LOBBY_STORE_URL = (CONFIG.app && CONFIG.app.storeUrl) || 'https://play.google.com/store/apps/details?id=jp.signlink.tgamesbox';

  // Where the lobby is, relative to this page. A game's entry sits at
  // games/{id}/index.html (../../index.html); a bridge page below it, like
  // ICE WOLF's 2d/ and 3d/ pages, is one level further down for each folder
  // (../../../index.html). Derived from the path, never hard-coded, so one
  // bridge serves every page of a multi-screen game.
  var LOBBY_PATH = (function () {
    var path = String(location.pathname || '');
    var match = path.match(/\/games\/[^/]+\/(.+)$/);
    if (!match) return '../../index.html';
    var parts = match[1].split('/');
    parts.pop();
    return '../../' + parts.map(function () { return '../'; }).join('') + 'index.html';
  })();

  // ---------------------------------------------------------------- storage

  var rawStorage = null;
  try { rawStorage = window.localStorage; } catch (error) { rawStorage = null; }

  var prefixes = (CONFIG.storagePrefixes || []).slice();
  var ownPrefix = gameId + ':';

  function isNamespaced(key) {
    if (!key) return false;
    if (key.indexOf('tgb.') === 0) return true;
    if (key.indexOf(ownPrefix) === 0) return true;
    for (var i = 0; i < prefixes.length; i++) {
      if (key.indexOf(prefixes[i]) === 0) return true;
    }
    return false;
  }

  function mapKey(key) {
    key = String(key);
    return isNamespaced(key) ? key : ownPrefix + key;
  }

  var storage = rawStorage;

  if (rawStorage) {
    var shim = {
      getItem: function (key) { return rawStorage.getItem(mapKey(key)); },
      setItem: function (key, value) {
        try {
          rawStorage.setItem(mapKey(key), String(value));
          warnIfHeavy();
        } catch (error) {
          notify('tgamesbox:storageFull', { key: String(key) });
          throw error;
        }
      },
      removeItem: function (key) { rawStorage.removeItem(mapKey(key)); },
      clear: function () {
        // Only the keys this bridge created. A game's own namespaced data and the
        // box's PRO seeds are left alone so a "reset" can never lock the box.
        var doomed = [];
        for (var i = 0; i < rawStorage.length; i++) {
          var key = rawStorage.key(i);
          if (key && key.indexOf(ownPrefix) === 0) doomed.push(key);
        }
        doomed.forEach(function (key) { rawStorage.removeItem(key); });
      },
      key: function (index) { return rawStorage.key(index); }
    };
    Object.defineProperty(shim, 'length', { get: function () { return rawStorage.length; } });
    try {
      Object.defineProperty(window, 'localStorage', { configurable: true, get: function () { return shim; } });
      storage = shim;
    } catch (error) {
      storage = rawStorage; // extremely old WebView: run without the guard
    }
  }

  var heavyReported = false;
  function warnIfHeavy() {
    if (!rawStorage || heavyReported) return;
    try {
      var bytes = 0;
      for (var i = 0; i < rawStorage.length; i++) {
        var key = rawStorage.key(i) || '';
        var value = rawStorage.getItem(key) || '';
        bytes += (key.length + value.length) * 2;
      }
      if (bytes > 1.5 * 1024 * 1024) {
        heavyReported = true;
        log('storageHeavy', { bytes: bytes });
        if (window.console && console.warn) console.warn('[T-maks Game Box] localStorage is above 1.5MB:', bytes);
      }
    } catch (error) { /* measuring must never break a game */ }
  }

  // -------------------------------------------------------------- utilities

  function readJson(key) {
    try {
      var text = rawStorage ? rawStorage.getItem(key) : null;
      return text ? JSON.parse(text) : null;
    } catch (error) { return null; }
  }

  function writeJson(key, value) {
    try {
      if (rawStorage) rawStorage.setItem(key, JSON.stringify(value));
    } catch (error) { /* quota: the game keeps running on its in-memory copy */ }
  }

  function setByPath(target, path, value) {
    if (!path) return value;
    var parts = String(path).split('.');
    var node = target;
    for (var i = 0; i < parts.length - 1; i++) {
      var part = parts[i];
      if (!node[part] || typeof node[part] !== 'object') node[part] = {};
      node = node[part];
    }
    node[parts[parts.length - 1]] = value;
    return target;
  }

  function mapValue(value, valueMap) {
    if (!valueMap) return value;
    var key = String(value);
    return Object.prototype.hasOwnProperty.call(valueMap, key) ? valueMap[key] : value;
  }

  // ------------------------------------------------------------ box settings

  var SETTINGS_KEY = 'tgb.settings.v1';

  function boxSettings() {
    return readJson(SETTINGS_KEY) || null;
  }

  var settings = boxSettings() || { language: '', sound: true, bgm: true, vibration: true, textSize: 'standard' };

  // ------------------------------------------------------------- PRO seeding
  // Written before the game's modules run: the game sees "already owned".
  // A game opened in its normal version (`access=basic`) must NOT keep an old
  // PRO flag, or a ticket that has ended would leave the game unlocked: the
  // same keys the seed writes are switched off before its modules run. The
  // pre-ticket values (`trial`, `newfree`) still mean "no PRO".

  var access = 'pro';
  try {
    var params = new URLSearchParams(location.search || '');
    var requested = params.get('access');
    if (requested === 'basic' || requested === 'trial' || requested === 'newfree') access = requested;
  } catch (error) { access = 'pro'; }
  var seedPro = access === 'pro';

  // A seed with no `path` and an object value (LINEZAP writes a whole record)
  // is switched off field by field; anything else is simply set to false or
  // removed, which is what each game's own storage format reads as "not PRO".
  var PRO_OFF_FIELDS = ['entitled', 'owned', 'purchased', 'pro'];

  function clearProSeed(seed) {
    if (!seed || !seed.key || !rawStorage) return;
    if (seed.type === 'localStorage') {
      rawStorage.removeItem(seed.key);
      return;
    }
    if (seed.type !== 'localStorage-json') return;
    if (seed.path) {
      var record = readJson(seed.key) || {};
      writeJson(seed.key, setByPath(record, seed.path, false));
      return;
    }
    if (seed.value && typeof seed.value === 'object') {
      var copy = readJson(seed.key) || {};
      PRO_OFF_FIELDS.forEach(function (field) {
        if (Object.prototype.hasOwnProperty.call(seed.value, field)) copy[field] = false;
      });
      writeJson(seed.key, copy);
      return;
    }
    rawStorage.removeItem(seed.key);
  }

  if (seedPro) {
    (CONFIG.proSeed || []).forEach(function (seed) {
      if (!seed || !seed.key) return;
      try {
        if (seed.type === 'localStorage') {
          rawStorage && rawStorage.setItem(seed.key, String(seed.value));
        } else if (seed.type === 'localStorage-json') {
          var current = readJson(seed.key) || {};
          var next = seed.path ? setByPath(current, seed.path, seed.value) : seed.value;
          writeJson(seed.key, next);
        }
      } catch (error) { log('proSeedFailed', { key: seed.key }); }
    });
  } else {
    (CONFIG.proSeed || []).forEach(function (seed) {
      try { clearProSeed(seed); } catch (error) { log('proClearFailed', { key: seed && seed.key }); }
    });
  }

  // ------------------------------------------------------- settings seeding

  function applySettings() {
    if (!rawStorage || !boxSettings()) return; // no box settings yet: leave the game as it is
    var map = CONFIG.settingsMap || {};
    Object.keys(map).forEach(function (name) {
      // A setting can name one target or a list of them: ICE WOLF keeps one
      // format for its 3D game (a JSON settings object) and another for its 2D
      // classic (a plain on/off key), so the box writes both.
      var targets = Array.isArray(map[name]) ? map[name] : [map[name]];
      targets.forEach(function (target) {
        if (!target || !target.key) return;
        var value = settings[name];
        if (value === undefined || value === null) return;
        value = mapValue(value, target.valueMap);
        try {
          if (target.type === 'localStorage') {
            rawStorage.setItem(target.key, String(value));
          } else {
            var current = readJson(target.key) || {};
            var next = target.path ? setByPath(current, target.path, value) : value;
            writeJson(target.key, next);
          }
        } catch (error) { /* a locked storage must not stop the game */ }
      });
    });
    // A game's save format sometimes needs a value of its own before the box
    // setting is accepted (NIN×2 resets the text size unless the format
    // version is 2). These are declared per game in the catalog, never guessed.
    // `type: 'localStorage'` writes a plain string key; otherwise the value is
    // merged into the JSON record at `key`.
    (CONFIG.settingsExtra || []).forEach(function (extra) {
      if (!extra || !extra.key) return;
      try {
        if (extra.type === 'localStorage') {
          rawStorage.setItem(extra.key, String(extra.value));
          return;
        }
        var current = readJson(extra.key) || {};
        writeJson(extra.key, extra.path ? (setByPath(current, extra.path, extra.value), current) : extra.value);
      } catch (error) { /* a locked storage must not stop the game */ }
    });
  }

  applySettings();

  // --------------------------------------------------- compatibility plugins
  // In the browser (web preview / E2E) there is no Capacitor runtime, and the
  // games check for their native plugin before using it. These shims answer with
  // the box's truth: PRO is owned, audio falls back to the game's Web Audio.

  function installShims() {
    var cap = window.Capacitor;
    if (!cap) {
      cap = {};
      window.Capacitor = cap;
    }
    if (typeof cap.isNativePlatform !== 'function') cap.isNativePlatform = function () { return false; };
    if (typeof cap.getPlatform !== 'function') cap.getPlatform = function () { return 'web'; };
    if (!cap.Plugins) cap.Plugins = {};
    var plugins = cap.Plugins;

    function define(name, api) {
      if (!plugins[name]) plugins[name] = api;
    }

    var product = function (id) {
      return {
        id: id,
        productId: id,
        displayPrice: '¥300',
        displayName: 'PRO',
        description: 'PRO (unlocked in the box)',
        price: 300,
        currencyCode: 'JPY'
      };
    };

    var storeKit = {
      getProducts: function (options) {
        var ids = (options && options.ids) || [];
        return Promise.resolve({ products: ids.map(product) });
      },
      entitlement: function () { return Promise.resolve({ entitled: seedPro, available: true, source: seedPro ? 'box' : 'none' }); },
      purchase: function () {
        if (seedPro) return Promise.resolve({ status: 'purchased', entitled: true, verified: true });
        deferUnlock();
        return Promise.resolve({ status: 'box', entitled: false, verified: false, reason: 'box' });
      },
      restore: function () {
        if (seedPro) return Promise.resolve({ entitled: true, verified: true, restored: 1 });
        deferUnlock();
        return Promise.resolve({ entitled: false, verified: false, restored: 0 });
      }
    };
    define('StoreKit', storeKit);
    define('IceWolfStoreKit', {
      proStatus: function () { return Promise.resolve({ pro: seedPro, entitled: seedPro, source: seedPro ? 'box' : 'none' }); },
      purchase: function () {
        if (seedPro) return Promise.resolve({ status: 'purchased', verified: true, pro: true });
        deferUnlock();
        return Promise.resolve({ status: 'box', verified: false, pro: false });
      },
      restore: function () { return Promise.resolve({ verified: seedPro, pro: seedPro }); }
    });
    define('ElevenProBilling', {
      purchase: function () {
        if (seedPro) return Promise.resolve({ verified: true });
        deferUnlock();
        return Promise.resolve({ verified: false, reason: 'box' });
      },
      restore: function () { return Promise.resolve({ verified: seedPro, restored: seedPro ? 1 : 0 }); },
      status: function () { return Promise.resolve({ verified: seedPro, entitled: seedPro }); }
    });
    // NIN×2 asks NIN2Pro; the box answers with the same truth (owned or not).
    define('NIN2Pro', {
      getProducts: function () { return Promise.resolve({ products: [] }); },
      entitlement: function () { return Promise.resolve({ purchased: seedPro, entitled: seedPro, source: seedPro ? 'box' : 'none' }); },
      purchase: function () {
        if (seedPro) return Promise.resolve({ purchased: true, status: 'purchased', verified: true });
        deferUnlock();
        return Promise.resolve({ purchased: false, status: 'box', verified: false, reason: 'box' });
      },
      restore: function () { return Promise.resolve({ purchased: seedPro, entitled: seedPro, restored: seedPro ? 1 : 0 }); }
    });

    var audio = {
      activate: function () { return Promise.resolve({ ok: true, active: true }); },
      status: function () { return Promise.resolve({ ok: true, active: true }); },
      // Returning ok:false makes the game keep using its own Web Audio voices,
      // which is the better audio path in a browser anyway.
      playVoice: function () { return Promise.resolve({ ok: false }); },
      stopVoice: function () { return Promise.resolve({ ok: true }); },
      preloadVoices: function () { return Promise.resolve({ ok: true, loaded: 0 }); },
      stopAll: function () { return Promise.resolve({ ok: true }); }
    };
    ['KachiAudio', 'JankenAudio', 'ShootoutAudio', 'BuzzAudio', 'IceWolfAudio'].forEach(function (name) { define(name, audio); });

    var buzz = function (ms) {
      try { if (navigator.vibrate) navigator.vibrate(ms); } catch (error) { /* ignore */ }
      return Promise.resolve({ ok: true });
    };
    define('KachiHaptics', {
      impact: function (options) { return buzz(options && options.style === 'heavy' ? 30 : 12); },
      success: function () { return buzz([12, 40, 18]); },
      warning: function () { return buzz([24, 60, 24]); }
    });
    define('FlipHaptics', {
      haptic: function (options) {
        var kind = (options && options.kind) || 'light';
        return buzz(kind === 'error' ? [40, 60, 40] : kind === 'success' ? 30 : kind === 'heavy' ? 45 : 15);
      }
    });
    define('Haptics', {
      impact: function () { return buzz(12); },
      notification: function () { return buzz(20); },
      vibrate: function () { return buzz(15); }
    });
    define('TGamesBoxBilling', {
      entitlement: function () { return Promise.resolve({ pro: entitlement.pro, source: entitlement.source }); },
      getProducts: function (options) { return Promise.resolve({ products: [product((options && options.ids && options.ids[0]) || 'jp.signlink.tgamesbox.unlock')] }); },
      purchase: function () { return Promise.resolve({ status: 'unavailable', pro: entitlement.pro, source: entitlement.source }); },
      restore: function () { return Promise.resolve({ pro: entitlement.pro, source: entitlement.source }); }
    });
    // @capacitor/app is in the build; in a plain browser the game still expects
    // an object it can call addListener on.
    define('App', {
      addListener: function () { return { remove: function () {} }; },
      removeAllListeners: function () { return Promise.resolve(); },
      exitApp: function () { return Promise.resolve(); }
    });
    define('TGamesShell', {
      setOrientation: function () { return Promise.resolve({ orientation: (CONFIG.orientation || 'portrait') }); },
      setKeepAwake: function () { return Promise.resolve({ keepAwake: true }); },
      setImmersive: function () { return Promise.resolve({ immersive: false }); },
      openExternal: function (options) {
        if (options && options.url) window.open(options.url, '_blank', 'noopener');
        return Promise.resolve({ ok: true });
      },
      exitApp: function () { return Promise.resolve({ ok: true }); },
      stopAllAudio: function () { return Promise.resolve({ ok: true }); }
    });
  }

  if (MODE === 'web') installShims();

  // ------------------------------------------- native PRO (the box owns it)
  // Each game is opened in its PRO or normal version by the lobby: PRO when the
  // pass is running, while the 3-day ticket is running, or inside a new title's
  // 72-hour window. On iOS the game then asks the real StoreKit plugin, and a
  // player without the pass would get its PRO taken away again — leaving a
  // purchase sheet that speaks of a one-time unlock while the box actually
  // sells the monthly pass. When the page was opened as PRO, the box answers
  // for the store: PRO stays unlocked and the title's own purchase sheet never
  // appears. A normal-version page is left alone and keeps talking to the real
  // store.

  function mergedPlugin(original, overrides) {
    var api = original ? Object.create(original) : {};
    Object.keys(overrides).forEach(function (key) { api[key] = overrides[key]; });
    if (original && typeof original.getProducts === 'function') {
      api.getProducts = function () { return original.getProducts.apply(original, arguments); };
    }
    return api;
  }

  function nativePro() {
    if (MODE !== 'native') return;
    var cap = window.Capacitor;
    var base = cap && cap.Plugins;
    if (!base) return;

    // The box owns every purchase inside it. A game opened as PRO sees PRO; a
    // game opened inside its free week or single trial sees no PRO, and its own
    // "buy PRO" button opens the box pass instead of the title's standalone
    // unlock — the box never sells a second, one-time unlock next to its pass.
    function buy() {
      if (seedPro) return Promise.resolve({ status: 'purchased', entitled: true, purchased: true, verified: true, pro: true });
      deferUnlock();
      return Promise.resolve({ status: 'box', entitled: false, purchased: false, verified: false, pro: false, reason: 'box' });
    }

    function restoreAnswer() {
      return Promise.resolve({ entitled: seedPro, purchased: seedPro, verified: seedPro, restored: seedPro ? 1 : 0, pro: seedPro });
    }

    var owned = {
      StoreKit: {
        entitlement: function () { return Promise.resolve({ entitled: seedPro, purchased: seedPro, available: true, verified: seedPro, source: seedPro ? 'box' : 'none' }); },
        purchase: buy,
        restore: restoreAnswer
      },
      IceWolfStoreKit: {
        proStatus: function () { return Promise.resolve({ pro: seedPro, entitled: seedPro, source: seedPro ? 'box' : 'none' }); },
        purchase: buy,
        restore: restoreAnswer
      },
      ElevenProBilling: {
        purchase: buy,
        restore: restoreAnswer,
        status: function () { return Promise.resolve({ verified: seedPro, entitled: seedPro }); }
      },
      NIN2Pro: {
        entitlement: function () { return Promise.resolve({ purchased: seedPro, entitled: seedPro, source: seedPro ? 'box' : 'none' }); },
        purchase: buy,
        restore: restoreAnswer
      }
    };

    function resolve(name) {
      var original = null;
      try { original = base[name] || null; } catch (error) { original = null; }
      return mergedPlugin(original, owned[name]);
    }

    try {
      cap.Plugins = new Proxy(base, {
        get: function (target, prop) {
          if (typeof prop === 'string' && Object.prototype.hasOwnProperty.call(owned, prop)) return resolve(prop);
          return target[prop];
        },
        has: function (target, prop) {
          return (typeof prop === 'string' && Object.prototype.hasOwnProperty.call(owned, prop)) || prop in target;
        }
      });
    } catch (error) {
      // A WebView without Proxy support: patch the entries in place instead.
      Object.keys(owned).forEach(function (name) {
        try { base[name] = mergedPlugin(base[name], owned[name]); } catch (inner) { /* leave it */ }
      });
    }
  }

  nativePro();

  // ------------------------------------------------------------ entitlement

  var entitlement = {
    pro: seedPro,
    source: seedPro ? 'box' : (access === 'newfree' ? 'new-free' : access === 'trial' ? 'trial' : 'basic'),
    access: access
  };

  // ---------------------------------------------------------------- events

  var listeners = {};

  function on(event, fn) {
    if (typeof fn !== 'function') return function () {};
    (listeners[event] || (listeners[event] = [])).push(fn);
    return function () { off(event, fn); };
  }

  function off(event, fn) {
    var list = listeners[event];
    if (!list) return;
    var index = list.indexOf(fn);
    if (index >= 0) list.splice(index, 1);
  }

  function emit(event, payload) {
    (listeners[event] || []).slice().forEach(function (fn) {
      try { fn(payload); } catch (error) { /* one listener must not stop the rest */ }
    });
    notify('tgamesbox:' + event, payload);
  }

  function notify(name, detail) {
    try { window.dispatchEvent(new CustomEvent(name, { detail: detail || {} })); } catch (error) { /* old WebView */ }
  }

  // ---------------------------------------------------------------- records

  var RECORDS_KEY = 'tgb.records.v1';
  var SESSION_KEY = 'tgb.session.v1';
  var sessionStart = Date.now();
  var sessionFlushed = 0;

  function todayKey() {
    var now = new Date();
    var month = String(now.getMonth() + 1).padStart(2, '0');
    var day = String(now.getDate()).padStart(2, '0');
    return now.getFullYear() + '-' + month + '-' + day;
  }

  function records() {
    var data = readJson(RECORDS_KEY);
    if (!data || typeof data !== 'object') data = {};
    if (!data.games) data.games = {};
    if (!data.days) data.days = {};
    if (!data.stamps) data.stamps = {};
    return data;
  }

  function saveRecords(data) { writeJson(RECORDS_KEY, data); }

  function startSession() {
    var data = records();
    var entry = data.games[gameId] || (data.games[gameId] = { launches: 0, ms: 0, clears: 0, lastAt: 0 });
    entry.launches += 1;
    entry.lastAt = Date.now();
    var day = todayKey();
    var played = data.days[day] || (data.days[day] = []);
    if (played.indexOf(gameId) < 0) played.push(gameId);
    data.lastGame = gameId;
    data.lastAt = Date.now();
    saveRecords(data);
    try { sessionStorage.setItem(SESSION_KEY, String(sessionStart)); } catch (error) { /* ignore */ }
  }

  function addTime(ms) {
    if (!ms || ms < 0) return;
    var data = records();
    var entry = data.games[gameId] || (data.games[gameId] = { launches: 0, ms: 0, clears: 0, lastAt: 0 });
    entry.ms += Math.min(ms, 6 * 60 * 60 * 1000); // a session longer than 6h is a sleep, not play
    saveRecords(data);
  }

  function flushSession() {
    var now = Date.now();
    var elapsed = now - sessionStart - sessionFlushed;
    if (elapsed > 400) {
      sessionFlushed = now - sessionStart;
      addTime(elapsed);
    }
  }

  function record(payload) {
    var kind = payload && payload.kind;
    if (!kind) return;
    var data = records();
    var entry = data.games[gameId] || (data.games[gameId] = { launches: 0, ms: 0, clears: 0, lastAt: 0 });
    if (kind === 'clear') entry.clears = (entry.clears || 0) + 1;
    if (kind === 'best' && typeof payload.value === 'number') entry.best = Math.max(entry.best || 0, payload.value);
    data.lastGame = gameId;
    saveRecords(data);
  }

  startSession();

  // --------------------------------------------------------- box tab / chrome

  var RETURN_LABEL = BACK_LABEL[(settings && settings.language) || ''] || BACK_LABEL.ja;
  var CHROME_TEXT = CHROME[(settings && settings.language) || ''] || CHROME.ja;

  function injectStyle() {
    if (document.getElementById('tgb-bridge-style')) return;
    var style = document.createElement('style');
    style.id = 'tgb-bridge-style';
    style.textContent = [
      // Guard: several games style a container with display:flex and then rely on
      // the `hidden` attribute to hide it. An author rule beats the UA sheet, so
      // without this the sheet's backdrop stays over the whole game.
      '[hidden]{display:none !important}',
      // The box tab hangs from the top edge, centred in the safe area: the games
      // keep their titles on the left and their controls on the right of a top
      // bar, so a narrow tab in the middle covers neither. It is a solid dark
      // pill with a gold rim, a house icon and a short "Back" word so the way
      // home reads at a glance over bright, dark and colourful games alike.
      // It never fades out while a game is under way and always asks before it
      // leaves. Each declaration is !important because a game's own button
      // rules (min-height:44px and the like) also match this element.
      '.tgb-home-tab{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 2px);transform:translateX(-50%);z-index:2147483000;display:inline-flex !important;align-items:center !important;justify-content:center !important;gap:.38em !important;box-sizing:border-box !important;width:auto !important;min-width:0 !important;height:auto !important;min-height:28px !important;max-width:calc(100vw - 16px) !important;margin:0 !important;padding:0 .62em 0 .45em !important;border:2px solid #ffd45e !important;border-radius:14px !important;background:linear-gradient(180deg,#6a3d15 0%,#3a1f0a 100%) !important;background-color:#3a1f0a !important;color:#fff8e8 !important;font-family:system-ui,-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif !important;font-size:11.5px !important;font-weight:900 !important;line-height:1 !important;letter-spacing:.02em !important;white-space:nowrap !important;box-shadow:0 0 0 1.5px rgba(28,13,2,.92),0 4px 10px rgba(0,0,0,.45) !important;opacity:1 !important;text-shadow:0 1px 0 rgba(0,0,0,.5) !important;transition:transform .12s ease !important;-webkit-tap-highlight-color:transparent;touch-action:manipulation;cursor:pointer}',
      '.tgb-home-tab.tgb-text-large{font-size:13px !important}',
      '.tgb-home-tab.tgb-text-xlarge{font-size:15px !important}',
      '.tgb-home-tab:active{transform:translateX(-50%) scale(.95) !important}',
      '.tgb-home-tab__home{display:block !important;width:1.3em !important;height:1.3em !important;flex:0 0 auto !important;fill:currentColor !important;color:#ffd45e !important;filter:drop-shadow(0 1px 0 rgba(0,0,0,.5))}',
      '.tgb-home-tab__label{display:inline-block !important;font:inherit !important;font-size:inherit !important;line-height:1 !important;color:inherit !important;letter-spacing:inherit !important}',
      '.tgb-home-tab.is-left{transform:none !important}',
      '.tgb-home-tab.is-right{left:auto !important;transform:none !important}',
      '.tgb-home-tab.is-left:active,.tgb-home-tab.is-right:active{transform:scale(.95) !important}',
      '.tgb-home-confirm{position:fixed;inset:0;z-index:2147483100;display:flex;align-items:center;justify-content:center;padding:22px;background:rgba(32,15,0,.52);font-family:system-ui,-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif;-webkit-tap-highlight-color:transparent}',
      '.tgb-home-confirm__card{width:min(100%,340px);padding:20px 18px 14px;border:3px solid #7a3d12;border-radius:20px;background:linear-gradient(180deg,#fffdf6,#fff3d8);color:#40260f;text-align:center;box-shadow:0 18px 44px rgba(40,15,0,.42)}',
      '.tgb-home-confirm__seal{display:block;margin:0 0 8px;font-size:26px;line-height:1}',
      '.tgb-home-confirm__title{margin:0 0 6px;font-size:17px;font-weight:900;line-height:1.35}',
      '.tgb-home-confirm__note{margin:0 0 16px;font-size:12.5px;line-height:1.55;color:#6d4a26;font-weight:600}',
      '.tgb-home-confirm__stay{display:block;width:100%;min-height:48px;border:3px solid #7a3d12;border-radius:14px;background:linear-gradient(180deg,#ffe27a,#ffc63d);color:#4a2408;font-family:inherit;font-size:15px;font-weight:900;box-shadow:0 4px 0 #a85f00;cursor:pointer}',
      '.tgb-home-confirm__stay:active{transform:translateY(2px);box-shadow:0 2px 0 #a85f00}',
      '.tgb-home-confirm__leave{display:block;width:100%;min-height:42px;margin-top:9px;border:2px solid rgba(122,61,18,.32);border-radius:14px;background:rgba(255,255,255,.62);color:#93401a;font-family:inherit;font-size:13.5px;font-weight:800;cursor:pointer}',
      '.tgb-home-confirm__leave:active{background:rgba(255,240,214,.9)}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(style);
  }

  var confirmEl = null;

  function closeConfirm() {
    if (!confirmEl) return;
    try { confirmEl.parentNode.removeChild(confirmEl); } catch (error) { /* ignore */ }
    confirmEl = null;
    var tab = document.getElementById('tgb-home-tab');
    if (tab) tab.focus({ preventScroll: true });
  }

  function openConfirm() {
    if (confirmEl) return;
    injectStyle();
    var overlay = document.createElement('div');
    overlay.className = 'tgb-home-confirm';
    overlay.id = 'tgb-home-confirm';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'tgb-home-confirm-title');
    overlay.innerHTML = '<div class="tgb-home-confirm__card">'
      + '<span class="tgb-home-confirm__seal" aria-hidden="true">📦</span>'
      + '<p class="tgb-home-confirm__title" id="tgb-home-confirm-title"></p>'
      + '<p class="tgb-home-confirm__note"></p>'
      + '<button class="tgb-home-confirm__stay" type="button"></button>'
      + '<button class="tgb-home-confirm__leave" type="button"></button>'
      + '</div>';
    overlay.querySelector('.tgb-home-confirm__title').textContent = CHROME_TEXT.ask;
    overlay.querySelector('.tgb-home-confirm__note').textContent = CHROME_TEXT.note;
    overlay.querySelector('.tgb-home-confirm__stay').textContent = CHROME_TEXT.stay;
    overlay.querySelector('.tgb-home-confirm__leave').textContent = CHROME_TEXT.leave;

    // Tapping the card itself must not close it either.
    overlay.addEventListener('click', function (event) {
      event.stopPropagation();
      if (event.target === overlay) closeConfirm();
    });
    overlay.querySelector('.tgb-home-confirm__stay').addEventListener('click', function (event) {
      event.preventDefault();
      event.stopPropagation();
      closeConfirm();
    });
    overlay.querySelector('.tgb-home-confirm__leave').addEventListener('click', function (event) {
      event.preventDefault();
      event.stopPropagation();
      closeConfirm();
      home();
    });
    var spotForDialog = placementFor();
    if (spotForDialog.z) overlay.style.zIndex = String(spotForDialog.z + 5);
    document.body.appendChild(overlay);
    confirmEl = overlay;
    var stay = overlay.querySelector('.tgb-home-confirm__stay');
    if (stay) stay.focus({ preventScroll: true });
    if (!settings || settings.vibration !== false) haptics('light');
  }

  document.addEventListener('keydown', function (event) {
    if (!confirmEl) return;
    if (event.key === 'Escape' || event.key === 'Esc') {
      event.preventDefault();
      event.stopPropagation();
      closeConfirm();
    }
  }, true);

  // Each game keeps its own chrome in a different place, and a tab that covers
  // a control (or a game's title art) is worse than no tab. ELEVEN GAME FRESH
  // runs four round buttons across the centre of its header, so its tab hangs
  // under that bar; Kachi Kachi Catch fills the centre with its title art, so
  // its tab sits in the empty top-left corner instead. Everything else hangs
  // from the top centre, which is where those games keep nothing.
  var TAB_PLACEMENT = {
    eleven: { offset: 44 },
    kachi: { side: 'left' },
    // NIN×2 keeps 遊び方 / 設定 / PRO across the top centre; the tab sits in the
    // empty space between the logo and that row instead of on its top edge.
    tono: { left: '88px' },
    // LINEZAP and JANKeN print their brand across the top-left; the pill sits
    // in the gap between that brand and the top-right controls.
    linezap: { left: '172px' },
    // JANKeN's home keeps its brand top-left, 5 / 3 ROUNDS just below the top
    // bar and the play screen its controls across the top: the pill sits in the
    // clear row between them, to the right of the brand.
    janken: { offset: 40, left: '190px' },
    // The PENTO titles keep their wordmark on the left and buttons on the right;
    // each of those three puts the pill in the space its header leaves.
    'pento-cats': { left: '170px' },
    'pento-dogs': { left: '178px' },
    'pento-atlas': { right: '112px' },
    // CODE DUEL centres its title on onboarding and settings; the top-right is
    // empty on both, so the pill sits there.
    'code-duel': { right: '8px' },
    // TILTOTIL's top row fills the centre with シェア / 設定; the pill tucks into
    // the top-left corner above its logo, clear of both buttons.
    tiltotil: { side: 'left' },
    // ICE WOLF's 2D classic is a GDevelop build whose menus and sheets are DOM
    // overlays at z-index 2147483400–3600, above the box tab's usual 2147483000.
    // Its tab (and confirm dialog) sit at the top of the stack so the player can
    // always get back to the lobby, from the launcher and from either game.
    'ice-wolf': { z: 2147483640 }
    // IAI!! keeps its top centre for the round number and three small buttons,
    // but its title screen has nothing there: the packed copy gives that centre
    // column 10px of headroom (catalog patch) so the tab hangs above it.
  };

  /** The placement for this page: a page-specific rule ("{id}/2d") first. */
  function placementFor() {
    var path = String(location.pathname || '');
    var match = path.match(/\/games\/[^/]+\/(.+)$/);
    if (match) {
      var parts = match[1].split('/');
      parts.pop();
      if (parts.length) {
        var key = gameId + '/' + parts.join('/');
        if (TAB_PLACEMENT[key]) return TAB_PLACEMENT[key];
      }
    }
    return TAB_PLACEMENT[gameId] || {};
  }

  function mountTab() {
    if (document.getElementById('tgb-home-tab')) return;
    injectStyle();
    var button = document.createElement('button');
    button.id = 'tgb-home-tab';
    var textSize = settings && settings.textSize;
    button.className = 'tgb-home-tab' + (textSize === 'xlarge' ? ' tgb-text-xlarge' : textSize === 'large' ? ' tgb-text-large' : '');
    button.type = 'button';
    button.setAttribute('aria-label', RETURN_LABEL);
    button.setAttribute('aria-haspopup', 'dialog');
    button.innerHTML = '<svg class="tgb-home-tab__home" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3.1 2.5 11h2.6v9.4h5.4v-6h3v6h5.4V11h2.6L12 3.1z"/></svg><span class="tgb-home-tab__label"></span>';
    button.querySelector('.tgb-home-tab__label').textContent = CHROME_TEXT.tab;
    var spot = placementFor();
    if (spot.side === 'left' || spot.left) {
      button.classList.add('is-left');
      button.style.left = spot.left || '8px';
    }
    if (spot.side === 'right' || spot.right) {
      button.classList.add('is-right');
      button.style.right = spot.right || '8px';
      button.style.left = 'auto';
    }
    if (spot.offset) button.style.top = 'calc(env(safe-area-inset-top,0px) + ' + (spot.offset + 2) + 'px)';
    if (spot.z) button.style.zIndex = String(spot.z);
    button.addEventListener('click', function (event) {
      event.preventDefault();
      event.stopPropagation();
      openConfirm();
    });
    document.body.appendChild(button);
  }

  // --------------------------------------------------------------- navigate

  var leaving = false;
  var unlockPending = false;

  /** A game's own "buy PRO" button in the box means "open the box pass". */
  function deferUnlock() {
    if (unlockPending) return;
    unlockPending = true;
    setTimeout(function () {
      try { location.replace(LOBBY_PATH + '#unlock'); } catch (error) { location.href = LOBBY_PATH + '#unlock'; }
    }, 80);
  }

  function home() {
    if (leaving) return;
    leaving = true;
    try { emit('beforeExit', {}); } catch (error) { /* ignore */ }
    flushSession();
    stopNativeAudio();
    var target = LOBBY_PATH;
    try {
      location.replace(target);
    } catch (error) {
      location.href = target;
    }
  }

  var audioPlugins = ['KachiAudio', 'JankenAudio', 'ShootoutAudio', 'BuzzAudio', 'IceWolfAudio'];

  function stopNativeAudio() {
    if (!window.Capacitor || !window.Capacitor.Plugins) return;
    audioPlugins.forEach(function (name) {
      var plugin = window.Capacitor.Plugins[name];
      if (!plugin) return;
      try {
        if (typeof plugin.stopAll === 'function') plugin.stopAll();
        else if (typeof plugin.stopVoice === 'function') plugin.stopVoice({});
      } catch (error) { /* ignore */ }
    });
    try {
      var shell = window.Capacitor.Plugins.TGamesShell;
      if (shell && typeof shell.stopAllAudio === 'function') shell.stopAllAudio();
    } catch (error) { /* ignore */ }
  }

  // ----------------------------------------------------------- share & links

  function wrapShare() {
    if (!navigator.share || navigator.__tgbWrapped) return;
    var original = navigator.share.bind(navigator);
    var wrapped = function (data) {
      var payload = Object.assign({}, data || {});
      var text = String(payload.text || '');
      if (text.indexOf('play.google.com') < 0) {
        payload.text = text ? text + '\n' + LOBBY_STORE_URL : LOBBY_STORE_URL;
      }
      if (payload.url) payload.url = LOBBY_STORE_URL;
      return original(payload);
    };
    wrapped.__tgbWrapped = true;
    try { navigator.share = wrapped; } catch (error) { /* read-only in some engines */ }
  }

  function openExternal(url) {
    var plugins = (window.Capacitor && window.Capacitor.Plugins) || {};
    var shell = plugins.TGamesShell;
    if (MODE === 'native' && shell && typeof shell.openExternal === 'function') {
      try { shell.openExternal({ url: url }); return true; } catch (error) { /* fall through */ }
    }
    try {
      window.open(url, '_blank', 'noopener');
      return true;
    } catch (error) { return false; }
  }

  function interceptLinks() {
    document.addEventListener('click', function (event) {
      var anchor = event.target && event.target.closest ? event.target.closest('a[href]') : null;
      if (!anchor) return;
      var href = anchor.getAttribute('href') || '';
      if (!/^https?:/i.test(href)) return;
      if (href.indexOf(location.origin) === 0) return;
      if (anchor.target === '_system') return;
      event.preventDefault();
      event.stopPropagation();
      openExternal(href);
    }, true);
  }

  // ------------------------------------------------------------------- boot

  var readyResolve;
  var readyPromise = new Promise(function (resolve) { readyResolve = resolve; });

  function boot() {
    mountTab();
    wrapShare();
    interceptLinks();
    setOrientation();
    setKeepAwake(true);
    readyResolve(api);
    notify('tgamesbox:ready', { gameId: gameId });
  }

  function setOrientation() {
    var orientation = CONFIG.orientation || 'portrait';
    if (MODE !== 'native') return;
    var shell = window.Capacitor.Plugins.TGamesShell;
    if (shell && typeof shell.setOrientation === 'function') {
      try { shell.setOrientation({ orientation: orientation }); } catch (error) { /* ignore */ }
    }
  }

  function setKeepAwake(on) {
    if (MODE !== 'native') return;
    var shell = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.TGamesShell;
    if (shell && typeof shell.setKeepAwake === 'function') {
      try { shell.setKeepAwake({ on: !!on }); } catch (error) { /* ignore */ }
    }
  }

  function log(event, props) {
    try {
      var entry = { at: Date.now(), gameId: gameId, event: event, props: props || {} };
      var logKey = 'tgb.log.v1';
      var list = readJson(logKey) || [];
      list.push(entry);
      if (list.length > 200) list = list.slice(-200);
      writeJson(logKey, list);
    } catch (error) { /* logging is best effort and stays on the device */ }
  }

  function haptics(style) {
    var plugins = (window.Capacitor && window.Capacitor.Plugins) || {};
    if (plugins.Haptics && typeof plugins.Haptics.impact === 'function') {
      try { plugins.Haptics.impact({ style: style || 'light' }); return; } catch (error) { /* ignore */ }
    }
    try {
      if (navigator.vibrate) navigator.vibrate(style === 'heavy' ? 30 : 12);
    } catch (error) { /* ignore */ }
  }

  function share(text) {
    if (navigator.share) {
      return navigator.share({ text: text || '', url: LOBBY_STORE_URL }).catch(function () {});
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText((text || '') + '\n' + LOBBY_STORE_URL).catch(function () {});
    }
    return Promise.resolve();
  }

  var api = {
    version: 1,
    gameId: gameId,
    mode: MODE,
    access: access,
    entitlement: entitlement,
    settings: settings,
    storeUrl: LOBBY_STORE_URL,
    ready: function () { return readyPromise; },
    on: on,
    off: off,
    home: home,
    setOrientation: function (orientation) {
      CONFIG.orientation = orientation;
      if (MODE === 'native') {
        var shell = window.Capacitor.Plugins.TGamesShell;
        if (shell && typeof shell.setOrientation === 'function') {
          try { shell.setOrientation({ orientation: orientation }); } catch (error) { /* ignore */ }
        }
      }
    },
    setKeepAwake: setKeepAwake,
    haptics: haptics,
    share: share,
    record: record,
    log: log,
    openExternal: openExternal
  };

  window.TGamesBox = api;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }

  // Leave the page cleanly: stop native audio, book the played time.
  window.addEventListener('pagehide', function () {
    flushSession();
    stopNativeAudio();
  });
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') {
      flushSession();
      emit('pause', {});
    } else {
      sessionStart = Date.now() - sessionFlushed;
      emit('resume', {});
    }
  });
  window.addEventListener('pageshow', function (event) {
    if (event.persisted) sessionStart = Date.now() - sessionFlushed;
  });

  // Android hardware back: the native shell fires this instead of finishing the
  // activity, so the game decides. If the game pushed a history entry for one of
  // its own sheets, close that first and only go home on the next press.
  var historyBase = 0;
  try { historyBase = window.history.length; } catch (error) { historyBase = 0; }

  window.addEventListener('tgamesboxBack', function (event) {
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
    var depth = 0;
    try { depth = window.history.length - historyBase; } catch (error) { depth = 0; }
    if (depth > 0) {
      try { window.history.back(); } catch (error) { /* ignore */ }
      return;
    }
    if (window.TGamesBox) window.TGamesBox.home();
  });

  // Games that use @capacitor/app's backButton (Kachi, ICE WOLF) also land here.
  try {
    var appPlugin = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
    if (appPlugin && typeof appPlugin.addListener === 'function') {
      appPlugin.addListener('backButton', function () { home(); });
    }
  } catch (error) { /* ignore */ }

  // External links opened from the game's own code (window.open) stay outside.
  var nativeOpen = window.open;
  window.open = function (url, target, features) {
    if (url && /^https?:/i.test(String(url)) && String(url).indexOf(location.origin) !== 0) {
      if (openExternal(String(url))) return null;
    }
    return nativeOpen.call(window, url, target, features);
  };

  // ------------------------------------------------- tilt sensors (Web)
  // TILTOTIL!! is played by tilting the phone. Godot's Web export has no
  // accelerometer/gyro of its own, so for titles that ask for it
  // (CONFIG.motion) the bridge reads the Web DeviceOrientation events and
  // keeps one gravity vector in window.__TGB_TILT__, in the same shape as
  // Godot's Input.get_gravity() on iOS/Android: m/s², x = screen right,
  // y = screen up, z = out of the screen, already rotated into the current
  // screen orientation. iOS 13+ only delivers these events after
  // DeviceOrientationEvent.requestPermission(), which must be called from a
  // user gesture, so the first tap on the page asks once.
  if (CONFIG.motion) {
    var tilt = { x: 0, y: 0, z: 0, rate: 0, active: false, permission: 'none', events: 0, angle: 0 };
    window.__TGB_TILT__ = tilt;
    var TILT_G = 9.80665;
    var tiltPrev = null;
    var tiltPrevAt = 0;
    var tiltListening = false;
    var tiltAsked = false;
    function screenAngle() {
      try {
        if (window.screen && window.screen.orientation && typeof window.screen.orientation.angle === 'number') {
          return ((window.screen.orientation.angle % 360) + 360) % 360;
        }
      } catch (error) { /* fall back to window.orientation */ }
      var o = typeof window.orientation === 'number' ? window.orientation : 0;
      return ((o % 360) + 360) % 360;
    }
    function onDeviceOrientation(event) {
      if (!event || typeof event.beta !== 'number' || typeof event.gamma !== 'number') return;
      if (!isFinite(event.beta) || !isFinite(event.gamma)) return;
      var b = event.beta * Math.PI / 180;
      var g = event.gamma * Math.PI / 180;
      // Earth "down" in the device's own axes (x right, y up, z out of screen).
      var dx = Math.sin(g) * Math.cos(b);
      var dy = -Math.sin(b);
      var dz = -Math.cos(g) * Math.cos(b);
      // Rotate into the current screen orientation (the rotation Godot's
      // native sensor path applies: 90 -> (-y, x, z), 270 -> (y, -x, z)).
      var angle = screenAngle();
      var x = dx, y = dy, z = dz;
      if (angle === 90) { x = -dy; y = dx; }
      else if (angle === 180) { x = -dx; y = -dy; }
      else if (angle === 270) { x = dy; y = -dx; }
      tilt.x = x * TILT_G;
      tilt.y = y * TILT_G;
      tilt.z = z * TILT_G;
      var now = (window.performance && window.performance.now) ? window.performance.now() : Date.now();
      if (tiltPrevAt > 0) {
        var dt = Math.max(0.004, (now - tiltPrevAt) / 1000);
        var dot = dx * tiltPrev.x + dy * tiltPrev.y + dz * tiltPrev.z;
        dot = Math.max(-1, Math.min(1, dot));
        var rate = Math.acos(dot) / dt;
        if (!isFinite(rate)) rate = 0;
        rate = Math.min(rate, 30);
        tilt.rate = tilt.rate * 0.55 + rate * 0.45;
      }
      tiltPrev = { x: dx, y: dy, z: dz };
      tiltPrevAt = now;
      tilt.angle = angle;
      tilt.events += 1;
      if (tilt.events >= 2) tilt.active = true;
    }
    function listenTilt() {
      if (tiltListening) return;
      tiltListening = true;
      window.addEventListener('deviceorientation', onDeviceOrientation, true);
    }
    function askMotionPermission() {
      if (tiltAsked) return;
      tiltAsked = true;
      var DOE = window.DeviceOrientationEvent;
      if (DOE && typeof DOE.requestPermission === 'function') {
        try {
          DOE.requestPermission().then(function (state) {
            tilt.permission = String(state || 'unknown');
            if (state === 'granted') listenTilt();
          }).catch(function () {
            tilt.permission = 'error';
            listenTilt();
          });
          return;
        } catch (error) { tilt.permission = 'error'; }
      } else {
        tilt.permission = 'granted';
      }
      listenTilt();
    }
    var TiltDOE = window.DeviceOrientationEvent;
    // Listen at once: a browser that does not gate the events (Android, desktop)
    // starts delivering them right away; one that gates them (iOS) only starts
    // after the first tap grants permission.
    listenTilt();
    if (!TiltDOE || typeof TiltDOE.requestPermission !== 'function') tilt.permission = 'granted';
    ['pointerdown', 'touchstart', 'click', 'keydown'].forEach(function (name) {
      window.addEventListener(name, askMotionPermission, true);
    });
  }

  log('gameOpened', { mode: MODE });
})();
