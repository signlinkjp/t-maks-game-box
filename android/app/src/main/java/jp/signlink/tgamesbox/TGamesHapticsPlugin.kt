package jp.signlink.tgamesbox

import android.content.Context
import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin

/** One place that knows how to buzz on any Android version. */
object TGamesHapticsHub {
    fun vibrate(context: Context?, pattern: LongArray, amplitudes: IntArray? = null) {
        val vibrator = context?.let { ctx ->
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                (ctx.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as? VibratorManager)?.defaultVibrator
            } else {
                @Suppress("DEPRECATION")
                ctx.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
            }
        } ?: return
        if (!vibrator.hasVibrator()) return
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                val effect = if (amplitudes != null && pattern.size == amplitudes.size) {
                    VibrationEffect.createWaveform(pattern, amplitudes, -1)
                } else {
                    VibrationEffect.createWaveform(pattern, -1)
                }
                vibrator.vibrate(effect)
            } else {
                @Suppress("DEPRECATION")
                vibrator.vibrate(pattern, -1)
            }
        } catch (_: Exception) {
        }
    }

    fun impact(context: Context?, style: String) {
        val (ms, amp) = when (style) {
            "heavy" -> 32L to 220
            "medium" -> 22L to 180
            else -> 12L to 140
        }
        vibrate(context, longArrayOf(ms), intArrayOf(amp))
    }

    fun success(context: Context?) = vibrate(context, longArrayOf(14, 44, 20), intArrayOf(160, 0, 200))
    fun warning(context: Context?) = vibrate(context, longArrayOf(26, 60, 26), intArrayOf(0, 210, 0))
}

@CapacitorPlugin(name = "TGamesHaptics")
class TGamesHapticsPlugin : Plugin() {

    @PluginMethod
    fun impact(call: PluginCall) {
        TGamesHapticsHub.impact(context, call.getString("style") ?: "light")
        call.resolve(JSObject().put("ok", true))
    }

    @PluginMethod
    fun notification(call: PluginCall) {
        TGamesHapticsHub.success(context)
        call.resolve(JSObject().put("ok", true))
    }

    @PluginMethod
    fun vibrate(call: PluginCall) {
        val ms = (call.getInt("duration") ?: 15).toLong()
        TGamesHapticsHub.vibrate(context, longArrayOf(ms))
        call.resolve(JSObject().put("ok", true))
    }
}
