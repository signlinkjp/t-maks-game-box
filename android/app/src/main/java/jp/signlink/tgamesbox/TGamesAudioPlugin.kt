package jp.signlink.tgamesbox

import android.content.Context
import android.content.res.AssetFileDescriptor
import android.media.AudioAttributes
import android.media.MediaPlayer
import android.util.Log
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin

/**
 * Native voice playback for the box.
 *
 * Kachi Kachi Catch plays its character voices through a native player on iOS
 * because a WebView cannot start Web Audio inside the same tap that fetches the
 * clip. On Android the same adapter exists, and the games keep their Web Audio
 * fallback for anything this cannot play.
 */
object TGamesAudioHub {
    private const val TAG = "TGamesAudio"
    private val players = mutableMapOf<String, MediaPlayer>()

    /** https://localhost/assets/x.mp3 or assets/x.mp3 → the packaged asset. */
    private fun assetPath(raw: String): String? {
        if (raw.isBlank()) return null
        var path = raw
        path = path.replace("https://localhost/", "").replace("http://localhost/", "")
        path = path.substringBefore('?').substringBefore('#')
        path = path.removePrefix("/")
        if (path.startsWith("file:///android_asset/")) path = path.removePrefix("file:///android_asset/")
        if (path.startsWith("public/")) return path
        return "public/$path"
    }

    private fun open(context: Context, asset: String): AssetFileDescriptor? {
        return try {
            context.assets.openFd(asset)
        } catch (error: Exception) {
            null
        }
    }

    fun play(context: Context, rawPath: String, who: String, volume: Float): Long {
        val asset = assetPath(rawPath) ?: return 0L
        val afd = open(context, asset) ?: return 0L
        return try {
            stop(who)
            val player = MediaPlayer()
            player.setAudioAttributes(
                AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_GAME)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                    .build()
            )
            afd.use {
                player.setDataSource(it.fileDescriptor, it.startOffset, it.length)
            }
            player.setVolume(volume, volume)
            player.prepare()
            player.start()
            player.setOnCompletionListener {
                it.release()
                players.remove(who)
            }
            players[who] = player
            player.duration.toLong()
        } catch (error: Exception) {
            Log.w(TAG, "play failed for $asset", error)
            0L
        }
    }

    fun stop(who: String) {
        players.remove(who)?.let { player ->
            try {
                if (player.isPlaying) player.stop()
            } catch (_: Exception) {
            } finally {
                player.release()
            }
        }
    }

    fun stopAll() {
        for (key in players.keys.toList()) stop(key)
    }
}

@CapacitorPlugin(name = "TGamesAudio")
class TGamesAudioPlugin : Plugin() {

    @PluginMethod
    fun activate(call: PluginCall) {
        call.resolve(JSObject().put("ok", true).put("active", true))
    }

    @PluginMethod
    fun status(call: PluginCall) {
        call.resolve(JSObject().put("ok", true).put("active", true))
    }

    @PluginMethod
    fun playVoice(call: PluginCall) {
        val path = call.getString("path") ?: ""
        val who = call.getString("who") ?: "default"
        val volume = (call.getDouble("volume") ?: 1.0).toFloat().coerceIn(0f, 1f)
        val context = context ?: run {
            call.resolve(JSObject().put("ok", false))
            return
        }
        val duration = TGamesAudioHub.play(context, path, who, volume)
        call.resolve(
            JSObject()
                .put("ok", duration > 0)
                .put("duration", duration / 1000.0)
        )
    }

    @PluginMethod
    fun stopVoice(call: PluginCall) {
        val who = call.getString("who")
        if (who.isNullOrBlank()) TGamesAudioHub.stopAll() else TGamesAudioHub.stop(who)
        call.resolve(JSObject().put("ok", true))
    }

    @PluginMethod
    fun preloadVoices(call: PluginCall) {
        // Assets are local; there is nothing to warm up beyond opening them.
        call.resolve(JSObject().put("ok", true).put("loaded", 0))
    }

    @PluginMethod
    fun stopAll(call: PluginCall) {
        TGamesAudioHub.stopAll()
        call.resolve(JSObject().put("ok", true))
    }
}
