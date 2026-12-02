package jp.signlink.tgamesbox.compat

import android.os.Handler
import android.os.Looper
import com.getcapacitor.JSArray
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import jp.signlink.tgamesbox.BillingHub
import jp.signlink.tgamesbox.TGamesAudioHub
import jp.signlink.tgamesbox.TGamesHapticsHub

/**
 * Compatibility adapters.
 *
 * Every game in the box calls its own native plugin names (StoreKit,
 * IceWolfStoreKit, KachiAudio, FlipHaptics …). The box registers plugins with
 * exactly those names and forwards to the box's shared implementation, so the
 * games never need a code change and there is only one billing / audio / haptics
 * implementation behind them.
 */

private const val BOX_PRODUCT = BillingHub.PASS_PRODUCT

/** Resolves a game's purchase call when Play answers (or after a safe timeout). */
private fun Plugin.awaitBoxPurchase(call: PluginCall, onAnswer: (Boolean, String) -> Unit) {
    if (BillingHub.cachedOwned) {
        onAnswer(true, "purchased")
        return
    }
    val answered = java.util.concurrent.atomic.AtomicBoolean(false)
    BillingHub.addWaiter { owned ->
        if (answered.compareAndSet(false, true)) onAnswer(owned, if (owned) "purchased" else "cancelled")
    }
    val activity = bridge.activity
    val context = bridge.context
    if (activity == null || context == null) {
        if (answered.compareAndSet(false, true)) onAnswer(false, "unavailable")
        return
    }
    BillingHub.buy(activity, context, BOX_PRODUCT) { answer ->
        val reason = answer.getString("reason") ?: ""
        if (reason == "unavailable" || reason.startsWith("launch-")) {
            if (answered.compareAndSet(false, true)) onAnswer(false, reason)
        }
    }
    Handler(Looper.getMainLooper()).postDelayed({
        if (answered.compareAndSet(false, true)) onAnswer(false, "timeout")
    }, 90_000)
}

@CapacitorPlugin(name = "StoreKit")
class StoreKitCompatPlugin : Plugin() {

    @PluginMethod
    fun getProducts(call: PluginCall) {
        val ids = call.getArray("ids")?.toList<String>() ?: listOf(BOX_PRODUCT)
        val ctx = context
        if (ctx == null) {
            call.resolve(JSObject().put("products", JSArray()))
            return
        }
        BillingHub.findDetails(ctx, BillingHub.productIds(ids)) { details ->
            val products = JSArray()
            if (details != null) {
                // The only product in the box is the monthly pass, so a game's
                // own PRO sheet gets the pass price and description.
                val info = BillingHub.describe(details)
                info.put("displayName", "T-maks Game Box")
                info.put("description", "T-maks Pass (monthly)")
                products.put(info)
            }
            call.resolve(JSObject().put("products", products))
        }
    }

    @PluginMethod
    fun entitlement(call: PluginCall) {
        val ctx = context
        if (ctx == null) {
            call.resolve(JSObject().put("entitled", false).put("available", false))
            return
        }
        BillingHub.start(ctx) {
            BillingHub.refresh(ctx) { owned ->
                call.resolve(
                    JSObject()
                        .put("entitled", owned)
                        .put("available", true)
                        .put("source", if (owned) "box" else "none")
                )
            }
        }
    }

    @PluginMethod
    fun purchase(call: PluginCall) {
        awaitBoxPurchase(call) { owned, reason ->
            call.resolve(
                JSObject()
                    .put("status", if (owned) "purchased" else reason)
                    .put("entitled", owned)
                    .put("verified", owned)
            )
        }
    }

    @PluginMethod
    fun restore(call: PluginCall) {
        val ctx = context
        if (ctx == null) {
            call.resolve(JSObject().put("entitled", false).put("verified", false))
            return
        }
        BillingHub.start(ctx) {
            BillingHub.refresh(ctx) { owned ->
                call.resolve(JSObject().put("entitled", owned).put("verified", owned).put("restored", if (owned) 1 else 0))
            }
        }
    }
}

@CapacitorPlugin(name = "IceWolfStoreKit")
class IceWolfStoreKitCompatPlugin : Plugin() {

    @PluginMethod
    fun proStatus(call: PluginCall) {
        val ctx = context
        if (ctx == null) {
            call.resolve(JSObject().put("pro", false))
            return
        }
        BillingHub.start(ctx) {
            BillingHub.refresh(ctx) { owned ->
                call.resolve(JSObject().put("pro", owned).put("entitled", owned).put("source", "box"))
            }
        }
    }

    @PluginMethod
    fun purchase(call: PluginCall) {
        awaitBoxPurchase(call) { owned, _ ->
            call.resolve(JSObject().put("status", if (owned) "purchased" else "pending").put("verified", owned).put("pro", owned))
        }
    }

    @PluginMethod
    fun restore(call: PluginCall) {
        val ctx = context
        if (ctx == null) {
            call.resolve(JSObject().put("verified", false))
            return
        }
        BillingHub.start(ctx) {
            BillingHub.refresh(ctx) { owned ->
                call.resolve(JSObject().put("verified", owned).put("pro", owned))
            }
        }
    }
}

@CapacitorPlugin(name = "ElevenProBilling")
class ElevenProCompatPlugin : Plugin() {

    @PluginMethod
    fun purchase(call: PluginCall) {
        awaitBoxPurchase(call) { owned, _ -> call.resolve(JSObject().put("verified", owned)) }
    }

    @PluginMethod
    fun restore(call: PluginCall) {
        val ctx = context
        if (ctx == null) {
            call.resolve(JSObject().put("verified", false))
            return
        }
        BillingHub.start(ctx) {
            BillingHub.refresh(ctx) { owned ->
                call.resolve(JSObject().put("verified", owned).put("restored", if (owned) 1 else 0))
            }
        }
    }

    @PluginMethod
    fun status(call: PluginCall) {
        val ctx = context
        if (ctx == null) {
            call.resolve(JSObject().put("verified", false))
            return
        }
        BillingHub.start(ctx) {
            BillingHub.refresh(ctx) { owned ->
                call.resolve(JSObject().put("verified", owned).put("entitled", owned))
            }
        }
    }
}

/** Shared body for every game-specific audio plugin name. */
abstract class AudioCompatBase : Plugin() {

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
        val ctx = context
        if (ctx == null) {
            call.resolve(JSObject().put("ok", false))
            return
        }
        val duration = TGamesAudioHub.play(ctx, path, who, volume)
        call.resolve(JSObject().put("ok", duration > 0).put("duration", duration / 1000.0))
    }

    @PluginMethod
    fun stopVoice(call: PluginCall) {
        val who = call.getString("who")
        if (who.isNullOrBlank()) TGamesAudioHub.stopAll() else TGamesAudioHub.stop(who)
        call.resolve(JSObject().put("ok", true))
    }

    @PluginMethod
    fun preloadVoices(call: PluginCall) {
        call.resolve(JSObject().put("ok", true).put("loaded", 0))
    }

    @PluginMethod
    fun stopAll(call: PluginCall) {
        TGamesAudioHub.stopAll()
        call.resolve(JSObject().put("ok", true))
    }
}

@CapacitorPlugin(name = "KachiAudio")
class KachiAudioCompatPlugin : AudioCompatBase()

@CapacitorPlugin(name = "JankenAudio")
class JankenAudioCompatPlugin : AudioCompatBase()

@CapacitorPlugin(name = "ShootoutAudio")
class ShootoutAudioCompatPlugin : AudioCompatBase()

@CapacitorPlugin(name = "BuzzAudio")
class BuzzAudioCompatPlugin : AudioCompatBase()

@CapacitorPlugin(name = "KachiHaptics")
class KachiHapticsCompatPlugin : Plugin() {
    @PluginMethod
    fun impact(call: PluginCall) {
        TGamesHapticsHub.impact(context, call.getString("style") ?: "light")
        call.resolve(JSObject().put("ok", true))
    }

    @PluginMethod
    fun success(call: PluginCall) {
        TGamesHapticsHub.success(context)
        call.resolve(JSObject().put("ok", true))
    }

    @PluginMethod
    fun warning(call: PluginCall) {
        TGamesHapticsHub.warning(context)
        call.resolve(JSObject().put("ok", true))
    }
}

@CapacitorPlugin(name = "FlipHaptics")
class FlipHapticsCompatPlugin : Plugin() {
    @PluginMethod
    fun haptic(call: PluginCall) {
        when (call.getString("kind")) {
            "success" -> TGamesHapticsHub.success(context)
            "error" -> TGamesHapticsHub.warning(context)
            "heavy" -> TGamesHapticsHub.impact(context, "heavy")
            "medium" -> TGamesHapticsHub.impact(context, "medium")
            else -> TGamesHapticsHub.impact(context, "light")
        }
        call.resolve(JSObject().put("ok", true))
    }
}
