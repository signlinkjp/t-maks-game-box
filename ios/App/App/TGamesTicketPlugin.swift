import Foundation
import Security
import Capacitor

/* T-maks Game Box — the 3-day PRO ticket, kept where deleting the app cannot
 * reach it.
 *
 * The lobby stores the ticket in localStorage and mirrors it here. iOS keeps
 * Keychain items when an app is deleted, so a reinstall finds the same ticket:
 * still running (the 72 hours continue) or already spent (no second one). The
 * item never leaves the device, needs no account, and is readable only by this
 * app after the first unlock — App Privacy stays "Data Not Collected".
 *
 * Plugin name: TGamesTicket
 *   get    { key }          → { key, value: string|null }
 *   set    { key, value }   → { key, ok: true }
 *   remove { key }          → { key, ok: true }
 *
 * Every method answers instead of throwing; a failure reports `ok: false` with
 * a short `KC:<status>` reason and the JS keeps its local copy.
 */

@objc(TGamesTicketPlugin)
public class TGamesTicketPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "TGamesTicketPlugin"
    public let jsName = "TGamesTicket"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "get", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "set", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "remove", returnType: CAPPluginReturnPromise)
    ]

    /// One service for the box's own local secrets. The account is the key the
    /// JS passes (today: "pro-ticket-v1").
    private let service = "jp.signlink.tgamesbox.ticket"

    private func baseQuery(_ key: String) -> [String: Any] {
        return [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrService as String: service,
            kSecAttrAccount as String: key
        ]
    }

    @objc public func get(_ call: CAPPluginCall) {
        let key = call.getString("key") ?? "pro-ticket-v1"
        var query = baseQuery(key)
        query[kSecReturnData as String] = true
        query[kSecMatchLimit as String] = kSecMatchLimitOne

        var item: CFTypeRef?
        let status = SecItemCopyMatching(query as CFDictionary, &item)
        if status == errSecSuccess,
           let data = item as? Data,
           let text = String(data: data, encoding: .utf8) {
            call.resolve(["key": key, "value": text])
            return
        }
        if status == errSecItemNotFound {
            // No ticket yet: the same answer as "an empty slot", never an error.
            call.resolve(["key": key, "value": NSNull()])
            return
        }
        call.resolve(["key": key, "value": NSNull(), "ok": false, "error": "KC:\(status)"])
    }

    @objc public func set(_ call: CAPPluginCall) {
        let key = call.getString("key") ?? "pro-ticket-v1"
        guard let value = call.getString("value") else {
            call.resolve(["key": key, "ok": false, "error": "KC:no-value"])
            return
        }
        guard let data = value.data(using: .utf8) else {
            call.resolve(["key": key, "ok": false, "error": "KC:encode"])
            return
        }

        var add = baseQuery(key)
        add[kSecValueData as String] = data
        // Readable after the first unlock, on this device only: the ticket is a
        // device-local fact, so it must not ride an iCloud or device backup to
        // a second phone.
        add[kSecAttrAccessible as String] = kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly

        let added = SecItemAdd(add as CFDictionary, nil)
        if added == errSecSuccess {
            call.resolve(["key": key, "ok": true])
            return
        }
        if added == errSecDuplicateItem {
            let changes: [String: Any] = [kSecValueData as String: data]
            let updated = SecItemUpdate(baseQuery(key) as CFDictionary, changes as CFDictionary)
            if updated == errSecSuccess {
                call.resolve(["key": key, "ok": true])
            } else {
                call.resolve(["key": key, "ok": false, "error": "KC:\(updated)"])
            }
            return
        }
        call.resolve(["key": key, "ok": false, "error": "KC:\(added)"])
    }

    @objc public func remove(_ call: CAPPluginCall) {
        let key = call.getString("key") ?? "pro-ticket-v1"
        let status = SecItemDelete(baseQuery(key) as CFDictionary)
        if status == errSecSuccess || status == errSecItemNotFound {
            call.resolve(["key": key, "ok": true])
        } else {
            call.resolve(["key": key, "ok": false, "error": "KC:\(status)"])
        }
    }
}
