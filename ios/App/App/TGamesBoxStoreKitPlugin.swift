import Foundation
import StoreKit
import UIKit
import Capacitor

/* T-maks Game Box — StoreKit 2 for the one-time (non-consumable) pass.
 *
 * Product
 *   jp.signlink.tgamesbox.lifetime   non-consumable: 本体無料＋買い切り.
 *                                    One purchase opens every game in the box,
 *                                    forever. The App Store price schedule
 *                                    keeps ¥300 through 2027-02-28 and moves to
 *                                    ¥500 on 2027-03-01; StoreKit reports the
 *                                    price of the moment as `displayPrice`, so
 *                                    the change needs no app update.
 *
 * What this file gives the WebView (plugin name `TGamesBoxStoreKit`):
 *   getProducts   id, display name, description, price, displayPrice, currency
 *   entitlement   Transaction.currentEntitlements (verified, not revoked)
 *   purchase      product.purchase() — no subscription options exist
 *   restore       AppStore.sync() and then a fresh entitlement answer
 *   sync          AppStore.sync() on its own
 *
 * The 3-day PRO ticket lives in TGamesTicketPlugin (Keychain) and is separate
 * from billing. It also registers the plugin names the individual games
 * already call (`StoreKit`, `IceWolfStoreKit`, `ElevenProBilling`) and forwards
 * them to the same one-time pass, exactly as the Android compatibility
 * adapters do.
 *
 * Every method answers instead of throwing. Failures carry a short `SK: …`
 * reason the pass sheet can show.
 */

// MARK: - Shared StoreKit 2 hub

@available(iOS 15.0, *)
enum BoxStore {
    static let unlockProduct = "jp.signlink.tgamesbox.lifetime"

    static func number(_ value: Decimal) -> Double {
        NSDecimalNumber(decimal: value).doubleValue
    }

    static func reason(_ error: Error) -> String {
        let text = error.localizedDescription.replacingOccurrences(of: "\n", with: " ")
        return text.isEmpty ? "unknown error" : text
    }

    /// Everything the pass sheet needs about the one-time product.
    static func describe(_ product: Product) -> [String: Any] {
        return [
            "id": product.id,
            "productId": product.id,
            "displayName": product.displayName,
            "description": product.description,
            "price": number(product.price),
            "priceLabel": product.displayPrice,
            "displayPrice": product.displayPrice,
            "currency": product.priceFormatStyle.currencyCode,
            "currencyCode": product.priceFormatStyle.currencyCode,
            "type": product.subscription == nil ? "nonConsumable" : "autoRenewable"
        ]
    }

    /// Verified, unrevoiced entitlement for the pass. A non-consumable never
    /// expires; a refund or revocation removes it from currentEntitlements.
    static func entitlement(_ productID: String) async -> [String: Any] {
        var purchased = false
        var transactionID: String?
        for await result in Transaction.currentEntitlements {
            guard case .verified(let transaction) = result else { continue }
            if transaction.productID == productID && transaction.revocationDate == nil {
                purchased = true
                transactionID = String(transaction.id)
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
        if let transactionID = transactionID {
            answer["transactionId"] = transactionID
        }
        return answer
    }

    static func findProduct(_ productID: String) async throws -> Product? {
        let products = try await Product.products(for: [productID])
        return products.first
    }

    /// One purchase flow; converts the result into the answer shape the JS expects.
    @MainActor
    static func purchase(_ productID: String) async -> [String: Any] {
        do {
            guard let product = try await findProduct(productID) else {
                return ["purchased": false, "entitled": false, "reason": "SK: empty \(productID)"]
            }
            let result = try await product.purchase()
            switch result {
            case .success(let verification):
                switch verification {
                case .verified(let transaction):
                    await transaction.finish()
                    var answer = await entitlement(productID)
                    answer["status"] = "purchased"
                    answer["purchased"] = true
                    answer["entitled"] = true
                    answer["transactionId"] = String(transaction.id)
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
            return products.map { describe($0) }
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
        CAPPluginMethod(name: "entitlement", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "purchase", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "restore", returnType: CAPPluginReturnPromise),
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
        let value = call.getString("productId") ?? BoxStore.unlockProduct
        return value.isEmpty ? BoxStore.unlockProduct : value
    }

    @objc public func getProducts(_ call: CAPPluginCall) {
        guard #available(iOS 15.0, *) else {
            call.resolve(["products": [], "diag": "SK: needs iOS 15"])
            return
        }
        let ids = call.getArray("ids", String.self) ?? [BoxStore.unlockProduct]
        Task {
            let products = await BoxStore.products(ids)
            if products.isEmpty {
                call.resolve([
                    "products": [],
                    "ids": ids,
                    "diag": "SK: empty",
                    "message": "SK: empty — App Store returned no product for \(ids.joined(separator: ", ")). Check that the in-app purchase is Ready to Submit in App Store Connect and the Paid Apps agreement is active."
                ])
                return
            }
            call.resolve(["products": products, "ids": ids])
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
        Task { @MainActor in
            call.resolve(await BoxStore.purchase(id))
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
// resolve to the one-time pass, so a game's own PRO button buys the box pass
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
        let ids = call.getArray("ids", String.self) ?? [BoxStore.unlockProduct]
        Task {
            var products = await BoxStore.products(ids.isEmpty ? [BoxStore.unlockProduct] : ids)
            for index in products.indices {
                products[index]["displayName"] = "T-maks Game Box"
                products[index]["description"] = "T-maks Pass (one-time)"
            }
            call.resolve(["products": products])
        }
    }

    @objc public func entitlement(_ call: CAPPluginCall) {
        Task {
            let answer = await BoxStore.entitlement(BoxStore.unlockProduct)
            call.resolve([
                "entitled": (answer["purchased"] as? Bool) ?? false,
                "available": true,
                "source": ((answer["purchased"] as? Bool) ?? false) ? "box" : "none"
            ])
        }
    }

    @objc public func purchase(_ call: CAPPluginCall) {
        Task { @MainActor in
            let answer = await BoxStore.purchase(BoxStore.unlockProduct)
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
            let answer = await BoxStore.restore(BoxStore.unlockProduct)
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
            let answer = await BoxStore.entitlement(BoxStore.unlockProduct)
            let owned = (answer["purchased"] as? Bool) ?? false
            call.resolve(["pro": owned, "entitled": owned, "source": owned ? "box" : "none"])
        }
    }

    @objc public func purchase(_ call: CAPPluginCall) {
        Task { @MainActor in
            let answer = await BoxStore.purchase(BoxStore.unlockProduct)
            let owned = (answer["purchased"] as? Bool) ?? false
            call.resolve(["status": owned ? "purchased" : "pending", "verified": owned, "pro": owned])
        }
    }

    @objc public func restore(_ call: CAPPluginCall) {
        Task { @MainActor in
            let answer = await BoxStore.restore(BoxStore.unlockProduct)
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
            let answer = await BoxStore.purchase(BoxStore.unlockProduct)
            call.resolve(["verified": (answer["purchased"] as? Bool) ?? false])
        }
    }

    @objc public func restore(_ call: CAPPluginCall) {
        Task { @MainActor in
            let answer = await BoxStore.restore(BoxStore.unlockProduct)
            let owned = (answer["purchased"] as? Bool) ?? false
            call.resolve(["verified": owned, "restored": owned ? 1 : 0])
        }
    }

    @objc public func status(_ call: CAPPluginCall) {
        Task {
            let answer = await BoxStore.entitlement(BoxStore.unlockProduct)
            let owned = (answer["purchased"] as? Bool) ?? false
            call.resolve(["verified": owned, "entitled": owned])
        }
    }
}
