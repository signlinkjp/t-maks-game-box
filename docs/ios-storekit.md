# iOS — StoreKit 2 setup and the pass

The iOS app sells exactly one thing: the T-maks Pass. This note is what has to
exist in App Store Connect, what the code expects, and how to check it.

## 1. App Store Connect

| Setting | Value |
| --- | --- |
| Bundle ID | `jp.signlink.tgamesbox` |
| Product ID | `jp.signlink.tgamesbox.pass` |
| Type | Auto-Renewable Subscription |
| Subscription group | `T-maks Pass` (one group, one product) |
| Duration | 1 month |
| Price | ¥300 (App Store price point closest to ¥300) |
| Introductory offer | First month ¥100, 1 month, once per subscriber |
| Win-back offers | Optional, iOS 18+; configure in App Store Connect, the app reads them |
| Promotional offers | Optional; need a server signature (see §4) |

Rules that make the pass appear in TestFlight:

- The Paid Applications agreement must be **Active** (Business → Agreements).
- The subscription must be **Ready to Submit** (not “Missing metadata”).
- Test with a Sandbox Apple ID or the TestFlight build; StoreKit Testing in Xcode
  can also use a local StoreKit configuration file.

Prices and offer copy live in App Store Connect, never in the app text. The app
reads `displayPrice` from StoreKit and falls back to the catalog only when the
store cannot answer.

## 2. What the app does with it

`ios/App/App/TGamesBoxStoreKitPlugin.swift` registers `TGamesBoxStoreKit`:

| Method | Answer |
| --- | --- |
| `getProducts({ ids })` | price, display price, intro price + eligibility, offers |
| `offers({ productId })` | `{ intro, promotional, winBack, product }` |
| `entitlement({ productId })` | `Transaction.currentEntitlements`, verified and unrevoked |
| `purchase({ productId, offer })` | plain, `.winBackOffer`, `.promotionalOffer`, `.appAccountToken` |
| `restore({ productId })` | `AppStore.sync()` then a fresh entitlement answer |
| `manageSubscriptions()` | the system subscription sheet |
| `sync()` | `AppStore.sync()` alone |

`www/app/billing.js` is the one interface the lobby uses on both platforms:

```js
billing.platform()   // 'ios' | 'android' | 'test'
billing.price        // { now, intro, label, introEligible, ... } from the store
billing.offers       // { intro, winBack, promotional }
billing.purchase()   // picks win-back > introductory > base on iOS
```

A lapsed subscriber who is eligible for a win-back offer sees that price in the
pass sheet instead of “first month ¥100”; a member who already used the intro
never sees it promised again.

The games’ own plugin names (`StoreKit`, `IceWolfStoreKit`, `ElevenProBilling`)
resolve to the same pass, so a game’s PRO button opens the subscription.

## 3. The three promises under the price

Every language carries the same three lines (`catalog/i18n/*.json`):

- founders’ price kept while subscribed, new members from March pay the regular price
- the free games stay free without sign-up and are never charged automatically
- monthly auto-renew, one-tap cancel

They render from `www/app/lobby.js` (`#unlock-assurances`), so Android and iOS
show the identical text.

## 4. Promotional offers need a server signature

`purchase({ offer: { type: 'promotional' }, promotionalOffer: { offerID, keyID, nonce, signature, timestamp } })`
passes the values straight to `Product.PurchaseOption.promotionalOffer`. Never
sign on the device. The signature is ECDSA/SHA-256 over

```
appBundleId ␣ keyID ␣ productId ␣ offerID ␣ appAccountToken ␣ nonce ␣ timestamp
```

with the invisible separator `\u2063`, base64-encoded, and valid for one attempt.
When there is no signing service yet, leave promotional offers unconfigured; the
app simply reports none.

## 5. Privacy

`privacy.html` is copied to `www/privacy.html` by `npm run build:privacy` and
opens in an in-app reader sheet, offline, on both platforms. The iOS privacy
manifest (`PrivacyInfo.xcprivacy`) declares no tracking and only the UserDefaults
reason `CA92.1` (WebKit/box settings).

## 6. Building

```bash
npm run build:all
npm test
npm run e2e:ios        # iOS WebView emulation: store paths, offers, safe area
npx cap sync ios
open ios/App/App.xcodeproj   # on a Mac, then Run / Archive
```

The GitHub workflow `docs/ios-testflight.yml` (= `.github/workflows/ios-testflight.yml`)
archives, signs (manual or automatic) and uploads to TestFlight. It needs the
`APP_STORE_CONNECT_*` three-part key plus, for manual signing, the distribution
certificate and provisioning profile secrets listed at the top of the file.
