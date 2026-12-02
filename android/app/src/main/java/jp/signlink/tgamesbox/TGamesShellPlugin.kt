package jp.signlink.tgamesbox

import android.content.Intent
import android.content.pm.ActivityInfo
import android.net.Uri
import android.view.WindowManager
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin

/**
 * The parts of the shell a web game cannot do by itself: screen orientation,
 * keep-awake, immersive mode, opening a link outside the WebView, and closing
 * the app. Every method is safe to call from a game and never throws.
 */
@CapacitorPlugin(name = "TGamesShell")
class TGamesShellPlugin : Plugin() {

    @PluginMethod
    fun setOrientation(call: PluginCall) {
        val value = call.getString("orientation") ?: "portrait"
        val requested = when (value) {
            "landscape" -> ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE
            "auto" -> ActivityInfo.SCREEN_ORIENTATION_FULL_SENSOR
            else -> ActivityInfo.SCREEN_ORIENTATION_PORTRAIT
        }
        activity?.runOnUiThread { activity?.requestedOrientation = requested }
        call.resolve(JSObject().put("orientation", value))
    }

    @PluginMethod
    fun setKeepAwake(call: PluginCall) {
        val on = call.getBoolean("on") ?: true
        activity?.runOnUiThread {
            if (on) activity?.window?.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
            else activity?.window?.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        }
        call.resolve(JSObject().put("keepAwake", on))
    }

    @PluginMethod
    fun setImmersive(call: PluginCall) {
        val on = call.getBoolean("on") ?: true
        activity?.runOnUiThread {
            val window = activity?.window ?: return@runOnUiThread
            val controller = WindowCompat.getInsetsController(window, window.decorView)
            if (on) {
                controller.hide(WindowInsetsCompat.Type.systemBars())
                controller.systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
            } else {
                controller.show(WindowInsetsCompat.Type.systemBars())
            }
        }
        call.resolve(JSObject().put("immersive", on))
    }

    @PluginMethod
    fun openExternal(call: PluginCall) {
        val url = call.getString("url")
        if (url.isNullOrBlank()) {
            call.reject("url is required")
            return
        }
        try {
            val intent = Intent(Intent.ACTION_VIEW, Uri.parse(url)).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            activity?.startActivity(intent)
            call.resolve(JSObject().put("ok", true))
        } catch (error: Exception) {
            call.reject("cannot open $url", error)
        }
    }

    @PluginMethod
    fun exitApp(call: PluginCall) {
        call.resolve(JSObject().put("ok", true))
        activity?.finish()
    }

    @PluginMethod
    fun stopAllAudio(call: PluginCall) {
        TGamesAudioHub.stopAll()
        call.resolve(JSObject().put("ok", true))
    }
}
