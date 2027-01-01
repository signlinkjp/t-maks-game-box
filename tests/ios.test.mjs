import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const IOS = join(ROOT, 'ios', 'App');
const read = (path) => readFile(path, 'utf8');
const exists = async (path) => {
  try { await stat(path); return true; } catch (error) { return false; }
};

const plist = await read(join(IOS, 'App', 'Info.plist'));
const pbx = await read(join(IOS, 'App.xcodeproj', 'project.pbxproj'));
const storeKit = await read(join(IOS, 'App', 'TGamesBoxStoreKitPlugin.swift'));
const shell = await read(join(IOS, 'App', 'TGamesShellPlugin.swift'));
const ticketPlugin = await read(join(IOS, 'App', 'TGamesTicketPlugin.swift'));
const appDelegate = await read(join(IOS, 'App', 'AppDelegate.swift'));
const privacyManifest = await read(join(IOS, 'App', 'PrivacyInfo.xcprivacy'));
const packageSwift = await read(join(IOS, 'CapApp-SPM', 'Package.swift'));
const capacitorConfig = await read(join(ROOT, 'capacitor.config.ts'));
const lobbySource = await read(join(ROOT, 'www', 'app', 'lobby.js'));
const lobbyCss = await read(join(ROOT, 'www', 'app', 'lobby.css'));

test('the iOS project exists beside the Android one', async () => {
  assert.ok(await exists(join(IOS, 'App.xcodeproj', 'project.pbxproj')));
  assert.ok(await exists(join(IOS, 'CapApp-SPM', 'Package.swift')));
  assert.ok(await exists(join(ROOT, 'ios', 'capacitor-cordova-ios-plugins', 'CordovaPluginsResources.podspec')));
});

test('the Capacitor version matches the other iOS apps', async () => {
  assert.match(packageSwift, /capacitor-swift-pm\.git", exact: "8\.6\.2"/);
  assert.match(packageSwift, /\.iOS\(\.v15\)/);
  const pkg = JSON.parse(await read(join(ROOT, 'package.json')));
  assert.equal(pkg.dependencies['@capacitor/ios'], '8.6.2');
});

test('bundle id, display name and orientation are the box ones', () => {
  assert.match(pbx, /PRODUCT_BUNDLE_IDENTIFIER = jp\.signlink\.tgamesbox;/);
  assert.match(plist, /<key>CFBundleDisplayName<\/key>\s*<string>T-maks Game Box<\/string>/);
  assert.match(plist, /<key>UISupportedInterfaceOrientations<\/key>[\s\S]*UIInterfaceOrientationPortrait[\s\S]*UIInterfaceOrientationLandscapeLeft[\s\S]*UIInterfaceOrientationLandscapeRight/);
  assert.match(plist, /<key>UIRequiresFullScreen<\/key>\s*<true\/>/);
  assert.match(plist, /<key>ITSAppUsesNonExemptEncryption<\/key>\s*<false\/>/);
  assert.match(plist, /<key>UIRequiredDeviceCapabilities<\/key>[\s\S]*<string>arm64<\/string>/);
  // TILTOTIL!! is played by tilting: the WebView only delivers deviceorientation
  // events to the app when the motion usage string is present (iOS 13+).
  assert.match(plist, /<key>NSMotionUsageDescription<\/key>\s*<string>[^<]*TILTOTIL!![^<]*<\/string>/);
});

test('the iOS WebView uses https://localhost and the box safe-area setup', () => {
  assert.match(capacitorConfig, /appId: 'jp\.signlink\.tgamesbox'/);
  assert.match(capacitorConfig, /iosScheme: 'https'/);
  assert.match(capacitorConfig, /contentInset: 'never'/);
  assert.match(capacitorConfig, /hostname: 'localhost'/);
});

test('the shell answers the safe-area question the lobby asks at boot', () => {
  // The field bug: the WebView fills the screen and CSS reports no inset, so the
  // brand row sat behind the clock. TGamesShell reports the view's own insets.
  assert.match(shell, /CAPPluginMethod\(name: "safeArea"/);
  assert.match(shell, /safeAreaInsets/);
  assert.match(lobbySource, /typeof shell\.safeArea === 'function'/);
  // The values are minimums, so a rotation still follows the system.
  assert.match(lobbyCss, /max\(env\(safe-area-inset-top, 0px\), var\(--tgb-safe-top, 0px\)\)/);
  // The top bar keeps its place while a panel scrolls under it.
  assert.match(lobbyCss, /\.topbar \{[^}]*position: sticky/s);
});

test('the StoreKit 2 plugin is in the app target and registered in the bridge', () => {
  assert.match(pbx, /TGamesBoxStoreKitPlugin\.swift in Sources/);
  assert.match(pbx, /TGamesShellPlugin\.swift in Sources/);
  assert.match(pbx, /PrivacyInfo\.xcprivacy in Resources/);
  assert.match(appDelegate, /registerPluginInstance\(TGamesBoxStoreKitPlugin\(\)\)/);
  assert.match(appDelegate, /registerPluginInstance\(TGamesShellPlugin\(\)\)/);
  assert.match(storeKit, /jsName = "TGamesBoxStoreKit"/);
});

test('the 3-day ticket is kept in the iOS Keychain (one per device)', async () => {
  assert.match(pbx, /TGamesTicketPlugin\.swift in Sources/);
  assert.match(appDelegate, /registerPluginInstance\(TGamesTicketPlugin\(\)\)/);
  assert.match(ticketPlugin, /jsName = "TGamesTicket"/);
  // The three SecItem calls the ticket needs, and nothing else.
  assert.match(ticketPlugin, /SecItemAdd\(/);
  assert.match(ticketPlugin, /SecItemCopyMatching\(/);
  assert.match(ticketPlugin, /SecItemUpdate\(/);
  assert.match(ticketPlugin, /SecItemDelete\(/);
  assert.match(ticketPlugin, /kSecClassGenericPassword/);
  assert.match(ticketPlugin, /kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly/);
  assert.match(ticketPlugin, /jp\.signlink\.tgamesbox\.ticket/);
  // Local only: no network API and no tracking in the plugin.
  assert.ok(!/URLSession|URLRequest|NSURLConnection|Analytics|AdSupport/.test(ticketPlugin), 'the Keychain plugin talks to nothing');
});

test('the lobby keeps the ticket beside the Keychain copy', async () => {
  const ticket = await read(join(ROOT, 'www', 'app', 'ticket.js'));
  assert.match(ticket, /KEYCHAIN_PLUGIN = 'TGamesTicket'/);
  assert.match(ticket, /syncTicket/);
  assert.match(ticket, /beginTicket/);
  const bridge = await read(join(ROOT, 'www', 'shared', 'bridge.js'));
  // A normal-version page must clear an old PRO flag, not just skip the seed.
  assert.match(bridge, /clearProSeed/);
  assert.match(bridge, /requested === 'basic'/);
});

test('the plugin implements purchase, restore and current entitlements for the one-time pass', () => {
  assert.match(storeKit, /Transaction\.currentEntitlements/);
  assert.match(storeKit, /try await AppStore\.sync\(\)/);
  assert.match(storeKit, /try await product\.purchase\(\)/);
  assert.match(storeKit, /case \.verified\(let transaction\)/);
  assert.match(storeKit, /await transaction\.finish\(\)/);
  assert.match(storeKit, /Transaction\.updates/);
  assert.match(storeKit, /jp\.signlink\.tgamesbox\.lifetime/);
  assert.ok(!/jp\.signlink\.tgamesbox\.pass/.test(storeKit), 'the iOS plugin no longer sells the monthly pass');
  assert.match(storeKit, /revocationDate == nil/);
});

test('StoreKit 2 sells the non-consumable: no subscription offers remain', () => {
  assert.match(storeKit, /nonConsumable/);
  assert.match(storeKit, /displayPrice/);
  assert.ok(!/isEligibleForIntroOffer|introductoryOffer|winBackOffer|promotionalOffer|subscriptionGroupID|showManageSubscriptions/.test(storeKit), 'subscription-only StoreKit APIs are gone');
  assert.ok(!/auto-renewable subscription/.test(storeKit), 'no subscription wording is left in the plugin');
  // The plugin methods the lobby calls are there; the subscription sheet is not.
  for (const method of ['getProducts', 'entitlement', 'purchase', 'restore', 'sync']) {
    assert.match(storeKit, new RegExp(`CAPPluginMethod\\(name: "${method}"`), `${method} method`);
  }
  assert.ok(!/manageSubscriptions/.test(storeKit));
});

test('the games\' own plugin names resolve on iOS too', () => {
  const flat = (storeKit + shell).replace(/\s+/g, ' ');
  for (const name of ['StoreKit', 'IceWolfStoreKit', 'ElevenProBilling', 'KachiAudio', 'FlipHaptics', 'KachiHaptics', 'TGamesShell']) {
    const declared = flat.includes(`jsName = "${name}"`) || flat.includes(`jsName: String { "${name}" }`);
    assert.ok(declared, `${name} plugin`);
  }
  assert.match(appDelegate, /registerPluginInstance\(StoreKitCompatPlugin\(\)\)/);
  assert.match(appDelegate, /registerPluginInstance\(FlipHapticsCompatPlugin\(\)\)/);
});

test('the AppIcon set carries every size including 1024', async () => {
  const dir = join(IOS, 'App', 'Assets.xcassets', 'AppIcon.appiconset');
  const contents = JSON.parse(await read(join(dir, 'Contents.json')));
  const sizes = contents.images.map((image) => `${image.size}@${image.scale}`);
  for (const expected of ['20x20@2x', '29x29@3x', '40x40@3x', '60x60@3x', '76x76@2x', '83.5x83.5@2x', '1024x1024@1x']) {
    assert.ok(sizes.includes(expected), `${expected} is in the catalog`);
  }
  for (const image of contents.images) {
    const file = join(dir, image.filename);
    assert.ok(await exists(file), `${image.filename} exists`);
  }
  const png = await readFile(join(dir, 'AppIcon-1024.png'));
  assert.equal(png.readUInt32BE(16), 1024, 'the marketing icon is 1024 wide');
  assert.equal(png.readUInt32BE(20), 1024, 'the marketing icon is 1024 tall');
  assert.equal(png[25], 2, 'RGB, no alpha channel (App Store requirement)');
});

test('the launch screen uses the box icon on brand gold', async () => {
  const dir = join(IOS, 'App', 'Assets.xcassets', 'Splash.imageset');
  const contents = JSON.parse(await read(join(dir, 'Contents.json')));
  assert.equal(contents.images.length, 3);
  for (const image of contents.images) assert.ok(await exists(join(dir, image.filename)));
});

test('the privacy manifest declares no tracking and the UserDefaults reason', () => {
  assert.match(privacyManifest, /<key>NSPrivacyTracking<\/key>\s*<false\/>/);
  assert.match(privacyManifest, /NSPrivacyAccessedAPICategoryUserDefaults/);
  assert.match(privacyManifest, /CA92\.1/);
});

test('privacy.html ships inside the bundle, in both languages and for both stores', async () => {
  const root = await read(join(ROOT, 'privacy.html'));
  const shipped = await read(join(ROOT, 'www', 'privacy.html'));
  assert.equal(shipped, root, 'www/privacy.html mirrors the policy');
  assert.match(root, /プライバシーポリシー/);
  assert.match(root, /Privacy Policy/);
  assert.match(root, /App Store/);
  assert.match(root, /Google Play/);
});

test('the lobby opens the policy and the licenses inside the app', async () => {
  const lobby = await read(join(ROOT, 'www', 'app', 'lobby.js'));
  assert.match(lobby, /href="privacy\.html" data-reader="privacy"/);
  assert.match(lobby, /href="licenses\.txt" data-reader="licenses"/);
  assert.match(lobby, /openReader\(/);
  const html = await read(join(ROOT, 'www', 'index.html'));
  assert.match(html, /id="sheet-reader"/);
  assert.match(html, /id="reader-frame"/);
});

test('the TestFlight workflow matches the documented copy and uses the 3-part key', async () => {
  const doc = await read(join(ROOT, 'docs', 'ios-testflight.yml'));
  const workflow = await read(join(ROOT, '.github', 'workflows', 'ios-testflight.yml'));
  // The marketing version is deployment data, not code: writing the live
  // workflow needs the GitHub app's workflows permission, which this workspace
  // does not have, so the owner sets that one line in the browser. The two copies
  // must still be identical everywhere else, and both must carry a version.
  const normalize = (text) => text.replace(/(xcrun agvtool new-marketing-version )\S+/g, '$1<version>');
  assert.ok(normalize(workflow).endsWith(normalize(doc)), 'the workflow is the documented file plus its header');
  assert.match(doc, /xcrun agvtool new-marketing-version \d+(?:\.\d+)+/);
  assert.match(workflow, /xcrun agvtool new-marketing-version \d+(?:\.\d+)+/);
  assert.match(doc, /APP_STORE_CONNECT_KEY_ID/);
  assert.match(doc, /APP_STORE_CONNECT_ISSUER_ID/);
  assert.match(doc, /APP_STORE_CONNECT_PRIVATE_KEY/);
  assert.match(doc, /xcrun agvtool new-version -all/);
  assert.match(doc, /xcodebuild[^]*archive/);
  assert.match(doc, /-exportArchive/);
  assert.match(doc, /altool --upload-app/);
  assert.match(doc, /CODE_SIGN_STYLE=Manual/);
  assert.match(doc, /IOS_PROVISIONING_PROFILE_BASE64/);
  assert.match(doc, /macos-26/);
});

test('the billing layer picks the store by plugin, not by a user agent', async () => {
  const billing = await read(join(ROOT, 'www', 'app', 'billing.js'));
  assert.match(billing, /plugins\.TGamesBoxBilling/);
  assert.match(billing, /plugins\.TGamesBoxStoreKit/);
  assert.match(billing, /unlockProductId/);
  assert.match(billing, /productId: unlockId/);
  assert.match(billing, /function plan\(\)/);
  assert.ok(!/winBack|promotionalOffer|introductory/.test(billing), 'no subscription offers remain in the billing layer');
});

test('the box answers every game purchase on iOS, and PRO only when it was opened as PRO', async () => {
  const source = await read(join(ROOT, 'www', 'shared', 'bridge.js'));
  assert.match(source, /function nativePro\(\)/, 'the native store wrapper exists');
  assert.match(source, /if \(MODE !== 'native'\) return;/, 'it runs on every game page, not only PRO pages');
  for (const name of ['StoreKit', 'IceWolfStoreKit', 'ElevenProBilling', 'NIN2Pro']) {
    assert.match(source, new RegExp(`${name}: \\{`), `${name} is wrapped`);
  }
  assert.match(source, /seedPro \? 'box' : 'none'/, 'the entitlement answer follows how the page opened');
  assert.match(source, /function buy\(\)/, 'a game buy button is answered by the box');
  assert.match(source, /deferUnlock\(\);/, 'without PRO it opens the box pass instead of a standalone unlock');
  assert.match(source, /\n  nativePro\(\);/, 'the wrapper runs before the game modules');
  assert.match(source, /cap\.Plugins = new Proxy\(base/, 'the plugin map answers through a proxy');
});

test('the web shims answer NIN2Pro like the other purchase plugins', async () => {
  const source = await read(join(ROOT, 'www', 'shared', 'bridge.js'));
  assert.match(source, /define\('NIN2Pro', \{/);
  const block = source.slice(source.indexOf("define('NIN2Pro'"), source.indexOf("define('TGamesBoxBilling'"));
  for (const method of ['getProducts', 'entitlement', 'purchase', 'restore']) {
    assert.match(block, new RegExp(`${method}: function`), `NIN2Pro.${method} answers`);
  }
  assert.match(block, /deferUnlock\(\)/, 'without PRO it sends the player to the pass');
});

test('the box tab sits at the top under the safe area and asks before it leaves', () => {
  const bridge = read(join(ROOT, 'www', 'shared', 'bridge.js'));
  return bridge.then((source) => {
    assert.match(source, /top:calc\(env\(safe-area-inset-top,0px\) \+ 2px\)/, 'the tab hangs from the top edge');
    assert.match(source, /button\.id = 'tgb-home-tab'/, 'the tab keeps its id');
    assert.match(source, /getElementById\('tgb-home-tab'\)/, 'the tab is mounted once');
    assert.match(source, /tgb-home-confirm/, 'the confirmation dialog exists');
    assert.match(source, /id = 'tgb-home-confirm'/, 'the dialog is a single node');
    assert.match(source, /CHROME_TEXT\.stay/, 'the dialog offers "keep playing"');
    assert.match(source, /CHROME_TEXT\.leave/, 'the dialog offers "back to lobby"');
    // The tab never leaves in one tap.
    assert.match(source, /button\.addEventListener\('click', function \(event\) \{\s*event\.preventDefault\(\);\s*event\.stopPropagation\(\);\s*openConfirm\(\);/);
  });
});

test('the box tab speaks all twelve languages of the box', async () => {
  const source = await read(join(ROOT, 'www', 'shared', 'bridge.js'));
  const block = source.slice(source.indexOf('var CHROME = {'), source.indexOf('var LOBBY_STORE_URL'));
  const entries = [...block.matchAll(/^\s{4}'?([\w-]+)'?: \{ tab: '([^']*)', ask: '([^']*)', note: '([^']*)', stay: '([^']*)', leave: '([^']*)' \},?$/gm)];
  const catalog = JSON.parse(await read(join(ROOT, 'catalog', 'catalog.json')));
  assert.deepEqual(entries.map((entry) => entry[1]).sort(), catalog.locales.slice().sort());
  for (const [, locale, tab, ask, note, stay, leave] of entries) {
    for (const [name, value] of Object.entries({ tab, ask, note, stay, leave })) {
      assert.ok(value.trim().length > 0, `${locale}.${name} is empty`);
    }
    assert.ok(ask.includes('?') || ask.includes('？'), `${locale}.ask is a question`);
  }
});
