import UIKit
import Capacitor
import AVFoundation
import WebKit

/* T-maks Game Box — the iOS entry point.
 *
 * The template AppDelegate plus two things the box needs:
 *   1. an AVAudioSession that keeps the games' Web Audio audible alongside
 *      other apps, re-activated whenever the app comes back
 *   2. TGamesBridgeViewController — the Capacitor view controller that gives
 *      the bridge its plugins directly, instead of relying on the generated
 *      packageClassList. A missing class then fails the build instead of
 *      silently leaving the pass unbuyable on a device.
 */

@UIApplicationMain
class AppDelegate: UIResponder, UIApplicationDelegate {

    var window: UIWindow?

    func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        AppDelegate.activateAudioSession()
        AppDelegate.clearResourceCachesAfterUpgrade()
        return true
    }

    // On a new installed build, discard resource caches only. Never touch
    // localStorage, IndexedDB, cookies, keychain, or game progress.
    static func clearResourceCachesAfterUpgrade() {
        let info = Bundle.main.infoDictionary
        let version = (info?["CFBundleShortVersionString"] as? String ?? "") + ":" + (info?["CFBundleVersion"] as? String ?? "")
        let defaults = UserDefaults.standard
        let key = "tgb.resourceCache.build"
        guard defaults.string(forKey: key) != version else { return }
        let types: Set<String> = [WKWebsiteDataTypeDiskCache, WKWebsiteDataTypeMemoryCache]
        WKWebsiteDataStore.default().removeData(ofTypes: types, modifiedSince: .distantPast) {
            defaults.set(version, forKey: key)
        }
    }

    static func activateAudioSession() {
        do {
            let session = AVAudioSession.sharedInstance()
            try session.setCategory(.playback, mode: .default, options: [.mixWithOthers])
            try session.setActive(true)
        } catch {
            // A silent game is better than a crashed app.
            NSLog("T-maks Game Box: AVAudioSession setup failed: \(error)")
        }
    }

    func applicationDidBecomeActive(_ application: UIApplication) {
        AppDelegate.activateAudioSession()
    }

    func application(_ application: UIApplication,
                     configurationForConnecting connectingSceneSession: UISceneSession,
                     options: UIScene.ConnectionOptions) -> UISceneConfiguration {
        let config = UISceneConfiguration(name: "Default Configuration",
                                          sessionRole: connectingSceneSession.role)
        config.delegateClass = SceneDelegate.self
        return config
    }
}

/// The one Capacitor view controller of the box.
///
/// Orientation is per game: the lobby is portrait, ICE WOLF / DOROKEI /
/// SHOOTOUT 4 ask for landscape through TGamesShell. `orientationLock` is what
/// the system may rotate to, so a game can never leave the player sideways on
/// the way back.
final class TGamesBridgeViewController: CAPBridgeViewController {
    static var orientationLock: UIInterfaceOrientationMask = .allButUpsideDown
    static var statusBarHidden = false

    override var supportedInterfaceOrientations: UIInterfaceOrientationMask {
        TGamesBridgeViewController.orientationLock
    }

    override var prefersStatusBarHidden: Bool {
        TGamesBridgeViewController.statusBarHidden
    }

    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(TGamesShellPlugin())
        bridge?.registerPluginInstance(TGamesBoxStoreKitPlugin())
        // The 3-day PRO ticket's Keychain item (survives a reinstall).
        bridge?.registerPluginInstance(TGamesTicketPlugin())

        // Names the individual games already call.
        bridge?.registerPluginInstance(StoreKitCompatPlugin())
        bridge?.registerPluginInstance(IceWolfStoreKitCompatPlugin())
        bridge?.registerPluginInstance(ElevenProCompatPlugin())
        bridge?.registerPluginInstance(KachiAudioCompatPlugin())
        bridge?.registerPluginInstance(JankenAudioCompatPlugin())
        bridge?.registerPluginInstance(ShootoutAudioCompatPlugin())
        bridge?.registerPluginInstance(BuzzAudioCompatPlugin())
        bridge?.registerPluginInstance(IceWolfAudioCompatPlugin())
        bridge?.registerPluginInstance(KachiHapticsCompatPlugin())
        bridge?.registerPluginInstance(FlipHapticsCompatPlugin())
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        // The box draws its own safe-area padding; the WebView fills the screen.
        webView?.scrollView.contentInsetAdjustmentBehavior = .never
        webView?.scrollView.bounces = true
        webView?.isOpaque = false
        webView?.backgroundColor = UIColor(red: 1.0, green: 0.69, blue: 0.125, alpha: 1.0)
    }
}
