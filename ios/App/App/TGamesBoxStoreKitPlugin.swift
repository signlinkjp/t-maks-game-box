import Foundation
import StoreKit
import UIKit
import Capacitor

/* T-maks Game Box — StoreKit 2 for the one monthly pass.
 *
 * Product
 *   jp.signlink.tgamesbox.pass     auto-renewable subscription (one group)
 *
 * What this file gives the WebView (plugin name `TGamesBoxStoreKit`):
 *   getProducts          price, display price, introductory offer and the
 *                        offers this Apple ID can use right now
 *   offers               the same offer detail on its own
 *   entitlement          Transaction.currentEntitlements (verified only)
 *   purchase             plain, introductory, win-back (iOS 18) or a
 *                        server-signed promotional offer
 *   restore              AppStore.sync() and then a fresh entitlement answer
 *   manageSubscriptions  the system subscription sheet
 *
 * It also registers the plugin names the individual games already call
 * (`StoreKit`, `IceWolfStoreKit`, `ElevenProBilling`) and forwards them to the
 * same pass, exactly as the Android compatibility adapters do.
 *
 * Every method answers instead of throwing. Failures carry a short `SK: …`
 * reason the pass sheet can show.
 */

// MARK: - Shared StoreKit 2 hub

@available(iOS 15.0, *)
enum BoxStore {
    static let passProduct = "jp.signlink.tgamesbox.pass"
    static let basePlan = "monthly"

    static func number(_ value: Decimal) -> Double {
        NSDecimalNumber(decimal: value).doubleValue
    }

    static func period(_ period: Product.SubscriptionPeriod?) -> String {
        guard let period = period else { return "P1M" }
        let unit: String
        switch period.unit {
        case .day: unit = "D"
        case .week: unit = "W"
        case .month: unit = "M"
        case .year: unit = "Y"
        @unknown default: unit = "M"
        }
        return "P\(period.value)\(unit)"
    }

    static func paymentMode(_ mode: Product.SubscriptionOffer.PaymentMode) -> String {
        switch mode {
        case .freeTrial: return "freeTrial"
        case .payAsYouGo: return "payAsYouGo"
        case .payUpFront: return "payUpFront"
        default: return "unknown"
        }
    }

    static func offerType(_ type: Product.SubscriptionOffer.OfferType) -> String {
        // .winBack arrived with iOS 18; a pattern match keeps the old SDKs
        // compiling without naming the case outside an availability check.
        if #available(iOS 18.0, *) {
            if case .winBack = type { return "winBack" }
        }
        switch type {
        case .introductory: return "introductory"
        case .promotional: return "promotional"
        default: return "unknown"
        }
    }

    static func offer(_ offer: Product.SubscriptionOffer, eligible: Bool) -> [String: Any] {
        return [
            "id": offer.id,
            "type": offerType(offer.type),
            "eligible": eligible,
            "price": number(offer.price),
            "priceLabel": offer.displayPrice,
            "displayPrice": offer.displayPrice,
            "period": period(offer.period),
            "paymentMode": paymentMode(offer.paymentMode),
            "needsSignature": offer.type == .promotional
        ]
    }

    static func reason(_ error: Error) -> String {
        let text = error.localizedDescription.replacingOccurrences(of: "\n", with: " ")
        return text.isEmpty ? "unknown error" : text
    }

    /// Win-back offer ids the App Store says this Apple ID can redeem now.
    /// The list is sorted best-first by the App Store (iOS 18+).
    static func eligibleWinBackIDs(_ product: Product) async -> [String] {
        if #available(iOS 18.0, *) {
            guard let group = product.subscription?.subscriptionGroupID else { return [] }
            guard let statuses = try? await Product.SubscriptionInfo.status(for: group) else { return [] }
            for status in statuses {
                guard case .verified(let transaction) = status.transaction else { continue }
                guard transaction.productID == product.id else { continue }
                if case .verified(let renewal) = status.renewalInfo {
                    return renewal.eligibleWinBackOfferIDs
                }
            }
        }
        return []
    }

    /// Everything the pass sheet needs about one product.
    static func describe(_ product: Product) async -> [String: Any] {
        var info: [String: Any] = [
            "id": product.id,
            "productId": product.id,
            "displayName": product.displayName,
            "description": product.description,
            "price": number(product.price),
            "priceLabel": product.displayPrice,
            "displayPrice": product.displayPrice,
            "currency": product.priceFormatStyle.currencyCode,
            "currencyCode": product.priceFormatStyle.currencyCode,
            "billingPeriod": "P1M",
            "basePlanId": basePlan
        ]
        guard let subscription = product.subscription else {
            info["offers"] = [
                "intro": ["eligible": false] as [String: Any],
                "promotional": [] as [[String: Any]],
                "winBack": ["eligible": false] as [String: Any]
            ] as [String: Any]
            return info
        }
        info["billingPeriod"] = period(subscription.subscriptionPeriod)

        let introEligible = await subscription.isEligibleForIntroOffer
        var introPayload: [String: Any] = ["eligible": introEligible]
        if let intro = subscription.introductoryOffer {
            introPayload = offer(intro, eligible: introEligible)
            info["introPrice"] = number(intro.price)
            info["introPriceLabel"] = intro.displayPrice
            info["introPeriod"] = period(intro.period)
            info["introEligible"] = introEligible
        } else {
            info["introEligible"] = false
        }

        let promotional = subscription.promotionalOffers.map { offer($0, eligible: true) }

        var winBackPayload: [String: Any] = ["eligible": false]
        if #available(iOS 18.0, *) {
            let eligible = await eligibleWinBackIDs(product)
            if let best = subscription.winBackOffers.first(where: { eligible.contains($0.id ?? "") }) {
                winBackPayload = offer(best, eligible: true)
                info["winBackEligible"] = true
                info["winBackPrice"] = number(best.price)
                info["winBackPriceLabel"] = best.displayPrice
            } else {
                info["winBackEligible"] = false
            }
        }

        info["offers"] = [
            "intro": introPayload,
            "promotional": promotional,
            "winBack": winBackPayload
        ] as [String: Any]
        return info
    }

    /// Verified, unrevoiced entitlement for the pass.
    static func entitlement(_ productID: String) async -> [String: Any] {
        var purchased = false
        var expires: Date?
        for await result in Transaction.currentEntitlements {
            guard case .verified(let transaction) = result else { continue }
            if transaction.productID == productID && transaction.revocationDate == nil {
                purchased = true
                expires = transaction.expirationDate
                break
            }
        }
        var answer: [String: Any] = [
            "purchased": purchased,
            "entitled": purchased,
            "fresh": true,
            "source": purchased ? "appstore" : "none",
            "productId": productID
        ]
        if let expires = expires {
            answer["expiresAt"] = ISO8601DateFormatter().string(from: expires)
            answer["expiresAtMs"] = Int(expires.timeIntervalSince1970 * 1000)
        }
        return answer
    }

    static func findProduct(_ productID: String) async throws -> Product? {
        let products = try await Product.products(for: [productID])
        return products.first
    }

    /// Builds the purchase options for the offer the sheet asked for.
    static func purchaseOptions(_ product: Product, _ offer: [String: Any]?) -> Set<Product.PurchaseOption> {
        var options: Set<Product.PurchaseOption> = []
        guard let offer = offer, let type = offer["type"] as? String else { return options }

        if #available(iOS 18.0, *), type == "winBack" {
            let id = offer["id"] as? String
            let candidate = product.subscription?.winBackOffers.first(where: { id == nil || $0.id == id })
            if let candidate = candidate {
                options.insert(.winBackOffer(candidate))
            }
        }

        if type == "promotional" {
            let offerID = (offer["offerID"] as? String) ?? (offer["id"] as? String) ?? ""
            let keyID = (offer["keyID"] as? String) ?? ""
            let nonceText = (offer["nonce"] as? String) ?? ""
            let signatureText = (offer["signature"] as? String) ?? ""
            let timestamp = (offer["timestamp"] as? NSNumber)?.intValue ?? Int((offer["timestamp"] as? Double) ?? 0)
            if !offerID.isEmpty, !keyID.isEmpty,
               let nonce = UUID(uuidString: nonceText),
               let signature = Data(base64Encoded: signatureText) {
                options.insert(.promotionalOffer(
                    offerID: offerID,
                    keyID: keyID,
                    nonce: nonce,
                    signature: signature,
                    timestamp: timestamp
                ))
            }
        }

        if let token = offer["appAccountToken"] as? String, let uuid = UUID(uuidString: token) {
            options.insert(.appAccountToken(uuid))
        }
        return options
    }

    /// One purchase flow; converts the result into the answer shape the JS expects.
    @MainActor
    static func purchase(_ productID: String, offer: [String: Any]?) async -> [String: Any] {
        do {
            guard let product = try await findProduct(productID) else {
                return ["purchased": false, "entitled": false, "reason": "SK: empty \(productID)"]
            }
            let options = purchaseOptions(product, offer)
            let result = try await product.purchase(options: options)
            switch result {
            case .success(let verification):
                switch verification {
                case .verified(let transaction):
                    await transaction.finish()
                    var answer = await entitlement(productID)
                    answer["status"] = "purchased"
                    answer["purchased"] = true
                    answer["transactionId"] = String(transaction.id)
                    answer["offerType"] = offer?["type"] as? String ?? "none"
                    return answer
                case .unverified:
                    return [
                        "purchased": false,
                        "entitled": false,
                        "reason": "unverified",
                        "diag": "SK: unverified"
                    ]
                }
            case .pending:
                return ["purchased": false, "pending": true, "reason": "pending"]
            case .userCancelled:
                return ["purchased": false, "reason": "cancelled"]
            @unknown default:
                return ["purchased": false, "reason": "unknown", "diag": "SK: unknown result"]
            }
        } catch {
            return ["purchased": false, "reason": "SK: \(reason(error))"]
        }
    }

    @MainActor
    static func restore(_ productID: String) async -> [String: Any] {
        do {
            try await AppStore.sync()
        } catch {
            // Closing the sign-in sheet still leaves this device's own answer.
            var answer = await entitlement(productID)
            answer["diag"] = "SK: \(reason(error))"
            return answer
        }
        return await entitlement(productID)
    }

    static func products(_ ids: [String]) async -> [[String: Any]] {
        do {
            let products = try await Product.products(for: ids)
            var list: [[String: Any]] = []
            for product in products {
                list.append(await describe(product))
            }
            return list
        } catch {
            return []
        }
    }
}

// MARK: - TGamesBoxStoreKit (the lobby's billing plugin)

@objc(TGamesBoxStoreKitPlugin)
public class TGamesBoxStoreKitPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "TGamesBoxStoreKitPlugin"
    public let jsName = "TGamesBoxStoreKit"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "getProducts", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "offers", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "entitlement", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "purchase", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "restore", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "manageSubscriptions", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "sync", returnType: CAPPluginReturnPromise)
    ]

    private var updatesTask: Task<Void, Never>?

    override public func load() {
        if #available(iOS 15.0, *) {
            // Purchases finished on another device or interrupted mid-flight.
            updatesTask = Task.detached {
                for await result in Transaction.updates {
                    if case .verified(let transaction) = result {
                        await transaction.finish()
                    }
                }
            }
        }
    }

    deinit {
        updatesTask?.cancel()
    }

    private func productId(_ call: CAPPluginCall) -> String {
        let value = call.getString("productId") ?? BoxStore.passProduct
        return value.isEmpty ? BoxStore.passProduct : value
    }

    @objc public func getProducts(_ call: CAPPluginCall) {
        guard #available(iOS 15.0, *) else {
            call.resolve(["products": [], "diag": "SK: needs iOS 15"])
            return
        }
        let ids = call.getArray("ids", String.self) ?? [BoxStore.passProduct]
        Task {
            var products = await BoxStore.products(ids)
            if products.isEmpty {
                call.resolve([
                    "products": [],
                    "ids": ids,
                    "diag": "SK: empty",
                    "message": "SK: empty — App Store returned no product for \(ids.joined(separator: ", ")). Check that the subscription is Ready to Submit in App Store Connect and the Paid Apps agreement is active."
                ])
                return
            }
            for index in products.indices {
                products[index]["basePlanId"] = BoxStore.basePlan
            }
            call.resolve(["products": products, "ids": ids])
        }
    }

    @objc public func offers(_ call: CAPPluginCall) {
        guard #available(iOS 15.0, *) else {
            call.resolve(["intro": ["eligible": false], "promotional": [], "winBack": ["eligible": false]])
            return
        }
        let id = productId(call)
        Task {
            do {
                guard let product = try await BoxStore.findProduct(id) else {
                    call.resolve(["diag": "SK: empty \(id)"])
                    return
                }
                let payload = await BoxStore.describe(product)
                var answer = (payload["offers"] as? [String: Any]) ?? [:]
                answer["product"] = payload
                call.resolve(answer)
            } catch {
                call.resolve(["diag": "SK: \(BoxStore.reason(error))"])
            }
        }
    }

    @objc public func entitlement(_ call: CAPPluginCall) {
        guard #available(iOS 15.0, *) else {
            call.resolve(["purchased": false, "entitled": false, "fresh": false, "diag": "SK: needs iOS 15"])
            return
        }
        let id = productId(call)
        Task {
            call.resolve(await BoxStore.entitlement(id))
        }
    }

    @objc public func purchase(_ call: CAPPluginCall) {
        guard #available(iOS 15.0, *) else {
            call.resolve(["purchased": false, "reason": "SK: needs iOS 15"])
            return
        }
        let id = productId(call)
        let offer = call.getObject("offer")
        let promotional = call.getObject("promotionalOffer")
        var merged = offer
        if let promotional = promotional {
            merged = (merged ?? [:])
            merged?["type"] = "promotional"
            for (key, value) in promotional { merged?[key] = value }
        }
        Task { @MainActor in
            call.resolve(await BoxStore.purchase(id, offer: merged))
        }
    }

    @objc public func restore(_ call: CAPPluginCall) {
        guard #available(iOS 15.0, *) else {
            call.resolve(["purchased": false, "entitled": false, "diag": "SK: needs iOS 15"])
            return
        }
        let id = productId(call)
        Task { @MainActor in
            var answer = await BoxStore.restore(id)
            answer["restored"] = (answer["purchased"] as? Bool) == true ? 1 : 0
            call.resolve(answer)
        }
    }

    @objc public func manageSubscriptions(_ call: CAPPluginCall) {
        guard #available(iOS 15.0, *) else {
            call.resolve(["ok": false, "reason": "SK: needs iOS 15"])
            return
        }
        Task { @MainActor in
            guard let scene = bridge?.viewController?.view.window?.windowScene else {
                call.resolve(["ok": false, "reason": "no window scene"])
                return
            }
            do {
                try await AppStore.showManageSubscriptions(in: scene)
                call.resolve(["ok": true])
            } catch {
                call.resolve(["ok": false, "reason": "SK: \(BoxStore.reason(error))"])
            }
        }
    }

    @objc public func sync(_ call: CAPPluginCall) {
        guard #available(iOS 15.0, *) else {
            call.resolve(["ok": false])
            return
        }
        Task {
            do {
                try await AppStore.sync()
                call.resolve(["ok": true])
            } catch {
                call.resolve(["ok": false, "reason": "SK: \(BoxStore.reason(error))"])
            }
        }
    }
}

// MARK: - Compatibility adapters for the games' own plugin names
//
// Each game in the box calls its original purchase plugin. On iOS those names
// resolve to the pass, so a game's own PRO button opens the same subscription
// instead of failing silently.

@objc(StoreKitCompatPlugin)
public class StoreKitCompatPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "StoreKitCompatPlugin"
    public let jsName = "StoreKit"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "getProducts", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "entitlement", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "purchase", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "restore", returnType: CAPPluginReturnPromise)
    ]

    @objc public func getProducts(_ call: CAPPluginCall) {
        let ids = call.getArray("ids", String.self) ?? [BoxStore.passProduct]
        Task {
            var products = await BoxStore.products(ids.isEmpty ? [BoxStore.passProduct] : ids)
            for index in products.indices {
                products[index]["displayName"] = "T-maks Game Box"
                products[index]["description"] = "T-maks Pass (monthly)"
            }
            call.resolve(["products": products])
        }
    }

    @objc public func entitlement(_ call: CAPPluginCall) {
        Task {
            let answer = await BoxStore.entitlement(BoxStore.passProduct)
            call.resolve([
                "entitled": (answer["purchased"] as? Bool) ?? false,
                "available": true,
                "source": ((answer["purchased"] as? Bool) ?? false) ? "box" : "none"
            ])
        }
    }

    @objc public func purchase(_ call: CAPPluginCall) {
        Task { @MainActor in
            let answer = await BoxStore.purchase(BoxStore.passProduct, offer: nil)
            let owned = (answer["purchased"] as? Bool) ?? false
            call.resolve([
                "status": owned ? "purchased" : ((answer["reason"] as? String) ?? "cancelled"),
                "entitled": owned,
                "verified": owned
            ])
        }
    }

    @objc public func restore(_ call: CAPPluginCall) {
        Task { @MainActor in
            let answer = await BoxStore.restore(BoxStore.passProduct)
            let owned = (answer["purchased"] as? Bool) ?? false
            call.resolve(["entitled": owned, "verified": owned, "restored": owned ? 1 : 0])
        }
    }
}

@objc(IceWolfStoreKitCompatPlugin)
public class IceWolfStoreKitCompatPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "IceWolfStoreKitCompatPlugin"
    public let jsName = "IceWolfStoreKit"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "proStatus", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "purchase", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "restore", returnType: CAPPluginReturnPromise)
    ]

    @objc public func proStatus(_ call: CAPPluginCall) {
        Task {
            let answer = await BoxStore.entitlement(BoxStore.passProduct)
            let owned = (answer["purchased"] as? Bool) ?? false
            call.resolve(["pro": owned, "entitled": owned, "source": owned ? "box" : "none"])
        }
    }

    @objc public func purchase(_ call: CAPPluginCall) {
        Task { @MainActor in
            let answer = await BoxStore.purchase(BoxStore.passProduct, offer: nil)
            let owned = (answer["purchased"] as? Bool) ?? false
            call.resolve(["status": owned ? "purchased" : "pending", "verified": owned, "pro": owned])
        }
    }

    @objc public func restore(_ call: CAPPluginCall) {
        Task { @MainActor in
            let answer = await BoxStore.restore(BoxStore.passProduct)
            let owned = (answer["purchased"] as? Bool) ?? false
            call.resolve(["verified": owned, "pro": owned])
        }
    }
}

@objc(ElevenProCompatPlugin)
public class ElevenProCompatPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "ElevenProCompatPlugin"
    public let jsName = "ElevenProBilling"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "purchase", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "restore", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "status", returnType: CAPPluginReturnPromise)
    ]

    @objc public func purchase(_ call: CAPPluginCall) {
        Task { @MainActor in
            let answer = await BoxStore.purchase(BoxStore.passProduct, offer: nil)
            call.resolve(["verified": (answer["purchased"] as? Bool) ?? false])
        }
    }

    @objc public func restore(_ call: CAPPluginCall) {
        Task { @MainActor in
            let answer = await BoxStore.restore(BoxStore.passProduct)
            let owned = (answer["purchased"] as? Bool) ?? false
            call.resolve(["verified": owned, "restored": owned ? 1 : 0])
        }
    }

    @objc public func status(_ call: CAPPluginCall) {
        Task {
            let answer = await BoxStore.entitlement(BoxStore.passProduct)
            let owned = (answer["purchased"] as? Bool) ?? false
            call.resolve(["verified": owned, "entitled": owned])
        }
    }
}
