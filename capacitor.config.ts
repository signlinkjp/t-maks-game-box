import type { CapacitorConfig } from '@capacitor/cli';

/**
 * T-maks Game Box — one shell, two stores.
 *
 * The games are plain web apps, so each platform is one WebView that switches
 * whole pages under games/{id}/. `https` on both schemes keeps the origin at
 * https://localhost, which is what the games and their Supabase realtime
 * connections expect.
 *
 * iOS: contentInset 'never' + the box's own env(safe-area-inset-*) padding
 * means the same CSS works under the notch and the home indicator without the
 * WebView adding its own inset on top.
 */
const config: CapacitorConfig = {
  appId: 'jp.signlink.tgamesbox',
  appName: 'T-maks Game Box',
  webDir: 'www',
  android: {
    backgroundColor: '#ffb020',
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false
  },
  ios: {
    backgroundColor: '#ffb020',
    contentInset: 'never',
    scrollEnabled: true,
    limitsNavigationsToAppBoundDomains: false,
    preferredContentMode: 'mobile'
  },
  server: {
    androidScheme: 'https',
    iosScheme: 'https',
    hostname: 'localhost'
  }
};

export default config;
