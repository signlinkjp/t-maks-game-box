// Generated from Sources/ElevenGame/TurnPresentation.swift and GameJudge.swift.
// Do not edit by hand: run tools/extract-copy.py to refresh it from the iOS sources.
export const DATA = {
 "languages": [
  {
   "id": "japanese",
   "code": "ja",
   "locale": "ja-JP",
   "title": "日本語",
   "chineseScript": false
  },
  {
   "id": "english",
   "code": "en",
   "locale": "en-US",
   "title": "English",
   "chineseScript": false
  },
  {
   "id": "korean",
   "code": "ko",
   "locale": "ko-KR",
   "title": "한국어",
   "chineseScript": false
  },
  {
   "id": "thai",
   "code": "th",
   "locale": "th-TH",
   "title": "ภาษาไทย",
   "chineseScript": false
  },
  {
   "id": "spanish",
   "code": "es",
   "locale": "es-ES",
   "title": "Español",
   "chineseScript": false
  },
  {
   "id": "french",
   "code": "fr",
   "locale": "fr-FR",
   "title": "Français",
   "chineseScript": false
  },
  {
   "id": "german",
   "code": "de",
   "locale": "de-DE",
   "title": "Deutsch",
   "chineseScript": false
  },
  {
   "id": "hindi",
   "code": "hi",
   "locale": "hi-IN",
   "title": "हिन्दी",
   "chineseScript": false
  },
  {
   "id": "portuguese",
   "code": "pt",
   "locale": "pt-BR",
   "title": "Português",
   "chineseScript": false
  },
  {
   "id": "traditionalChinese",
   "code": "zh-Hant",
   "locale": "zh-TW",
   "title": "繁體中文",
   "chineseScript": true
  },
  {
   "id": "cantonese",
   "code": "yue",
   "locale": "zh-HK",
   "title": "廣東話",
   "chineseScript": true
  },
  {
   "id": "simplifiedChinese",
   "code": "zh-Hans",
   "locale": "zh-CN",
   "title": "简体中文",
   "chineseScript": true
  }
 ],
 "copy": {
  "japanese": {
   "language": "japanese",
   "soundOn": "効果音をオンにする",
   "soundOff": "効果音をオフにする",
   "hintsOn": "ヒントをオンにする",
   "hintsOff": "ヒントをオフにする",
   "hintStateOn": "ヒントあり",
   "hintStateOff": "ヒントなし",
   "rulesButton": "あそびかたを見る",
   "tipTitle": "反応しやすいコツ",
   "tipBody": "自分の番になってメーターが動き出したタイミングで、はっきり声に出すと反応しやすいです。まわりが静かだと、さらに聞き取りやすくなります。",
   "tipShort": "メーターが動き出したら、はっきり声に出そう",
   "vibrationLabel": "バイブ（ふるえ）",
   "shareButton": "シェアする",
   "resultFormat": "🎉 {n}問クリア",
   "shareMessageFormat": "ELEVEN GAME で {n}問クリア！モード：{m}／{l}",
   "shareHashtags": "#ELEVENGAME #イレブンゲーム",
   "nextNumber": "次の数字",
   "instructionStart": "最初は%@・英語どちらでもOK",
   "instructionFormat": "%@で発声",
   "timerLabel": "制限時間",
   "timerAccessibility": "ターンの制限時間",
   "remainingFormat": "残り %.1f 秒",
   "secondsUnit": "秒",
   "relaxed": "ゆったり・おすすめ",
   "rhythmic": "リズミカル・標準",
   "highSpeed": "ハイスピード",
   "maxChallenge": "限界チャレンジ",
   "captionSeparator": "・",
   "preparing": "マイクを準備中…",
   "processing": "発声を確定しています…",
   "listening": "聞いています…",
   "lastResult": "直前の認識結果",
   "heardWord": "認識した言葉",
   "heardNumber": "認識した数字",
   "candidateLabel": "聞き取り候補：",
   "transcriptLabel": "文字起こし：",
   "emptyValue": "—",
   "microphoneLevel": "マイク音量",
   "startTitle": "スタート",
   "stopTitle": "聞き取りを止める",
   "busyTitle": "処理中…",
   "restartTitle": "最初から",
   "resumeTitle": "続きから",
   "restartAccessibility": "最初から。1問目に戻ります",
   "resumeAccessibility": "続きから。いまの数字からやり直します",
   "settings": "設定",
   "modeLabel": "ゲームモード",
   "languageLabel": "母国語",
   "up": "通常 1 → 11 → 1",
   "down": "逆順 11 → 1 → 11",
   "randomMode": "🎲 ランダム 1〜11",
   "done": "完了",
   "proSection": "ELEVEN Pro（買い切り）",
   "proBadge": "PRO",
   "proUnlocked": "PROアンロック済み",
   "proBenefit": "🔄 カウントダウン（11 → 1）・🎲 ランダムモード — 2つまとめて解放！",
   "proUnlock": "ELEVEN Pro をアンロック",
   "restore": "購入を復元",
   "priceFallback": "300円",
   "privacyPolicy": "プライバシーポリシー",
   "correctFormat": "正解。次は {n} を{l}でどうぞ",
   "wrongFormat": "不正解：{w}（正解：{e}）",
   "uncertainGuide": "再発声してください",
   "expiredFormat": "時間切れ！次は「{e}」でした",
   "gameOver": "ゲームオーバー",
   "footerNotice": "時間切れでゲームオーバーです。",
   "restartNotice": "設定を閉じると新しいゲームが始まります。",
   "proGateNotice": "無料で遊べるのは通常モード（1 → 11 → 1）と全12言語です。カウントダウンと🎲ランダムモードは ELEVEN Pro で解放されます。",
   "productLoadError": "商品情報を取得できませんでした: {e}",
   "purchaseFailed": "購入処理に失敗しました: {e}",
   "restoreFailed": "復元処理に失敗しました: {e}",
   "productNotReady": "購入情報が読み込まれていません",
   "purchaseUnverified": "購入を確認できませんでした。時間をおいて「購入を復元」をお試しください。",
   "colourStart": "青（スタート）",
   "colourNative": "日本語",
   "colourEnglish": "English",
   "ringCalm": "余裕あり",
   "ringWarning": "残り少なめ",
   "ringCritical": "残りわずか",
   "rulesTitle": "ELEVEN GAME のあそびかた",
   "rulesSubtitle": "1から11まで、声に出して数えるゲーム",
   "rulesSubtitleDown": "11から1まで、声に出して数えるゲーム",
   "rulesSubtitleRandom": "1〜11の数字がランダムに出題されるゲーム",
   "ruleBasicRandom": [
    "画面に出た数字（1〜11）を、順番に関係なくそのまま声に出します。",
    "「日本語」と「English」を交互に、テンポ良く発声してください。",
    "例：7「なな」→ 3「スリー」→ 11「じゅういち」→ 2「ツー」…",
    "同じ数字が2回続けて出ることはありません。11の次も、次に出た数字をそのまま言います。",
    "判定は「ことば全体」で行います。数字だけの発声や文章は再発声になります。"
   ],
   "ruleFirstRandom": [
    "最初の数字もランダムに出ます。「いち」でも「ワン」でも、どちらから始めてもOKです。",
    "2問目からは、話した言語と反対の言語が自動で求められます。"
   ],
   "ruleRandom": [
    "ランダムモードは、1〜11の数字が毎回ちがう順番で出題されるエンドレスモードです。",
    "例：7「なな」→ 3「スリー」→ 11「じゅういち」→ 2「ツー」…と、出た数字をそのまま発声します。",
    "同じ数字は2回続けて出ません。言語は「日本語」と「English」の交互のまま、ミスするまで続きます。",
    "ランダムモードは ELEVEN Pro（買い切り）で解放されます。"
   ],
   "ruleHeadings": [
    "① 基本ルール",
    "② 最初の1問目",
    "③ 画面の3色ガイド",
    "④ テンポと制限時間",
    "⑤ ヒント機能（💡）",
    "⑥ 効果音とやり直し",
    "⑦ ELEVEN Proと逆順モード",
    "⑧ 言語の設定",
    "⑨ 🎲 ランダムモード"
   ],
   "ruleBasic": [
    "1から11まで、順番に声に出して数えます。",
    "「日本語」と「English」を交互に、テンポ良く発声してください。",
    "例：1「いち」→ 2「ツー」→ 3「さん」→ 4「フォー」…",
    "11の次はまた1に戻ります。言語は交互のまま続きます。",
    "判定は「ことば全体」で行います。数字だけの発声や文章は再発声になります。"
   ],
   "ruleBasicDown": [
    "11から1まで、順番に声に出して数えます。",
    "「日本語」と「English」を交互に、テンポ良く発声してください。",
    "例：11「じゅういち」→ 10「テン」→ 9「きゅう」→ 8「エイト」…",
    "1の次はまた11に戻ります。言語は交互のまま続きます。",
    "判定は「ことば全体」で行います。数字だけの発声や文章は再発声になります。"
   ],
   "ruleFirst": [
    "「いち」でも「ワン」でも、どちらから始めてもOKです。",
    "2問目からは、話した言語と反対の言語が自動で求められます。"
   ],
   "ruleFirstDown": [
    "「じゅういち」でも「イレブン」でも、どちらから始めてもOKです。",
    "2問目からは、話した言語と反対の言語が自動で求められます。"
   ],
   "ruleColours": [
    "数字の色で、次に発声する言語が分かります。"
   ],
   "ruleTempo": [
    "数字のまわりのリングがゼロになるとゲームオーバーです。",
    "3秒：ゆったり（おすすめ）／2秒：リズミカル（標準）／1.5秒：ハイスピード／1秒：限界チャレンジ",
    "リングは、発声してから判定が出るまでの間も止まりません。"
   ],
   "ruleHints": [
    "ヘッダーの電球ボタンで、読み仮名ヒントのON／OFFを切り替えます。",
    "OFFにすると、リングの中は色付きの数字だけになります。色を見て反射で答えるトレーニングです。"
   ],
   "ruleSound": [
    "スピーカーボタンで、正解音・不正解音をON／OFFできます。",
    "スタートボタンの上の「最初から」で、いつでも1問目に戻ります。",
    "「続きから」で、いまの数字からやり直せます。ゲームオーバー後もその数字から復帰します。",
    "どちらのボタンも準備だけを行い、聞き取りは「スタート」で始まります。"
   ],
   "rulePro": [
    "逆順モードは11 → 10 → … → 1と数え、1の次はまた11に戻るエンドレスループです（11 → 1 → 11）。",
    "例：11「じゅういち」→ 10「テン」→ 9「きゅう」→ 8「エイト」…",
    "言語は通常モードと同じく「日本語」と「English」の交互で、1の次は11に戻っても交互のまま続きます。",
    "無料で遊べるのは通常モード（1 → 11 → 1）と全12言語です。カウントダウンと🎲 ランダムモード（⑨）の2つが ELEVEN Pro（買い切り）で解放されます。"
   ],
   "ruleLanguage": [
    "設定（歯車）の「母国語」で、遊ぶ言語を選びます。選んだ言語は、画面の文字・読み仮名・この説明・判定に使われます。",
    "ゲームはその言語と English を交互に求めます。日本語を選ぶと、1「いち」→ 2「ツー」→ 3「さん」…と進みます。",
    "言語を変えると、画面もこの説明もその言語に切り替わります。数字の読み方は言語ごとに決まっていて、画面に出ている読み方だけが正解です。",
    "4と7は読み方が決まっています。日本語の番では4は「よん」、7は「なな」だけが正解です（「し」「しち」「セブン」は日本語の答えになりません）。Englishの番では「セブン」が正解です。",
    "言語はどれも無料で、設定でいつでも自由に切り替えられます。アプリは最初、端末の言語で始まります。"
   ],
   "colourGuide": [
    {
     "role": "start",
     "text": "スタート（1問目。日本語・EnglishどちらでもOK）"
    },
    {
     "role": "japanese",
     "text": "日本語で発声"
    },
    {
     "role": "english",
     "text": "English（英語）で発声"
    }
   ]
  },
  "english": {
   "language": "english",
   "soundOn": "Turn sound effects on",
   "soundOff": "Turn sound effects off",
   "hintsOn": "Turn hints on",
   "hintsOff": "Turn hints off",
   "hintStateOn": "Hints on",
   "hintStateOff": "Hints off",
   "rulesButton": "See how to play",
   "tipTitle": "A tip for a quick response",
   "tipBody": "When your turn starts and the ring begins to move, say the word clearly right away — that is when the microphone hears you best. A quiet room helps too.",
   "tipShort": "When the ring starts moving, say it clearly",
   "vibrationLabel": "Vibration (haptics)",
   "shareButton": "Share",
   "resultFormat": "🎉 {n} cleared",
   "shareMessageFormat": "I cleared {n} numbers in ELEVEN GAME! Mode: {m} / {l}",
   "shareHashtags": "#ELEVENGAME #ElevenGame",
   "nextNumber": "Next number",
   "instructionStart": "Start in %@ or English",
   "instructionFormat": "Say it in %@",
   "timerLabel": "Turn time",
   "timerAccessibility": "Time allowed per turn",
   "remainingFormat": "%.1f s left",
   "secondsUnit": "s",
   "relaxed": "Relaxed · recommended",
   "rhythmic": "Rhythmic · standard",
   "highSpeed": "High speed",
   "maxChallenge": "Max challenge",
   "captionSeparator": " · ",
   "preparing": "Preparing the microphone…",
   "processing": "Confirming what you said…",
   "listening": "Listening…",
   "lastResult": "Last result",
   "heardWord": "Word heard",
   "heardNumber": "Number heard",
   "candidateLabel": "Live candidate: ",
   "transcriptLabel": "Transcript: ",
   "emptyValue": "—",
   "microphoneLevel": "Microphone level",
   "startTitle": "Start",
   "stopTitle": "Stop listening",
   "busyTitle": "Working…",
   "restartTitle": "Start over",
   "resumeTitle": "Resume",
   "restartAccessibility": "Start over. Back to the first number.",
   "resumeAccessibility": "Resume. Try this number again.",
   "settings": "Settings",
   "modeLabel": "Game mode",
   "languageLabel": "Native language",
   "up": "Count up 1 → 11 → 1",
   "down": "Count down 11 → 1 → 11",
   "randomMode": "🎲 Random 1–11",
   "done": "Done",
   "proSection": "ELEVEN Pro (one-time purchase)",
   "proBadge": "PRO",
   "proUnlocked": "PRO unlocked",
   "proBenefit": "🔄 Count-down (11 → 1) · 🎲 Random mode — both unlocked.",
   "proUnlock": "Unlock ELEVEN Pro",
   "restore": "Restore purchases",
   "priceFallback": "$1.99",
   "privacyPolicy": "Privacy Policy",
   "correctFormat": "Correct. Next is {n}, in {l}.",
   "wrongFormat": "Not quite — {w} (expected: {e})",
   "uncertainGuide": "Say it again, please.",
   "expiredFormat": "Time’s up — the word was {e}.",
   "gameOver": "Game over",
   "footerNotice": "The game ends when time runs out.",
   "restartNotice": "Closing settings starts a new game.",
   "proGateNotice": "Count-up (1 → 11 → 1) in all twelve languages is free. Count-down and 🎲 random mode are unlocked with ELEVEN Pro.",
   "productLoadError": "Couldn’t load the product: {e}",
   "purchaseFailed": "The purchase didn’t complete: {e}",
   "restoreFailed": "Couldn’t restore purchases: {e}",
   "productNotReady": "The product is still loading.",
   "purchaseUnverified": "The purchase couldn’t be verified. Please try Restore purchases in a moment.",
   "colourStart": "Start (first number — either language)",
   "colourNative": "Speak your native language",
   "colourEnglish": "Speak English",
   "ringCalm": "Plenty of time",
   "ringWarning": "Time is short",
   "ringCritical": "Almost out of time",
   "rulesTitle": "How to play",
   "rulesSubtitle": "Count from 1 to 11 out loud",
   "rulesSubtitleDown": "Count down from 11 to 1 out loud",
   "rulesSubtitleRandom": "A random number from 1 to 11 every turn",
   "ruleBasicRandom": [
    "Say the number the ring shows, 1 to 11, wherever it lands — there is no order to follow.",
    "Alternate your native language and English at a steady tempo.",
    "Example: 7 → 3 → 11 → 2 …",
    "The same number is never asked twice in a row. After any number, say the one that appears next.",
    "Each turn is judged on the whole word. A bare digit or a whole sentence is asked again."
   ],
   "ruleFirstRandom": [
    "The first number is drawn at random too, and can be said in either language.",
    "From the second turn, the opposite language is asked for."
   ],
   "ruleRandom": [
    "Random mode draws a different order of the numbers 1 to 11 every run, and never asks for the same number twice in a row.",
    "Example: 7 → 3 → 11 → 2 … Say the number that appears, as it appears.",
    "The languages alternate exactly as in count-up — your language, then English — and the run continues until you miss.",
    "Random mode is unlocked with ELEVEN Pro (one-time purchase)."
   ],
   "ruleHeadings": [
    "① Basic rules",
    "② The first turn",
    "③ The three colours",
    "④ Tempo and time limit",
    "⑤ Hints (💡)",
    "⑥ Sound and restart",
    "⑦ ELEVEN Pro and count-down mode",
    "⑧ Language settings",
    "⑨ 🎲 Random mode"
   ],
   "ruleBasic": [
    "Count from 1 to 11 out loud, in order.",
    "Alternate your native language and English at a steady tempo.",
    "Example: 1 → 2 → 3 → 4 …",
    "After 11, go back to 1. The languages keep alternating.",
    "Each turn is judged on the whole word. A bare digit or a whole sentence is asked again."
   ],
   "ruleBasicDown": [
    "Count down from 11 to 1 out loud, in order.",
    "Alternate your native language and English at a steady tempo.",
    "Example: 11 → 10 → 9 → 8 …",
    "After 1, go back to 11. The languages keep alternating.",
    "Each turn is judged on the whole word. A bare digit or a whole sentence is asked again."
   ],
   "ruleFirst": [
    "The first number can be said in either language.",
    "From the second turn, the opposite language is asked for."
   ],
   "ruleFirstDown": [
    "The first number is 11, and it can be said in either language.",
    "From the second turn, the opposite language is asked for."
   ],
   "ruleColours": [
    "The colour of the number tells you which language to speak."
   ],
   "ruleTempo": [
    "The ring around the number ends the game when it reaches zero.",
    "3 s: relaxed (recommended) / 2 s: rhythmic (standard) / 1.5 s: high speed / 1 s: maximum challenge",
    "The ring keeps running while your answer is judged."
   ],
   "ruleHints": [
    "The lightbulb in the header turns the reading hints on or off.",
    "With the hints off, the ring holds only the coloured number. Read the colour and answer by reflex."
   ],
   "ruleSound": [
    "The speaker button turns the correct and wrong sounds on or off.",
    "Start over, above the Start button, returns to the first number at any time.",
    "Resume gives the number on screen another go, including after a game over.",
    "Both buttons only prepare the turn. Listening begins with Start."
   ],
   "rulePro": [
    "Count-down mode counts 11 → 10 → … → 1 and then starts again at 11: 11 → 1 → 11, endless.",
    "Example: 11 → 10 → 9 → 8 …",
    "The languages alternate exactly as in count-up, and keep alternating after the run returns to 11.",
    "The free game is count-up (1 → 11 → 1) in all twelve languages. Count-down mode and 🎲 random mode (⑨) are unlocked with ELEVEN Pro (one-time purchase)."
   ],
   "ruleLanguage": [
    "Settings (the gear) → native language chooses the language you play in. It is used for the screen, the reading hints, this sheet and the judging.",
    "The game asks for that language and English alternately: your language → English → your language…",
    "Changing the language changes the whole screen and this sheet with it. Each language fixes how its numbers are read, and only the reading shown on screen scores.",
    "Every language is free: change it in Settings whenever you like. The app opens in your device's language."
   ],
   "colourGuide": [
    {
     "role": "start",
     "text": "Start (first number — either language)"
    },
    {
     "role": "japanese",
     "text": "Speak your native language"
    },
    {
     "role": "english",
     "text": "Speak English"
    }
   ]
  },
  "korean": {
   "language": "korean",
   "soundOn": "효과음 켜기",
   "soundOff": "효과음 끄기",
   "hintsOn": "힌트 켜기",
   "hintsOff": "힌트 끄기",
   "hintStateOn": "힌트 있음",
   "hintStateOff": "힌트 없음",
   "rulesButton": "게임 방법 보기",
   "tipTitle": "빠르게 반응하는 요령",
   "tipBody": "자기 차례가 되어 링이 움직이기 시작할 때 바로 또렷하게 말하면 인식이 잘 됩니다. 주변이 조용하면 더 좋아요.",
   "tipShort": "링이 움직이기 시작하면 또렷하게 말하세요",
   "vibrationLabel": "진동 (햅틱)",
   "shareButton": "공유",
   "resultFormat": "🎉 {n}개 성공",
   "shareMessageFormat": "ELEVEN GAME에서 {n}개를 성공했어요! 모드: {m} / {l}",
   "shareHashtags": "#ELEVENGAME #일레븐게임",
   "nextNumber": "다음 숫자",
   "instructionStart": "%@ 또는 영어로 시작",
   "instructionFormat": "%@로 말하세요",
   "timerLabel": "제한 시간",
   "timerAccessibility": "턴 제한 시간",
   "remainingFormat": "%.1f초 남음",
   "secondsUnit": "초",
   "relaxed": "여유롭게 · 추천",
   "rhythmic": "리듬 있게 · 기본",
   "highSpeed": "하이스피드",
   "maxChallenge": "한계 도전",
   "captionSeparator": " · ",
   "preparing": "마이크를 준비하는 중…",
   "processing": "말한 내용을 확인하는 중…",
   "listening": "듣는 중…",
   "lastResult": "최근 인식 결과",
   "heardWord": "인식한 단어",
   "heardNumber": "인식한 숫자",
   "candidateLabel": "인식 후보: ",
   "transcriptLabel": "받아쓰기: ",
   "emptyValue": "—",
   "microphoneLevel": "마이크 음량",
   "startTitle": "시작",
   "stopTitle": "듣기 중지",
   "busyTitle": "처리 중…",
   "restartTitle": "처음부터",
   "resumeTitle": "이어서",
   "restartAccessibility": "처음부터. 첫 숫자로 돌아갑니다.",
   "resumeAccessibility": "이어서. 지금 숫자를 다시 시도합니다.",
   "settings": "설정",
   "modeLabel": "게임 모드",
   "languageLabel": "모국어",
   "up": "정방향 1 → 11 → 1",
   "down": "역방향 11 → 1 → 11",
   "randomMode": "🎲 랜덤 1~11",
   "done": "완료",
   "proSection": "ELEVEN Pro (한 번 구매)",
   "proBadge": "PRO",
   "proUnlocked": "PRO 잠금 해제됨",
   "proBenefit": "🔄 카운트다운(11 → 1) · 🎲 랜덤 모드 — 두 가지를 한 번에!",
   "proUnlock": "ELEVEN Pro 잠금 해제",
   "restore": "구매 복원",
   "priceFallback": "$1.99",
   "privacyPolicy": "개인정보 처리방침",
   "correctFormat": "정답. 다음은 {n}, {l}로 말하세요.",
   "wrongFormat": "오답 — {w} (정답: {e})",
   "uncertainGuide": "다시 말해 주세요.",
   "expiredFormat": "시간 초과 — 정답은 {e}였습니다.",
   "gameOver": "게임 종료",
   "footerNotice": "시간이 끝나면 게임이 종료됩니다.",
   "restartNotice": "설정을 닫으면 새 게임이 시작됩니다.",
   "proGateNotice": "일반 모드(1 → 11 → 1)와 12개 언어 전부 무료입니다. 카운트다운과 🎲 랜덤 모드는 ELEVEN Pro로 열립니다.",
   "productLoadError": "상품 정보를 불러오지 못했습니다: {e}",
   "purchaseFailed": "구매를 완료하지 못했습니다: {e}",
   "restoreFailed": "구매 복원에 실패했습니다: {e}",
   "productNotReady": "상품 정보를 아직 불러오는 중입니다.",
   "purchaseUnverified": "구매를 확인하지 못했습니다. 잠시 후 ‘구매 복원’을 시도해 주세요.",
   "colourStart": "시작 (첫 숫자 — 어느 언어든 가능)",
   "colourNative": "한국어로 말하세요",
   "colourEnglish": "영어로 말하세요",
   "ringCalm": "여유 있음",
   "ringWarning": "조금 남음",
   "ringCritical": "거의 없음",
   "rulesTitle": "게임 방법",
   "rulesSubtitle": "1부터 11까지 소리 내어 세는 게임",
   "rulesSubtitleDown": "11부터 1까지 소리 내어 세는 게임",
   "rulesSubtitleRandom": "1~11의 숫자가 무작위로 나오는 게임",
   "ruleBasicRandom": [
    "링에 나온 숫자(1~11)를 순서와 상관없이 그대로 소리 내어 말합니다.",
    "모국어와 영어를 번갈아, 일정한 템포로 말합니다.",
    "예: 7 → 3 → 11 → 2 …",
    "같은 숫자가 두 번 연속 나오지 않습니다. 어떤 숫자 다음에도 새로 나온 숫자를 말합니다.",
    "판정은 단어 전체로 합니다. 숫자만 말하거나 문장으로 말하면 다시 말해야 합니다."
   ],
   "ruleFirstRandom": [
    "첫 숫자도 무작위로 나오며, 어느 언어로 말해도 됩니다.",
    "두 번째 숫자부터는 반대 언어가 요구됩니다."
   ],
   "ruleRandom": [
    "랜덤 모드는 1~11의 숫자가 매번 다른 순서로 나오는 끝없는 모드입니다.",
    "예: 7 → 3 → 11 → 2 … 나온 숫자를 그대로 말합니다.",
    "같은 숫자는 연속으로 나오지 않습니다. 언어는 정방향과 똑같이 모국어와 영어를 번갈아 요구하며, 틀릴 때까지 이어집니다.",
    "랜덤 모드는 ELEVEN Pro(1회 구매)로 열립니다."
   ],
   "ruleHeadings": [
    "① 기본 규칙",
    "② 첫 번째 숫자",
    "③ 화면의 세 가지 색",
    "④ 템포와 제한 시간",
    "⑤ 힌트 (💡)",
    "⑥ 효과음과 다시 시작",
    "⑦ ELEVEN Pro와 역순 모드",
    "⑧ 언어 설정",
    "⑨ 🎲 랜덤 모드"
   ],
   "ruleBasic": [
    "1부터 11까지 순서대로 소리 내어 셉니다.",
    "모국어와 영어를 번갈아, 일정한 템포로 말합니다.",
    "예: 1 → 2 → 3 → 4 …",
    "11 다음에는 다시 1로 돌아갑니다. 언어는 계속 번갈아 갑니다.",
    "판정은 단어 전체로 합니다. 숫자만 말하거나 문장으로 말하면 다시 말해야 합니다."
   ],
   "ruleBasicDown": [
    "11부터 1까지 거꾸로 소리 내어 셉니다.",
    "모국어와 영어를 번갈아, 일정한 템포로 말합니다.",
    "예: 11 → 10 → 9 → 8 …",
    "1 다음에는 다시 11로 돌아갑니다. 언어는 계속 번갈아 갑니다.",
    "판정은 단어 전체로 합니다. 숫자만 말하거나 문장으로 말하면 다시 말해야 합니다."
   ],
   "ruleFirst": [
    "첫 숫자는 어느 언어로 말해도 됩니다.",
    "두 번째 숫자부터는 반대 언어가 요구됩니다."
   ],
   "ruleFirstDown": [
    "첫 숫자는 11이며, 어느 언어로 말해도 됩니다.",
    "두 번째 숫자부터는 반대 언어가 요구됩니다."
   ],
   "ruleColours": [
    "숫자의 색으로 다음에 말할 언어를 알 수 있습니다."
   ],
   "ruleTempo": [
    "숫자 주변의 링이 0이 되면 게임이 끝납니다.",
    "3초: 여유롭게(추천) / 2초: 리듬 있게(기본) / 1.5초: 하이스피드 / 1초: 한계 도전",
    "말한 뒤 판정이 나올 때까지 링은 멈추지 않습니다."
   ],
   "ruleHints": [
    "헤더의 전구 버튼으로 읽기 힌트를 켜고 끕니다.",
    "힌트를 끄면 링 안에는 색이 있는 숫자만 남습니다. 색을 보고 바로 답하는 훈련입니다."
   ],
   "ruleSound": [
    "스피커 버튼으로 정답음과 오답음을 켜고 끕니다.",
    "시작 버튼 위의 ‘처음부터’는 언제든 첫 숫자로 돌아갑니다.",
    "‘이어서’는 게임 오버 후에도 지금 숫자를 다시 시도합니다.",
    "두 버튼은 준비만 합니다. 듣기는 ‘시작’으로 시작됩니다."
   ],
   "rulePro": [
    "역순 모드는 11 → 10 → … → 1로 세고, 1 다음에 다시 11로 돌아가는 끝없는 반복입니다(11 → 1 → 11).",
    "예: 11 → 10 → 9 → 8 …",
    "언어는 정방향과 똑같이 모국어와 영어를 번갈아 요구하며, 1 다음 11로 돌아가도 그대로 이어집니다.",
    "무료로 즐길 수 있는 것은 정방향(1 → 11 → 1)과 12개 언어 전부입니다. 역순 모드와 🎲 랜덤 모드(⑨)가 ELEVEN Pro(1회 구매)로 열립니다."
   ],
   "ruleLanguage": [
    "설정(톱니바퀴)의 ‘모국어’에서 플레이할 언어를 고릅니다. 고른 언어는 화면, 읽기 힌트, 이 설명, 판정에 사용됩니다.",
    "게임은 그 언어와 영어를 번갈아 요구합니다: 모국어 → 영어 → 모국어 …",
    "언어를 바꾸면 화면과 이 설명도 그 언어로 바뀝니다. 언어마다 숫자를 읽는 방법이 정해져 있고, 화면에 나온 읽기만 정답입니다.",
    "모든 언어가 무료이며 설정에서 언제든 자유롭게 바꿀 수 있습니다. 앱은 처음에 기기 언어로 시작합니다."
   ],
   "colourGuide": [
    {
     "role": "start",
     "text": "시작 (첫 숫자 — 어느 언어든 가능)"
    },
    {
     "role": "japanese",
     "text": "한국어로 말하세요"
    },
    {
     "role": "english",
     "text": "영어로 말하세요"
    }
   ]
  },
  "thai": {
   "language": "thai",
   "soundOn": "เปิดเสียงเอฟเฟกต์",
   "soundOff": "ปิดเสียงเอฟเฟกต์",
   "hintsOn": "เปิดคำใบ้",
   "hintsOff": "ปิดคำใบ้",
   "hintStateOn": "คำใบ้เปิด",
   "hintStateOff": "คำใบ้ปิด",
   "rulesButton": "ดูวิธีเล่น",
   "tipTitle": "เคล็ดลับตอบให้ทัน",
   "tipBody": "พอถึงตาคุณและวงแหวนเริ่มวิ่ง ให้พูดคำออกมาให้ชัดทันที จะทำให้ระบบได้ยินชัดขึ้น และห้องที่เงียบก็ช่วยได้มาก",
   "tipShort": "พอวงแหวนเริ่มวิ่ง พูดให้ชัด",
   "vibrationLabel": "การสั่น (แฮปติก)",
   "shareButton": "แชร์",
   "resultFormat": "🎉 ผ่าน {n} ตัว",
   "shareMessageFormat": "เล่น ELEVEN GAME ผ่านไป {n} ตัว! โหมด: {m} / {l}",
   "shareHashtags": "#ELEVENGAME #อีเลฟเวนเกม",
   "nextNumber": "ตัวเลขถัดไป",
   "instructionStart": "เริ่มด้วย%@หรือภาษาอังกฤษ",
   "instructionFormat": "พูดเป็น%@",
   "timerLabel": "เวลาต่อรอบ",
   "timerAccessibility": "เวลาที่ใช้ได้ในแต่ละรอบ",
   "remainingFormat": "เหลือ %.1f วินาที",
   "secondsUnit": " วิ",
   "relaxed": "สบาย ๆ · แนะนำ",
   "rhythmic": "เป็นจังหวะ · มาตรฐาน",
   "highSpeed": "ความเร็วสูง",
   "maxChallenge": "ท้าทายขีดสุด",
   "captionSeparator": " · ",
   "preparing": "กำลังเตรียมไมโครโฟน…",
   "processing": "กำลังตรวจสอบคำที่พูด…",
   "listening": "กำลังฟัง…",
   "lastResult": "ผลลัพธ์ล่าสุด",
   "heardWord": "คำที่ได้ยิน",
   "heardNumber": "ตัวเลขที่ได้ยิน",
   "candidateLabel": "ตัวเลือกที่ได้ยิน: ",
   "transcriptLabel": "ข้อความถอดเสียง: ",
   "emptyValue": "—",
   "microphoneLevel": "ระดับเสียงไมโครโฟน",
   "startTitle": "เริ่ม",
   "stopTitle": "หยุดฟัง",
   "busyTitle": "กำลังทำงาน…",
   "restartTitle": "เริ่มใหม่",
   "resumeTitle": "เล่นต่อ",
   "restartAccessibility": "เริ่มใหม่ กลับไปที่ตัวเลขแรก",
   "resumeAccessibility": "เล่นต่อ ลองตัวเลขนี้ใหม่อีกครั้ง",
   "settings": "การตั้งค่า",
   "modeLabel": "โหมดเกม",
   "languageLabel": "ภาษาแม่",
   "up": "นับขึ้น 1 → 11 → 1",
   "down": "นับลง 11 → 1 → 11",
   "randomMode": "🎲 สุ่ม 1–11",
   "done": "เสร็จสิ้น",
   "proSection": "ELEVEN Pro (ซื้อครั้งเดียว)",
   "proBadge": "PRO",
   "proUnlocked": "ปลดล็อก PRO แล้ว",
   "proBenefit": "🔄 โหมดนับถอยหลัง (11 → 1) · 🎲 โหมดสุ่ม — ปลดล็อกทั้งสอง",
   "proUnlock": "ปลดล็อก ELEVEN Pro",
   "restore": "กู้คืนการซื้อ",
   "priceFallback": "$1.99",
   "privacyPolicy": "นโยบายความเป็นส่วนตัว",
   "correctFormat": "ถูกต้อง ต่อไปคือ {n} พูดเป็น{l}",
   "wrongFormat": "ยังไม่ถูก — {w} (ที่ถูกคือ {e})",
   "uncertainGuide": "กรุณาพูดอีกครั้ง",
   "expiredFormat": "หมดเวลา — คำที่ถูกคือ {e}",
   "gameOver": "จบเกม",
   "footerNotice": "หมดเวลาแล้วเกมจะจบ",
   "restartNotice": "เมื่อปิดการตั้งค่าจะเริ่มเกมใหม่",
   "proGateNotice": "โหมดนับปกติ (1 → 11 → 1) และทั้ง 12 ภาษาฟรี ส่วนโหมดนับถอยหลังและ 🎲 โหมดสุ่มปลดล็อกด้วย ELEVEN Pro",
   "productLoadError": "โหลดข้อมูลสินค้าไม่ได้: {e}",
   "purchaseFailed": "การซื้อไม่สำเร็จ: {e}",
   "restoreFailed": "กู้คืนการซื้อไม่สำเร็จ: {e}",
   "productNotReady": "กำลังโหลดข้อมูลสินค้า",
   "purchaseUnverified": "ยืนยันการซื้อไม่ได้ กรุณาลอง ‘กู้คืนการซื้อ’ อีกครั้งในภายหลัง",
   "colourStart": "เริ่ม (ตัวเลขแรก — ภาษาใดก็ได้)",
   "colourNative": "พูดภาษาไทย",
   "colourEnglish": "พูดภาษาอังกฤษ",
   "ringCalm": "ยังมีเวลา",
   "ringWarning": "เวลาเหลือน้อย",
   "ringCritical": "ใกล้หมดเวลา",
   "rulesTitle": "วิธีเล่น",
   "rulesSubtitle": "นับ 1 ถึง 11 ออกเสียง",
   "rulesSubtitleDown": "นับถอยหลัง 11 ถึง 1 ออกเสียง",
   "rulesSubtitleRandom": "เกมที่ตัวเลข 1 ถึง 11 ออกมาแบบสุ่ม",
   "ruleBasicRandom": [
    "พูดตัวเลขที่ปรากฏบนวงแหวน (1 ถึง 11) ตามที่เห็น ไม่ต้องเรียงลำดับ",
    "พูดสลับระหว่างภาษาแม่กับภาษาอังกฤษเป็นจังหวะสม่ำเสมอ",
    "ตัวอย่าง: 7 → 3 → 11 → 2 …",
    "ตัวเลขเดิมจะไม่ถามซ้ำสองครั้งติดกัน หลังตัวเลขใดก็พูดตัวเลขที่ออกมาใหม่",
    "ตัดสินจากคำทั้งคำ หากพูดแค่ตัวเลขหรือพูดเป็นประโยคจะต้องพูดใหม่"
   ],
   "ruleFirstRandom": [
    "ตัวเลขแรกก็ออกแบบสุ่ม พูดภาษาใดก็ได้",
    "ตั้งแต่ตัวเลขที่สองเป็นต้นไป ระบบจะขออีกภาษา"
   ],
   "ruleRandom": [
    "โหมดสุ่มจะออกตัวเลข 1 ถึง 11 ในลำดับใหม่ทุกครั้ง และไม่ถามตัวเลขเดิมซ้ำติดกัน",
    "ตัวอย่าง: 7 → 3 → 11 → 2 … พูดตัวเลขที่ออกมาตรง ๆ",
    "ภาษาสลับระหว่างภาษาแม่กับภาษาอังกฤษเหมือนโหมดปกติ และเล่นต่อไปจนกว่าจะพลาด",
    "โหมดสุ่มปลดล็อกด้วย ELEVEN Pro (ซื้อครั้งเดียว)"
   ],
   "ruleHeadings": [
    "① กติกาพื้นฐาน",
    "② ตัวเลขแรก",
    "③ สีสามสีบนหน้าจอ",
    "④ จังหวะและเวลาจำกัด",
    "⑤ คำใบ้ (💡)",
    "⑥ เสียงและเริ่มใหม่",
    "⑦ ELEVEN Pro และโหมดนับถอยหลัง",
    "⑧ การตั้งค่าภาษา",
    "⑨ 🎲 โหมดสุ่ม"
   ],
   "ruleBasic": [
    "นับ 1 ถึง 11 ตามลำดับออกเสียง",
    "พูดสลับระหว่างภาษาแม่กับภาษาอังกฤษเป็นจังหวะสม่ำเสมอ",
    "ตัวอย่าง: 1 → 2 → 3 → 4 …",
    "หลัง 11 ให้กลับไปที่ 1 และสลับภาษาต่อไป",
    "ตัดสินจากคำทั้งคำ หากพูดแค่ตัวเลขหรือพูดเป็นประโยคจะต้องพูดใหม่"
   ],
   "ruleBasicDown": [
    "นับถอยหลังจาก 11 ถึง 1 ตามลำดับออกเสียง",
    "พูดสลับระหว่างภาษาแม่กับภาษาอังกฤษเป็นจังหวะสม่ำเสมอ",
    "ตัวอย่าง: 11 → 10 → 9 → 8 …",
    "หลัง 1 ให้กลับไปที่ 11 และสลับภาษาต่อไป",
    "ตัดสินจากคำทั้งคำ หากพูดแค่ตัวเลขหรือพูดเป็นประโยคจะต้องพูดใหม่"
   ],
   "ruleFirst": [
    "ตัวเลขแรกพูดภาษาใดก็ได้",
    "ตั้งแต่ตัวเลขที่สองเป็นต้นไป ระบบจะขออีกภาษา"
   ],
   "ruleFirstDown": [
    "ตัวเลขแรกคือ 11 พูดภาษาใดก็ได้",
    "ตั้งแต่ตัวเลขที่สองเป็นต้นไป ระบบจะขออีกภาษา"
   ],
   "ruleColours": [
    "สีของตัวเลขบอกภาษาที่ต้องพูดต่อไป"
   ],
   "ruleTempo": [
    "วงแหวนรอบตัวเลขหมดเมื่อไรเกมจะจบ",
    "3 วินาที: สบาย ๆ (แนะนำ) / 2 วินาที: เป็นจังหวะ (มาตรฐาน) / 1.5 วินาที: ความเร็วสูง / 1 วินาที: ท้าทายขีดสุด",
    "วงแหวนจะไม่หยุดระหว่างรอผลการตัดสิน"
   ],
   "ruleHints": [
    "ปุ่มหลอดไฟบนหัวจอเปิดหรือปิดคำใบ้การอ่าน",
    "เมื่อปิดคำใบ้ ในวงแหวนจะเหลือเพียงตัวเลขสี ดูสีแล้วตอบตามสัญชาตญาณ"
   ],
   "ruleSound": [
    "ปุ่มลำโพงเปิดหรือปิดเสียงถูกและผิด",
    "‘เริ่มใหม่’ เหนือปุ่มเริ่ม จะกลับไปที่ตัวเลขแรกได้ทุกเมื่อ",
    "‘เล่นต่อ’ จะลองตัวเลขนี้ใหม่ แม้หลังเกมจบแล้ว",
    "ทั้งสองปุ่มเพียงเตรียมรอบ การฟังจะเริ่มเมื่อกด ‘เริ่ม’"
   ],
   "rulePro": [
    "โหมดนับถอยหลังนับ 11 → 10 → … → 1 แล้วกลับไปเริ่มที่ 11 อีกครั้ง: 11 → 1 → 11 วนซ้ำไม่สิ้นสุด",
    "ตัวอย่าง: 11 → 10 → 9 → 8 …",
    "ภาษาสลับระหว่างภาษาหลักกับภาษาอังกฤษเหมือนโหมดปกติ และยังสลับต่อเนื่องเมื่อกลับไปที่ 11",
    "โหมดฟรีคือการนับปกติ (1 → 11 → 1) และทั้ง 12 ภาษา ส่วนโหมดนับถอยหลังและ 🎲 โหมดสุ่ม (⑨) ปลดล็อกด้วย ELEVEN Pro (ซื้อครั้งเดียว)"
   ],
   "ruleLanguage": [
    "เลือกภาษาที่จะเล่นได้ที่ การตั้งค่า (ไอคอนเฟือง) → ภาษาหลัก ภาษาที่เลือกจะใช้กับหน้าจอ คำใบ้การอ่าน คำอธิบายนี้ และการตัดสิน",
    "เกมจะถามภาษานั้นสลับกับภาษาอังกฤษ: ภาษาหลัก → อังกฤษ → ภาษาหลัก …",
    "เมื่อเปลี่ยนภาษา หน้าจอและคำอธิบายนี้จะเปลี่ยนตาม ตัวเลขแต่ละตัวมีวิธีอ่านที่กำหนดไว้ในแต่ละภาษา และเฉพาะวิธีอ่านที่แสดงบนหน้าจอเท่านั้นที่นับเป็นคำตอบ",
    "ทุกภาษาฟรี เปลี่ยนได้ตลอดเวลาที่การตั้งค่า แอปจะเริ่มด้วยภาษาของเครื่องคุณ"
   ],
   "colourGuide": [
    {
     "role": "start",
     "text": "เริ่ม (ตัวเลขแรก — ภาษาใดก็ได้)"
    },
    {
     "role": "japanese",
     "text": "พูดภาษาไทย"
    },
    {
     "role": "english",
     "text": "พูดภาษาอังกฤษ"
    }
   ]
  },
  "spanish": {
   "language": "spanish",
   "soundOn": "Activar los efectos de sonido",
   "soundOff": "Desactivar los efectos de sonido",
   "hintsOn": "Activar las pistas",
   "hintsOff": "Desactivar las pistas",
   "hintStateOn": "Pistas activadas",
   "hintStateOff": "Pistas desactivadas",
   "rulesButton": "Ver cómo se juega",
   "tipTitle": "Truco para responder rápido",
   "tipBody": "Cuando empieza tu turno y el anillo se pone en marcha, di la palabra con claridad en ese momento: es cuando mejor te oye el micrófono. Una habitación silenciosa ayuda.",
   "tipShort": "Cuando arranque el anillo, dilo claro",
   "vibrationLabel": "Vibración",
   "shareButton": "Compartir",
   "resultFormat": "🎉 {n} acertados",
   "shareMessageFormat": "¡He acertado {n} números en ELEVEN GAME! Modo: {m} / {l}",
   "shareHashtags": "#ELEVENGAME #ElevenGameES",
   "nextNumber": "Siguiente número",
   "instructionStart": "Empieza en %@ o en inglés",
   "instructionFormat": "Dilo en %@",
   "timerLabel": "Tiempo por turno",
   "timerAccessibility": "Tiempo disponible por turno",
   "remainingFormat": "Quedan %.1f s",
   "secondsUnit": " s",
   "relaxed": "Tranquilo · recomendado",
   "rhythmic": "Rítmico · estándar",
   "highSpeed": "Alta velocidad",
   "maxChallenge": "Reto máximo",
   "captionSeparator": " · ",
   "preparing": "Preparando el micrófono…",
   "processing": "Confirmando lo que has dicho…",
   "listening": "Escuchando…",
   "lastResult": "Último resultado",
   "heardWord": "Palabra oída",
   "heardNumber": "Número oído",
   "candidateLabel": "Candidato en vivo: ",
   "transcriptLabel": "Transcripción: ",
   "emptyValue": "—",
   "microphoneLevel": "Nivel del micrófono",
   "startTitle": "Empezar",
   "stopTitle": "Dejar de escuchar",
   "busyTitle": "Procesando…",
   "restartTitle": "Desde el principio",
   "resumeTitle": "Continuar",
   "restartAccessibility": "Desde el principio. Vuelve al primer número.",
   "resumeAccessibility": "Continuar. Reintenta este número.",
   "settings": "Ajustes",
   "modeLabel": "Modo de juego",
   "languageLabel": "Lengua materna",
   "up": "Ascendente 1 → 11 → 1",
   "down": "Descendente 11 → 1 → 11",
   "randomMode": "🎲 Aleatorio 1–11",
   "done": "Listo",
   "proSection": "ELEVEN Pro (pago único)",
   "proBadge": "PRO",
   "proUnlocked": "PRO desbloqueado",
   "proBenefit": "🔄 Modo descendente (11 → 1) · 🎲 Modo aleatorio — los dos desbloqueados.",
   "proUnlock": "Desbloquear ELEVEN Pro",
   "restore": "Restaurar compras",
   "priceFallback": "$1.99",
   "privacyPolicy": "Política de privacidad",
   "correctFormat": "Correcto. Ahora el {n}, en {l}.",
   "wrongFormat": "No es correcto: {w} (se esperaba: {e})",
   "uncertainGuide": "Dilo otra vez, por favor.",
   "expiredFormat": "Se acabó el tiempo: la palabra era {e}.",
   "gameOver": "Fin de la partida",
   "footerNotice": "Si se acaba el tiempo, termina la partida.",
   "restartNotice": "Al cerrar los ajustes comienza una nueva partida.",
   "proGateNotice": "El modo normal (1 → 11 → 1) en los doce idiomas es gratis. El modo descendente y el 🎲 modo aleatorio se desbloquean con ELEVEN Pro.",
   "productLoadError": "No se pudo cargar el producto: {e}",
   "purchaseFailed": "La compra no se completó: {e}",
   "restoreFailed": "No se pudieron restaurar las compras: {e}",
   "productNotReady": "El producto aún se está cargando.",
   "purchaseUnverified": "No se pudo verificar la compra. Prueba «Restaurar compras» dentro de un momento.",
   "colourStart": "Inicio (primer número: cualquiera de los dos idiomas)",
   "colourNative": "Habla en español",
   "colourEnglish": "Habla en inglés",
   "ringCalm": "Con tiempo",
   "ringWarning": "Queda poco",
   "ringCritical": "Casi sin tiempo",
   "rulesTitle": "Cómo jugar",
   "rulesSubtitle": "Cuenta del 1 al 11 en voz alta",
   "rulesSubtitleDown": "Cuenta del 11 al 1 en voz alta",
   "rulesSubtitleRandom": "Un número al azar del 1 al 11 en cada turno",
   "ruleBasicRandom": [
    "Di el número que muestra el anillo, del 1 al 11, aparezca donde aparezca: no hay orden que seguir.",
    "Alterna tu lengua materna y el inglés con un ritmo constante.",
    "Ejemplo: 7 → 3 → 11 → 2 …",
    "El mismo número nunca se pide dos veces seguidas. Después de cualquier número, di el que aparezca.",
    "Cada turno se juzga por la palabra completa. Un número suelto o una frase se piden de nuevo."
   ],
   "ruleFirstRandom": [
    "El primer número también sale al azar y puede decirse en cualquiera de los dos idiomas.",
    "Desde el segundo turno se pide el idioma contrario."
   ],
   "ruleRandom": [
    "El modo aleatorio saca los números del 1 al 11 en un orden distinto cada partida y nunca pide el mismo dos veces seguidas.",
    "Ejemplo: 7 → 3 → 11 → 2 … Di el número que aparezca, tal como aparece.",
    "Los idiomas se alternan igual que en el modo normal — tu idioma y luego inglés — y la partida sigue hasta que fallas.",
    "El modo aleatorio se desbloquea con ELEVEN Pro (pago único)."
   ],
   "ruleHeadings": [
    "① Reglas básicas",
    "② El primer turno",
    "③ Los tres colores",
    "④ Ritmo y tiempo límite",
    "⑤ Pistas (💡)",
    "⑥ Sonido y reinicio",
    "⑦ ELEVEN Pro y el modo descendente",
    "⑧ Ajustes de idioma",
    "⑨ 🎲 Modo aleatorio"
   ],
   "ruleBasic": [
    "Cuenta del 1 al 11 en voz alta y en orden.",
    "Alterna tu lengua materna y el inglés con un ritmo constante.",
    "Ejemplo: 1 → 2 → 3 → 4 …",
    "Después del 11 se vuelve al 1. Los idiomas siguen alternándose.",
    "Cada turno se juzga por la palabra completa. Un número suelto o una frase se piden de nuevo."
   ],
   "ruleBasicDown": [
    "Cuenta del 11 al 1 en voz alta y en orden.",
    "Alterna tu lengua materna y el inglés con un ritmo constante.",
    "Ejemplo: 11 → 10 → 9 → 8 …",
    "Después del 1 se vuelve al 11. Los idiomas siguen alternándose.",
    "Cada turno se juzga por la palabra completa. Un número suelto o una frase se piden de nuevo."
   ],
   "ruleFirst": [
    "El primer número puede decirse en cualquiera de los dos idiomas.",
    "Desde el segundo turno se pide el idioma contrario."
   ],
   "ruleFirstDown": [
    "El primer número es el 11 y puede decirse en cualquiera de los dos idiomas.",
    "Desde el segundo turno se pide el idioma contrario."
   ],
   "ruleColours": [
    "El color del número indica en qué idioma hay que hablar."
   ],
   "ruleTempo": [
    "El anillo alrededor del número termina la partida cuando llega a cero.",
    "3 s: tranquilo (recomendado) / 2 s: rítmico (estándar) / 1.5 s: alta velocidad / 1 s: reto máximo",
    "El anillo sigue corriendo mientras se juzga tu respuesta."
   ],
   "ruleHints": [
    "El botón de la bombilla en la cabecera activa o desactiva las pistas de lectura.",
    "Con las pistas desactivadas, dentro del anillo solo queda el número de color. Mira el color y responde por reflejo."
   ],
   "ruleSound": [
    "El botón del altavoz activa o desactiva los sonidos de acierto y fallo.",
    "«Desde el principio», encima de Empezar, vuelve al primer número en cualquier momento.",
    "«Continuar» da otra oportunidad al número en pantalla, también tras perder.",
    "Los dos botones solo preparan el turno. La escucha empieza con Empezar."
   ],
   "rulePro": [
    "El modo descendente cuenta 11 → 10 → … → 1 y vuelve a empezar en 11: 11 → 1 → 11, sin fin.",
    "Ejemplo: 11 → 10 → 9 → 8 …",
    "Los idiomas se alternan igual que en el modo normal y siguen alternándose al volver a 11.",
    "El juego gratis es el modo normal (1 → 11 → 1) en los doce idiomas. El modo descendente y el 🎲 modo aleatorio (⑨) se desbloquean con ELEVEN Pro (pago único)."
   ],
   "ruleLanguage": [
    "En Ajustes (el engranaje) → idioma nativo eliges el idioma con el que juegas. Se usa en la pantalla, en las pistas de lectura, en esta explicación y en la decisión.",
    "El juego pide ese idioma y el inglés de forma alterna: tu idioma → inglés → tu idioma…",
    "Al cambiar el idioma cambian también la pantalla y esta explicación. Cada idioma fija cómo se leen sus números, y solo la lectura que aparece en pantalla cuenta.",
    "Todos los idiomas son gratis: cámbialo en Ajustes cuando quieras. La app empieza en el idioma de tu dispositivo."
   ],
   "colourGuide": [
    {
     "role": "start",
     "text": "Inicio (primer número: cualquiera de los dos idiomas)"
    },
    {
     "role": "japanese",
     "text": "Habla en español"
    },
    {
     "role": "english",
     "text": "Habla en inglés"
    }
   ]
  },
  "french": {
   "language": "french",
   "soundOn": "Activer les effets sonores",
   "soundOff": "Désactiver les effets sonores",
   "hintsOn": "Activer les indices",
   "hintsOff": "Désactiver les indices",
   "hintStateOn": "Indices activés",
   "hintStateOff": "Indices désactivés",
   "rulesButton": "Voir les règles",
   "tipTitle": "Astuce pour bien réagir",
   "tipBody": "Quand votre tour commence et que l’anneau se met en route, dites le mot clairement à cet instant : c’est là que le micro entend le mieux. Une pièce calme aide aussi.",
   "tipShort": "Dès que l’anneau démarre, parlez clairement",
   "vibrationLabel": "Vibration",
   "shareButton": "Partager",
   "resultFormat": "🎉 {n} réussis",
   "shareMessageFormat": "J’ai réussi {n} nombres à ELEVEN GAME ! Mode : {m} / {l}",
   "shareHashtags": "#ELEVENGAME #ElevenGameFR",
   "nextNumber": "Nombre suivant",
   "instructionStart": "Commencez en %@ ou en anglais",
   "instructionFormat": "Dites-le en %@",
   "timerLabel": "Temps par tour",
   "timerAccessibility": "Temps accordé par tour",
   "remainingFormat": "%.1f s restantes",
   "secondsUnit": " s",
   "relaxed": "Tranquille · conseillé",
   "rhythmic": "Rythmé · standard",
   "highSpeed": "Haute vitesse",
   "maxChallenge": "Défi maximal",
   "captionSeparator": " · ",
   "preparing": "Préparation du micro…",
   "processing": "Vérification de ce que vous avez dit…",
   "listening": "Écoute en cours…",
   "lastResult": "Dernier résultat",
   "heardWord": "Mot entendu",
   "heardNumber": "Nombre entendu",
   "candidateLabel": "Proposition en direct : ",
   "transcriptLabel": "Transcription : ",
   "emptyValue": "—",
   "microphoneLevel": "Niveau du micro",
   "startTitle": "Commencer",
   "stopTitle": "Arrêter l’écoute",
   "busyTitle": "Traitement…",
   "restartTitle": "Recommencer",
   "resumeTitle": "Reprendre",
   "restartAccessibility": "Recommencer. Retour au premier nombre.",
   "resumeAccessibility": "Reprendre. Réessayer ce nombre.",
   "settings": "Réglages",
   "modeLabel": "Mode de jeu",
   "languageLabel": "Langue maternelle",
   "up": "Croissant 1 → 11 → 1",
   "down": "Décroissant 11 → 1 → 11",
   "randomMode": "🎲 Aléatoire 1–11",
   "done": "Terminé",
   "proSection": "ELEVEN Pro (achat unique)",
   "proBadge": "PRO",
   "proUnlocked": "PRO débloqué",
   "proBenefit": "🔄 Mode décompte (11 → 1) · 🎲 Mode aléatoire — les deux débloqués.",
   "proUnlock": "Débloquer ELEVEN Pro",
   "restore": "Restaurer les achats",
   "priceFallback": "1,99 $US",
   "privacyPolicy": "Politique de confidentialité",
   "correctFormat": "Correct. Ensuite {n}, en {l}.",
   "wrongFormat": "Incorrect — {w} (attendu : {e})",
   "uncertainGuide": "Redites-le, s’il vous plaît.",
   "expiredFormat": "Temps écoulé — le mot était {e}.",
   "gameOver": "Partie terminée",
   "footerNotice": "La partie se termine quand le temps est écoulé.",
   "restartNotice": "Fermer les réglages démarre une nouvelle partie.",
   "proGateNotice": "Le mode normal (1 → 11 → 1) dans les douze langues est gratuit. Le mode décompte et le 🎲 mode aléatoire sont débloqués avec ELEVEN Pro.",
   "productLoadError": "Impossible de charger le produit : {e}",
   "purchaseFailed": "L’achat n’a pas abouti : {e}",
   "restoreFailed": "Impossible de restaurer les achats : {e}",
   "productNotReady": "Le produit est encore en cours de chargement.",
   "purchaseUnverified": "L’achat n’a pas pu être vérifié. Essayez « Restaurer les achats » dans un instant.",
   "colourStart": "Début (premier nombre — l’une ou l’autre langue)",
   "colourNative": "Parlez en français",
   "colourEnglish": "Parlez en anglais",
   "ringCalm": "Du temps",
   "ringWarning": "Peu de temps",
   "ringCritical": "Presque plus de temps",
   "rulesTitle": "Règles du jeu",
   "rulesSubtitle": "Comptez de 1 à 11 à voix haute",
   "rulesSubtitleDown": "Comptez de 11 à 1 à voix haute",
   "rulesSubtitleRandom": "Un nombre au hasard de 1 à 11 à chaque tour",
   "ruleBasicRandom": [
    "Dites le nombre que montre l’anneau, de 1 à 11, où qu’il tombe : il n’y a aucun ordre à suivre.",
    "Alternez votre langue maternelle et l’anglais, à un rythme régulier.",
    "Exemple : 7 → 3 → 11 → 2 …",
    "Le même nombre n’est jamais demandé deux fois de suite. Après n’importe quel nombre, dites celui qui apparaît.",
    "Chaque tour est jugé sur le mot entier. Un chiffre seul ou une phrase vous font redire le mot."
   ],
   "ruleFirstRandom": [
    "Le premier nombre sort aussi au hasard et peut être dit dans l’une ou l’autre langue.",
    "À partir du deuxième tour, la langue opposée est demandée."
   ],
   "ruleRandom": [
    "Le mode aléatoire tire les nombres de 1 à 11 dans un ordre différent à chaque partie et ne demande jamais le même deux fois de suite.",
    "Exemple : 7 → 3 → 11 → 2 … Dites le nombre qui apparaît, tel qu’il apparaît.",
    "Les langues alternent comme en mode normal — votre langue puis l’anglais — et la partie continue jusqu’à la première erreur.",
    "Le mode aléatoire se débloque avec ELEVEN Pro (achat unique)."
   ],
   "ruleHeadings": [
    "① Règle de base",
    "② Le premier tour",
    "③ Les trois couleurs",
    "④ Rythme et temps limite",
    "⑤ Indices (💡)",
    "⑥ Son et redémarrage",
    "⑦ ELEVEN Pro et le mode décompte",
    "⑧ Réglages de langue",
    "⑨ 🎲 Mode aléatoire"
   ],
   "ruleBasic": [
    "Comptez de 1 à 11 à voix haute, dans l’ordre.",
    "Alternez votre langue maternelle et l’anglais, à un rythme régulier.",
    "Exemple : 1 → 2 → 3 → 4 …",
    "Après 11, on revient à 1. Les langues continuent de s’alterner.",
    "Chaque tour est jugé sur le mot entier. Un chiffre seul ou une phrase vous font redire le mot."
   ],
   "ruleBasicDown": [
    "Comptez de 11 à 1 à voix haute, dans l’ordre.",
    "Alternez votre langue maternelle et l’anglais, à un rythme régulier.",
    "Exemple : 11 → 10 → 9 → 8 …",
    "Après 1, on revient à 11. Les langues continuent de s’alterner.",
    "Chaque tour est jugé sur le mot entier. Un chiffre seul ou une phrase vous font redire le mot."
   ],
   "ruleFirst": [
    "Le premier nombre peut être dit dans l’une ou l’autre langue.",
    "À partir du deuxième tour, la langue opposée est demandée."
   ],
   "ruleFirstDown": [
    "Le premier nombre est 11 et peut être dit dans l’une ou l’autre langue.",
    "À partir du deuxième tour, la langue opposée est demandée."
   ],
   "ruleColours": [
    "La couleur du nombre indique dans quelle langue parler."
   ],
   "ruleTempo": [
    "L’anneau autour du nombre termine la partie lorsqu’il arrive à zéro.",
    "3 s : tranquille (conseillé) / 2 s : rythmé (standard) / 1.5 s : haute vitesse / 1 s : défi maximal",
    "L’anneau continue de tourner pendant que votre réponse est jugée."
   ],
   "ruleHints": [
    "Le bouton ampoule de l’en-tête active ou désactive les indices de lecture.",
    "Indices désactivés, l’anneau ne contient plus que le nombre coloré. Lisez la couleur et répondez par réflexe."
   ],
   "ruleSound": [
    "Le bouton haut-parleur active ou désactive les sons de bonne et de mauvaise réponse.",
    "« Recommencer », au-dessus de Commencer, revient au premier nombre à tout moment.",
    "« Reprendre » redonne une chance au nombre affiché, même après une fin de partie.",
    "Les deux boutons ne font que préparer le tour. L’écoute commence avec Commencer."
   ],
   "rulePro": [
    "Le mode décompte compte 11 → 10 → … → 1 puis repart à 11 : 11 → 1 → 11, sans fin.",
    "Exemple : 11 → 10 → 9 → 8 …",
    "Les langues alternent comme en mode normal et continuent d’alterner après le retour à 11.",
    "Le jeu gratuit, c’est le mode normal (1 → 11 → 1) dans les douze langues. Le mode décompte et le 🎲 mode aléatoire (⑨) sont débloqués avec ELEVEN Pro (achat unique)."
   ],
   "ruleLanguage": [
    "Dans Réglages (l’engrenage) → langue maternelle, choisissez la langue de jeu. Elle sert à l’écran, aux indices de lecture, à cette explication et au jugement.",
    "Le jeu demande cette langue et l’anglais en alternance : votre langue → anglais → votre langue…",
    "Changer de langue change aussi l’écran et cette explication. Chaque langue fixe la lecture de ses nombres, et seule la lecture affichée compte.",
    "Toutes les langues sont gratuites : changez-en quand vous voulez dans Réglages. L’app démarre dans la langue de votre appareil."
   ],
   "colourGuide": [
    {
     "role": "start",
     "text": "Début (premier nombre — l’une ou l’autre langue)"
    },
    {
     "role": "japanese",
     "text": "Parlez en français"
    },
    {
     "role": "english",
     "text": "Parlez en anglais"
    }
   ]
  },
  "german": {
   "language": "german",
   "soundOn": "Soundeffekte einschalten",
   "soundOff": "Soundeffekte ausschalten",
   "hintsOn": "Hinweise einschalten",
   "hintsOff": "Hinweise ausschalten",
   "hintStateOn": "Hinweise an",
   "hintStateOff": "Hinweise aus",
   "rulesButton": "Regeln ansehen",
   "tipTitle": "Tipp für schnelle Reaktion",
   "tipBody": "Wenn dein Zug beginnt und der Ring losläuft, sag das Wort sofort deutlich — dann hört das Mikrofon am besten. Ein ruhiger Raum hilft zusätzlich.",
   "tipShort": "Läuft der Ring, sprich deutlich",
   "vibrationLabel": "Vibration",
   "shareButton": "Teilen",
   "resultFormat": "🎉 {n} geschafft",
   "shareMessageFormat": "Ich habe {n} Zahlen in ELEVEN GAME geschafft! Modus: {m} / {l}",
   "shareHashtags": "#ELEVENGAME #ElevenGameDE",
   "nextNumber": "Nächste Zahl",
   "instructionStart": "Beginne auf %@ oder Englisch",
   "instructionFormat": "Sag es auf %@",
   "timerLabel": "Zeit pro Runde",
   "timerAccessibility": "Zeit pro Runde",
   "remainingFormat": "noch %.1f s",
   "secondsUnit": " s",
   "relaxed": "Entspannt · empfohlen",
   "rhythmic": "Rhythmisch · Standard",
   "highSpeed": "Hohes Tempo",
   "maxChallenge": "Maximale Herausforderung",
   "captionSeparator": " · ",
   "preparing": "Mikrofon wird vorbereitet…",
   "processing": "Gesagtes wird geprüft…",
   "listening": "Hört zu…",
   "lastResult": "Letztes Ergebnis",
   "heardWord": "Gehörtes Wort",
   "heardNumber": "Gehörte Zahl",
   "candidateLabel": "Aktueller Vorschlag: ",
   "transcriptLabel": "Transkript: ",
   "emptyValue": "—",
   "microphoneLevel": "Mikrofonpegel",
   "startTitle": "Start",
   "stopTitle": "Zuhören beenden",
   "busyTitle": "Wird verarbeitet…",
   "restartTitle": "Von vorn",
   "resumeTitle": "Weiter",
   "restartAccessibility": "Von vorn. Zurück zur ersten Zahl.",
   "resumeAccessibility": "Weiter. Diese Zahl erneut versuchen.",
   "settings": "Einstellungen",
   "modeLabel": "Spielmodus",
   "languageLabel": "Muttersprache",
   "up": "Aufwärts 1 → 11 → 1",
   "down": "Abwärts 11 → 1 → 11",
   "randomMode": "🎲 Zufall 1–11",
   "done": "Fertig",
   "proSection": "ELEVEN Pro (einmaliger Kauf)",
   "proBadge": "PRO",
   "proUnlocked": "PRO freigeschaltet",
   "proBenefit": "🔄 Rückwärtsmodus (11 → 1) · 🎲 Zufallsmodus — beide freigeschaltet.",
   "proUnlock": "ELEVEN Pro freischalten",
   "restore": "Käufe wiederherstellen",
   "priceFallback": "1,99 $",
   "privacyPolicy": "Datenschutzerklärung",
   "correctFormat": "Richtig. Als Nächstes {n}, auf {l}.",
   "wrongFormat": "Leider falsch – {w} (erwartet: {e})",
   "uncertainGuide": "Bitte sag es noch einmal.",
   "expiredFormat": "Zeit abgelaufen – gesucht war {e}.",
   "gameOver": "Spiel beendet",
   "footerNotice": "Wenn die Zeit abläuft, endet das Spiel.",
   "restartNotice": "Beim Schließen der Einstellungen beginnt ein neues Spiel.",
   "proGateNotice": "Der Vorwärtsmodus (1 → 11 → 1) in allen zwölf Sprachen ist gratis. Rückwärtsmodus und 🎲 Zufallsmodus werden mit ELEVEN Pro freigeschaltet.",
   "productLoadError": "Produkt konnte nicht geladen werden: {e}",
   "purchaseFailed": "Der Kauf wurde nicht abgeschlossen: {e}",
   "restoreFailed": "Käufe konnten nicht wiederhergestellt werden: {e}",
   "productNotReady": "Das Produkt wird noch geladen.",
   "purchaseUnverified": "Der Kauf konnte nicht bestätigt werden. Bitte versuche gleich „Käufe wiederherstellen“.",
   "colourStart": "Start (erste Zahl – beide Sprachen)",
   "colourNative": "Sprich Deutsch",
   "colourEnglish": "Sprich Englisch",
   "ringCalm": "Genug Zeit",
   "ringWarning": "Wenig Zeit",
   "ringCritical": "Fast keine Zeit",
   "rulesTitle": "Spielregeln",
   "rulesSubtitle": "Zähle von 1 bis 11 laut",
   "rulesSubtitleDown": "Zähle von 11 bis 1 laut",
   "rulesSubtitleRandom": "Jede Runde eine zufällige Zahl von 1 bis 11",
   "ruleBasicRandom": [
    "Sag die Zahl, die der Ring zeigt, 1 bis 11, egal wo sie auftaucht — es gibt keine Reihenfolge.",
    "Wechsle zwischen deiner Muttersprache und Englisch in gleichmäßigem Tempo.",
    "Beispiel: 7 → 3 → 11 → 2 …",
    "Dieselbe Zahl kommt nie zweimal hintereinander. Sag nach jeder Zahl die, die als Nächstes erscheint.",
    "Jede Runde wird am ganzen Wort bewertet. Eine einzelne Ziffer oder ein ganzer Satz wird erneut abgefragt."
   ],
   "ruleFirstRandom": [
    "Auch die erste Zahl kommt zufällig und darf in beiden Sprachen gesagt werden.",
    "Ab der zweiten Runde wird die jeweils andere Sprache verlangt."
   ],
   "ruleRandom": [
    "Der Zufallsmodus zieht die Zahlen 1 bis 11 in jeder Partie in einer anderen Reihenfolge und fragt nie zweimal hintereinander dieselbe Zahl.",
    "Beispiel: 7 → 3 → 11 → 2 … Sag die Zahl, die erscheint, so wie sie erscheint.",
    "Die Sprachen wechseln wie im Vorwärtsmodus — deine Sprache, dann Englisch — und die Partie läuft bis zum ersten Fehler.",
    "Der Zufallsmodus wird mit ELEVEN Pro (Einmalkauf) freigeschaltet."
   ],
   "ruleHeadings": [
    "① Grundregel",
    "② Die erste Runde",
    "③ Die drei Farben",
    "④ Tempo und Zeitlimit",
    "⑤ Hinweise (💡)",
    "⑥ Ton und Neustart",
    "⑦ ELEVEN Pro und der Rückwärtsmodus",
    "⑧ Spracheinstellungen",
    "⑨ 🎲 Zufallsmodus"
   ],
   "ruleBasic": [
    "Zähle der Reihe nach von 1 bis 11 laut.",
    "Wechsle zwischen deiner Muttersprache und Englisch in gleichmäßigem Tempo.",
    "Beispiel: 1 → 2 → 3 → 4 …",
    "Nach der 11 geht es wieder bei 1 los. Die Sprachen wechseln weiter.",
    "Jede Runde wird am ganzen Wort bewertet. Eine einzelne Ziffer oder ein ganzer Satz wird erneut abgefragt."
   ],
   "ruleBasicDown": [
    "Zähle der Reihe nach von 11 bis 1 laut herunter.",
    "Wechsle zwischen deiner Muttersprache und Englisch in gleichmäßigem Tempo.",
    "Beispiel: 11 → 10 → 9 → 8 …",
    "Nach der 1 geht es wieder bei 11 los. Die Sprachen wechseln weiter.",
    "Jede Runde wird am ganzen Wort bewertet. Eine einzelne Ziffer oder ein ganzer Satz wird erneut abgefragt."
   ],
   "ruleFirst": [
    "Die erste Zahl darf in beiden Sprachen gesagt werden.",
    "Ab der zweiten Runde wird die jeweils andere Sprache verlangt."
   ],
   "ruleFirstDown": [
    "Die erste Zahl ist die 11 und darf in beiden Sprachen gesagt werden.",
    "Ab der zweiten Runde wird die jeweils andere Sprache verlangt."
   ],
   "ruleColours": [
    "Die Farbe der Zahl zeigt, in welcher Sprache du sprechen sollst."
   ],
   "ruleTempo": [
    "Der Ring um die Zahl beendet das Spiel bei null.",
    "3 s: entspannt (empfohlen) / 2 s: rhythmisch (Standard) / 1.5 s: hohes Tempo / 1 s: maximale Herausforderung",
    "Der Ring läuft weiter, während deine Antwort bewertet wird."
   ],
   "ruleHints": [
    "Die Glühbirne im Kopfbereich schaltet die Lesehinweise ein oder aus.",
    "Ohne Hinweise bleibt im Ring nur die farbige Zahl. Lies die Farbe und antworte aus dem Reflex."
   ],
   "ruleSound": [
    "Der Lautsprecher schaltet den Ton für richtige und falsche Antworten ein oder aus.",
    "„Von vorn“ über der Starttaste führt jederzeit zur ersten Zahl zurück.",
    "„Weiter“ gibt der angezeigten Zahl eine neue Chance, auch nach einem Spielende.",
    "Beide Tasten bereiten nur die Runde vor. Das Zuhören beginnt mit Start."
   ],
   "rulePro": [
    "Der Rückwärtsmodus zählt 11 → 10 → … → 1 und beginnt danach wieder bei 11: 11 → 1 → 11, endlos.",
    "Beispiel: 11 → 10 → 9 → 8 …",
    "Die Sprachen wechseln wie im Vorwärtsmodus und wechseln auch nach der Rückkehr zu 11 weiter.",
    "Gratis ist der Vorwärtsmodus (1 → 11 → 1) in allen zwölf Sprachen. Rückwärtsmodus und 🎲 Zufallsmodus (⑨) werden mit ELEVEN Pro (Einmalkauf) freigeschaltet."
   ],
   "ruleLanguage": [
    "Unter Einstellungen (das Zahnrad) → Muttersprache wählst du die Spielsprache. Sie gilt für den Bildschirm, die Lesehinweise, diese Anleitung und die Bewertung.",
    "Das Spiel verlangt diese Sprache und Englisch im Wechsel: deine Sprache → Englisch → deine Sprache …",
    "Ein Sprachwechsel ändert auch den Bildschirm und diese Anleitung. Jede Sprache legt fest, wie ihre Zahlen gelesen werden, und nur die angezeigte Lesung zählt.",
    "Jede Sprache ist kostenlos und lässt sich jederzeit in den Einstellungen wechseln. Die App startet in der Sprache deines Geräts."
   ],
   "colourGuide": [
    {
     "role": "start",
     "text": "Start (erste Zahl – beide Sprachen)"
    },
    {
     "role": "japanese",
     "text": "Sprich Deutsch"
    },
    {
     "role": "english",
     "text": "Sprich Englisch"
    }
   ]
  },
  "hindi": {
   "language": "hindi",
   "soundOn": "ध्वनि प्रभाव चालू करें",
   "soundOff": "ध्वनि प्रभाव बंद करें",
   "hintsOn": "संकेत चालू करें",
   "hintsOff": "संकेत बंद करें",
   "hintStateOn": "संकेत चालू",
   "hintStateOff": "संकेत बंद",
   "rulesButton": "खेल के नियम देखें",
   "tipTitle": "जल्दी जवाब देने की टिप",
   "tipBody": "जब आपकी बारी आए और रिंग चलना शुरू हो, तभी शब्द साफ़ बोलें — तब माइक्रोफ़ोन सबसे अच्छा सुनता है। शांत कमरा और मदद करता है।",
   "tipShort": "रिंग चले तो साफ़ बोलें",
   "vibrationLabel": "वाइब्रेशन (कंपन)",
   "shareButton": "शेयर करें",
   "resultFormat": "🎉 {n} सही",
   "shareMessageFormat": "ELEVEN GAME में मैंने {n} संख्याएँ पूरी कीं! मोड: {m} / {l}",
   "shareHashtags": "#ELEVENGAME #ElevenGameHI",
   "nextNumber": "अगली संख्या",
   "instructionStart": "%@ या अंग्रेज़ी में शुरू करें",
   "instructionFormat": "%@ में बोलें",
   "timerLabel": "प्रति बारी समय",
   "timerAccessibility": "हर बारी के लिए समय",
   "remainingFormat": "%.1f सेकंड बाकी",
   "secondsUnit": " से",
   "relaxed": "आराम से · सुझाया गया",
   "rhythmic": "लयबद्ध · मानक",
   "highSpeed": "तेज़ गति",
   "maxChallenge": "अधिकतम चुनौती",
   "captionSeparator": " · ",
   "preparing": "माइक्रोफ़ोन तैयार हो रहा है…",
   "processing": "आपने जो कहा, उसे जाँचा जा रहा है…",
   "listening": "सुन रहा है…",
   "lastResult": "पिछला परिणाम",
   "heardWord": "सुना गया शब्द",
   "heardNumber": "सुनी गई संख्या",
   "candidateLabel": "लाइव सुझाव: ",
   "transcriptLabel": "ट्रांसक्रिप्ट: ",
   "emptyValue": "—",
   "microphoneLevel": "माइक्रोफ़ोन स्तर",
   "startTitle": "शुरू करें",
   "stopTitle": "सुनना बंद करें",
   "busyTitle": "प्रोसेस हो रहा है…",
   "restartTitle": "फिर से शुरू",
   "resumeTitle": "जारी रखें",
   "restartAccessibility": "फिर से शुरू। पहली संख्या पर वापस।",
   "resumeAccessibility": "जारी रखें। इसी संख्या को फिर आज़माएँ।",
   "settings": "सेटिंग",
   "modeLabel": "गेम मोड",
   "languageLabel": "मातृभाषा",
   "up": "आगे 1 → 11 → 1",
   "down": "उल्टा 11 → 1 → 11",
   "randomMode": "🎲 रैंडम 1–11",
   "done": "हो गया",
   "proSection": "ELEVEN Pro (एक बार का भुगतान)",
   "proBadge": "PRO",
   "proUnlocked": "PRO अनलॉक हो गया",
   "proBenefit": "🔄 उलटी गिनती (11 → 1) · 🎲 रैंडम मोड — दोनों एक साथ।",
   "proUnlock": "ELEVEN Pro अनलॉक करें",
   "restore": "खरीदारी बहाल करें",
   "priceFallback": "$1.99",
   "privacyPolicy": "गोपनीयता नीति",
   "correctFormat": "सही! अगली संख्या {n}, {l} में।",
   "wrongFormat": "ग़लत — {w} (सही: {e})",
   "uncertainGuide": "कृपया फिर से बोलें।",
   "expiredFormat": "समय खत्म — सही शब्द {e} था।",
   "gameOver": "खेल समाप्त",
   "footerNotice": "समय खत्म होने पर खेल समाप्त हो जाता है।",
   "restartNotice": "सेटिंग बंद करने पर नया खेल शुरू होगा।",
   "proGateNotice": "सामान्य मोड (1 → 11 → 1) और सभी 12 भाषाएँ मुफ़्त हैं। उलटी गिनती और 🎲 रैंडम मोड ELEVEN Pro से खुलते हैं।",
   "productLoadError": "उत्पाद की जानकारी नहीं मिल सकी: {e}",
   "purchaseFailed": "खरीद पूरी नहीं हुई: {e}",
   "restoreFailed": "खरीदारी बहाल नहीं हो सकी: {e}",
   "productNotReady": "उत्पाद अभी लोड हो रहा है।",
   "purchaseUnverified": "खरीद की पुष्टि नहीं हो सकी। कृपया थोड़ी देर बाद “खरीदारी बहाल करें” आज़माएँ।",
   "colourStart": "शुरुआत (पहली संख्या — कोई भी भाषा)",
   "colourNative": "हिंदी में बोलें",
   "colourEnglish": "अंग्रेज़ी में बोलें",
   "ringCalm": "पर्याप्त समय",
   "ringWarning": "कम समय बचा",
   "ringCritical": "लगभग समय खत्म",
   "rulesTitle": "खेल के नियम",
   "rulesSubtitle": "1 से 11 तक ज़ोर से गिनें",
   "rulesSubtitleDown": "11 से 1 तक उल्टा ज़ोर से गिनें",
   "rulesSubtitleRandom": "हर बारी 1 से 11 तक कोई भी संख्या, बिना क्रम",
   "ruleBasicRandom": [
    "रिंग पर जो संख्या (1 से 11) दिखे, उसे जैसा है वैसा ही ज़ोर से बोलें — कोई क्रम नहीं है।",
    "अपनी मातृभाषा और अंग्रेज़ी को एक ही लय में बारी-बारी बोलें।",
    "उदाहरण: 7 → 3 → 11 → 2 …",
    "एक ही संख्या दो बार लागातार नहीं आती। जिस संख्या के बाद कोई भी आए, उसे वैसे ही बोलें।",
    "हर बारी पूरे शब्द पर जाँची जाती है। सिर्फ़ अंक या पूरा वाक्य बोलने पर फिर से बोलना होता है।"
   ],
   "ruleFirstRandom": [
    "पहली संख्या भी रैंडम आती है और किसी भी भाषा में बोली जा सकती है।",
    "दूसरी बारी से दूसरी भाषा माँगी जाती है।"
   ],
   "ruleRandom": [
    "रैंडम मोड हर खेल में 1 से 11 तक की संख्याएँ अलग क्रम में निकालता है और एक ही संख्या दो बार लागातार नहीं माँगता।",
    "उदाहरण: 7 → 3 → 11 → 2 … जो संख्या आए उसे वैसे ही बोलें।",
    "भाषाएँ सामान्य मोड की तरह बदलती रहती हैं — पहले मातृभाषा, फिर अंग्रेज़ी — और खेल गलती तक चलता रहता है।",
    "रैंडम मोड ELEVEN Pro (एक बार की खरीद) से खुलता है।"
   ],
   "ruleHeadings": [
    "① मूल नियम",
    "② पहली बारी",
    "③ स्क्रीन के तीन रंग",
    "④ गति और समय सीमा",
    "⑤ संकेत (💡)",
    "⑥ ध्वनि और फिर से शुरू",
    "⑦ ELEVEN Pro और उलटी गिनती मोड",
    "⑧ भाषा सेटिंग",
    "⑨ 🎲 रैंडम मोड"
   ],
   "ruleBasic": [
    "1 से 11 तक क्रम से ज़ोर से गिनें।",
    "अपनी मातृभाषा और अंग्रेज़ी को एक ही लय में बारी-बारी बोलें।",
    "उदाहरण: 1 → 2 → 3 → 4 …",
    "11 के बाद फिर 1 से शुरू होता है। भाषाएँ बारी-बारी चलती रहती हैं।",
    "हर बारी पूरे शब्द पर जाँची जाती है। सिर्फ़ अंक या पूरा वाक्य बोलने पर फिर से बोलना होता है।"
   ],
   "ruleBasicDown": [
    "11 से 1 तक उल्टे क्रम में ज़ोर से गिनें।",
    "अपनी मातृभाषा और अंग्रेज़ी को एक ही लय में बारी-बारी बोलें।",
    "उदाहरण: 11 → 10 → 9 → 8 …",
    "1 के बाद फिर 11 से शुरू होता है। भाषाएँ बारी-बारी चलती रहती हैं।",
    "हर बारी पूरे शब्द पर जाँची जाती है। सिर्फ़ अंक या पूरा वाक्य बोलने पर फिर से बोलना होता है।"
   ],
   "ruleFirst": [
    "पहली संख्या किसी भी भाषा में बोली जा सकती है।",
    "दूसरी बारी से दूसरी भाषा माँगी जाती है।"
   ],
   "ruleFirstDown": [
    "पहली संख्या 11 है और यह किसी भी भाषा में बोली जा सकती है।",
    "दूसरी बारी से दूसरी भाषा माँगी जाती है।"
   ],
   "ruleColours": [
    "संख्या का रंग बताता है कि अगली बार किस भाषा में बोलना है।"
   ],
   "ruleTempo": [
    "संख्या के चारों ओर का छल्ला शून्य होते ही खेल समाप्त हो जाता है।",
    "3 सेकंड: आराम से (सुझाया गया) / 2 सेकंड: लयबद्ध (मानक) / 1.5 सेकंड: तेज़ गति / 1 सेकंड: अधिकतम चुनौती",
    "जवाब की जाँच के दौरान भी छल्ला चलता रहता है।"
   ],
   "ruleHints": [
    "हेडर का बल्ब बटन पढ़ने के संकेत चालू या बंद करता है।",
    "संकेत बंद होने पर छल्ले में सिर्फ़ रंगीन संख्या रहती है। रंग देखकर तुरंत जवाब दें।"
   ],
   "ruleSound": [
    "स्पीकर बटन सही और ग़लत की ध्वनि चालू या बंद करता है।",
    "शुरू बटन के ऊपर “फिर से शुरू” कभी भी पहली संख्या पर ले जाता है।",
    "“जारी रखें” खेल समाप्त होने के बाद भी इसी संख्या को फिर आज़माता है।",
    "दोनों बटन सिर्फ़ बारी तैयार करते हैं। सुनना “शुरू करें” से शुरू होता है।"
   ],
   "rulePro": [
    "उलटी गिनती मोड 11 → 10 → … → 1 गिनता है और फिर 11 से दोबारा शुरू होता है: 11 → 1 → 11, बिना रुके।",
    "उदाहरण: 11 → 10 → 9 → 8 …",
    "भाषाएँ सामान्य मोड की तरह बदलती रहती हैं और 11 पर लौटने के बाद भी बदलती रहती हैं।",
    "मुफ़्त में सामान्य मोड (1 → 11 → 1) और सभी 12 भाषाएँ हैं। उलटी गिनती मोड और 🎲 रैंडम मोड (⑨) ELEVEN Pro (एक बार की खरीद) से खुलते हैं।"
   ],
   "ruleLanguage": [
    "सेटिंग (गियर) → मातृभाषा में खेलने की भाषा चुनें। वही भाषा स्क्रीन, पढ़ने के संकेत, यह जानकारी और निर्णय में उपयोग होती है।",
    "खेल उस भाषा और अंग्रेज़ी को बारी-बारी माँगता है: आपकी भाषा → अंग्रेज़ी → आपकी भाषा …",
    "भाषा बदलने पर स्क्रीन और यह जानकारी भी उसी भाषा में हो जाती है। हर भाषा में संख्याओं का उच्चारण तय है और स्क्रीन पर दिखाया गया उच्चारण ही सही माना जाता है।",
    "हर भाषा मुफ़्त है और सेटिंग में कभी भी बदली जा सकती है। ऐप शुरू में आपके डिवाइस की भाषा में खुलता है।"
   ],
   "colourGuide": [
    {
     "role": "start",
     "text": "शुरुआत (पहली संख्या — कोई भी भाषा)"
    },
    {
     "role": "japanese",
     "text": "हिंदी में बोलें"
    },
    {
     "role": "english",
     "text": "अंग्रेज़ी में बोलें"
    }
   ]
  },
  "portuguese": {
   "language": "portuguese",
   "soundOn": "Ativar os efeitos sonoros",
   "soundOff": "Desativar os efeitos sonoros",
   "hintsOn": "Ativar as dicas",
   "hintsOff": "Desativar as dicas",
   "hintStateOn": "Dicas ativadas",
   "hintStateOff": "Dicas desativadas",
   "rulesButton": "Ver como jogar",
   "tipTitle": "Dica para responder rápido",
   "tipBody": "Quando o seu turno começa e o anel dispara, diga a palavra com clareza na hora — é quando o microfone ouve melhor. Um ambiente silencioso ajuda.",
   "tipShort": "O anel começou? Fale claro",
   "vibrationLabel": "Vibração",
   "shareButton": "Compartilhar",
   "resultFormat": "🎉 {n} acertos",
   "shareMessageFormat": "Fiz {n} números no ELEVEN GAME! Modo: {m} / {l}",
   "shareHashtags": "#ELEVENGAME #ElevenGamePT",
   "nextNumber": "Próximo número",
   "instructionStart": "Comece em %@ ou em inglês",
   "instructionFormat": "Diga em %@",
   "timerLabel": "Tempo por rodada",
   "timerAccessibility": "Tempo disponível por rodada",
   "remainingFormat": "Faltam %.1f s",
   "secondsUnit": " s",
   "relaxed": "Tranquilo · recomendado",
   "rhythmic": "Rítmico · padrão",
   "highSpeed": "Alta velocidade",
   "maxChallenge": "Desafio máximo",
   "captionSeparator": " · ",
   "preparing": "Preparando o microfone…",
   "processing": "Confirmando o que você disse…",
   "listening": "Ouvindo…",
   "lastResult": "Último resultado",
   "heardWord": "Palavra ouvida",
   "heardNumber": "Número ouvido",
   "candidateLabel": "Sugestão ao vivo: ",
   "transcriptLabel": "Transcrição: ",
   "emptyValue": "—",
   "microphoneLevel": "Nível do microfone",
   "startTitle": "Começar",
   "stopTitle": "Parar de ouvir",
   "busyTitle": "Processando…",
   "restartTitle": "Começar de novo",
   "resumeTitle": "Continuar",
   "restartAccessibility": "Começar de novo. Volta ao primeiro número.",
   "resumeAccessibility": "Continuar. Tentar este número de novo.",
   "settings": "Configurações",
   "modeLabel": "Modo de jogo",
   "languageLabel": "Idioma nativo",
   "up": "Crescente 1 → 11 → 1",
   "down": "Decrescente 11 → 1 → 11",
   "randomMode": "🎲 Aleatório 1–11",
   "done": "Concluir",
   "proSection": "ELEVEN Pro (compra única)",
   "proBadge": "PRO",
   "proUnlocked": "PRO desbloqueado",
   "proBenefit": "🔄 Modo decrescente (11 → 1) · 🎲 Modo aleatório — os dois liberados.",
   "proUnlock": "Desbloquear o ELEVEN Pro",
   "restore": "Restaurar compras",
   "priceFallback": "US$ 1,99",
   "privacyPolicy": "Política de Privacidade",
   "correctFormat": "Certo! Agora o {n}, em {l}.",
   "wrongFormat": "Não foi essa — {w} (esperado: {e})",
   "uncertainGuide": "Diga de novo, por favor.",
   "expiredFormat": "O tempo acabou — a palavra era {e}.",
   "gameOver": "Fim de jogo",
   "footerNotice": "Quando o tempo acaba, a partida termina.",
   "restartNotice": "Ao fechar as configurações, uma nova partida começa.",
   "proGateNotice": "O modo normal (1 → 11 → 1) nos doze idiomas é grátis. O modo decrescente e o 🎲 modo aleatório são liberados com o ELEVEN Pro.",
   "productLoadError": "Não foi possível carregar o produto: {e}",
   "purchaseFailed": "A compra não foi concluída: {e}",
   "restoreFailed": "Não foi possível restaurar as compras: {e}",
   "productNotReady": "O produto ainda está carregando.",
   "purchaseUnverified": "Não foi possível verificar a compra. Tente “Restaurar compras” em instantes.",
   "colourStart": "Início (primeiro número — qualquer um dos dois idiomas)",
   "colourNative": "Fale em português",
   "colourEnglish": "Fale em inglês",
   "ringCalm": "Com tempo",
   "ringWarning": "Pouco tempo",
   "ringCritical": "Quase sem tempo",
   "rulesTitle": "Como jogar",
   "rulesSubtitle": "Conte de 1 a 11 em voz alta",
   "rulesSubtitleDown": "Conte de 11 a 1 em voz alta",
   "rulesSubtitleRandom": "Um número aleatório de 1 a 11 em cada rodada",
   "ruleBasicRandom": [
    "Diga o número que o anel mostra, de 1 a 11, onde ele cair: não há ordem a seguir.",
    "Alterne seu idioma nativo e o inglês num ritmo constante.",
    "Exemplo: 7 → 3 → 11 → 2 …",
    "O mesmo número nunca é pedido duas vezes seguidas. Depois de qualquer número, diga o que aparecer.",
    "Cada rodada é julgada pela palavra inteira. Um número solto ou uma frase inteira pedem que você repita."
   ],
   "ruleFirstRandom": [
    "O primeiro número também sai aleatório e pode ser dito em qualquer um dos dois idiomas.",
    "A partir da segunda rodada, o idioma oposto é pedido."
   ],
   "ruleRandom": [
    "O modo aleatório sorteia os números de 1 a 11 numa ordem diferente a cada partida e nunca pede o mesmo duas vezes seguidas.",
    "Exemplo: 7 → 3 → 11 → 2 … Diga o número que aparece, como ele aparece.",
    "Os idiomas alternam como no modo normal — seu idioma e depois inglês — e a partida segue até o primeiro erro.",
    "O modo aleatório é liberado com o ELEVEN Pro (compra única)."
   ],
   "ruleHeadings": [
    "① Regra básica",
    "② A primeira rodada",
    "③ As três cores",
    "④ Ritmo e tempo limite",
    "⑤ Dicas (💡)",
    "⑥ Som e recomeço",
    "⑦ ELEVEN Pro e o modo decrescente",
    "⑧ Configurações de idioma",
    "⑨ 🎲 Modo aleatório"
   ],
   "ruleBasic": [
    "Conte de 1 a 11 em voz alta, em ordem.",
    "Alterne seu idioma nativo e o inglês num ritmo constante.",
    "Exemplo: 1 → 2 → 3 → 4 …",
    "Depois do 11, volta ao 1. Os idiomas continuam alternando.",
    "Cada rodada é julgada pela palavra inteira. Um número solto ou uma frase inteira pedem que você repita."
   ],
   "ruleBasicDown": [
    "Conte de 11 a 1 em voz alta, em ordem.",
    "Alterne seu idioma nativo e o inglês num ritmo constante.",
    "Exemplo: 11 → 10 → 9 → 8 …",
    "Depois do 1, volta ao 11. Os idiomas continuam alternando.",
    "Cada rodada é julgada pela palavra inteira. Um número solto ou uma frase inteira pedem que você repita."
   ],
   "ruleFirst": [
    "O primeiro número pode ser dito em qualquer um dos dois idiomas.",
    "A partir da segunda rodada, o idioma oposto é pedido."
   ],
   "ruleFirstDown": [
    "O primeiro número é o 11 e pode ser dito em qualquer um dos dois idiomas.",
    "A partir da segunda rodada, o idioma oposto é pedido."
   ],
   "ruleColours": [
    "A cor do número mostra em que idioma falar."
   ],
   "ruleTempo": [
    "O anel em volta do número termina a partida quando chega a zero.",
    "3 s: tranquilo (recomendado) / 2 s: rítmico (padrão) / 1.5 s: alta velocidade / 1 s: desafio máximo",
    "O anel continua correndo enquanto sua resposta é julgada."
   ],
   "ruleHints": [
    "O botão da lâmpada no topo liga ou desliga as dicas de leitura.",
    "Com as dicas desligadas, o anel mostra só o número colorido. Leia a cor e responda por reflexo."
   ],
   "ruleSound": [
    "O botão do alto-falante liga ou desliga os sons de acerto e erro.",
    "“Começar de novo”, acima de Começar, volta ao primeiro número a qualquer momento.",
    "“Continuar” dá outra chance ao número na tela, mesmo depois de perder.",
    "Os dois botões apenas preparam a rodada. A escuta começa em Começar."
   ],
   "rulePro": [
    "O modo decrescente conta 11 → 10 → … → 1 e recomeça em 11: 11 → 1 → 11, sem fim.",
    "Exemplo: 11 → 10 → 9 → 8 …",
    "Os idiomas alternam como no modo normal e continuam alternando depois de voltar ao 11.",
    "O jogo grátis é o modo normal (1 → 11 → 1) nos doze idiomas. O modo decrescente e o 🎲 modo aleatório (⑨) são liberados com o ELEVEN Pro (compra única)."
   ],
   "ruleLanguage": [
    "Em Configurações (a engrenagem) → idioma nativo você escolhe o idioma do jogo. Ele é usado na tela, nas dicas de leitura, nesta explicação e no julgamento.",
    "O jogo pede esse idioma e o inglês alternadamente: seu idioma → inglês → seu idioma…",
    "Trocar o idioma troca também a tela e esta explicação. Cada idioma fixa como seus números são lidos, e só a leitura mostrada na tela conta.",
    "Todos os idiomas são grátis: troque quando quiser em Configurações. O app começa no idioma do seu aparelho."
   ],
   "colourGuide": [
    {
     "role": "start",
     "text": "Início (primeiro número — qualquer um dos dois idiomas)"
    },
    {
     "role": "japanese",
     "text": "Fale em português"
    },
    {
     "role": "english",
     "text": "Fale em inglês"
    }
   ]
  },
  "traditionalChinese": {
   "language": "traditionalChinese",
   "soundOn": "開啟音效",
   "soundOff": "關閉音效",
   "hintsOn": "開啟提示",
   "hintsOff": "關閉提示",
   "hintStateOn": "提示已開啟",
   "hintStateOff": "提示已關閉",
   "rulesButton": "查看玩法",
   "tipTitle": "輕鬆反應的小訣竅",
   "tipBody": "輪到你、計時圈開始跑的時候，馬上把數字清楚說出來，麥克風最容易收到聲音。環境安靜一點更好。",
   "tipShort": "計時圈一跑，就清楚說出來",
   "vibrationLabel": "震動回饋",
   "shareButton": "分享",
   "resultFormat": "🎉 通過 {n} 題",
   "shareMessageFormat": "我在 ELEVEN GAME 通過了 {n} 題！模式：{m}／{l}",
   "shareHashtags": "#ELEVENGAME #十一遊戲",
   "nextNumber": "下一個數字",
   "instructionStart": "一開始用%@或英文都可以",
   "instructionFormat": "請用%@說",
   "timerLabel": "限時",
   "timerAccessibility": "每一回合的限時",
   "remainingFormat": "剩下 %.1f 秒",
   "secondsUnit": "秒",
   "relaxed": "輕鬆 · 推薦",
   "rhythmic": "有節奏 · 標準",
   "highSpeed": "高速",
   "maxChallenge": "極限挑戰",
   "captionSeparator": " · ",
   "preparing": "正在準備麥克風…",
   "processing": "正在確認你說的詞…",
   "listening": "正在聽…",
   "lastResult": "上一次的辨識結果",
   "heardWord": "辨識到的詞",
   "heardNumber": "辨識到的數字",
   "candidateLabel": "辨識候選：",
   "transcriptLabel": "語音轉文字：",
   "emptyValue": "—",
   "microphoneLevel": "麥克風音量",
   "startTitle": "開始",
   "stopTitle": "停止收音",
   "busyTitle": "處理中…",
   "restartTitle": "重新開始",
   "resumeTitle": "繼續",
   "restartAccessibility": "重新開始。回到第一個數字。",
   "resumeAccessibility": "繼續。再試一次目前的數字。",
   "settings": "設定",
   "modeLabel": "遊戲模式",
   "languageLabel": "母語",
   "up": "順數 1 → 11 → 1",
   "down": "倒數 11 → 1 → 11",
   "randomMode": "🎲 隨機 1–11",
   "done": "完成",
   "proSection": "ELEVEN Pro（一次買斷）",
   "proBadge": "PRO",
   "proUnlocked": "PRO 已解鎖",
   "proBenefit": "🔄 倒數模式（11 → 1）· 🎲 隨機模式 —— 兩個一起解鎖！",
   "proUnlock": "解鎖 ELEVEN Pro",
   "restore": "回復購買",
   "priceFallback": "NT$60",
   "privacyPolicy": "隱私權政策",
   "correctFormat": "正確！接下來是 {n}，請用{l}說。",
   "wrongFormat": "不對 — 你說了 {w}（正確是：{e}）",
   "uncertainGuide": "請再說一次。",
   "expiredFormat": "時間到 — 正確答案是 {e}。",
   "gameOver": "遊戲結束",
   "footerNotice": "時間結束，遊戲就結束。",
   "restartNotice": "關閉設定後會開始新的遊戲。",
   "proGateNotice": "一般模式（1 → 11 → 1）與全部 12 種語言免費。倒數模式與 🎲 隨機模式需用 ELEVEN Pro 解鎖。",
   "productLoadError": "無法取得商品資訊：{e}",
   "purchaseFailed": "購買沒有完成：{e}",
   "restoreFailed": "無法回復購買：{e}",
   "productNotReady": "商品資訊還在載入中。",
   "purchaseUnverified": "無法確認這筆購買。請稍後再試一次「回復購買」。",
   "colourStart": "開始（第一個數字。母語或英文都可以）",
   "colourNative": "請用母語說",
   "colourEnglish": "請用英文說",
   "ringCalm": "時間很充裕",
   "ringWarning": "時間不多了",
   "ringCritical": "時間快到了",
   "rulesTitle": "ELEVEN GAME 玩法",
   "rulesSubtitle": "從 1 數到 11 的出聲遊戲",
   "rulesSubtitleDown": "從 11 數到 1 的出聲遊戲",
   "rulesSubtitleRandom": "每題隨機出 1 到 11 的數字",
   "ruleBasicRandom": [
    "把畫面上出現的數字（1〜11）照著出聲說出來，不用照順序。",
    "「母語」和「英文」交替，跟著節奏說出來。",
    "例：7「七」→ 3「三」→ 11「十一」→ 2「二」…",
    "同一個數字不會連續出現兩次。任何數字之後，就說下一個出現的數字。",
    "判定以「完整的詞」為準。只說數字或整句話，都要重新說一次。"
   ],
   "ruleFirstRandom": [
    "第一個數字也是隨機出現，「一」或「one」都可以。",
    "從第二題開始，會自動要求你說剛剛那種語言的另一種語言。"
   ],
   "ruleRandom": [
    "隨機模式每一場都把 1 到 11 的數字打亂順序出題，而且同一個數字不會連續出現兩次。",
    "例：7「七」→ 3「三」→ 11「十一」→ 2「二」…照著出現的數字說。",
    "語言與一般模式一樣在母語與英文之間交替，直到失誤為止持續進行。",
    "隨機模式需用 ELEVEN Pro（一次買斷）解鎖。"
   ],
   "ruleHeadings": [
    "① 基本規則",
    "② 第一題",
    "③ 畫面的三種顏色",
    "④ 節奏與限時",
    "⑤ 提示功能（💡）",
    "⑥ 音效與重來",
    "⑦ ELEVEN Pro 與倒數模式",
    "⑧ 語言設定",
    "⑨ 🎲 隨機模式"
   ],
   "ruleBasic": [
    "從 1 到 11，按順序出聲數。",
    "「母語」和「英文」交替，跟著節奏說出來。",
    "例：1「一」→ 2「二」→ 3「三」→ 4「四」…",
    "11 之後再回到 1。語言一樣繼續交替。",
    "判定以「完整的詞」為準。只說數字或整句話，都要重新說一次。"
   ],
   "ruleBasicDown": [
    "從 11 到 1，按順序出聲數。",
    "「母語」和「英文」交替，跟著節奏說出來。",
    "例：11「十一」→ 10「十」→ 9「九」→ 8「八」…",
    "1 之後再回到 11。語言一樣繼續交替。",
    "判定以「完整的詞」為準。只說數字或整句話，都要重新說一次。"
   ],
   "ruleFirst": [
    "第一個數字說「一」也可以，說「one」也可以，從哪一個開始都行。",
    "從第二題開始，會自動要求你說剛剛那種語言的另一種語言。"
   ],
   "ruleFirstDown": [
    "第一個數字是 11，說「十一」或「eleven」都可以。",
    "從第二題開始，會自動要求你說剛剛那種語言的另一種語言。"
   ],
   "ruleColours": [
    "數字的顏色，會告訴你下一次要用哪一種語言說。"
   ],
   "ruleTempo": [
    "數字周圍的圓環歸零時，遊戲就結束。",
    "3 秒：輕鬆（推薦）／2 秒：有節奏（標準）／1.5 秒：高速／1 秒：極限挑戰",
    "從出聲到判定出來的這段時間，圓環也不會停。"
   ],
   "ruleHints": [
    "用標題列的燈泡按鈕，切換讀音提示的開／關。",
    "關掉提示後，圓環裡只剩下有顏色的數字。看著顏色反射作答的訓練。"
   ],
   "ruleSound": [
    "用喇叭按鈕切換答對音和答錯音的開／關。",
    "開始按鈕上方的「重新開始」，隨時都能回到第一題。",
    "「繼續」可以從目前的數字再試一次，遊戲結束後也能從那個數字接回來。",
    "這兩個按鈕都只是準備。收音要按「開始」才會開始。"
   ],
   "rulePro": [
    "倒數模式從 11 → 10 → … → 1 數，數到 1 之後再從 11 開始：11 → 1 → 11，無限循環。",
    "例：11 → 10 → 9 → 8 …",
    "語言與一般模式一樣在母語與英文之間交替，回到 11 之後也繼續交替。",
    "免費可玩一般模式（1 → 11 → 1）與全部 12 種語言。倒數模式與 🎲 隨機模式（⑨）需用 ELEVEN Pro（一次買斷）解鎖。"
   ],
   "ruleLanguage": [
    "在設定（齒輪）→「母語」選擇遊玩的語言。這個語言會用於畫面、讀音提示、這份說明與判定。",
    "遊戲會交替要求這個語言與英文：母語 → 英文 → 母語 …",
    "切換語言時，畫面與這份說明也會跟著切換。每種語言的數字讀音都是固定的，只有畫面上顯示的讀音才算正確。",
    "所有語言都免費，隨時可在設定裡自由切換。App 一開始會用裝置的語言。"
   ],
   "colourGuide": [
    {
     "role": "start",
     "text": "開始（第一個數字。母語或英文都可以）"
    },
    {
     "role": "japanese",
     "text": "請用母語說"
    },
    {
     "role": "english",
     "text": "請用英文說"
    }
   ]
  },
  "cantonese": {
   "language": "cantonese",
   "soundOn": "開音效",
   "soundOff": "關音效",
   "hintsOn": "開提示",
   "hintsOff": "關提示",
   "hintStateOn": "提示開咗",
   "hintStateOff": "提示關咗",
   "rulesButton": "睇吓點玩",
   "tipTitle": "易啲有反應嘅貼士",
   "tipBody": "輪到你、計時圈開始轉嘅時候，即刻清楚講出個數字，收音會最好。環境靜啲更加好。",
   "tipShort": "計時圈一轉，就清楚講",
   "vibrationLabel": "震動（觸感）",
   "shareButton": "分享",
   "resultFormat": "🎉 過咗 {n} 題",
   "shareMessageFormat": "我喺 ELEVEN GAME 過咗 {n} 題！模式：{m}／{l}",
   "shareHashtags": "#ELEVENGAME #十一遊戲",
   "nextNumber": "下一個數字",
   "instructionStart": "開頭用%@或者英文都得",
   "instructionFormat": "用%@講",
   "timerLabel": "限時",
   "timerAccessibility": "每回合嘅限時",
   "remainingFormat": "仲有 %.1f 秒",
   "secondsUnit": "秒",
   "relaxed": "輕鬆 · 推薦",
   "rhythmic": "有節奏 · 標準",
   "highSpeed": "高速",
   "maxChallenge": "極限挑戰",
   "captionSeparator": " · ",
   "preparing": "準備緊收音…",
   "processing": "確認緊你講咗嘅嘢…",
   "listening": "聽緊…",
   "lastResult": "上一次嘅辨識結果",
   "heardWord": "聽到嘅字",
   "heardNumber": "聽到嘅數字",
   "candidateLabel": "辨識候選：",
   "transcriptLabel": "語音轉文字：",
   "emptyValue": "—",
   "microphoneLevel": "收音音量",
   "startTitle": "開始",
   "stopTitle": "停止收音",
   "busyTitle": "處理緊…",
   "restartTitle": "由頭開始",
   "resumeTitle": "繼續",
   "restartAccessibility": "由頭開始。返去第一個數字。",
   "resumeAccessibility": "繼續。再試一次而家嘅數字。",
   "settings": "設定",
   "modeLabel": "遊戲模式",
   "languageLabel": "母語",
   "up": "順數 1 → 11 → 1",
   "down": "倒數 11 → 1 → 11",
   "randomMode": "🎲 隨機 1–11",
   "done": "搞掂",
   "proSection": "ELEVEN Pro（一次買斷）",
   "proBadge": "PRO",
   "proUnlocked": "PRO 已經解鎖",
   "proBenefit": "🔄 倒數模式（11 → 1）· 🎲 隨機模式 —— 一次過解鎖！",
   "proUnlock": "解鎖 ELEVEN Pro",
   "restore": "回復購買",
   "priceFallback": "HK$15",
   "privacyPolicy": "私隱政策",
   "correctFormat": "啱喇！跟住係 {n}，用{l}講。",
   "wrongFormat": "唔啱 — 你講咗 {w}（正確係：{e}）",
   "uncertainGuide": "再講一次。",
   "expiredFormat": "時間到 — 正確答案係 {e}。",
   "gameOver": "遊戲結束",
   "footerNotice": "時間用完，遊戲就完。",
   "restartNotice": "閂咗設定就會開一個新遊戲。",
   "proGateNotice": "普通模式（1 → 11 → 1）同全部 12 種語言免費。倒數模式同 🎲 隨機模式要用 ELEVEN Pro 解鎖。",
   "productLoadError": "攞唔到商品資料：{e}",
   "purchaseFailed": "買唔成功：{e}",
   "restoreFailed": "回復購買失敗：{e}",
   "productNotReady": "商品資料仲載入緊。",
   "purchaseUnverified": "確認唔到呢次購買。請遲少少再試「回復購買」。",
   "colourStart": "開始（第一個數字。母語或者英文都得）",
   "colourNative": "用母語講",
   "colourEnglish": "用英文講",
   "ringCalm": "時間好充裕",
   "ringWarning": "時間唔多",
   "ringCritical": "就快冇時間",
   "rulesTitle": "ELEVEN GAME 點樣玩",
   "rulesSubtitle": "由 1 數到 11 嘅出聲遊戲",
   "rulesSubtitleDown": "由 11 數到 1 嘅出聲遊戲",
   "rulesSubtitleRandom": "每題隨機出 1 到 11 嘅數字",
   "ruleBasicRandom": [
    "將畫面出現嘅數字（1〜11）照住出聲講出嚟，唔使跟次序。",
    "「母語」同「英文」輪住講，跟住節奏講出嚟。",
    "例：7「七」→ 3「三」→ 11「十一」→ 2「二」…",
    "同一個數字唔會連續出現兩次。任何數字之後，就講下一個出嘅數字。",
    "判定睇「完整嘅詞」。淨係講數字或者講成句，都要再講一次。"
   ],
   "ruleFirstRandom": [
    "第一個數字都係隨機出現，講「一」又得，講「one」又得。",
    "由第二題開始，會自動要你講啱啱語言嘅另一個語言。"
   ],
   "ruleRandom": [
    "隨機模式每一場都將 1 到 11 嘅數字攪亂次序出題，同一個數字唔會連續出兩次。",
    "例：7「七」→ 3「三」→ 11「十一」→ 2「二」…照住出嘅數字講。",
    "語言同普通模式一樣喺母語同英文之間交替，直到講錯為止繼續落去。",
    "隨機模式要用 ELEVEN Pro（一次買斷）解鎖。"
   ],
   "ruleHeadings": [
    "① 基本規則",
    "② 第一題",
    "③ 畫面三種顏色",
    "④ 節奏同限時",
    "⑤ 提示功能（💡）",
    "⑥ 音效同由頭嚟過",
    "⑦ ELEVEN Pro 同倒數模式",
    "⑧ 語言設定",
    "⑨ 🎲 隨機模式"
   ],
   "ruleBasic": [
    "由 1 數到 11，順住次序出聲數。",
    "「母語」同「英文」輪住講，跟住節奏講出嚟。",
    "例：1「一」→ 2「二」→ 3「三」→ 4「四」…",
    "11 之後又返去 1。語言一樣繼續輪住。",
    "判定睇「完整嘅詞」。淨係講數字或者講成句，都要再講一次。"
   ],
   "ruleBasicDown": [
    "由 11 數到 1，順住次序出聲數。",
    "「母語」同「英文」輪住講，跟住節奏講出嚟。",
    "例：11「十一」→ 10「十」→ 9「九」→ 8「八」…",
    "1 之後又返去 11。語言一樣繼續輪住。",
    "判定睇「完整嘅詞」。淨係講數字或者講成句，都要再講一次。"
   ],
   "ruleFirst": [
    "第一個數字講「一」又得，講「one」又得，邊個開始都冇問題。",
    "由第二題開始，會自動要你講啱啱語言嘅另一個語言。"
   ],
   "ruleFirstDown": [
    "第一個數字係 11，講「十一」或者「eleven」都得。",
    "由第二題開始，會自動要你講啱啱語言嘅另一個語言。"
   ],
   "ruleColours": [
    "數字嘅顏色會話你知，下一次用邊種語言講。"
   ],
   "ruleTempo": [
    "數字周圍嘅圓環去到零，遊戲就會完。",
    "3 秒：輕鬆（推薦）／2 秒：有節奏（標準）／1.5 秒：高速／1 秒：極限挑戰",
    "由講嘢到判定出嚟嘅時候，圓環都唔會停。"
   ],
   "ruleHints": [
    "用標題列嘅燈泡按鈕，開關讀音提示。",
    "關咗提示，圓環入面淨係得返有顏色嘅數字。睇顏色反射作答嘅訓練。"
   ],
   "ruleSound": [
    "用喇叭按鈕開關答啱同答錯嘅音效。",
    "開始按鈕上面嘅「由頭開始」，隨時都可以返去第一題。",
    "「繼續」可以由而家嘅數字再試一次，遊戲結束之後都由嗰個數字返嚟。",
    "兩個按鈕都只係準備。收音要按「開始」先會開始。"
   ],
   "rulePro": [
    "倒數模式由 11 → 10 → … → 1 數，數到 1 之後再由 11 開始：11 → 1 → 11，無限循環。",
    "例如：11 → 10 → 9 → 8 …",
    "語言同普通模式一樣喺母語同英文之間交替，返到 11 之後都繼續交替。",
    "免費玩到普通模式（1 → 11 → 1）同全部 12 種語言。倒數模式同 🎲 隨機模式（⑨）要用 ELEVEN Pro（一次買斷）解鎖。"
   ],
   "ruleLanguage": [
    "喺設定（齒輪）→「母語」揀玩嘅語言。呢個語言會用喺畫面、讀音提示、呢份說明同判定。",
    "遊戲會交替要求呢個語言同英文：母語 → 英文 → 母語 …",
    "轉語言嘅時候，畫面同呢份說明都會跟住轉。每種語言嘅數字讀音都係固定嘅，只有畫面顯示嘅讀音先算啱。",
    "所有語言都免費，隨時可以喺設定度自由轉。App 一開始會用部機嘅語言。"
   ],
   "colourGuide": [
    {
     "role": "start",
     "text": "開始（第一個數字。母語或者英文都得）"
    },
    {
     "role": "japanese",
     "text": "用母語講"
    },
    {
     "role": "english",
     "text": "用英文講"
    }
   ]
  },
  "simplifiedChinese": {
   "language": "simplifiedChinese",
   "soundOn": "开启音效",
   "soundOff": "关闭音效",
   "hintsOn": "开启提示",
   "hintsOff": "关闭提示",
   "hintStateOn": "提示已开启",
   "hintStateOff": "提示已关闭",
   "rulesButton": "查看玩法",
   "tipTitle": "轻松反应的小诀窍",
   "tipBody": "轮到你、计时圈开始跑的时候，马上把数字清楚说出来，麦克风最容易收到声音。环境安静一些更好。",
   "tipShort": "计时圈一跑，就清楚说出来",
   "vibrationLabel": "震动反馈",
   "shareButton": "分享",
   "resultFormat": "🎉 通过 {n} 题",
   "shareMessageFormat": "我在 ELEVEN GAME 通过了 {n} 题！模式：{m}／{l}",
   "shareHashtags": "#ELEVENGAME #十一游戏",
   "nextNumber": "下一个数字",
   "instructionStart": "开始时用%@或英语都可以",
   "instructionFormat": "请用%@说",
   "timerLabel": "限时",
   "timerAccessibility": "每一回合的限时",
   "remainingFormat": "还剩 %.1f 秒",
   "secondsUnit": "秒",
   "relaxed": "轻松 · 推荐",
   "rhythmic": "有节奏 · 标准",
   "highSpeed": "高速",
   "maxChallenge": "极限挑战",
   "captionSeparator": " · ",
   "preparing": "正在准备麦克风…",
   "processing": "正在确认你说的词…",
   "listening": "正在听…",
   "lastResult": "上一次的识别结果",
   "heardWord": "识别到的词",
   "heardNumber": "识别到的数字",
   "candidateLabel": "识别候选：",
   "transcriptLabel": "语音转文字：",
   "emptyValue": "—",
   "microphoneLevel": "麦克风音量",
   "startTitle": "开始",
   "stopTitle": "停止收音",
   "busyTitle": "处理中…",
   "restartTitle": "重新开始",
   "resumeTitle": "继续",
   "restartAccessibility": "重新开始。回到第一个数字。",
   "resumeAccessibility": "继续。再试一次当前的数字。",
   "settings": "设置",
   "modeLabel": "游戏模式",
   "languageLabel": "母语",
   "up": "顺数 1 → 11 → 1",
   "down": "倒数 11 → 1 → 11",
   "randomMode": "🎲 随机 1–11",
   "done": "完成",
   "proSection": "ELEVEN Pro（一次买断）",
   "proBadge": "PRO",
   "proUnlocked": "PRO 已解锁",
   "proBenefit": "🔄 倒数模式（11 → 1）· 🎲 随机模式 —— 两个一起解锁！",
   "proUnlock": "解锁 ELEVEN Pro",
   "restore": "恢复购买",
   "priceFallback": "S$2.98",
   "privacyPolicy": "隐私政策",
   "correctFormat": "正确！接下来是 {n}，请用{l}说。",
   "wrongFormat": "不对 — 你说的是 {w}（正确答案：{e}）",
   "uncertainGuide": "请再说一次。",
   "expiredFormat": "时间到 — 正确答案是 {e}。",
   "gameOver": "游戏结束",
   "footerNotice": "时间用完，游戏就结束。",
   "restartNotice": "关闭设置后会开始新游戏。",
   "proGateNotice": "普通模式（1 → 11 → 1）和全部 12 种语言免费。倒数模式与 🎲 随机模式需用 ELEVEN Pro 解锁。",
   "productLoadError": "无法获取商品信息：{e}",
   "purchaseFailed": "购买没有完成：{e}",
   "restoreFailed": "无法恢复购买：{e}",
   "productNotReady": "商品信息还在加载中。",
   "purchaseUnverified": "无法确认这笔购买。请稍后再试「恢复购买」。",
   "colourStart": "开始（第一个数字。母语或英语都可以）",
   "colourNative": "请用母语说",
   "colourEnglish": "请用英语说",
   "ringCalm": "时间很充裕",
   "ringWarning": "时间不多了",
   "ringCritical": "时间快到了",
   "rulesTitle": "ELEVEN GAME 玩法说明",
   "rulesSubtitle": "从 1 数到 11 的出声游戏",
   "rulesSubtitleDown": "从 11 数到 1 的出声游戏",
   "rulesSubtitleRandom": "每题随机出 1 到 11 的数字",
   "ruleBasicRandom": [
    "把屏幕上出现的数字（1〜11）照着出声说出来，不用按顺序。",
    "「母语」和「英语」交替，跟着节奏说出来。",
    "例：7「七」→ 3「三」→ 11「十一」→ 2「二」…",
    "同一个数字不会连续出现两次。任何数字之后，就说下一个出现的数字。",
    "判定以「完整的词」为准。只说数字或整句话，都要重新说一次。"
   ],
   "ruleFirstRandom": [
    "第一个数字也是随机出现，说「一」或「one」都可以。",
    "从第二题开始，会自动要求你说刚才那种语言的另一种语言。"
   ],
   "ruleRandom": [
    "随机模式每一局都把 1 到 11 的数字打乱顺序出题，而且同一个数字不会连续出现两次。",
    "例：7「七」→ 3「三」→ 11「十一」→ 2「二」…照着出现的数字说。",
    "语言和普通模式一样在母语与英语之间交替，直到出错为止一直继续。",
    "随机模式需用 ELEVEN Pro（一次买断）解锁。"
   ],
   "ruleHeadings": [
    "① 基本规则",
    "② 第一题",
    "③ 屏幕的三种颜色",
    "④ 节奏与限时",
    "⑤ 提示功能（💡）",
    "⑥ 音效与重来",
    "⑦ ELEVEN Pro 与倒数模式",
    "⑧ 语言设置",
    "⑨ 🎲 随机模式"
   ],
   "ruleBasic": [
    "从 1 到 11，按顺序出声数。",
    "「母语」和「英语」交替，跟着节奏说出来。",
    "例：1「一」→ 2「二」→ 3「三」→ 4「四」…",
    "11 之后回到 1。语言继续交替。",
    "判定以「完整的词」为准。只说数字或整句话，都要重新说一次。"
   ],
   "ruleBasicDown": [
    "从 11 到 1，按顺序出声数。",
    "「母语」和「英语」交替，跟着节奏说出来。",
    "例：11「十一」→ 10「十」→ 9「九」→ 8「八」…",
    "1 之后回到 11。语言继续交替。",
    "判定以「完整的词」为准。只说数字或整句话，都要重新说一次。"
   ],
   "ruleFirst": [
    "第一个数字说「一」也可以，说「one」也可以，从哪里开始都行。",
    "从第二题开始，会自动要求你说刚才那种语言的另一种语言。"
   ],
   "ruleFirstDown": [
    "第一个数字是 11，说「十一」或「eleven」都可以。",
    "从第二题开始，会自动要求你说刚才那种语言的另一种语言。"
   ],
   "ruleColours": [
    "数字的颜色会告诉你，下一次要用哪一种语言说。"
   ],
   "ruleTempo": [
    "数字周围的圆环归零时，游戏就结束。",
    "3 秒：轻松（推荐）／2 秒：有节奏（标准）／1.5 秒：高速／1 秒：极限挑战",
    "从出声到判定出来的这段时间，圆环也不会停。"
   ],
   "ruleHints": [
    "用标题栏的灯泡按钮，切换读音提示的开／关。",
    "关掉提示后，圆环里只剩下有颜色的数字。看着颜色反射作答的训练。"
   ],
   "ruleSound": [
    "用喇叭按钮切换答对音和答错音的开／关。",
    "开始按钮上方的「重新开始」，随时都能回到第一题。",
    "「继续」可以从当前的数字再试一次，游戏结束后也能从那个数字接回来。",
    "这两个按钮只是准备。收音要按「开始」才会开始。"
   ],
   "rulePro": [
    "倒数模式从 11 → 10 → … → 1 数，数到 1 之后再从 11 开始：11 → 1 → 11，无限循环。",
    "例：11 → 10 → 9 → 8 …",
    "语言和普通模式一样在母语与英文之间交替，回到 11 之后也继续交替。",
    "免费可玩普通模式（1 → 11 → 1）和全部 12 种语言。倒数模式与 🎲 随机模式（⑨）需用 ELEVEN Pro（一次买断）解锁。"
   ],
   "ruleLanguage": [
    "在设置（齿轮）→「母语」选择游玩的语言。这个语言会用于画面、读音提示、这份说明与判定。",
    "游戏会交替要求这个语言与英文：母语 → 英文 → 母语 …",
    "切换语言时，画面与这份说明也会跟着切换。每种语言的数字读音都是固定的，只有画面上显示的读音才算正确。",
    "所有语言都免费，随时可以在设置里自由切换。App 一开始会使用设备的语言。"
   ],
   "colourGuide": [
    {
     "role": "start",
     "text": "开始（第一个数字。母语或英语都可以）"
    },
    {
     "role": "japanese",
     "text": "请用母语说"
    },
    {
     "role": "english",
     "text": "请用英语说"
    }
   ]
  }
 },
 "entries": [
  {
   "value": 1,
   "language": "japanese",
   "forms": [
    "いち",
    "イチ"
   ],
   "display": "いち"
  },
  {
   "value": 1,
   "language": "english",
   "forms": [
    "one",
    "ワン",
    "わん"
   ],
   "display": "ワン"
  },
  {
   "value": 2,
   "language": "japanese",
   "forms": [
    "に",
    "ニ",
    "ニー"
   ],
   "display": "に"
  },
  {
   "value": 2,
   "language": "english",
   "forms": [
    "two",
    "トゥー",
    "とぅー",
    "ツー",
    "つー"
   ],
   "display": "ツー"
  },
  {
   "value": 3,
   "language": "japanese",
   "forms": [
    "さん",
    "サン"
   ],
   "display": "さん"
  },
  {
   "value": 3,
   "language": "english",
   "forms": [
    "three",
    "スリー",
    "すりー"
   ],
   "display": "スリー"
  },
  {
   "value": 4,
   "language": "japanese",
   "forms": [
    "よん",
    "ヨン"
   ],
   "display": "よん"
  },
  {
   "value": 4,
   "language": "english",
   "forms": [
    "four",
    "フォー",
    "ふぉー"
   ],
   "display": "フォー"
  },
  {
   "value": 5,
   "language": "japanese",
   "forms": [
    "ご",
    "ゴ"
   ],
   "display": "ご"
  },
  {
   "value": 5,
   "language": "english",
   "forms": [
    "five",
    "ファイブ",
    "ふぁいぶ"
   ],
   "display": "ファイブ"
  },
  {
   "value": 6,
   "language": "japanese",
   "forms": [
    "ろく",
    "ロク"
   ],
   "display": "ろく"
  },
  {
   "value": 6,
   "language": "english",
   "forms": [
    "six",
    "シックス",
    "しっくす"
   ],
   "display": "シックス"
  },
  {
   "value": 7,
   "language": "japanese",
   "forms": [
    "なな",
    "ナナ"
   ],
   "display": "なな"
  },
  {
   "value": 7,
   "language": "english",
   "forms": [
    "seven",
    "セブン",
    "せぶん"
   ],
   "display": "セブン"
  },
  {
   "value": 8,
   "language": "japanese",
   "forms": [
    "はち",
    "ハチ"
   ],
   "display": "はち"
  },
  {
   "value": 8,
   "language": "english",
   "forms": [
    "eight",
    "エイト",
    "えいと"
   ],
   "display": "エイト"
  },
  {
   "value": 9,
   "language": "japanese",
   "forms": [
    "きゅう",
    "く",
    "キュウ",
    "ク"
   ],
   "display": "きゅう / く"
  },
  {
   "value": 9,
   "language": "english",
   "forms": [
    "nine",
    "ナイン",
    "ないん"
   ],
   "display": "ナイン"
  },
  {
   "value": 10,
   "language": "japanese",
   "forms": [
    "じゅう",
    "ジュウ"
   ],
   "display": "じゅう"
  },
  {
   "value": 10,
   "language": "english",
   "forms": [
    "ten",
    "テン",
    "てん",
    "点",
    "店"
   ],
   "display": "テン"
  },
  {
   "value": 11,
   "language": "japanese",
   "forms": [
    "じゅういち",
    "ジュウイチ"
   ],
   "display": "じゅういち"
  },
  {
   "value": 11,
   "language": "english",
   "forms": [
    "eleven",
    "イレブン",
    "いれぶん"
   ],
   "display": "イレブン"
  },
  {
   "value": 1,
   "language": "korean",
   "forms": [
    "일",
    "하나"
   ],
   "display": "일"
  },
  {
   "value": 2,
   "language": "korean",
   "forms": [
    "이",
    "둘"
   ],
   "display": "이"
  },
  {
   "value": 3,
   "language": "korean",
   "forms": [
    "삼",
    "셋"
   ],
   "display": "삼"
  },
  {
   "value": 4,
   "language": "korean",
   "forms": [
    "사",
    "넷"
   ],
   "display": "사"
  },
  {
   "value": 5,
   "language": "korean",
   "forms": [
    "오",
    "다섯"
   ],
   "display": "오"
  },
  {
   "value": 6,
   "language": "korean",
   "forms": [
    "육",
    "여섯"
   ],
   "display": "육"
  },
  {
   "value": 7,
   "language": "korean",
   "forms": [
    "칠",
    "일곱"
   ],
   "display": "칠"
  },
  {
   "value": 8,
   "language": "korean",
   "forms": [
    "팔",
    "여덟"
   ],
   "display": "팔"
  },
  {
   "value": 9,
   "language": "korean",
   "forms": [
    "구",
    "아홉"
   ],
   "display": "구"
  },
  {
   "value": 10,
   "language": "korean",
   "forms": [
    "십",
    "열"
   ],
   "display": "십"
  },
  {
   "value": 11,
   "language": "korean",
   "forms": [
    "십일",
    "열하나"
   ],
   "display": "십일"
  },
  {
   "value": 1,
   "language": "spanish",
   "forms": [
    "uno",
    "una"
   ],
   "display": "uno"
  },
  {
   "value": 2,
   "language": "spanish",
   "forms": [
    "dos"
   ],
   "display": "dos"
  },
  {
   "value": 3,
   "language": "spanish",
   "forms": [
    "tres"
   ],
   "display": "tres"
  },
  {
   "value": 4,
   "language": "spanish",
   "forms": [
    "cuatro"
   ],
   "display": "cuatro"
  },
  {
   "value": 5,
   "language": "spanish",
   "forms": [
    "cinco"
   ],
   "display": "cinco"
  },
  {
   "value": 6,
   "language": "spanish",
   "forms": [
    "seis"
   ],
   "display": "seis"
  },
  {
   "value": 7,
   "language": "spanish",
   "forms": [
    "siete"
   ],
   "display": "siete"
  },
  {
   "value": 8,
   "language": "spanish",
   "forms": [
    "ocho"
   ],
   "display": "ocho"
  },
  {
   "value": 9,
   "language": "spanish",
   "forms": [
    "nueve"
   ],
   "display": "nueve"
  },
  {
   "value": 10,
   "language": "spanish",
   "forms": [
    "diez"
   ],
   "display": "diez"
  },
  {
   "value": 11,
   "language": "spanish",
   "forms": [
    "once"
   ],
   "display": "once"
  },
  {
   "value": 1,
   "language": "thai",
   "forms": [
    "หนึ่ง"
   ],
   "display": "หนึ่ง"
  },
  {
   "value": 2,
   "language": "thai",
   "forms": [
    "สอง"
   ],
   "display": "สอง"
  },
  {
   "value": 3,
   "language": "thai",
   "forms": [
    "สาม"
   ],
   "display": "สาม"
  },
  {
   "value": 4,
   "language": "thai",
   "forms": [
    "สี่"
   ],
   "display": "สี่"
  },
  {
   "value": 5,
   "language": "thai",
   "forms": [
    "ห้า"
   ],
   "display": "ห้า"
  },
  {
   "value": 6,
   "language": "thai",
   "forms": [
    "หก"
   ],
   "display": "หก"
  },
  {
   "value": 7,
   "language": "thai",
   "forms": [
    "เจ็ด"
   ],
   "display": "เจ็ด"
  },
  {
   "value": 8,
   "language": "thai",
   "forms": [
    "แปด"
   ],
   "display": "แปด"
  },
  {
   "value": 9,
   "language": "thai",
   "forms": [
    "เก้า"
   ],
   "display": "เก้า"
  },
  {
   "value": 10,
   "language": "thai",
   "forms": [
    "สิบ"
   ],
   "display": "สิบ"
  },
  {
   "value": 11,
   "language": "thai",
   "forms": [
    "สิบเอ็ด"
   ],
   "display": "สิบเอ็ด"
  },
  {
   "value": 1,
   "language": "french",
   "forms": [
    "un"
   ],
   "display": "un"
  },
  {
   "value": 2,
   "language": "french",
   "forms": [
    "deux"
   ],
   "display": "deux"
  },
  {
   "value": 3,
   "language": "french",
   "forms": [
    "trois"
   ],
   "display": "trois"
  },
  {
   "value": 4,
   "language": "french",
   "forms": [
    "quatre"
   ],
   "display": "quatre"
  },
  {
   "value": 5,
   "language": "french",
   "forms": [
    "cinq"
   ],
   "display": "cinq"
  },
  {
   "value": 6,
   "language": "french",
   "forms": [
    "six"
   ],
   "display": "six"
  },
  {
   "value": 7,
   "language": "french",
   "forms": [
    "sept"
   ],
   "display": "sept"
  },
  {
   "value": 8,
   "language": "french",
   "forms": [
    "huit"
   ],
   "display": "huit"
  },
  {
   "value": 9,
   "language": "french",
   "forms": [
    "neuf"
   ],
   "display": "neuf"
  },
  {
   "value": 10,
   "language": "french",
   "forms": [
    "dix"
   ],
   "display": "dix"
  },
  {
   "value": 11,
   "language": "french",
   "forms": [
    "onze"
   ],
   "display": "onze"
  },
  {
   "value": 1,
   "language": "german",
   "forms": [
    "eins"
   ],
   "display": "eins"
  },
  {
   "value": 2,
   "language": "german",
   "forms": [
    "zwei"
   ],
   "display": "zwei"
  },
  {
   "value": 3,
   "language": "german",
   "forms": [
    "drei"
   ],
   "display": "drei"
  },
  {
   "value": 4,
   "language": "german",
   "forms": [
    "vier"
   ],
   "display": "vier"
  },
  {
   "value": 5,
   "language": "german",
   "forms": [
    "fünf"
   ],
   "display": "fünf"
  },
  {
   "value": 6,
   "language": "german",
   "forms": [
    "sechs"
   ],
   "display": "sechs"
  },
  {
   "value": 7,
   "language": "german",
   "forms": [
    "sieben"
   ],
   "display": "sieben"
  },
  {
   "value": 8,
   "language": "german",
   "forms": [
    "acht"
   ],
   "display": "acht"
  },
  {
   "value": 9,
   "language": "german",
   "forms": [
    "neun"
   ],
   "display": "neun"
  },
  {
   "value": 10,
   "language": "german",
   "forms": [
    "zehn"
   ],
   "display": "zehn"
  },
  {
   "value": 11,
   "language": "german",
   "forms": [
    "elf"
   ],
   "display": "elf"
  },
  {
   "value": 1,
   "language": "hindi",
   "forms": [
    "एक"
   ],
   "display": "एक"
  },
  {
   "value": 2,
   "language": "hindi",
   "forms": [
    "दो"
   ],
   "display": "दो"
  },
  {
   "value": 3,
   "language": "hindi",
   "forms": [
    "तीन"
   ],
   "display": "तीन"
  },
  {
   "value": 4,
   "language": "hindi",
   "forms": [
    "चार"
   ],
   "display": "चार"
  },
  {
   "value": 5,
   "language": "hindi",
   "forms": [
    "पाँच",
    "पांच"
   ],
   "display": "पाँच"
  },
  {
   "value": 6,
   "language": "hindi",
   "forms": [
    "छह",
    "छः"
   ],
   "display": "छह"
  },
  {
   "value": 7,
   "language": "hindi",
   "forms": [
    "सात"
   ],
   "display": "सात"
  },
  {
   "value": 8,
   "language": "hindi",
   "forms": [
    "आठ"
   ],
   "display": "आठ"
  },
  {
   "value": 9,
   "language": "hindi",
   "forms": [
    "नौ"
   ],
   "display": "नौ"
  },
  {
   "value": 10,
   "language": "hindi",
   "forms": [
    "दस"
   ],
   "display": "दस"
  },
  {
   "value": 11,
   "language": "hindi",
   "forms": [
    "ग्यारह"
   ],
   "display": "ग्यारह"
  },
  {
   "value": 1,
   "language": "portuguese",
   "forms": [
    "um",
    "uma"
   ],
   "display": "um"
  },
  {
   "value": 2,
   "language": "portuguese",
   "forms": [
    "dois",
    "duas"
   ],
   "display": "dois"
  },
  {
   "value": 3,
   "language": "portuguese",
   "forms": [
    "três"
   ],
   "display": "três"
  },
  {
   "value": 4,
   "language": "portuguese",
   "forms": [
    "quatro"
   ],
   "display": "quatro"
  },
  {
   "value": 5,
   "language": "portuguese",
   "forms": [
    "cinco"
   ],
   "display": "cinco"
  },
  {
   "value": 6,
   "language": "portuguese",
   "forms": [
    "seis"
   ],
   "display": "seis"
  },
  {
   "value": 7,
   "language": "portuguese",
   "forms": [
    "sete"
   ],
   "display": "sete"
  },
  {
   "value": 8,
   "language": "portuguese",
   "forms": [
    "oito"
   ],
   "display": "oito"
  },
  {
   "value": 9,
   "language": "portuguese",
   "forms": [
    "nove"
   ],
   "display": "nove"
  },
  {
   "value": 10,
   "language": "portuguese",
   "forms": [
    "dez"
   ],
   "display": "dez"
  },
  {
   "value": 11,
   "language": "portuguese",
   "forms": [
    "onze"
   ],
   "display": "onze"
  },
  {
   "value": 1,
   "language": "traditionalChinese",
   "forms": [
    "一"
   ],
   "display": "一"
  },
  {
   "value": 2,
   "language": "traditionalChinese",
   "forms": [
    "二",
    "兩",
    "两"
   ],
   "display": "二"
  },
  {
   "value": 3,
   "language": "traditionalChinese",
   "forms": [
    "三"
   ],
   "display": "三"
  },
  {
   "value": 4,
   "language": "traditionalChinese",
   "forms": [
    "四"
   ],
   "display": "四"
  },
  {
   "value": 5,
   "language": "traditionalChinese",
   "forms": [
    "五"
   ],
   "display": "五"
  },
  {
   "value": 6,
   "language": "traditionalChinese",
   "forms": [
    "六"
   ],
   "display": "六"
  },
  {
   "value": 7,
   "language": "traditionalChinese",
   "forms": [
    "七"
   ],
   "display": "七"
  },
  {
   "value": 8,
   "language": "traditionalChinese",
   "forms": [
    "八"
   ],
   "display": "八"
  },
  {
   "value": 9,
   "language": "traditionalChinese",
   "forms": [
    "九"
   ],
   "display": "九"
  },
  {
   "value": 10,
   "language": "traditionalChinese",
   "forms": [
    "十"
   ],
   "display": "十"
  },
  {
   "value": 11,
   "language": "traditionalChinese",
   "forms": [
    "十一"
   ],
   "display": "十一"
  },
  {
   "value": 1,
   "language": "cantonese",
   "forms": [
    "一"
   ],
   "display": "一"
  },
  {
   "value": 2,
   "language": "cantonese",
   "forms": [
    "二",
    "兩",
    "两"
   ],
   "display": "二"
  },
  {
   "value": 3,
   "language": "cantonese",
   "forms": [
    "三"
   ],
   "display": "三"
  },
  {
   "value": 4,
   "language": "cantonese",
   "forms": [
    "四"
   ],
   "display": "四"
  },
  {
   "value": 5,
   "language": "cantonese",
   "forms": [
    "五"
   ],
   "display": "五"
  },
  {
   "value": 6,
   "language": "cantonese",
   "forms": [
    "六"
   ],
   "display": "六"
  },
  {
   "value": 7,
   "language": "cantonese",
   "forms": [
    "七"
   ],
   "display": "七"
  },
  {
   "value": 8,
   "language": "cantonese",
   "forms": [
    "八"
   ],
   "display": "八"
  },
  {
   "value": 9,
   "language": "cantonese",
   "forms": [
    "九"
   ],
   "display": "九"
  },
  {
   "value": 10,
   "language": "cantonese",
   "forms": [
    "十"
   ],
   "display": "十"
  },
  {
   "value": 11,
   "language": "cantonese",
   "forms": [
    "十一"
   ],
   "display": "十一"
  },
  {
   "value": 1,
   "language": "simplifiedChinese",
   "forms": [
    "一"
   ],
   "display": "一"
  },
  {
   "value": 2,
   "language": "simplifiedChinese",
   "forms": [
    "二",
    "两"
   ],
   "display": "二"
  },
  {
   "value": 3,
   "language": "simplifiedChinese",
   "forms": [
    "三"
   ],
   "display": "三"
  },
  {
   "value": 4,
   "language": "simplifiedChinese",
   "forms": [
    "四"
   ],
   "display": "四"
  },
  {
   "value": 5,
   "language": "simplifiedChinese",
   "forms": [
    "五"
   ],
   "display": "五"
  },
  {
   "value": 6,
   "language": "simplifiedChinese",
   "forms": [
    "六"
   ],
   "display": "六"
  },
  {
   "value": 7,
   "language": "simplifiedChinese",
   "forms": [
    "七"
   ],
   "display": "七"
  },
  {
   "value": 8,
   "language": "simplifiedChinese",
   "forms": [
    "八"
   ],
   "display": "八"
  },
  {
   "value": 9,
   "language": "simplifiedChinese",
   "forms": [
    "九"
   ],
   "display": "九"
  },
  {
   "value": 10,
   "language": "simplifiedChinese",
   "forms": [
    "十"
   ],
   "display": "十"
  },
  {
   "value": 11,
   "language": "simplifiedChinese",
   "forms": [
    "十一"
   ],
   "display": "十一"
  }
 ]
};
