// The two lines Android needs that the iOS app never shows.
//
// Everything the player reads on the game screen comes from the extracted iOS copy
// table (i18n.js). These two sentences belong to the port alone: a WebView may have
// no speech recogniser, and its share sheet is reached through the clipboard. They
// are kept apart so the extracted table stays exactly the app's own words.

/** Shown above the 1…11 tap pad when the microphone cannot be used. */
export const TAP_PAD_HINT = {
  japanese: '音声が使えないときは、言った数字をタップしても遊べます',
  english: 'If voice is not available, tap the number you said.',
  korean: '음성을 쓸 수 없을 때는 말한 숫자를 눌러도 됩니다.',
  thai: 'ถ้าใช้เสียงไม่ได้ แตะตัวเลขที่พูดได้',
  spanish: 'Si la voz no está disponible, toca el número que has dicho.',
  french: 'Si la voix n’est pas disponible, touchez le nombre que vous avez dit.',
  german: 'Wenn die Stimme nicht verfügbar ist, tippe die gesagte Zahl an.',
  hindi: 'अगर आवाज़ उपलब्ध नहीं है, तो जो संख्या बोली है उसे टैप करें।',
  portuguese: 'Se a voz não estiver disponível, toque no número que você disse.',
  traditionalChinese: '無法使用語音時，也可以點選數字來玩。',
  cantonese: '用唔到語音嘅話，都可以撳數字嚟玩。',
  simplifiedChinese: '无法使用语音时，也可以点选数字来玩。'
};

/** Shown for a moment after the share text was placed on the clipboard. */
export const COPIED_TEXT = {
  japanese: 'コピーしました',
  english: 'Copied',
  korean: '복사했어요',
  thai: 'คัดลอกแล้ว',
  spanish: 'Copiado',
  french: 'Copié',
  german: 'Kopiert',
  hindi: 'कॉपी हो गया',
  portuguese: 'Copiado',
  traditionalChinese: '已複製',
  cantonese: '複製咗',
  simplifiedChinese: '已复制'
};
