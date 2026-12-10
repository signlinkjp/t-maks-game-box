import Foundation
import UIKit
import AVFoundation
import Capacitor

/* T-maks Game Box — the shell bits a web game cannot do itself on iOS, plus the
 * compatibility names the games already call.
 *
 *   TGamesShell   orientation lock per game, keep-awake, the view's own safe-area
 *                 insets (the lobby clears the clock with them), open a link in
 *                 Safari, stop the app's audio session
 *   *Audio        the games' own audio plugin names: answer "ok: false" so the
 *                 game keeps using its Web Audio voices (the best path in a
 *                 WKWebView); nothing is silently muted
 *   *Haptics      UIImpactFeedbackGenerator / UINotificationFeedbackGenerator
 *
 * Every method answers instead of throwing.
 */

@objc(TGamesShellPlugin)
public class TGamesShellPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "TGamesShellPlugin"
    public let jsName = "TGamesShell"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "setOrientation", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setKeepAwake", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setImmersive", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "openExternal", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "exitApp", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "stopAllAudio", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "safeArea", returnType: CAPPluginReturnPromise)
    ]

    /// The insets this WebView has to keep clear itself. The box draws its own
    /// padding and lets the WebView fill the screen, and WKWebView does not
    /// always report those insets to CSS (`env(safe-area-inset-*)` can be 0),
    /// which left the brand row and a scrolled section head behind the clock.
    /// The view knows them, so the lobby asks once at boot.
    @objc public func safeArea(_ call: CAPPluginCall) {
        Task { @MainActor in
            let view = self.bridge?.viewController?.view
            let insets = view?.safeAreaInsets ?? .zero
            call.resolve([
                "top": Double(insets.top),
                "right": Double(insets.right),
                "bottom": Double(insets.bottom),
                "left": Double(insets.left),
                "width": Double(view?.bounds.width ?? 0),
                "height": Double(view?.bounds.height ?? 0)
            ])
        }
    }

    @objc public func setOrientation(_ call: CAPPluginCall) {
        let value = call.getString("orientation") ?? "portrait"
        let mask: UIInterfaceOrientationMask
        switch value {
        case "landscape": mask = .landscape
        case "auto": mask = .allButUpsideDown
        default: mask = .portrait
        }
        Task { @MainActor in
            TGamesBridgeViewController.orientationLock = mask
            guard let controller = self.bridge?.viewController else {
                call.resolve(["orientation": value, "ok": false])
                return
            }
            if #available(iOS 16.0, *) {
                controller.setNeedsUpdateOfSupportedInterfaceOrientations()
                if let scene = controller.view.window?.windowScene {
                    scene.requestGeometryUpdate(.iOS(interfaceOrientations: mask))
                }
            } else if value == "portrait" || value == "landscape" {
                UIDevice.current.setValue(
                    value == "landscape" ? UIInterfaceOrientation.landscapeRight.rawValue : UIInterfaceOrientation.portrait.rawValue,
                    forKey: "orientation"
                )
            }
            call.resolve(["orientation": value, "ok": true])
        }
    }

    @objc public func setKeepAwake(_ call: CAPPluginCall) {
        let on = call.getBool("on") ?? true
        DispatchQueue.main.async {
            UIApplication.shared.isIdleTimerDisabled = on
            call.resolve(["keepAwake": on])
        }
    }

    @objc public func setImmersive(_ call: CAPPluginCall) {
        let on = call.getBool("on") ?? true
        Task { @MainActor in
            TGamesBridgeViewController.statusBarHidden = on
            self.bridge?.viewController?.setNeedsStatusBarAppearanceUpdate()
            call.resolve(["immersive": on])
        }
    }

    @objc public func openExternal(_ call: CAPPluginCall) {
        guard let text = call.getString("url"), let url = URL(string: text),
              let scheme = url.scheme?.lowercased(), scheme == "https" || scheme == "http" else {
            call.resolve(["ok": false, "reason": "url"])
            return
        }
        DispatchQueue.main.async {
            UIApplication.shared.open(url, options: [:]) { opened in
                call.resolve(["ok": opened])
            }
        }
    }

    @objc public func exitApp(_ call: CAPPluginCall) {
        // iOS apps must not quit themselves; the player leaves with the home
        // gesture. Answer the call so the WebView is never left waiting.
        call.resolve(["ok": false, "reason": "ios"])
    }

    @objc public func stopAllAudio(_ call: CAPPluginCall) {
        do {
            try AVAudioSession.sharedInstance().setActive(false, options: [.notifyOthersOnDeactivation])
        } catch {
            // The game's own Web Audio keeps working either way.
        }
        call.resolve(["ok": true])
    }
}

// MARK: - Audio compatibility

/// The box has no native voice player on iOS. Answering ok:false is the signal
/// the games already understand: keep using their Web Audio implementation.
public class TGamesAudioCompatBase: CAPPlugin, CAPBridgedPlugin {
    public var identifier: String { "TGamesAudioCompatBase" }
    public var jsName: String { "TGamesAudio" }
    public var pluginMethods: [CAPPluginMethod] {
        [
            CAPPluginMethod(name: "activate", returnType: CAPPluginReturnPromise),
            CAPPluginMethod(name: "status", returnType: CAPPluginReturnPromise),
            CAPPluginMethod(name: "playVoice", returnType: CAPPluginReturnPromise),
            CAPPluginMethod(name: "stopVoice", returnType: CAPPluginReturnPromise),
            CAPPluginMethod(name: "preloadVoices", returnType: CAPPluginReturnPromise),
            CAPPluginMethod(name: "stopAll", returnType: CAPPluginReturnPromise)
        ]
    }

    @objc public func activate(_ call: CAPPluginCall) {
        do {
            let session = AVAudioSession.sharedInstance()
            try session.setCategory(.playback, mode: .default, options: [.mixWithOthers])
            try session.setActive(true)
        } catch {
            NSLog("T-maks Game Box: AVAudioSession setup failed: \(error)")
        }
        call.resolve(["ok": true, "active": true])
    }

    @objc public func status(_ call: CAPPluginCall) {
        call.resolve(["ok": true, "active": true])
    }

    @objc public func playVoice(_ call: CAPPluginCall) {
        call.resolve(["ok": false, "duration": 0])
    }

    @objc public func stopVoice(_ call: CAPPluginCall) {
        call.resolve(["ok": true])
    }

    @objc public func preloadVoices(_ call: CAPPluginCall) {
        call.resolve(["ok": true, "loaded": 0])
    }

    @objc public func stopAll(_ call: CAPPluginCall) {
        call.resolve(["ok": true])
    }
}

@objc(KachiAudioCompatPlugin)
public class KachiAudioCompatPlugin: TGamesAudioCompatBase {
    override public var identifier: String { "KachiAudioCompatPlugin" }
    override public var jsName: String { "KachiAudio" }
}

@objc(JankenAudioCompatPlugin)
public class JankenAudioCompatPlugin: TGamesAudioCompatBase {
    override public var identifier: String { "JankenAudioCompatPlugin" }
    override public var jsName: String { "JankenAudio" }
}

@objc(ShootoutAudioCompatPlugin)
public class ShootoutAudioCompatPlugin: TGamesAudioCompatBase {
    override public var identifier: String { "ShootoutAudioCompatPlugin" }
    override public var jsName: String { "ShootoutAudio" }
}

@objc(BuzzAudioCompatPlugin)
public class BuzzAudioCompatPlugin: TGamesAudioCompatBase {
    override public var identifier: String { "BuzzAudioCompatPlugin" }
    override public var jsName: String { "BuzzAudio" }
}

@objc(IceWolfAudioCompatPlugin)
public class IceWolfAudioCompatPlugin: TGamesAudioCompatBase {
    override public var identifier: String { "IceWolfAudioCompatPlugin" }
    override public var jsName: String { "IceWolfAudio" }
}

// MARK: - Haptics compatibility

private enum BoxHaptics {
    static func impact(_ style: String) {
        let generator: UIImpactFeedbackGenerator
        switch style {
        case "heavy": generator = UIImpactFeedbackGenerator(style: .heavy)
        case "medium": generator = UIImpactFeedbackGenerator(style: .medium)
        default: generator = UIImpactFeedbackGenerator(style: .light)
        }
        generator.prepare()
        generator.impactOccurred()
    }

    static func success() {
        let generator = UINotificationFeedbackGenerator()
        generator.prepare()
        generator.notificationOccurred(.success)
    }

    static func warning() {
        let generator = UINotificationFeedbackGenerator()
        generator.prepare()
        generator.notificationOccurred(.warning)
    }
}

@objc(KachiHapticsCompatPlugin)
public class KachiHapticsCompatPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "KachiHapticsCompatPlugin"
    public let jsName = "KachiHaptics"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "impact", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "success", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "warning", returnType: CAPPluginReturnPromise)
    ]

    @objc public func impact(_ call: CAPPluginCall) {
        BoxHaptics.impact(call.getString("style") ?? "light")
        call.resolve(["ok": true])
    }

    @objc public func success(_ call: CAPPluginCall) {
        BoxHaptics.success()
        call.resolve(["ok": true])
    }

    @objc public func warning(_ call: CAPPluginCall) {
        BoxHaptics.warning()
        call.resolve(["ok": true])
    }
}

@objc(FlipHapticsCompatPlugin)
public class FlipHapticsCompatPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "FlipHapticsCompatPlugin"
    public let jsName = "FlipHaptics"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "haptic", returnType: CAPPluginReturnPromise)
    ]

    @objc public func haptic(_ call: CAPPluginCall) {
        switch call.getString("kind") {
        case "success": BoxHaptics.success()
        case "error": BoxHaptics.warning()
        case "heavy": BoxHaptics.impact("heavy")
        case "medium": BoxHaptics.impact("medium")
        default: BoxHaptics.impact("light")
        }
        call.resolve(["ok": true])
    }
}
