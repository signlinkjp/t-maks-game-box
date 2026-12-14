package jp.signlink.tgamesbox

import android.os.Bundle
import androidx.activity.OnBackPressedCallback
import com.getcapacitor.BridgeActivity
import jp.signlink.tgamesbox.compat.BuzzAudioCompatPlugin
import jp.signlink.tgamesbox.compat.ElevenProCompatPlugin
import jp.signlink.tgamesbox.compat.FlipHapticsCompatPlugin
import jp.signlink.tgamesbox.compat.IceWolfStoreKitCompatPlugin
import jp.signlink.tgamesbox.compat.JankenAudioCompatPlugin
import jp.signlink.tgamesbox.compat.KachiAudioCompatPlugin
import jp.signlink.tgamesbox.compat.KachiHapticsCompatPlugin
import jp.signlink.tgamesbox.compat.ShootoutAudioCompatPlugin
import jp.signlink.tgamesbox.compat.StoreKitCompatPlugin

/**
 * T-maks Game Box — the one Android activity.
 *
 * Everything visual happens in the WebView. This class only:
 *   - registers the box's own plugins (shell / billing / audio / haptics)
 *   - registers the "compatibility adapters" that answer to the plugin names the
 *     individual games already call (StoreKit, KachiAudio, FlipHaptics …), so the
 *     game code does not change at all
 *   - routes the Android back gesture to JavaScript, which decides between
 *     "close the game's sheet", "back to the box" and "close the box"
 */
class MainActivity : BridgeActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        registerPlugin(TGamesShellPlugin::class.java)
        registerPlugin(TGamesBoxBillingPlugin::class.java)
        registerPlugin(TGamesAudioPlugin::class.java)
        registerPlugin(TGamesHapticsPlugin::class.java)

        // Game-name compatibility adapters
        registerPlugin(StoreKitCompatPlugin::class.java)
        registerPlugin(IceWolfStoreKitCompatPlugin::class.java)
        registerPlugin(ElevenProCompatPlugin::class.java)
        registerPlugin(KachiAudioCompatPlugin::class.java)
        registerPlugin(JankenAudioCompatPlugin::class.java)
        registerPlugin(ShootoutAudioCompatPlugin::class.java)
        registerPlugin(BuzzAudioCompatPlugin::class.java)
        registerPlugin(KachiHapticsCompatPlugin::class.java)
        registerPlugin(FlipHapticsCompatPlugin::class.java)

        super.onCreate(savedInstanceState)

        // Clear WebView resource cache once per installed build, never WebStorage.
        val version = packageManager.getPackageInfo(packageName, 0)
        val build = "${version.versionName}:${if (android.os.Build.VERSION.SDK_INT >= 28) version.longVersionCode else version.versionCode.toLong()}"
        val prefs = getSharedPreferences("tgb_resource_cache", MODE_PRIVATE)
        if (prefs.getString("build", null) != build) {
            bridge.webView.clearCache(true)
            prefs.edit().putString("build", build).apply()
        }

        // The WebView never navigates the Android history, so the dispatcher is
        // the only place the back gesture can be caught before the activity ends.
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                bridge.triggerJSEvent("tgamesboxBack", "window")
            }
        })
    }
}
