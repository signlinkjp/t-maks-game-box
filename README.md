# T-maks Game Box

One app (iOS and Android) that carries every T-maks web game: a bright 和風ポップ
lobby, the games themselves, one pass (本体無料＋買い切り on iOS), and a thin
native shell (orientation, back gesture, sound, vibration, billing) behind them.

- package / Bundle ID: `jp.signlink.tgamesbox`
- pass product (iOS, since 2027-01-02): `jp.signlink.tgamesbox.lifetime` — one
  **non-consumable** (買い切り, ¥300 through 2027-02-28 → ¥500 from 2027-03-01).
  The median price is set by the App Store price schedule
  (`inAppPurchasePriceSchedules`: ¥300 [2027-01-01, 2027-03-01) then ¥500);
  StoreKit's `displayPrice` is what the paywall shows, the catalog
  (`price.unlockJpy` / `unlockRegularJpy` / `unlockRegularFrom`) is only the
  offline fallback. There are no subscription offers any more.
- pass product (Android, still monthly until the Play switch-over):
  `jp.signlink.tgamesbox.pass` — auto-renewable subscription, base plan
  `monthly` + offer `intro-100` (launch month ¥100, then ¥300). The shared
  billing layer keeps that path for the Play plugin while iOS sells the
  non-consumable.
- All prices live in the stores, never in the app text (the in-app news item
  `news.buyout` and the paywall tell the player about the ¥300 → ¥500 change).
- targetSdk 36, minSdk 24, Java/Kotlin 21 (Capacitor 8 requirement); iOS 15+,
  Capacitor 8.6.2 via Swift Package Manager
- Always free: **LINEZAP / Kachi Kachi Catch / ELEVEN GAME FRESH / PENTO ATLAS /
  PENTO BIRDS / PENTO DINOS / PAZSPIN!! / PUZZLE de BINGO!! / MONBLO!! /
  STRESS BLAST!!** (full PRO behaviour, no time limit; PENTO BIRDS / PENTO
  DINOS / PUZZLE de BINGO!! / PAZSPIN!! / MONBLO!! / STRESS BLAST!! have no
  in-app purchase at all — the six named in the unlock note since 1.6.0)
- 1.6.0 adds **TILTOTIL!! (1.0.0)** — v10 (`signlinkjp/tiltotil-game`
  `d8b924d`): 10 tilt-controlled mini-games, all 10 single-player stages free
  and PRO = Room Mode (QR 2-player versus). It is a **Godot 4.8 Web export**
  (single-threaded, no SharedArrayBuffer: `index.html` + `index.js` +
  `index.wasm` + `index.pck`, ~39 MB packed) with `scripts/box_bridge.gd`:
  PRO comes from `window.TGamesBox.entitlement.pro`, the box settings
  (language, sound, BGM, vibration, text size) are applied at boot, and the
  game's Buy PRO button opens the lobby pass sheet instead of the standalone
  ¥200 unlock. Godot's Web export has no accelerometer of its own, so for
  titles with `"motion": true` the bridge reads the Web `DeviceOrientation`
  events (`window.__TGB_TILT__`, iOS asks `DeviceOrientationEvent.requestPermission`
  on the first tap — `NSMotionUsageDescription` is in Info.plist) and the game
  feeds them into its usual motion filter. 1.6.0 also syncs **PAZSPIN!! 0.3.0**
  (smooth chain / glow line), **MONBLO!! 1.0.1** (bright audio), **SHOOTOUT 4
  1.0.3** and **Kachi Kachi Catch 1.0.4**; IAI!! stays on the chosen 2D Build
  18. The box now advertises **21 games** (23 catalog entries incl. the quiet
  PENTO DINOS and coming-soon DOROKEI) and the unlock note corrects the
  completely free standalone count to six (adding MONBLO!! and STRESS BLAST!!)
- 1.7.0 is the iOS buyout release: the T-maks Pass moves from the monthly
  subscription to one non-consumable purchase (`jp.signlink.tgamesbox.lifetime`,
  ¥300 through 2027-02-28 → ¥500 from 2027-03-01, shown by the store's
  `displayPrice`). No game is re-synced in 1.7.0, so the four 1.6.2 renewals
  keep their notes as history without the `更新 v…` badge; the 3-day PRO ticket
  and every game's free normal version are unchanged. Android keeps its monthly
  pass until the Play switch-over.
- 1.6.2 syncs every shipped title to the build now on the App Store: **Kachi
  Kachi Catch 1.0.5** (Build 14), **IAI!! 1.0.4** (Build 23), **ICE WOLF 1.3.2**
  (Build 49) and **TILTOTIL!! 1.0.1** (Build 20, the same app content as 1.0.0).
  The counts now say what the box actually ships — **22 games** (23 catalog
  entries incl. the coming-soon DOROKEI) — in the hero, the games tab, the
  unlock note, the 2026.12.28 news item and the store copy; the quiet PENTO
  DINOS still gets no NEW badge, home "new" row, daily pick or news item of its own
- 1.3.0 brings **IAI!!** into the box: the 2D room-battle build submitted as
  IAI!! 1.0 (`signlinkjp/iai-game` `2e7d9fc`, iOS Build 18), packed from a clean
  snapshot of that commit. It keeps PRO only in its native StoreKit plugin, so
  the packed copy takes PRO from the box's access (two audited patches). The
  same update syncs **PENTO BIRDS (1.1.0 Build 108)**, **Kachi Kachi Catch
  (1.0.2 Build 11)**, **PENTO VEHICLES (1.0.2 Build 112)** and
  **イングリッシュパズル (1.0.1 Build 122, 40,025 words)** to the builds now on
  the App Store, and adds **PENTO DINOS (1.0.0)** **quietly**: it plays like any
  other free title but carries `quiet: true`, so it gets no NEW badge, no home
  "new" row, no daily pick and no news item. The home headline and the 収録
  count only count advertised titles, so the box still says **sixteen games**
  (the store description says 16 as well); the three renewed titles show a
  `更新 v…` badge for this box version (`renewal.boxVersion`) and their upgrade
  notes sit in the news sheet. Every shipped title's normal version is free to
  play at any time; the 3-day PRO ticket below and the pass open the PRO
  features. Each new title is also in its own 72-hour PRO window from `addedAt`
  (set `addedAt` to the day the build actually goes on sale)
- **3-day PRO ticket**: one per device, untouched until the player presses it,
  then every shipped title runs in PRO for 72 hours. The press is kept in
  localStorage and mirrored to the iOS Keychain (`TGamesTicket`), so deleting
  and reinstalling the app neither restarts nor refills it. No server, no
  account; App Privacy stays "Data Not Collected".
- **Stamp-completion reward**: all five stamps (all reachable in the free
  version) earn one more 3-day PRO ticket, pressed by the player and kept under
  its own Keychain item (`stamp-reward-v1`) so a reinstall cannot hand it out
  twice. PRO follows whichever ticket ends last.
- **お知らせ / news** on the home tab with the 1.3.0 announcements (the three
  renewals, IAI!!'s arrival, the games that keep growing, the release plan) and
  a **request box**
  that opens a mail draft to `t.maks.ts@gmail.com`; the player decides whether
  to send it. Nothing is sent by the app.
- Coming-soon row on the lobby: DOROKEI (next)
- A title played by tilting (TILTOTIL!!) sets `"motion": true` in its catalog
  entry; the packer writes it into `tgb-game.js` and the bridge then reads the
  phone's `DeviceOrientation` events for the game (see `www/shared/bridge.js`).
- The pass sheet and the settings' "about" note say a favourite title can also
  be downloaded on its own, free, with its PRO as a one-time purchase (from
  ¥200); the store description memo lives at
  `notes/t-maks-game-box-store-description-1.1.0.md` in the workspace root
  (`../../notes/` from this repository)

## What is in here

```
catalog/catalog.json          the one list of titles (add a game = add an entry)
catalog/i18n/{locale}.json    hand-written lobby copy for 12 languages
scripts/build-i18n.mjs        catalog/i18n → www/shared/i18n + www/app/i18n-data.js
scripts/build-privacy.mjs     privacy.html → www/privacy.html (shipped, offline)
scripts/pack-games.mjs        game repositories → www/games/{id}/  (read-only on the sources)
scripts/check-pack.mjs        verifies what the packer produced
www/                          the WebView app (lobby + packed games + privacy.html)
www/shared/bridge.js          the one script inserted into every game
www/app/                      lobby UI, entitlement rules, billing, storage
tests/                        node --test: catalog, i18n, entitlement, store, pack, billing, iOS project
e2e/run-e2e.mjs               real Chromium: lobby + every shipping game + bridge rules + shots
e2e/ios-webview.mjs           iOS WebView emulation: StoreKit paths, offers, safe area, privacy
tools/make-ios-assets.py      icon 512 → AppIcon set (incl. 1024) + launch screen
tools/security-scan.mjs       the release check: cleartext, private keys, network in an offline title
tools/network-audit.mjs       proof in Chromium: what each page actually requests on arrival
android/                      Capacitor 8 project (Kotlin plugins, Play Billing v8)
ios/                          Capacitor 8 project (Swift Package Manager, StoreKit 2)
docs/android-play.yml         signed AAB workflow (copy lives in .github/workflows)
docs/ios-testflight.yml       archive + sign + TestFlight workflow (copy lives in .github/workflows)
```

`www/games/` and `www/build-manifest.json` are checked in. A store build (CI,
TestFlight, Play) checks this repository out without the `work/` game sources,
so `npm run pack` keeps the committed copy when a game's source is absent, and
`npm run check` proves that copy. On a machine that has the sources, the same
`npm run pack` rebuilds them and refreshes the manifest.

## Everyday commands

```bash
npm ci
npm run build:all      # build:i18n → pack → check
npm test               # 104 unit checks
npm run e2e            # 282 browser checks + screenshots in ../../downloads
npm run e2e:ios        # 57 iOS WebView checks (StoreKit offers + safe area)
npm run serve          # http://localhost:4321 for a quick look in a browser
npx cap sync android && (cd android && ./gradlew :app:bundleRelease)
npx cap sync ios       # then archive in Xcode, or run the TestFlight workflow by hand
```

Local Android builds need JDK 21 and the Android SDK with platform 36;
`android/local.properties` points at the SDK. iOS needs a Mac with Xcode 16+;
`npm run ios:assets` regenerates the icon and launch screen from
`downloads/tbox-icon-512.png`.

## Adding a game (the one-command path)

1. Add one entry to `catalog/catalog.json`:

```json
{
  "id": "ice-wolf",
  "title": "ICE WOLF",
  "genre": ["3d", "versus"],
  "orientation": "landscape",
  "entry": "index.html",
  "icon": "icons/ice-wolf.webp",
  "iconSource": "work/ice-wolf-game/ios/.../AppIcon-512@2x.png",
  "version": "1.2.0",
  "tier": "box",
  "status": "coming-soon",
  "online": true,
  "releaseOrder": 6,
  "popularity": 80,
  "addedAt": null,
  "freeDays": 7,
  "storagePrefixes": ["iceWolf"],
  "proSeed": [{ "type": "localStorage", "key": "iceWolfProOwned", "value": "1" }],
  "settingsMap": { "...": "..." },
  "source": { "localPath": "work/ice-wolf-game/www", "repo": "signlinkjp/ice-wolf-game", "path": "www" }
}
```

2. `npm run build:icons`
3. `npm run pack -- --game=ice-wolf --publish`
4. `npm test && npm run e2e`
5. `npx cap sync android` and ship a new versionCode.

`addedAt` is the moment the game joins the box. Every shipped title (`tier:
"box"`) plays in its normal version for free at any time; for 72 hours from
`addedAt` that title's PRO is open too (`NEW_PRO_HOURS`). The pass opens PRO
everywhere with no end date. There is no "one trial play" any more.

## How the shell works

- **Whole-page switching.** The lobby links to `games/{id}/index.html`; the
  previous page (and its AudioContext) is destroyed, so sound always stops.
- **The bridge.** The packer inserts `tgb-game.js` + `shared/bridge.js` before
  the game's first script. The bridge namespaces unknown `localStorage` keys,
  seeds the game's PRO flag (only in `access=pro` launches), pushes the box's
  language/sound/BGM/vibration/text-size into the game's own storage keys,
  guards `[hidden]`, adds the “box” edge handle, rewrites share links, and opens
  external links outside the WebView.
- **Compatibility plugins.** Games call `StoreKit`, `KachiAudio`,
  `FlipHaptics` … The Android app registers plugins with exactly those names,
  forwarding to one billing / audio / haptics implementation. Game code is
  untouched.
- **Android back.** `MainActivity` sends `tgamesboxBack` to JavaScript. A game
  first closes its own sheet (via its `history.pushState` entry), then goes back
  to the lobby; the lobby closes a sheet, then returns to Home, then exits on a
  second press.
- **Billing.** `www/app/billing.js` picks the store by plugin: `TGamesBoxBilling`
  (Play Billing 8) on Android, `TGamesBoxStoreKit` (StoreKit 2) on iOS. Both sit
  behind one interface with a device cache, so an offline launch keeps what was
  bought; a fresh answer from the store always wins. On iOS the plugin sells the
  non-consumable `jp.signlink.tgamesbox.lifetime` (`billing.plan()` is
  `'oneTime'`): `getProducts` asks for that id alone, `purchase` calls
  `product.purchase()` with no options, and `entitlement` reads
  `Transaction.currentEntitlements` (unrevoked). Android keeps the monthly pass
  (`plan() === 'subscription'`, base plan + offer id passed through) until the
  Play Console product and the Kotlin plugin switch over. The browser build uses
  the same interface with a local test provider (clearly labelled in the pass
  sheet).
- **iOS shell.** `TGamesBridgeViewController` registers the StoreKit 2 and shell
  plugins itself, so a missing class is a build error rather than a pass that
  cannot be bought. Orientation is per game (portrait lobby, landscape games),
  the WebView fills the screen and the lobby pads itself with
  `env(safe-area-inset-*)`. Games keep the box tab for the way home.
- **Privacy on the device.** `privacy.html` is copied into the bundle at build
  time and opens in an in-app reader sheet, so the policy is readable with no
  network on either platform.

## Deliberate deviations from the design note

- The box handle sits on the **middle of the left edge** instead of the top-left:
  every game already keeps its own back/settings buttons in the corners, and
  PENTO ATLAS/ELEVEN keep a bottom bar, so the corners and the bottom strip are
  taken. The handle fades to 26 % after three seconds; Android's back gesture
  remains the primary way home.
- A `[hidden]{display:none!important}` guard is injected into every game because
  ELEVEN's Android web build styles its sheet backdrops with `display:flex` and
  relies on the `hidden` attribute, which made the whole app look dimmed with an
  empty sheet.
- PENTO ATLAS ships as its v0.27 single-file preview build; six audited,
  declarative patches (in the catalog) turn it into a finished build: PRO on,
  the development toggle removed, no “PREVIEW” label, player-facing copy fixed.
- The pass price is read from the store when available: on iOS it falls back to
  ¥300 (through 2027-02-28) and ¥500 (from 2027-03-01) from the catalog, on
  Android to ¥300/month + first month ¥100.
- The packer strips web-app manifests and defuses service-worker registrations
  in every packed copy: inside the WebView they would cache old assets across
  app updates. The source repositories keep them for their own web builds.
