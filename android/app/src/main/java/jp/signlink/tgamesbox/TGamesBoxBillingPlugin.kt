package jp.signlink.tgamesbox

import android.app.Activity
import android.content.Context
import android.os.Handler
import android.os.Looper
import android.util.Log
import com.android.billingclient.api.AcknowledgePurchaseParams
import com.android.billingclient.api.BillingClient
import com.android.billingclient.api.BillingClientStateListener
import com.android.billingclient.api.BillingFlowParams
import com.android.billingclient.api.BillingResult
import com.android.billingclient.api.PendingPurchasesParams
import com.android.billingclient.api.ProductDetails
import com.android.billingclient.api.Purchase
import com.android.billingclient.api.PurchasesUpdatedListener
import com.android.billingclient.api.QueryProductDetailsParams
import com.android.billingclient.api.QueryPurchasesParams
import com.getcapacitor.JSArray
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import java.util.concurrent.atomic.AtomicBoolean

/**
 * Google Play Billing (v8) for the box's monthly subscription.
 *
 * Product
 *   jp.signlink.tgamesbox.pass     auto-renewing subscription
 *     base plan  monthly           ¥300 / month
 *     offer      intro-100         first month ¥100
 *
 * The subscription is the single thing the box sells; every game's own PRO
 * button resolves to this pass. The answer is cached on the device so a launch
 * in airplane mode keeps the games open, but a fresh answer from Play always
 * wins — when Play reports no active subscription the cache is cleared and the
 * titles lock again. Purchases are acknowledged within the first seconds after
 * the Play callback, as Play requires.
 *
 * Every method answers instead of throwing.
 */
object BillingHub {
    private const val TAG = "TGamesBilling"
    private const val PREFS = "tgb_billing"

    const val PASS_PRODUCT = "jp.signlink.tgamesbox.pass"
    const val BASE_PLAN_MONTHLY = "monthly"
    const val INTRO_OFFER = "intro-100"

    /** One purchasable offer of the pass, as Play describes it. */
    data class Offer(
        val token: String,
        val offerId: String?,
        val basePlanId: String,
        val priceLabel: String,
        val price: Double,
        val introLabel: String?,
        val introPrice: Double?,
        val currency: String,
        val billingPeriod: String
    )

    @Volatile
    private var client: BillingClient? = null

    @Volatile
    var cachedOwned: Boolean = false

    /** Calls waiting for the Play purchase flow to finish. */
    private val waiters = mutableListOf<(Boolean) -> Unit>()

    fun addWaiter(callback: (Boolean) -> Unit) {
        synchronized(waiters) { waiters.add(callback) }
    }

    fun notifyWaiters(owned: Boolean) {
        val copy = synchronized(waiters) {
            val list = waiters.toList()
            waiters.clear()
            list
        }
        copy.forEach { runCatching { it(owned) } }
    }

    fun prefs(context: Context) = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

    fun loadCache(context: Context) {
        cachedOwned = prefs(context).getBoolean("owned", false)
    }

    fun saveCache(context: Context, owned: Boolean) {
        cachedOwned = owned
        prefs(context).edit()
            .putBoolean("owned", owned)
            .putLong("checkedAt", System.currentTimeMillis())
            .apply()
    }

    fun start(context: Context, onReady: (Boolean) -> Unit = {}) {
        loadCache(context)
        val existing = client
        if (existing != null && existing.isReady) {
            onReady(true)
            return
        }
        val listener = PurchasesUpdatedListener { result, purchases ->
            if (result.responseCode == BillingClient.BillingResponseCode.OK && purchases != null) {
                purchases.forEach { handlePurchase(context, it) }
                if (purchases.any { it.purchaseState == Purchase.PurchaseState.PURCHASED }) notifyWaiters(true)
            } else if (result.responseCode == BillingClient.BillingResponseCode.USER_CANCELED) {
                notifyWaiters(false)
            }
        }
        val pending = PendingPurchasesParams.newBuilder().enableOneTimeProducts().build()
        val built = BillingClient.newBuilder(context)
            .setListener(listener)
            .enablePendingPurchases(pending)
            .enableAutoServiceReconnection()
            .build()
        client = built
        built.startConnection(object : BillingClientStateListener {
            override fun onBillingSetupFinished(result: BillingResult) {
                val ready = result.responseCode == BillingClient.BillingResponseCode.OK
                if (ready) refresh(context)
                onReady(ready)
            }

            override fun onBillingServiceDisconnected() {
                onReady(false)
            }
        })
    }

    fun handlePurchase(context: Context, purchase: Purchase) {
        if (purchase.purchaseState != Purchase.PurchaseState.PURCHASED) return
        if (!purchase.isAcknowledged) {
            val params = AcknowledgePurchaseParams.newBuilder()
                .setPurchaseToken(purchase.purchaseToken)
                .build()
            client?.acknowledgePurchase(params) { result ->
                if (result.responseCode != BillingClient.BillingResponseCode.OK) {
                    Log.w(TAG, "acknowledge failed: ${result.debugMessage}")
                }
            }
        }
        saveCache(context, true)
    }

    /** Reads the subscription state from Play; `fresh` says Play actually answered. */
    fun refreshDetailed(context: Context, done: (Boolean, Boolean) -> Unit) {
        val ready = client
        if (ready == null || !ready.isReady) {
            done(cachedOwned, false)
            return
        }
        val params = QueryPurchasesParams.newBuilder()
            .setProductType(BillingClient.ProductType.SUBS)
            .build()
        ready.queryPurchasesAsync(params) { result, purchases ->
            if (result.responseCode == BillingClient.BillingResponseCode.OK) {
                var owned = false
                purchases.forEach { purchase ->
                    if (purchase.purchaseState == Purchase.PurchaseState.PURCHASED) {
                        handlePurchase(context, purchase)
                        owned = true
                    }
                }
                // A lapsed subscription is not returned by Play, so the cache
                // must follow the answer instead of staying true forever.
                saveCache(context, owned)
                done(owned, true)
            } else {
                done(cachedOwned, false)
            }
        }
    }

    fun refresh(context: Context, done: (Boolean) -> Unit = {}) {
        refreshDetailed(context) { owned, _ -> done(owned) }
    }

    /** The box sells one thing; a game's own product id resolves to the pass. */
    fun productIds(requested: List<String>): List<String> = listOf(PASS_PRODUCT)

    fun offers(details: ProductDetails): List<Offer> {
        val list = details.subscriptionOfferDetails ?: return emptyList()
        return list.mapNotNull { offer ->
            val phases = offer.pricingPhases.pricingPhaseList
            if (phases.isEmpty()) return@mapNotNull null
            val recurring = phases.lastOrNull {
                it.recurrenceMode == ProductDetails.RecurrenceMode.INFINITE_RECURRING ||
                    it.recurrenceMode == ProductDetails.RecurrenceMode.NON_RECURRING
            } ?: phases.last()
            val first = phases.first()
            val intro = if (phases.size > 1 && first.priceAmountMicros < recurring.priceAmountMicros) first else null
            Offer(
                token = offer.offerToken,
                offerId = offer.offerId,
                basePlanId = offer.basePlanId,
                priceLabel = recurring.formattedPrice,
                price = recurring.priceAmountMicros / 1_000_000.0,
                introLabel = intro?.formattedPrice,
                introPrice = intro?.let { it.priceAmountMicros / 1_000_000.0 },
                currency = recurring.priceCurrencyCode,
                billingPeriod = recurring.billingPeriod
            )
        }
    }

    /** The first-month offer when Play has it, otherwise the plain monthly plan. */
    fun chooseOffer(details: ProductDetails, introOfferId: String = INTRO_OFFER): Offer? {
        val all = offers(details)
        if (all.isEmpty()) return null
        return all.firstOrNull { it.offerId == introOfferId }
            ?: all.firstOrNull { it.offerId == null && it.basePlanId == BASE_PLAN_MONTHLY }
            ?: all.firstOrNull { it.offerId == null }
            ?: all.first()
    }

    private fun basePlanOffer(details: ProductDetails): Offer? {
        val all = offers(details)
        return all.firstOrNull { it.offerId == null && it.basePlanId == BASE_PLAN_MONTHLY }
            ?: all.firstOrNull { it.offerId == null }
    }

    fun describe(details: ProductDetails, introOfferId: String = INTRO_OFFER): JSObject {
        val chosen = chooseOffer(details, introOfferId)
        return JSObject()
            .put("id", details.productId)
            .put("productId", details.productId)
            .put("displayName", details.name)
            .put("description", details.description)
            .put("price", chosen?.price ?: 0.0)
            .put("priceLabel", chosen?.priceLabel ?: "")
            .put("displayPrice", chosen?.priceLabel ?: "")
            .put("currency", chosen?.currency ?: "JPY")
            .put("currencyCode", chosen?.currency ?: "JPY")
            .put("basePlanId", chosen?.basePlanId ?: BASE_PLAN_MONTHLY)
            .put("offerId", chosen?.offerId ?: "")
            .put("billingPeriod", chosen?.billingPeriod ?: "P1M")
            .put("introPrice", chosen?.introPrice ?: 0.0)
            .put("introPriceLabel", chosen?.introLabel ?: "")
    }

    fun findDetails(context: Context, ids: List<String>, done: (ProductDetails?) -> Unit) {
        start(context) { ready ->
            val active = client
            if (!ready || active == null) {
                done(null)
                return@start
            }
            val products = ids.map { id ->
                QueryProductDetailsParams.Product.newBuilder()
                    .setProductId(id)
                    .setProductType(BillingClient.ProductType.SUBS)
                    .build()
            }
            val params = QueryProductDetailsParams.newBuilder().setProductList(products).build()
            active.queryProductDetailsAsync(params) { result, answer ->
                // Billing 8 hands back QueryProductDetailsResult, not a bare list.
                val found = answer.productDetailsList
                if (result.responseCode == BillingClient.BillingResponseCode.OK) done(found.firstOrNull())
                else done(null)
            }
        }
    }

    fun buy(
        activity: Activity?,
        context: Context,
        id: String,
        introOfferId: String? = INTRO_OFFER,
        done: (JSObject) -> Unit
    ) {
        findDetails(context, listOf(id)) { details ->
            if (details == null) {
                done(JSObject().put("purchased", false).put("reason", "unavailable"))
                return@findDetails
            }
            val active = client
            if (active == null || activity == null) {
                done(JSObject().put("purchased", false).put("reason", "unavailable"))
                return@findDetails
            }
            val chosen = if (introOfferId.isNullOrBlank()) basePlanOffer(details) else chooseOffer(details, introOfferId)
            if (chosen == null) {
                done(JSObject().put("purchased", false).put("reason", "no-offer"))
                return@findDetails
            }

            fun launch(offer: Offer): BillingResult {
                val params = BillingFlowParams.newBuilder()
                    .setProductDetailsParamsList(
                        listOf(
                            BillingFlowParams.ProductDetailsParams.newBuilder()
                                .setProductDetails(details)
                                .setOfferToken(offer.token)
                                .build()
                        )
                    )
                    .build()
                return active.launchBillingFlow(activity, params)
            }

            val result = launch(chosen)
            if (result.responseCode == BillingClient.BillingResponseCode.OK) {
                // The real answer arrives through PurchasesUpdatedListener.
                done(JSObject().put("purchased", false).put("pending", true).put("reason", "pending"))
                return@findDetails
            }
            // An intro offer the shopper is not eligible for cannot be bought;
            // fall back to the plain monthly plan instead of failing outright.
            val base = basePlanOffer(details)
            if (chosen.offerId != null && base != null) {
                val retry = launch(base)
                if (retry.responseCode == BillingClient.BillingResponseCode.OK) {
                    done(JSObject().put("purchased", false).put("pending", true).put("reason", "pending"))
                    return@findDetails
                }
                done(JSObject().put("purchased", false).put("reason", "launch-${retry.responseCode}"))
                return@findDetails
            }
            done(JSObject().put("purchased", false).put("reason", "launch-${result.responseCode}"))
        }
    }
}

@CapacitorPlugin(name = "TGamesBoxBilling")
class TGamesBoxBillingPlugin : Plugin() {

    private fun productId(call: PluginCall): String =
        call.getString("productId") ?: BillingHub.PASS_PRODUCT

    @PluginMethod
    fun entitlement(call: PluginCall) {
        val ctx = context
        if (ctx == null) {
            call.resolve(JSObject().put("purchased", false).put("fresh", false))
            return
        }
        BillingHub.start(ctx) {
            BillingHub.refreshDetailed(ctx) { owned, fresh ->
                call.resolve(
                    JSObject()
                        .put("purchased", owned)
                        .put("fresh", fresh)
                        .put("source", if (owned) "play" else "none")
                )
            }
        }
    }

    @PluginMethod
    fun getProducts(call: PluginCall) {
        val ctx = context
        val ids = call.getArray("ids")?.toList<String>() ?: listOf(productId(call))
        if (ctx == null) {
            call.resolve(JSObject().put("products", JSArray()))
            return
        }
        BillingHub.findDetails(ctx, BillingHub.productIds(ids)) { details ->
            val products = JSArray()
            if (details != null) {
                products.put(
                    BillingHub.describe(details, call.getString("offerId") ?: BillingHub.INTRO_OFFER)
                )
            }
            call.resolve(JSObject().put("products", products))
        }
    }

    @PluginMethod
    fun purchase(call: PluginCall) {
        val ctx = context
        if (ctx == null) {
            call.resolve(JSObject().put("purchased", false).put("reason", "unavailable"))
            return
        }
        val answered = AtomicBoolean(false)
        BillingHub.addWaiter { owned ->
            if (answered.compareAndSet(false, true)) {
                call.resolve(
                    JSObject()
                        .put("purchased", owned)
                        .put("reason", if (owned) "purchased" else "cancelled")
                )
            }
        }
        BillingHub.buy(
            activity,
            ctx,
            productId(call),
            call.getString("offerId") ?: BillingHub.INTRO_OFFER
        ) { answer ->
            // Only error answers come back here; the purchase itself arrives
            // through the Play listener and resolves the waiter above.
            if (answer.getString("reason") != "pending" && answered.compareAndSet(false, true)) {
                call.resolve(answer)
            }
        }
        // Never leave the sheet spinning forever if Play says nothing at all.
        Handler(Looper.getMainLooper()).postDelayed({
            if (answered.compareAndSet(false, true)) {
                call.resolve(JSObject().put("purchased", false).put("reason", "timeout"))
            }
        }, 120_000)
    }

    @PluginMethod
    fun restore(call: PluginCall) {
        val ctx = context
        if (ctx == null) {
            call.resolve(JSObject().put("purchased", false))
            return
        }
        BillingHub.start(ctx) {
            BillingHub.refreshDetailed(ctx) { owned, fresh ->
                call.resolve(JSObject().put("purchased", owned).put("fresh", fresh))
            }
        }
    }
}
