/** PENTO CATS — shipped constants. */
export const CONFIG = Object.freeze({
  appId: 'jp.signlink.BuzzPuzzle',
  appName: 'PENTO CATS',
  appNameEn: 'PENTO CATS',
  bundleId: 'jp.signlink.BuzzPuzzle',
  version: '1.0.2',
  build: 12,
  repo: 'signlinkjp/signlinkjp-buzz-puzzle-game',
  contact: 't.maks.ts@gmail.com',
  iap: {
    pro: 'jp.signlink.BuzzPuzzle.pro',
    price: '¥200',
    kind: 'non-consumable',
  },
  /* The web preview may unlock PRO locally so the review screens can be
     played. A native build without the StoreKit plugin stays locked. */
  mockPurchases: true,
  hintsPerStage: 3,
  textSizes: ['standard', 'large', 'xlarge'],
  storageKey: 'buzzpuzzle.v2',
  openingMs: 3000,
});
