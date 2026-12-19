/* PENTO DINOS — one place for the choices that are still open.
 *
 * The app ships completely free: all 150 animals, all 465 boards, the
 * encyclopedia and the park are open from the first launch. The paid tier is
 * kept as a switch rather than removed, so a later update can add species
 * packs and a PRO unlock without touching the screens:
 *
 *   plan: 'free'  every board is open, no price is shown anywhere
 *   plan: 'pro'   the same screens, with the PRO gate and an IAP behind
 *                 pro.js (StoreKit) and the product id below
 *
 * cardUnlockLevel stays 2 (HARD): a collection card and a park spot follow a
 * real clear of that animal's hardest board.
 */
const PENTO_CONFIG = {
  brand: 'PENTO DINOS',
  version: '1.0.0',
  storeKey: 'pento-dinos-v1',
  plan: 'free',
  freeBoards: true,
  proProductId: 'jp.signlink.PentoDinos.pro',
  cardUnlockLevel: 2,
  dailyEnabled: true,
  park: 'map',
};
