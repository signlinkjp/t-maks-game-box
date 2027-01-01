# iOS — StoreKit 2 setup and the pass

The iOS app sells exactly one thing: the T-maks Pass, as a **one-time
(non-consumable) purchase** — 本体無料（お試し可）＋買い切り. This note is what
has to exist in App Store Connect, what the code expects, and how to check it.

Since 2027-01-02 (トモアキさん: 「ゲームボックスは買い切り500円、2月までは300円に
してください。お試しチケット機能はそのまま。」):

| Period (Japan) | Base price |
| --- | --- |
| 2027-01-01 – 2027-02-28 | ¥300 (launch price) |
| 2027-03-01 – | ¥500 (regular price) |

The change is an App Store price schedule, not an app update: StoreKit reports
the price of the day as `displayPrice`, and the paywall shows that value.

## 1. App Store Connect

| Setting | Value |
| --- | --- |
| Bundle ID | `jp.signlink.tgamesbox` |
| Product ID | `jp.signlink.tgamesbox.lifetime` |
| ASC IAP id | `6855142057` |
| Type | Non-Consumable (非消耗型) |
| Reference name | `T-maks Game Box 買い切り（全解放）` |
| Localizations | `ja`「T-maksパス（買い切り）」 / `en-US`「T-maks Pass (Lifetime)」 |
| Base territory | Japan (JPN), price points ¥300 → ¥500 |
| Price schedule | `inAppPurchasePriceSchedules/6855142057`: ¥300 `[2027-01-01, 2027-03-01)`, ¥500 `[2027-03-01, ∞)`; other territories follow Apple's equalized automatic prices |
| Availability | the same 174 territories as the app (CHN excluded), new territories on |
| App Review screenshot | the paywall (`downloads/tbox-buyout-ios-shots/iap-review-screenshot-unlock.png`, 1170×2532) |
| Family Sharing | off |

Rules that make the pass appear in TestFlight:

- The Paid Applications agreement must be **Active** (Business → Agreements).
- The in-app purchase must be **Ready to Submit** (not “Missing metadata”).
- The 3-day PRO ticket is *not* billing: it is a separate Keychain plugin
  (`TGamesTicketPlugin`, `pro-ticket-v1` + `stamp-reward-v1`) and is untouched
  by the price change.

The old monthly subscription `jp.signlink.tgamesbox.pass` (id `6841970535`,
group `T-maks Pass`) has **0 subscribers** (checked against the daily Sales
report for all of December 2026: only free downloads, ¥0 proceeds; the monthly
SUBSCRIPTION report returned no data). It stays live while 1.6.2 is the public
version (1.6.2 still offers it); removing it from sale is a post-release step.

## 2. What the app does with it

`ios/App/App/TGamesBoxStoreKitPlugin.swift` registers `TGamesBoxStoreKit`:

| Method | Answer |
| --- | --- |
| `getProducts({ ids })` | id, display name, description, price, displayPrice, currency (`type: "nonConsumable"`) |
| `entitlement({ productId })` | `Transaction.currentEntitlements`, verified and `revocationDate == nil` |
| `purchase({ productId })` | `product.purchase()` with no options; returns the transaction id |
| `restore({ productId })` | `AppStore.sync()` then a fresh entitlement answer |
| `sync()` | `AppStore.sync()` alone |

There are no subscription offers (introductory / win-back / promotional), no
subscription sheet and no subscription group.

`www/app/billing.js` is the one interface the lobby uses on both platforms:

```js
billing.platform()   // 'ios' | 'android' | 'test'
billing.plan()       // 'oneTime' on iOS/test, 'subscription' on Android
billing.productId    // unlockProductId on iOS, passProductId on Android
billing.price        // { now, label, period: 'once', ... } from the store
billing.purchase()   // iOS: { productId: unlockId }; Android: monthly pass
```

`fallbackPrice(app, now)` in `billing.js` is the offline figure: ¥300 until
`price.unlockRegularFrom` (2027-03-01T00:00:00+09:00), ¥500 from then.

The games' own plugin names (`StoreKit`, `IceWolfStoreKit`, `ElevenProBilling`)
resolve to the same non-consumable pass, so a game's PRO button buys the box
pass.

## 3. The three promises under the price

Every language carries the same three lines (`catalog/i18n/*.json`):

- `unlock.assurePrice` — one-time purchase: you pay once, no monthly fee and no
  auto-renewal
- `unlock.assureFree` — the free games stay free without sign-up and are never
  charged automatically
- `unlock.assureLifetime` — from the purchase, every game in the box and every
  future arrival stays PRO with no end date

They render from `www/app/lobby.js` (`#unlock-assurances`), so Android and iOS
show the identical text. While the launch price is open the sheet also shows
`unlock.priceNoteLaunch` (`先行価格：3月1日からは¥500になります`).

## 4. Android (unchanged by this switch)

The Play Console product is still the monthly subscription
`jp.signlink.tgamesbox.pass` (base plan `monthly`, offer `intro-100`) and the
Kotlin plugin `TGamesBoxBillingPlugin` still speaks Play Billing SUBS. The
billing layer keeps that path when the Android plugin is present. Switching
Android to a one-time product needs its own Play Console product plus the
Kotlin plugin rewrite and a new AAB.

## 5. Privacy

`privacy.html` is copied to `www/privacy.html` by `npm run build:privacy` and
opens in an in-app reader sheet, offline, on both platforms. The iOS privacy
manifest (`PrivacyInfo.xcprivacy`) declares no tracking and only the UserDefaults
reason `CA92.1` (WebKit/box settings).

## 6. Building

```bash
npm run build:all
npm test
npm run e2e:ios        # iOS WebView emulation: store paths, non-consumable, safe area
npx cap sync ios
open ios/App/App.xcodeproj   # on a Mac, then Run / Archive
```

The GitHub workflow `docs/ios-testflight.yml` (= `.github/workflows/ios-testflight.yml`)
archives, signs (manual or automatic) and uploads to TestFlight. It needs the
`APP_STORE_CONNECT_*` three-part key plus, for manual signing, the distribution
certificate and provisioning profile secrets listed at the top of the file.
Bump the marketing version in the workflow (`xcrun agvtool new-marketing-version`)
before a new release build; that one line is written in the browser because the
workspace GitHub app has no workflows permission.
