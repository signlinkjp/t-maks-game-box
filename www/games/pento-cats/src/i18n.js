/**
 * 12 languages.  The main catalogue lives in locales.js (117 keys); this file
 * adds the keys the cat version introduces and exposes one translate().
 */
import { LANGUAGES, LANGUAGE_NAMES, LANGUAGE_TAGS, LOCALES, FALLBACK } from './locales.js';

export { LANGUAGES, LANGUAGE_NAMES, LANGUAGE_TAGS };

/* key | ja | en | zh-Hans | zh-Hant | ko | es | pt | fr | de | it | th | id */
const EXTRA_ROWS = `
playTitle|あそぶ|Play|开始游戏|開始遊戲|플레이|Jugar|Jogar|Jouer|Spielen|Gioca|เล่น|Main
catBook|猫図鑑|Cat Book|猫咪图鉴|貓咪圖鑑|고양이 도감|Guía felina|Guia felino|Encyclopédie féline|Katzenbuch|Guida felina|สารานุกรมแมว|Ensiklopedia kucing
collection|コレクション|Collection|收藏|收藏|컬렉션|Colección|Coleção|Collection|Sammlung|Collezione|คอลเลกชัน|Koleksi
catPark|ねこパーク|Cat Park|猫咪公园|貓咪公園|고양이 공원|Parque felino|Parque felino|Parc à chats|Katzenpark|Parco felino|สวนแมว|Taman kucing
pentomino|ペントミノ|Pentomino|五格骨牌|五格骨牌|펜토미노|Pentominós|Pentaminós|Pentaminos|Pentomino|Pentamini|เพนโตมิโน|Pentomino
dailyPuzzle|日替わり|Daily|每日挑战|每日挑戰|오늘의 퍼즐|Reto diario|Desafio diário|Défi du jour|Tagesrätsel|Sfida del giorno|ปริศนาประจำวัน|Teka-teki harian
quiz|クイズ|Quiz|问答|問答|퀴즈|Preguntas|Quiz|Quiz|Quiz|Quiz|แบบทดสอบ|Kuis
settingsTitle|設定|Settings|设置|設定|설정|Ajustes|Configurações|Réglages|Einstellungen|Impostazioni|การตั้งค่า|Pengaturan
poseSit|おすわり|Sit|坐下|坐下|앉기|Sentado|Sentado|Assis|Sitzen|Seduto|นั่ง|Duduk
poseStand|立ち|Stand|站立|站立|서기|De pie|Em pé|Debout|Stehen|In piedi|ยืน|Berdiri
poseLoaf|伏せ|Loaf|趴卧|趴臥|엎드리기|Tumbado|Deitado|Couché|Liegen|Sdraiato|หมอบ|Berbaring
poseWalk|歩き|Walk|行走|行走|걷기|Caminar|Caminhar|Marche|Gehen|Cammina|เดิน|Berjalan
poseStretch|伸び|Stretch|伸懒腰|伸懶腰|기지개|Estirarse|Espreguiçar|Étirement|Strecken|Stretching|ยืดตัว|Mulur
free|無料|Free|免费|免費|무료|Gratis|Grátis|Gratuit|Gratis|Gratis|ฟรี|Gratis
proBadge|PRO|PRO|PRO|PRO|PRO|PRO|PRO|PRO|PRO|PRO|PRO|PRO
chooseCat|猫を選ぼう|Choose a cat|选择猫咪|選擇貓咪|고양이 선택|Elige un gato|Escolha um gato|Choisis un chat|Wähle eine Katze|Scegli un gatto|เลือกแมว|Pilih kucing
choosePose|ポーズを選ぼう|Choose a pose|选择姿势|選擇姿勢|자세 선택|Elige una pose|Escolha uma pose|Choisis une pose|Wähle eine Pose|Scegli una posa|เลือกท่า|Pilih pose
piecesCount|ピース|pieces|块|塊|조각|piezas|peças|pièces|Teile|pezzi|ชิ้น|keping
clearedMark|クリア済み|Cleared|已通关|已通關|완료|Completado|Concluído|Terminé|Geschafft|Completato|ผ่านแล้ว|Selesai
startPuzzle|パズルをはじめる|Start puzzle|开始拼图|開始拼圖|퍼즐 시작|Empezar puzle|Começar quebra-cabeça|Commencer|Puzzle starten|Inizia|เริ่มปริศนา|Mulai
catParkDesc|EXPERTの猫が公園で遊びます|Cats you clear on EXPERT play here|通关EXPERT的猫在公园玩|通關EXPERT的貓在公園玩|EXPERT를 클리어한 고양이가 놀아요|Gatos con EXPERT completado|Gatos com EXPERT completo|Chats finis en EXPERT|Katzen mit EXPERT|Gatti con EXPERT|แมวที่ผ่าน EXPERT|Kucing dengan EXPERT
parkEmpty|EXPERT（12ピース）をクリアすると、その猫が遊びに来ます|Clear EXPERT (12 pieces) and that cat comes here|通关EXPERT（12块）后猫咪会来玩|通關EXPERT（12塊）後貓咪會來玩|EXPERT(12조각)를 클리어하면 고양이가 와요|Completa EXPERT (12 piezas) y el gato vendrá|Complete EXPERT (12 peças) e o gato vem|Termine EXPERT (12 pièces) et le chat arrive|Löse EXPERT (12 Teile), dann kommt die Katze|Completa EXPERT (12 pezzi) e il gatto arriva|ผ่าน EXPERT (12 ชิ้น) แล้วแมวจะมา|Selesaikan EXPERT (12 keping) dan kucing datang
parkUnlock|パーク解放|Park unlock|解锁公园|解鎖公園|공원 해제|Desbloquea el parque|Libera o parque|Débloque le parc|Park frei|Sblocca il parco|ปลดล็อกสวน|Buka taman
parkExpertNote|EXPERT（12ピース）をクリアすると、その猫がねこパークに来ます。EASY〜HARDのクリアは図鑑とコレクションに残ります。|Clear EXPERT (12 pieces) and that cat joins the Cat Park. EASY to HARD clears still count for the book and the collection.|通关EXPERT（12块）后，这只猫会来到猫咪公园。EASY〜HARD的通关仍会记入图鉴和收藏。|通關EXPERT（12塊）後，這隻貓會來到貓咪公園。EASY〜HARD的通關仍會記入圖鑑和收藏。|EXPERT(12조각)를 클리어하면 그 고양이가 고양이 공원에 옵니다. EASY~HARD 클리어도 도감과 컬렉션에 남습니다.|Completa EXPERT (12 piezas) y ese gato llega al Parque felino. Los niveles EASY a HARD siguen contando para la guía y la colección.|Complete EXPERT (12 peças) e esse gato chega ao Parque felino. EASY a HARD continuam valendo para o guia e a coleção.|Termine EXPERT (12 pièces) et ce chat rejoint le Parc à chats. Les niveaux EASY à HARD comptent toujours pour le livre et la collection.|Löse EXPERT (12 Teile) und die Katze kommt in den Katzenpark. EASY bis HARD zählen weiter für Buch und Sammlung.|Completa EXPERT (12 pezzi) e quel gatto entra nel Parco felino. I livelli da EASY a HARD contano comunque per il libro e la collezione.|ผ่าน EXPERT (12 ชิ้น) แล้วแมวตัวนั้นจะมาอยู่ในสวนแมว ระดับ EASY ถึง HARD ยังนับในสารานุกรมและคอลเลกชัน|Selesaikan EXPERT (12 keping) dan kucing itu datang ke Taman kucing. Level EASY sampai HARD tetap dihitung untuk buku dan koleksi.
parkJoined|ねこパークに来ました！|Now in your Cat Park!|来到猫咪公园了！|來到貓咪公園了！|고양이 공원에 왔어요!|¡Ya está en el Parque felino!|Chegou ao Parque felino!|Il arrive au Parc à chats !|Jetzt im Katzenpark!|È arrivato nel Parco felino!|มาอยู่ในสวนแมวแล้ว!|Sekarang di Taman kucing!
rule7|段階は EASY 4 / NORMAL 7 / HARD 10 / EXPERT 12 / MASTER 15 ピース。EXPERT をクリアすると、その猫がねこパークに来ます。|Levels run EASY 4 / NORMAL 7 / HARD 10 / EXPERT 12 / MASTER 15 pieces. Clearing EXPERT brings that cat into the Cat Park.|难度为 EASY 4 / NORMAL 7 / HARD 10 / EXPERT 12 / MASTER 15 块。通关 EXPERT 后，这只猫会来到猫咪公园。|難度為 EASY 4 / NORMAL 7 / HARD 10 / EXPERT 12 / MASTER 15 塊。通關 EXPERT 後，這隻貓會來到貓咪公園。|난이도는 EASY 4 / NORMAL 7 / HARD 10 / EXPERT 12 / MASTER 15조각입니다. EXPERT를 클리어하면 그 고양이가 고양이 공원에 옵니다.|Los niveles son EASY 4 / NORMAL 7 / HARD 10 / EXPERT 12 / MASTER 15 piezas. Al completar EXPERT, ese gato llega al Parque felino.|Os níveis são EASY 4 / NORMAL 7 / HARD 10 / EXPERT 12 / MASTER 15 peças. Ao completar EXPERT, esse gato chega ao Parque felino.|Les niveaux vont de EASY 4 / NORMAL 7 / HARD 10 / EXPERT 12 à MASTER 15 pièces. Terminer EXPERT fait venir ce chat au Parc à chats.|Die Stufen sind EASY 4 / NORMAL 7 / HARD 10 / EXPERT 12 / MASTER 15 Teile. Wer EXPERT löst, holt die Katze in den Katzenpark.|I livelli sono EASY 4 / NORMAL 7 / HARD 10 / EXPERT 12 / MASTER 15 pezzi. Completare EXPERT porta quel gatto nel Parco felino.|ระดับคือ EASY 4 / NORMAL 7 / HARD 10 / EXPERT 12 / MASTER 15 ชิ้น เมื่อผ่าน EXPERT แมวตัวนั้นจะมาอยู่ในสวนแมว|Levelnya EASY 4 / NORMAL 7 / HARD 10 / EXPERT 12 / MASTER 15 keping. Menyelesaikan EXPERT membuat kucing itu datang ke Taman kucing.
chooseParkCats|公園に出す猫を選ぶ|Choose cats for the park|选择要放出的猫|選擇要放出的貓|공원에 보낼 고양이|Elige gatos para el parque|Escolha gatos para o parque|Choisis les chats du parc|Katzen für den Park wählen|Scegli i gatti per il parco|เลือกแมวลงสวน|Pilih kucing untuk taman
tapCatHint|猫をタップすると鳴いたり跳ねたりします|Tap a cat to make it meow and jump|点猫咪会让它叫或跳|點貓咪會讓牠叫或跳|고양이를 누르면 울거나 점프해요|Toca un gato para que maúlle y salte|Toque num gato para miar e pular|Touche un chat pour le faire miauler|Tippe eine Katze an|Tocca un gatto per farlo miagolare|แตะแมวให้ร้องหรือกระโดด|Ketuk kucing agar mengeong
meow|にゃー|Meow|喵|喵|야옹|Miau|Miau|Miaou|Miau|Miao|เมี้ยว|Meong
bookProgress|図鑑|Book|图鉴|圖鑑|도감|Guía|Guia|Encyclopédie|Buch|Guida|สารานุกรม|Buku
discovered|発見|Discovered|已发现|已發現|발견|Descubierto|Descoberto|Découvert|Entdeckt|Scoperto|ค้นพบ|Ditemukan
undiscovered|未発見|Undiscovered|未发现|未發現|미발견|Sin descubrir|Não descoberto|Inconnu|Unentdeckt|Sconosciuto|ยังไม่พบ|Belum ditemukan
origin|原産国・地域|Origin|原产地|原產地|원산지|Origen|Origem|Origine|Herkunft|Origine|ถิ่นกำเนิด|Asal
fact|豆知識|Did you know?|小知识|小知識|상식|Sabías que|Você sabia|Le saviez-vous|Wusstest du|Lo sapevi|รู้ไหม|Tahukah
posesOwned|獲得ポーズ|Poses collected|已获姿势|已獲姿勢|모은 자세|Poses obtenidas|Poses coletadas|Poses obtenues|Posen|Pose raccolte|ท่าที่ได้|Pose didapat
playThisCat|この猫であそぶ|Play this cat|和这只猫玩|和這隻貓玩|이 고양이로 플레이|Jugar con este gato|Jogar com este gato|Jouer ce chat|Mit dieser Katze spielen|Gioca con questo gatto|เล่นกับแมวนี้|Main dengan kucing ini
pentTitle|ペントミノ|Pentomino|五格骨牌|五格骨牌|펜토미노|Pentominós|Pentaminós|Pentaminos|Pentomino|Pentamini|เพนโตมิโน|Pentomino
pentDesc|12種類のピースで長方形を埋めよう。鏡写しや回した同じ解答は1件と数えます。|Fill the rectangle with one of every piece. Reflections count once.|用12种骨牌填满长方形|用12種骨牌填滿長方形|12가지 조각으로 직사각형을 채워요|Rellena el rectángulo con las 12 piezas|Preencha o retângulo com as 12 peças|Remplis le rectangle avec les 12 pièces|Fülle das Rechteck mit allen Teilen|Riempi il rettangolo con i 12 pezzi|เติมสี่เหลี่ยมด้วยชิ้นทั้ง 12|Isi persegi dengan 12 keping
solutionsFound|見つけた解答|Solutions found|已找到答案|已找到答案|찾은 해답|Soluciones|Soluções|Solutions|Lösungen|Soluzioni|คำตอบที่พบ|Solusi ditemukan
pentEasy|はじめの長方形|First rectangle|第一个长方形|第一個長方形|첫 직사각형|Primer rectángulo|Primeiro retângulo|Premier rectangle|Erstes Rechteck|Primo rettangolo|สี่เหลี่ยมแรก|Persegi pertama
pentHard|上級の長方形|Advanced rectangle|高级长方形|高級長方形|고급 직사각형|Rectángulo avanzado|Retângulo avançado|Rectangle avancé|Fortgeschritten|Rettangolo avanzato|สี่เหลี่ยมขั้นสูง|Persegi lanjutan
quizTitle|ねこクイズ|Cat quiz|猫咪问答|貓咪問答|고양이 퀴즈|Quiz felino|Quiz felino|Quiz félin|Katzenquiz|Quiz felino|แบบทดสอบแมว|Kuis kucing
quizName|この猫の名前は？|What is this cat called?|这只猫叫什么？|這隻貓叫什麼？|이 고양이의 이름은?|¿Cómo se llama este gato?|Como se chama este gato?|Comment s’appelle ce chat ?|Wie heißt diese Katze?|Come si chiama?|แมวนี้ชื่ออะไร|Siapa nama kucing ini?
quizOrigin|この猫の原産地は？|Where does this cat come from?|这只猫的原产地？|這隻貓的原產地？|원산지는?|¿De dónde es?|De onde é?|D’où vient-il ?|Woher stammt sie?|Di dove è?|มาจากที่ไหน|Dari mana asalnya?
quizTrait|この猫の特徴は？|Which trait fits this cat?|这只猫的特征？|這隻貓的特徵？|특징은?|¿Qué rasgo tiene?|Qual traço?|Quel trait ?|Welches Merkmal?|Quale tratto?|ลักษณะเด่น|Ciri mana?
quizSilhouette|この写真の猫は？|Which cat is in this photo?|照片里是哪只猫？|照片裡是哪隻貓？|이 사진의 고양이는?|¿Qué gato aparece en la foto?|Que gato está na foto?|Quel chat est sur la photo ?|Welche Katze ist auf dem Foto?|Che gatto c’è nella foto?|แมวในภาพคือตัวไหน|Kucing mana di foto ini?
correctAnswer|正解！|Correct!|正确！|正確！|정답!|¡Correcto!|Certo!|Correct !|Richtig!|Giusto!|ถูกต้อง!|Benar!
answerIs|正解は「|The answer is “|答案是「|答案是「|정답은 「|La respuesta es «|A resposta é “|La réponse est «|Die Antwort ist „|La risposta è «|คำตอบคือ «|Jawabannya “
quizProgress|もんだい|Question|题|題|문제|Pregunta|Pergunta|Question|Frage|Domanda|ข้อ|Soal
collectionTitle|コレクション|Collection|收藏|收藏|컬렉션|Colección|Coleção|Collection|Sammlung|Collezione|คอลเลกชัน|Koleksi
posesCollected|集めたポーズ|Poses collected|收集的姿势|收集的姿勢|모은 자세|Poses reunidas|Poses coletadas|Poses obtenues|Gesammelte Posen|Pose raccolte|ท่าที่สะสม|Pose terkumpul
catsCollected|仲間の猫|Cats befriended|结识的猫咪|結識的貓咪|친구 고양이|Gatos amigos|Gatos amigos|Chats amis|Gefundene Katzen|Gatti amici|แมวที่เป็นเพื่อน|Kucing berteman
stagesCleared|クリアしたステージ|Stages cleared|已通关关卡|已通關關卡|완료한 스테이지|Niveles superados|Fases concluídas|Niveaux terminés|Geschaffte Level|Livelli completati|ด่านที่ผ่าน|Level selesai
byPose|ポーズ別|By pose|按姿势|按姿勢|자세별|Por pose|Por pose|Par pose|Nach Pose|Per posa|ตามท่า|Per pose
zoomHint|ピンチで拡大。拡大中は空白をドラッグして移動。|Pinch to zoom. Drag empty space to pan.|双指缩放，空白拖动|雙指縮放，空白拖動|핀치로 확대, 빈 곳 드래그|Pellizca para ampliar|Pince para ampliar|Pince pour zoomer|Zum Zoomen kneifen|Pizzica per zoomare|หุบนิ้วเพื่อซูม|Cubit untuk zoom
guidePlace|ピースをドラッグ、または選んで盤面をタップ。|Drag a piece, or select one and tap the board.|拖动拼块或点击棋盘|拖動拼塊或點擊棋盤|조각을 끌거나 보드를 탭|Arrastra o toca el tablero|Arraste ou toque no tabuleiro|Glisse ou touche le plateau|Ziehe oder tippe|Trascina o tocca|ลากหรือแตะกระดาน|Seret atau ketuk papan
remainingPieces|残り|Remaining|剩余|剩餘|남은 조각|Restantes|Restam|Restant|Übrig|Rimanenti|เหลือ|Tersisa
placeHint|点線の場所に、選んだピースを置こう。|Place the selected piece on the dashed outline.|把拼块放到虚线处|把拼塊放到虛線處|점선에 조각을 놓으세요|Coloca la pieza en el contorno|Coloque a peça no contorno|Place la pièce sur le tracé|Setze das Teil auf die Linie|Metti il pezzo sul tratteggio|วางชิ้นบนเส้นประ|Letakkan keping di garis
hintOccupied|ヒントの場所が埋まっています。ピースを外してみましょう。|That hint spot is taken. Try removing a piece.|提示位置已被占用|提示位置已被佔用|힌트 자리가 찼어요|Ese sitio está ocupado|Esse local está ocupado|Cette place est prise|Der Platz ist belegt|Quel posto è occupato|ที่นั้นถูกใช้แล้ว|Tempat itu terisi
cannotPlace|ここには置けません。枠の内側を探そう。|This piece cannot go here.|这里放不下|這裡放不下|여기에는 놓을 수 없어요|No cabe aquí|Não cabe aqui|Impossible ici|Passt hier nicht|Qui non entra|วางตรงนี้ไม่ได้|Tidak muat di sini
newCatFound|新しい猫を発見！|New cat discovered!|发现新猫咪！|發現新貓咪！|새 고양이 발견!|¡Nuevo gato!|Novo gato!|Nouveau chat !|Neue Katze!|Nuovo gatto!|พบแมวใหม่!|Kucing baru!
addedCollection|コレクションに追加！|Added to your collection!|已加入收藏！|已加入收藏！|컬렉션에 추가!|¡Añadido!|Adicionado!|Ajouté !|Hinzugefügt!|Aggiunto!|เพิ่มในคอลเลกชัน!|Ditambahkan!
puzzleComplete|パズル完成！|Puzzle complete!|拼图完成！|拼圖完成！|퍼즐 완성!|¡Puzle completado!|Quebra-cabeça pronto!|Puzzle terminé !|Puzzle gelöst!|Puzzle completato!|ปริศนาสำเร็จ!|Teka-teki selesai!
openBook|猫図鑑を見る|Open Cat Book|查看图鉴|查看圖鑑|도감 보기|Abrir guía|Abrir guia|Voir l’encyclopédie|Buch öffnen|Apri guida|เปิดสารานุกรม|Buka buku
chooseStage|ステージ選択|Choose a stage|选择关卡|選擇關卡|스테이지 선택|Elegir nivel|Escolher fase|Choisir un niveau|Level wählen|Scegli livello|เลือกด่าน|Pilih level
skipAnimation|演出をスキップ|Skip animation|跳过动画|跳過動畫|애니메이션 건너뛰기|Omitir animación|Pular animação|Passer l’animation|Animation überspringen|Salta animazione|ข้ามแอนิเมชัน|Lewati animasi
restartAsk|この盤面を最初からやり直しますか？|Restart this board?|重新开始这一盘？|重新開始這一盤？|이 판을 처음부터?|¿Reiniciar el tablero?|Reiniciar o tabuleiro?|Recommencer ?|Neu starten?|Ricomincia?|เริ่มใหม่?|Mulai ulang?
resetView|表示をリセット|Reset view|重置视图|重設畫面|화면 초기화|Restablecer vista|Redefinir vista|Réinitialiser|Ansicht zurücksetzen|Ripristina vista|คืนค่ามุมมอง|Setel ulang
expandTray|一覧を広げる|Expand tray|展开拼块|展開拼塊|목록 펼치기|Ampliar bandeja|Expandir bandeja|Déployer|Ablage öffnen|Espandi vassoio|ขยายถาด|Perluas baki
collapseTray|たたむ|Collapse|收起|收起|접기|Plegar|Recolher|Replier|Einklappen|Comprimi|ย่อ|Tutup
unusedOnly|未使用のみ|Unused only|仅未使用|僅未使用|미사용만|Solo sin usar|Só não usadas|Pièces restantes|Nur freie|Solo inutilizzati|เฉพาะที่ยังไม่ใช้|Hanya belum dipakai
sortBySize|大きい順|Largest first|从大到小|從大到小|큰 조각부터|Por tamaño|Maiores primeiro|Plus grand d’abord|Größte zuerst|Più grandi|ใหญ่สุดก่อน|Terbesar dahulu
rotateLeft|回転|Rotate|旋转|旋轉|회전|Girar|Girar|Tourner|Drehen|Ruota|หมุน|Putar
flipLR|左右反転|Flip L/R|左右翻转|左右翻轉|좌우 반전|Espejo H|Espelhar H|Miroir H|Spiegeln H|Rifletti H|พลิกซ้ายขวา|Balik kiri-kanan
flipUD|上下反転|Flip U/D|上下翻转|上下翻轉|상하 반전|Espejo V|Espelhar V|Miroir V|Spiegeln V|Rifletti V|พลิกบนล่าง|Balik atas-bawah
removePiece|取り外す|Remove|取下|取下|빼기|Quitar|Remover|Retirer|Entfernen|Rimuovi|นำออก|Lepas
restart|やり直し|Restart|重来|重來|다시 시작|Reiniciar|Recomeçar|Recommencer|Neustart|Ricomincia|เริ่มใหม่|Mulai ulang
reduceMotion|アニメーションを軽減|Reduce motion|减少动画|減少動畫|동작 줄이기|Reducir animaciones|Reduzir animações|Réduire les animations|Animationen reduzieren|Riduci animazioni|ลดการเคลื่อนไหว|Kurangi animasi
transferTitle|セーブデータの移行|Move saved progress|迁移存档|遷移存檔|세이브 이동|Transferir datos|Transferir dados|Transférer la sauvegarde|Spielstand übertragen|Trasferisci dati|ย้ายข้อมูล|Pindahkan data
exportData|データを書き出す|Export data|导出数据|匯出資料|내보내기|Exportar|Exportar|Exporter|Exportieren|Esporta|ส่งออก|Ekspor
importData|データを読み込む|Import data|导入数据|匯入資料|가져오기|Importar|Importar|Importer|Importieren|Importa|นำเข้า|Impor
imported|進捗を取り込みました。|Progress imported.|已导入进度|已匯入進度|진행을 가져왔어요|Progreso importado|Progresso importado|Progression importée|Fortschritt importiert|Progressi importati|นำเข้าความคืบหน้าแล้ว|Progres diimpor
importFailed|セーブデータを読み込めませんでした。|Could not import the save data.|无法读取存档|無法讀取存檔|세이브를 읽을 수 없어요|No se pudo importar|Não foi possível importar|Import impossible|Import fehlgeschlagen|Import non riuscito|นำเข้าไม่ได้|Gagal mengimpor
saveFailed|この端末では進捗を保存できません。|Progress could not be saved on this device.|无法保存进度|無法儲存進度|진행을 저장할 수 없어요|No se pudo guardar|Não foi possível salvar|Sauvegarde impossible|Speichern fehlgeschlagen|Salvataggio non riuscito|บันทึกไม่ได้|Gagal menyimpan
proC1|世界の猫の全パズル|All world cat puzzles|全球猫咪的全部拼图|全球貓咪的全部拼圖|세계 고양이 전체 퍼즐|Todos los puzles de gatos|Todos os puzzles de gatos|Tous les puzzles de chats|Alle Katzenpuzzles|Tutti i puzzle dei gatti|ปริศนาแมวทั้งหมด|Semua puzzle kucing
proC2|大型ネコ科の全チャレンジ|All big-cat challenges|全部大型猫科挑战|全部大型貓科挑戰|대형 고양이과 전체 도전|Todos los retos de grandes felinos|Todos os desafios de grandes felinos|Tous les défis de grands félins|Alle Großkatzen-Level|Tutte le sfide dei grandi felini|ทุกด่านแมวใหญ่|Semua tantangan kucing besar
proC3|130種の図鑑をすべて解放|Unlock all 130 book entries|解锁全部130种图鉴|解鎖全部130種圖鑑|도감 130종 전체 해제|Las 130 fichas|Todas as 130 fichas|Les 130 fiches|Alle 130 Einträge|Tutte le 130 schede|ปลดล็อก 130 ชนิด|Buka semua 130 entri
proC4|ペントミノと猫型パズル|Every pentomino and cat board|全部五格骨牌与猫型拼板|全部五格骨牌與貓型拼板|모든 펜토미노·고양이 퍼즐|Todos los tableros|Todos os tabuleiros|Tous les plateaux|Alle Pentomino-Bretter|Tutti i tabelloni|กระดานทุกแบบ|Semua papan
proC5|広告なし・買い切り|No ads, one-time purchase|无广告·买断|無廣告·買斷|광고 없음·1회 구매|Sin anuncios, pago único|Sem anúncios, compra única|Sans pub, achat unique|Keine Werbung, einmalig|Senza pubblicità|ไม่มีโฆษณา จ่ายครั้งเดียว|Tanpa iklan, sekali bayar
proBought|プレミアムを解放しました。ありがとうございます！|Premium unlocked. Thank you!|已解锁高级版！|已解鎖高級版！|프리미엄 해제!|¡Premium activado!|Premium ativado!|Premium activé !|Premium freigeschaltet!|Premium sbloccato!|ปลดล็อกพรีเมียมแล้ว!|Premium terbuka!
proNeeded|プレミアムで解放されます|Unlocked with Premium|需要高级版|需要高級版|프리미엄에서 해제|Con Premium|Com Premium|Avec Premium|Mit Premium|Con Premium|ต้องมีพรีเมียม|Perlu Premium
seePro|プレミアムを見る|See Premium|查看高级版|查看高級版|프리미엄 보기|Ver Premium|Ver Premium|Voir Premium|Premium ansehen|Vedi Premium|ดูพรีเมียม|Lihat Premium
noHintLeft|ヒントを使い切りました|No hints left|提示已用完|提示已用完|힌트를 다 썼어요|Sin pistas|Sem dicas|Plus d’indices|Keine Tipps mehr|Niente indizi|ไม่มีคำใบ้แล้ว|Petunjuk habis
boardLabel|猫のパズル盤面。矢印で移動し、Enterで配置。|Cat puzzle board. Use arrows and Enter.|猫咪拼图盘面|貓咪拼圖盤面|고양이 퍼즐 보드|Tablero del puzle|Tabuleiro do quebra-cabeça|Plateau du puzzle|Puzzle-Brett|Tabellone|กระดานปริศนา|Papan teka-teki
trayLabel|ピース置き場|Piece tray|拼块区|拼塊區|조각 보관|Bandeja de piezas|Bandeja de peças|Pièces|Teileablage|Vassoio|ถาดชิ้นส่วน|Baki keping
puzzleDone|完成|Done|完成|完成|완성|Hecho|Pronto|Terminé|Fertig|Fatto|เสร็จ|Selesai
resetDone|記録をリセットしました。|Progress reset.|已重置记录|已重置紀錄|기록을 초기화했어요|Progreso reiniciado|Progresso redefinido|Progression réinitialisée|Fortschritt zurückgesetzt|Progressi azzerati|รีเซ็ตแล้ว|Progres direset
confirmReset|すべての記録をリセットしますか？|Reset all progress?|要重置全部记录吗？|要重置全部紀錄嗎？|모든 기록을 초기화할까요?|¿Borrar todo?|Apagar tudo?|Tout effacer ?|Alles löschen?|Azzerare tutto?|ล้างทั้งหมด?|Hapus semua?
welcomeTagline|パズルで猫に会おう！|Piece by piece, meet the cats!|用拼图遇见猫咪！|用拼圖遇見貓咪！|퍼즐로 고양이를 만나요!|¡Conoce gatos con puzles!|Conheça gatos com puzzles!|Rencontre les chats !|Triff die Katzen!|Incontra i gatti!|พบแมวด้วยปริศนา!|Temui kucing!
catsAndPoses|130種類の猫・5段階の難易度|130 cats · five difficulty levels|130种猫・5个难度|130種貓・5個難度|130종 고양이·5단계 난이도|130 gatos · 5 niveles|130 gatos · 5 níveis|130 chats · 5 niveaux|130 Katzen · 5 Stufen|130 gatti · 5 livelli|แมว 130 ชนิด · 5 ระดับ|130 kucing · 5 tingkat
playHero|ミケであそぶ|Play Calico|和三花猫玩|和三花貓玩|삼색이로 플레이|Jugar con tricolor|Jogar com tricolor|Jouer la tricolore|Mit der Glückskatze|Gioca con la tricolore|เล่นกับแมวสามสี|Main kucing belang
catalogHint|クリアした猫が図鑑に載ります|Cleared cats join the book|通关的猫会进图鉴|通關的貓會進圖鑑|완료한 고양이가 도감에|Los gatos superados entran|Gatos concluídos entram|Les chats terminés entrent|Geschaffte Katzen kommen ins Buch|I gatti completati entrano|แมวที่ผ่านจะเข้าสารานุกรม|Kucing selesai masuk buku
dailyDesc|今日のパズルに挑戦|Try today’s puzzle|挑战今日拼图|挑戰今日拼圖|오늘의 퍼즐|El puzle de hoy|O quebra-cabeça de hoje|Le puzzle du jour|Das Rätsel von heute|Il puzzle di oggi|ปริศนาวันนี้|Teka-teki hari ini
dailyPlay|今日のパズルを遊ぶ|Play today’s puzzle|玩今日拼图|玩今日拼圖|오늘의 퍼즐 하기|Jugar el de hoy|Jogar o de hoje|Jouer celui du jour|Heute spielen|Gioca quello di oggi|เล่นของวันนี้|Main yang hari ini
proTaglineCats|すべての猫と図鑑、上級パズルを解放|Every cat, the whole book, and expert puzzles|解锁全部猫与图鉴|解鎖全部貓與圖鑑|모든 고양이와 도감|Todos los gatos y el libro|Todos os gatos e o livro|Tous les chats et le livre|Alle Katzen und das Buch|Tutti i gatti e il libro|แมวทั้งหมดและสารานุกรม|Semua kucing dan buku
rule1|ピースをドラッグするか、選んで盤面をタップして置きます。|Drag a piece, or select it and tap the board.|拖动拼块或选中后点击盘面|拖動拼塊或選取後點擊盤面|조각을 끌거나 선택해 보드를 탭|Arrastra o toca el tablero|Arraste ou toque no tabuleiro|Glisse ou touche le plateau|Ziehe oder tippe|Trascina o tocca|ลากหรือแตะกระดาน|Seret atau ketuk papan
rule2|回転・左右反転・上下反転でピースを合わせます。|Turn and mirror pieces to fit.|用旋转和翻转调整拼块|用旋轉和翻轉調整拼塊|회전·반전으로 맞춰요|Gira y refleja las piezas|Gire e espelhe as peças|Tourne et retourne les pièces|Drehen und spiegeln|Ruota e rifletti|หมุนและพลิกชิ้น|Putar dan balik keping
rule3|緑の点線が出たら、マグネットのように吸着します。|A green dotted outline means the piece will snap there.|出现绿色虚线即会吸附|出現綠色虛線即會吸附|초록 점선에 자동으로 붙어요|El contorno verde imanta la pieza|O contorno verde encaixa a peça|Le tracé vert aimante la pièce|Grüne Linie rastet ein|Il tratteggio verde aggancia|เส้นประเขียวจะดูดเข้าที่|Garis hijau menempel
rule4|ピンチで拡大、空白をドラッグで移動。－/＋/リセットも使えます。|Pinch to zoom, drag empty space to pan; −/+/reset too.|双指缩放，拖动空白移动|雙指縮放，拖動空白移動|핀치 확대, 빈 곳 드래그|Pellizca y arrastra|Pince e arraste|Pince et déplace|Kneifen und ziehen|Pizzica e trascina|หุบนิ้วและลาก|Cubit dan seret
rule5|ヒントは1ステージ3回、取り消しで1手もどせます。|Three hints per stage; undo one move at a time.|每关提示3次，可撤销|每關提示3次，可復原|스테이지당 힌트 3회|Tres pistas por nivel|Três dicas por fase|Trois indices par niveau|Drei Tipps pro Level|Tre indizi per livello|คำใบ้ 3 ครั้งต่อด่าน|Tiga petunjuk per level
rule6|猫を完成させると図鑑とコレクションに追加されます。|Finishing a cat adds it to the book and collection.|完成猫咪会加入图鉴|完成貓咪會加入圖鑑|완성하면 도감에 추가|Al terminar entra en la guía|Ao terminar entra no guia|Terminer l’ajoute au livre|Fertig = im Buch|Completato = nel libro|เสร็จแล้วเข้าสารานุกรม|Selesai masuk buku
source|出典|Source|来源|來源|출처|Fuente|Fonte|Source|Quelle|Fonte|ที่มา|Sumber
notYet|まだ|Not yet|未|未|아직|Aún no|Ainda não|Pas encore|Noch nicht|Non ancora|ยังไม่|Belum
quizStart|クイズをはじめる|Start the quiz|开始问答|開始問答|퀴즈 시작|Empezar|Começar|Commencer|Quiz starten|Inizia|เริ่มแบบทดสอบ|Mulai kuis
proLocked|プレミアムで遊べます|Playable with Premium|高级版可玩|高級版可玩|프리미엄에서 가능|Con Premium|Com Premium|Avec Premium|Mit Premium|Con Premium|ต้องมีพรีเมียม|Perlu Premium
proUnlockNote|プレミアム（¥200・買い切り）で解放されます。|Unlocked with Premium (¥200, one-time).|高级版（¥200·买断）解锁|高級版（¥200·買斷）解鎖|프리미엄(¥200)에서 해제|Se abre con Premium (¥200)|Libera com Premium (¥200)|Débloqué avec Premium (¥200)|Mit Premium (¥200)|Con Premium (¥200)|ปลดล็อกด้วยพรีเมียม (¥200)|Terbuka dengan Premium (¥200)
freeUnlockNote|パズルをクリアすると、この猫の詳しい解説が開きます。|Clear this cat’s puzzle to open its full profile.|完成拼图后就能查看这只猫的详细介绍。|完成拼圖後就能查看這隻貓的詳細介紹。|이 고양이의 퍼즐을 클리어하면 자세한 설명이 열립니다.|Completa el puzle de este gato para ver su ficha completa.|Complete o quebra-cabeça deste gato para ver a ficha completa.|Termine le puzzle de ce chat pour ouvrir sa fiche complète.|Löse das Puzzle dieser Katze, um ihr vollständiges Profil zu öffnen.|Completa il puzzle di questo gatto per aprire la scheda completa.|ผ่านปริศนาของแมวตัวนี้เพื่อเปิดคำอธิบายฉบับเต็ม|Selesaikan teka-teki kucing ini untuk membuka penjelasan lengkap.
freeTierCats|無料でも基本の20種の猫、日替わり、クイズが遊べます。初級を全クリアすると中級の20種も無料解放。|The free game includes 20 cats, the daily puzzle and the quiz; clearing every Beginner stage opens 20 more cats free.|免费可玩20种猫、每日挑战和问答；通关全部初级关卡还可免费解锁另20种|免費可玩20種貓、每日挑戰和問答；通關全部初級關卡還可免費解鎖另20種|무료로 기본 20종, 오늘의 퍼즐, 퀴즈를 즐길 수 있어요. 초급을 모두 클리어하면 중급 20종도 무료.|Gratis: 20 gatos, reto diario y quiz; al completar Principiante se abren otros 20 gratis.|Grátis: 20 gatos, desafio diário e quiz; ao completar Iniciante, mais 20 grátis.|Gratuit : 20 chats, défi du jour et quiz ; en terminant Débutant, 20 chats de plus offerts.|Gratis: 20 Katzen, Tagesrätsel und Quiz; alle Anfänger-Stufen öffnen 20 weitere Katzen gratis.|Gratis: 20 gatti, sfida del giorno e quiz; completando Principiante si aprono altri 20 gratis.|ฟรี: แมว 20 ชนิด ปริศนาวันนี้ และแบบทดสอบ; ผ่านเริ่มต้นครบรับอีก 20 ชนิดฟรี|Gratis: 20 kucing, teka-teki harian, kuis; selesaikan Pemula untuk 20 kucing lagi gratis
settingsSub|言語・文字・サウンド|Language, text, sound|语言·文字·声音|語言·文字·聲音|언어·글자·소리|Idioma, texto, sonido|Idioma, texto, som|Langue, texte, son|Sprache, Text, Ton|Lingua, testo, audio|ภาษา ตัวอักษร เสียง|Bahasa, teks, suara
bookSub|130種の猫|130 cats|130种猫咪|130種貓咪|130종 고양이|130 gatos|130 gatos|130 chats|130 Katzen|130 gatti|แมว 130 ชนิด|130 kucing
menuTitle|メニュー|Menu|菜单|選單|메뉴|Menú|Menu|Menu|Menü|Menu|เมนู|Menu
worldMap|世界地図|World map|世界地图|世界地圖|세계 지도|Mapa del mundo|Mapa-múndi|Carte du monde|Weltkarte|Mappa del mondo|แผนที่โลก|Peta dunia
mapSub|地域から猫を探す|Find cats by region|按地区找猫|按地區找貓|지역별 고양이|Gatos por región|Gatos por região|Des chats par région|Katzen nach Region|Gatti per regione|หาแมวตามภูมิภาค|Cari kucing per wilayah
challengeTitle|チャレンジ|Challenges|挑战|挑戰|챌린지|Retos|Desafios|Défis|Herausforderungen|Sfide|ความท้าทาย|Tantangan
challengeSub|大型ネコ科とやりこみ|Big cats and mastery|大型猫科与挑战|大型貓科與挑戰|대형 고양이과와 도전|Grandes felinos y retos|Grandes felinos e desafios|Grands félins et défis|Großkatzen und mehr|Grandi felini e sfide|แมวใหญ่และความท้าทาย|Kucing besar dan tantangan
achievementsTitle|実績|Achievements|成就|成就|업적|Logros|Conquistas|Succès|Erfolge|Obiettivi|ความสำเร็จ|Pencapaian
achievementsSub|集めたバッジ|Badges earned|获得的徽章|獲得的徽章|모은 배지|Insignias|Medalhas|Badges|Abzeichen|Distintivi|เหรียญที่ได้|Lencana
continueStage|前回のステージ|Continue|上次的关卡|上次的關卡|이어서 하기|Continuar|Continuar|Reprendre|Weiter|Continua|เล่นต่อ|Lanjutkan
practiceTitle|操作を練習|Practice controls|练习操作|練習操作|조작 연습|Practicar controles|Praticar controles|Apprendre les gestes|Steuerung üben|Prova i comandi|ฝึกการควบคุม|Latih kontrol
practiceGuide|ピースをドラッグして置いてみよう。回転もできるよ。|Drag a piece onto the board. Try rotating it too.|试着拖动拼块，也可以旋转|試著拖動拼塊，也可以旋轉|조각을 끌어 놓아 보세요. 회전도 돼요.|Arrastra una pieza al tablero.|Arraste uma peça ao tabuleiro.|Glisse une pièce sur le plateau.|Ziehe ein Teil auf das Brett.|Trascina un pezzo sul tabellone.|ลากชิ้นส่วนลงกระดาน|Seret keping ke papan
catBoardLabel|猫型60マス|Cat shape|猫型60格|貓型60格|고양이 60칸|Silueta 60|Silhueta 60|Silhouette 60|Katzenform 60|Sagoma 60|รูปแมว 60|Bentuk 60
boardComplete|猫型が完成！|Cat shape complete!|猫型完成！|貓型完成！|고양이 완성!|¡Silueta completada!|Silhueta completa!|Silhouette terminée !|Katzenform fertig!|Sagoma completata!|รูปแมวเสร็จแล้ว!|Bentuk kucing selesai!
pentRect|12ピースの長方形|Rectangles|长方形|長方形|직사각형|Rectángulos|Retângulos|Rectangles|Rechtecke|Rettangoli|สี่เหลี่ยม|Persegi panjang
pentCat|猫型60マス|Cat silhouettes|猫型60格|貓型60格|고양이 60칸|Siluetas|Silhuetas|Silhouettes|Katzenformen|Sagome|รูปแมว|Siluet kucing
pentCatHint|12種類のピースで猫の形を埋めよう。|Fill a cat with the twelve pieces.|用12种拼块填满猫形|用12種拼塊填滿貓形|12가지 조각으로 고양이를 채워요|Rellena un gato con las doce piezas.|Preencha um gato com as doze peças.|Remplis un chat avec les douze pièces.|Fülle eine Katze mit den zwölf Teilen.|Riempi un gatto con i dodici pezzi.|เติมรูปแมวด้วย 12 ชิ้น|Isi bentuk kucing dengan 12 keping
mapVisited|訪れた地域|Regions visited|已到访地区|已到訪地區|방문한 지역|Regiones visitadas|Regiões visitadas|Régions visitées|Besuchte Regionen|Regioni visitate|ภูมิภาคที่ไป|Wilayah dikunjungi
mapSpecies|見つけた猫|Cats found|发现的猫|發現的貓|발견한 고양이|Gatos encontrados|Gatos encontrados|Chats trouvés|Gefundene Katzen|Gatti trovati|แมวที่พบ|Kucing ditemukan
mapRegionFound|発見|Found|已发现|已發現|발견|Descubiertos|Descobertos|Trouvés|Entdeckt|Trovati|ค้นพบ|Ditemukan
challengeBig|大型ネコ科|Big cats|大型猫科|大型貓科|대형 고양이과|Grandes felinos|Grandes felinos|Grands félins|Großkatzen|Grandi felini|แมวใหญ่|Kucing besar
challengeBoards|ペントミノ|Pentomino|五格骨牌|五格骨牌|펜토미노|Pentominós|Pentaminós|Pentaminos|Pentomino|Pentamini|เพนโตมิโน|Pentomino
challengeAll|猫ごとの達成|By cat|每只猫的进度|每隻貓的進度|고양이별 달성|Por gato|Por gato|Par chat|Nach Katze|Per gatto|ตามแมว|Per kucing
achievementsEarned|獲得したバッジ|Badges earned|已获得徽章|已獲得徽章|획득한 배지|Insignias|Medalhas|Badges|Abzeichen|Distintivi|เหรียญที่ได้|Lencana didapat
poseSleep|寝る|Sleep|睡觉|睡覺|자기|Durmiendo|Dormindo|Dort|Schlafen|Dorme|นอน|Tidur
poseJump|ジャンプ|Jump|跳跃|跳躍|점프|Saltando|Saltando|Saut|Springen|Salta|กระโดด|Lompat
posePounce|ねらい|Pounce|伏击|伏擊|사냥 자세|Al acecho|À espreita|À l’affût|Lauernd|In agguato|ซุ่ม|Mengintai
achFirst|はじめての猫|First cat|第一只猫|第一隻貓|첫 고양이|Primer gato|Primeiro gato|Premier chat|Erste Katze|Primo gatto|แมวตัวแรก|Kucing pertama
achFirstDesc|ステージを1つクリア|Clear one stage|通关1关|通關1關|1스테이지 완료|Supera un nivel|Conclua uma fase|Termine un niveau|Schaffe ein Level|Completa un livello|ผ่าน 1 ด่าน|Selesaikan 1 level
achTen|10ステージ|Ten stages|10关|10關|10스테이지|Diez niveles|Dez fases|Dix niveaux|Zehn Level|Dieci livelli|10 ด่าน|10 level
achTenDesc|ステージを10こクリア|Clear ten stages|通关10关|通關10關|10스테이지 완료|Supera diez niveles|Conclua dez fases|Termine dix niveaux|Schaffe zehn Level|Completa dieci livelli|ผ่าน 10 ด่าน|Selesaikan 10 level
achFifty|50ステージ|Fifty stages|50关|50關|50스테이지|Cincuenta niveles|Cinquenta fases|Cinquante niveaux|Fünfzig Level|Cinquanta livelli|50 ด่าน|50 level
achFiftyDesc|ステージを50こクリア|Clear fifty stages|通关50关|通關50關|50스테이지 완료|Supera cincuenta|Conclua cinquenta|Termine cinquante|Schaffe fünfzig|Completa cinquanta|ผ่าน 50 ด่าน|Selesaikan 50 level
achHundred|100ステージ|Hundred stages|100关|100關|100스테이지|Cien niveles|Cem fases|Cent niveaux|Hundert Level|Cento livelli|100 ด่าน|100 level
achHundredDesc|ステージを100こクリア|Clear a hundred stages|通关100关|通關100關|100스테이지 완료|Supera cien|Conclua cem|Termine cent|Schaffe hundert|Completa cento|ผ่าน 100 ด่าน|Selesaikan 100 level
achPoses|全ポーズ|Every pose|全部姿势|全部姿勢|모든 자세|Todas las poses|Todas as poses|Toutes les poses|Alle Posen|Tutte le pose|ทุกท่า|Semua pose
achPosesDesc|すべてのポーズを1回ずつ|Try every pose once|每种姿势都玩一次|每種姿勢都玩一次|모든 자세를 한 번씩|Prueba cada pose|Experimente cada pose|Essaie chaque pose|Jede Pose einmal|Prova ogni posa|ลองทุกท่า|Coba semua pose
achBreed|コンプリート|One cat complete|完成一只猫|完成一隻貓|한 마리 완성|Un gato completo|Um gato completo|Un chat complet|Eine Katze komplett|Un gatto completo|แมวครบ|Satu kucing lengkap
achBreedDesc|1種の全ポーズをクリア|All poses of one cat|一只猫全部姿势|一隻貓全部姿勢|한 고양이 모든 자세|Todas las poses de un gato|Todas as poses de um gato|Toutes les poses d’un chat|Alle Posen einer Katze|Tutte le pose di un gatto|ทุกท่าของแมวตัวเดียว|Semua pose satu kucing
achBig|大型ネコ科|Big cat|大型猫科|大型貓科|대형 고양이과|Gran felino|Grande felino|Grand félin|Großkatze|Grande felino|แมวใหญ่|Kucing besar
achBigDesc|大型ネコ科のパズルをクリア|Clear a big-cat puzzle|通关大型猫科|通關大型貓科|대형 고양이과 퍼즐 완료|Supera un gran felino|Conclua um grande felino|Termine un grand félin|Schaffe eine Großkatze|Completa un grande felino|ผ่านปริศนาแมวใหญ่|Selesaikan puzzle kucing besar
achBook|図鑑25種|Twenty-five in the book|图鉴25种|圖鑑25種|도감 25종|Veinticinco fichas|Vinte e cinco fichas|Vingt-cinq fiches|Fünfundzwanzig im Buch|Venticinque schede|25 ชนิด|25 di buku
achBookDesc|図鑑に25種を載せる|Twenty-five species found|收集25种|收集25種|25종 발견|Veinticinco especies|Vinte e cinco espécies|Vingt-cinq espèces|Fünfundzwanzig Arten|Venticinque specie|พบ 25 ชนิด|25 spesies
achBoard|ペントミノ|Pentomino|五格骨牌|五格骨牌|펜토미노|Pentominó|Pentaminó|Pentamino|Pentomino|Pentamino|เพนโตมิโน|Pentomino
achBoardDesc|ペントミノを1つ完成|Solve one pentomino|完成一个五格骨牌|完成一個五格骨牌|펜토미노 1개 완성|Resuelve un pentominó|Resolva um pentaminó|Résous un pentamino|Löse ein Pentomino|Risolvi un pentamino|แก้เพนโตมิโน 1 อัน|Selesaikan satu pentomino
achSolutions|3つの解答|Three solutions|3个答案|3個答案|해답 3개|Tres soluciones|Três soluções|Trois solutions|Drei Lösungen|Tre soluzioni|3 คำตอบ|3 solusi
achSolutionsDesc|同じ盤面で3つの解答|Find three tilings of one board|同一盘面3种解法|同一盤面3種解法|한 판에 해답 3개|Tres soluciones de un tablero|Três soluções de um tabuleiro|Trois solutions d’un plateau|Drei Lösungen eines Bretts|Tre soluzioni di un tabellone|3 คำตอบของกระดานเดียว|Tiga solusi satu papan
achDaily|日替わり|Daily|每日挑战|每日挑戰|오늘의 퍼즐|Reto diario|Desafio diário|Défi du jour|Tagesrätsel|Sfida del giorno|ปริศนาวันนี้|Teka-teki harian
achDailyDesc|日替わりをクリア|Clear today’s puzzle|通关今日拼图|通關今日拼圖|오늘의 퍼즐 완료|Supera el puzle de hoy|Conclua o de hoje|Termine le puzzle du jour|Löse das Tagesrätsel|Completa il puzzle di oggi|ผ่านปริศนาวันนี้|Selesaikan teka-teki hari ini
achQuiz|クイズ10問|Ten quiz answers|答对10题|答對10題|퀴즈 10문제|Diez aciertos|Dez acertos|Dix bonnes réponses|Zehn richtige Antworten|Dieci risposte|ตอบถูก 10 ข้อ|10 jawaban benar
achQuizDesc|クイズに10問正解|Answer ten quiz questions|答对10道|答對10道|퀴즈 10문제 정답|Acierta diez|Acerte dez|Dix bonnes réponses|Zehn richtig|Dieci corrette|ตอบถูก 10 ข้อ|Jawab benar 10
achPro|プレミアム|Premium|高级版|高級版|프리미엄|Premium|Premium|Premium|Premium|Premium|พรีเมียม|Premium
achProDesc|プレミアムを解放|Unlock Premium|解锁高级版|解鎖高級版|프리미엄 해제|Activa Premium|Ative o Premium|Active Premium|Premium freischalten|Attiva Premium|ปลดล็อกพรีเมียม|Buka Premium
startFirstPuzzle|はじめてのパズルへ|Start your first puzzle|开始第一个拼图|開始第一個拼圖|첫 퍼즐 시작|Empieza tu primer puzle|Comece seu primeiro quebra-cabeça|Commence ton premier puzzle|Starte dein erstes Puzzle|Inizia il tuo primo puzzle|เริ่มปริศนาแรก|Mulai teka-teki pertama
practiceStep1|ピースを指で持って、猫の形へ運ぼう|Hold a piece and carry it onto the cat|拖动拼块到猫咪身上|拖動拼塊到貓咪身上|조각을 끌어 고양이 위에 놓기|Arrastra una pieza al gato|Arraste uma peça até o gato|Glisse une pièce sur le chat|Ziehe ein Teil auf die Katze|Trascina un pezzo sul gatto|ลากชิ้นไปบนแมว|Seret keping ke kucingnya
practiceStep2|回転ボタンで向きを変えられるよ|Use the rotate button to turn a piece|用旋转按钮改方向|用旋轉按鈕改方向|회전 버튼으로 방향 바꾸기|Gira la pieza con el botón|Gire a peça com o botão|Tourne la pièce avec le bouton|Drehe das Teil mit dem Knopf|Ruota il pezzo con il pulsante|หมุนชิ้นด้วยปุ่ม|Putar keping dengan tombol
practiceComplete|練習完了！|Practice complete!|练习完成！|練習完成！|연습 완료!|¡Práctica completada!|Prática concluída!|Exercice terminé !|Übung geschafft!|Esercizio completato!|ฝึกเสร็จแล้ว!|Latihan selesai!
skipPractice|練習をスキップ|Skip practice|跳过练习|略過練習|연습 건너뛰기|Saltar práctica|Pular prática|Passer l’exercice|Übung überspringen|Salta esercizio|ข้ามการฝึก|Lewati latihan
next|次へ|Next|下一步|下一步|다음|Siguiente|Próximo|Suivant|Weiter|Avanti|ต่อไป|Lanjut
nextStage|次へ|Next|下一步|下一步|다음|Siguiente|Próximo|Suivant|Weiter|Avanti|ต่อไป|Lanjut
noHintBadge|ノーヒント|NO HINT|无提示|無提示|무힌트|SIN PISTAS|SEM DICAS|SANS INDICE|OHNE TIPP|SENZA AIUTI|ไม่ใช้คำใบ้|TANPA PETUNJUK
noHintGuide|ヒントなしで完成させよう|Finish the board without hints|不用提示完成|不用提示完成|힌트 없이 완성하기|Termina sin pistas|Termine sem dicas|Termine sans indice|Löse ohne Tipp|Finisci senza aiuti|ทำโดยไม่ใช้คำใบ้|Selesaikan tanpa petunjuk
noHintClear|ノーヒントクリア！|No-hint clear!|无提示通关！|無提示通關！|무힌트 클리어!|¡Sin pistas!|Sem dicas!|Sans indice !|Ohne Tipp geschafft!|Senza aiuti!|ไม่ใช้คำใบ้!|Tanpa petunjuk!
bestMoves|最少操作|Best moves|最少步数|最少步數|최소 조작|Mejor marca|Melhor marca|Meilleur score|Bestwert|Miglior risultato|สถิติที่ดีที่สุด|Rekor langkah
noHintChallenge|ノーヒントチャレンジ|No-hint challenge|无提示挑战|無提示挑戰|무힌트 도전|Reto sin pistas|Desafio sem dicas|Défi sans indice|Herausforderung ohne Tipp|Sfida senza aiuti|ชาเลนจ์ไม่ใช้คำใบ้|Tantangan tanpa petunjuk
noHintDesc|ヒントを使わず、少ない操作で完成させよう。|Complete the board without hints, in as few moves as you can.|不用提示，用更少步数完成。|不用提示，用更少步數完成。|힌트 없이 적은 조작으로 완성하기.|Termina sin pistas y con menos movimientos.|Termine sem dicas e com menos movimentos.|Termine sans indice en un minimum de coups.|Löse ohne Tipp mit wenigen Zügen.|Completa senza aiuti e con poche mosse.|ทำโดยไม่ใช้คำใบ้และใช้ขั้นตอนน้อยลง|Selesaikan tanpa petunjuk dengan langkah sedikit.
noHintStart|挑戦する|Try it|挑战|挑戰|도전|Intentar|Tentar|Essayer|Versuchen|Prova|ลองเลย|Coba
byLevel|レベル別|By level|按难度|按難度|난이도별|Por nivel|Por nível|Par niveau|Nach Stufe|Per livello|ตามระดับ|Per level
favorites|お気に入り|Favorites|收藏|收藏|즐겨찾기|Favoritos|Favoritos|Favoris|Favoriten|Preferiti|รายการโปรด|Favorit
favoritesHint|ねこパークでお気に入りを登録できます。|Mark favorites in the cat park.|可在猫咪公园标记收藏。|可在貓咪公園標記收藏。|고양이 공원에서 즐겨찾기를 등록하세요.|Marca favoritos en el parque.|Marque favoritos no parque.|Ajoute des favoris dans le parc.|Markiere Favoriten im Park.|Segna i preferiti nel parco.|ตั้งรายการโปรดได้ในสวนแมว|Tandai favorit di taman kucing.
tryNext|次のおすすめ|Try next|下一个推荐|下一個推薦|다음 추천|Siguiente reto|Próximo desafio|À essayer ensuite|Nächstes Puzzle|Prossimo consiglio|ลองอันต่อไป|Coba berikutnya
favoritesOnly|お気に入りのみ|Favorites only|仅收藏|僅收藏|즐겨찾기만|Solo favoritos|Só favoritos|Favoris seulement|Nur Favoriten|Solo preferiti|เฉพาะรายการโปรด|Hanya favorit
runTogether|一緒に走る|Run together|一起奔跑|一起奔跑|함께 달리기|Correr juntos|Correr juntos|Courir ensemble|Gemeinsam rennen|Corriamo insieme|วิ่งด้วยกัน|Lari bersama
runTogetherDone|みんなで走ろう！|Let’s run together!|一起跑吧！|一起跑吧！|다 같이 달려요!|¡A correr todos!|Vamos correr juntos!|Courons ensemble !|Los, alle rennen!|Corriamo insieme!|วิ่งด้วยกันเลย!|Ayo lari bersama!
nameYourCat|名前をつける|Name your cat|给猫咪起名|給貓咪取名|이름 짓기|Ponle un nombre|Dê um nome|Donne un nom|Namen geben|Dai un nome|ตั้งชื่อแมว|Beri nama
favorite|お気に入り|Favorite|收藏|收藏|즐겨찾기|Favorito|Favorito|Favori|Favorit|Preferito|โปรด|Favorit
parkActivities|いつもの動き|Park activities|日常动作|日常動作|평소 동작|Movimientos|Movimentos|Mouvements|Bewegungen|Movimenti|ท่าปกติ|Gerakan taman
parkDecorations|パークの飾り|Park decorations|公园装饰|公園裝飾|공원 장식|Decoración|Decoração|Décorations|Parkdeko|Decorazioni|ของตกแต่งสวน|Dekorasi taman
storeAway|しまう|Store away|收起|收起|치우기|Guardar|Guardar|Ranger|Wegräumen|Metti via|เก็บ|Simpan
left|左|Left|左|左|왼쪽|Izquierda|Esquerda|Gauche|Links|Sinistra|ซ้าย|Kiri
center|中央|Center|中间|中間|가운데|Centro|Centro|Centre|Mitte|Centro|กลาง|Tengah
right|右|Right|右|右|오른쪽|Derecha|Direita|Droite|Rechts|Destra|ขวา|Kanan
locked|未獲得|Locked|未获得|未獲得|미획득|Bloqueado|Bloqueado|Verrouillé|Gesperrt|Bloccato|ยังไม่ได้|Terkunci
collectedFlags|集めた国旗|Collected flags|收集的国旗|收集的國旗|모은 국기|Banderas reunidas|Bandeiras coletadas|Drapeaux réunis|Gesammelte Flaggen|Bandiere raccolte|ธงที่สะสม|Bendera terkumpul
noFlags|まだありません|None yet|还没有|還沒有|아직 없음|Aún no hay|Ainda não|Aucun|Noch keine|Ancora nessuna|ยังไม่มี|Belum ada
quizBeginner|入門|Beginner|入门|入門|입문|Principiante|Iniciante|Débutant|Einsteiger|Principiante|ขั้นต้น|Pemula
quizAdvanced|上級|Advanced|高级|高級|상급|Avanzado|Avançado|Avancé|Fortgeschritten|Avanzato|ขั้นสูง|Lanjutan
quizLocked|パズルをクリアするとクイズが始まります。|Complete a puzzle to unlock the quiz.|通关后可以答题。|通關後可以答題。|퍼즐을 완료하면 퀴즈가 열려요.|Completa un puzle para el quiz.|Complete um quebra-cabeça para o quiz.|Termine un puzzle pour le quiz.|Löse ein Puzzle für das Quiz.|Completa un puzzle per il quiz.|ผ่านปริศนาแล้วเล่นแบบทดสอบ|Selesaikan teka-teki untuk kuis.
quizFamily|この猫のなかまは？|Which family is this cat?|这只猫属于哪类？|這隻貓屬於哪類？|이 고양이의 분류는?|¿A qué familia pertenece?|A que família pertence?|À quelle famille appartient-il ?|Zu welcher Familie gehört sie?|A quale famiglia appartiene?|แมวนี้อยู่ในกลุ่มไหน|Keluarga mana?
quizRegion|この猫の地域は？|Which region is this cat from?|这只猫来自哪个地区？|這隻貓來自哪個地區？|이 고양이의 지역은?|¿De qué región es?|De que região é?|De quelle région vient-il ?|Aus welcher Region stammt sie?|Da quale regione viene?|แมวนี้มาจากภูมิภาคไหน|Dari wilayah mana?
quizRarity|この猫のレア度は？|How rare is this cat?|这只猫的稀有度？|這隻貓的稀有度？|이 고양이의 희귀도는?|¿Qué rareza tiene?|Qual a raridade?|Quelle rareté ?|Wie selten ist sie?|Quanto è raro?|แมวนี้หายากแค่ไหน|Seberapa langka?
quizFlag|この猫の国旗は？|Which flag belongs to this cat?|这只猫的国旗？|這隻貓的國旗？|이 고양이의 국기는?|¿Qué bandera es?|Qual bandeira?|Quel drapeau ?|Welche Flagge?|Quale bandiera?|ธงของแมวนี้|Bendera mana?
quizFamilyHouse|家猫|House cat|家猫|家貓|집고양이|Gato doméstico|Gato doméstico|Chat domestique|Hauskatze|Gatto domestico|แมวบ้าน|Kucing rumahan
quizFamilyBig|大型ネコ科|Big cat|大型猫科|大型貓科|대형 고양잇과|Gran felino|Grande felino|Grand félin|Großkatze|Grande felino|แมวป่าใหญ่|Kucing besar
pieceLift|ピースの高さ|Piece lift|拼块高度|拼塊高度|조각 높이|Altura de la pieza|Altura da peça|Hauteur de la pièce|Teile anheben|Altezza del pezzo|ความสูงชิ้น|Tinggi keping
liftLow|低め|Low|低|低|낮게|Baja|Baixa|Basse|Niedrig|Bassa|ต่ำ|Rendah
liftNormal|標準|Normal|标准|標準|보통|Normal|Normal|Normal|Normal|Normale|ปกติ|Normal
liftHigh|高め|High|高|高|높게|Alta|Alta|Haute|Hoch|Alta|สูง|Tinggi
snapSensitivity|吸着感度|Snap sensitivity|吸附灵敏度|吸附靈敏度|붙는 감도|Sensibilidad de encaje|Sensibilidade de encaixe|Sensibilité d’aimantation|Einrastempfindlichkeit|Sensibilità di aggancio|ความไวการดูด|Kepekaan tempel
snapLow|弱め|Low|弱|弱|약하게|Suave|Suave|Faible|Schwach|Debole|อ่อน|Lemah
snapNormal|標準|Normal|标准|標準|보통|Normal|Normal|Normal|Normal|Normale|ปกติ|Normal
snapHigh|強め|High|强|強|강하게|Fuerte|Forte|Forte|Stark|Forte|แรง|Kuat
poseBeckon|招き|Beckon|招手|招手|손 흔들기|Saludo|Aceno|Salut|Winken|Saluto|โบกมือ|Lambaian
poseGroom|毛づくろい|Groom|舔毛|舔毛|털고르기|Aseo|Higiene|Toilette|Putzen|Toelettatura|เลียขน|Merawat bulu
achNoHint|ノーヒントクリア|No-hint clear|无提示通关|無提示通關|무힌트 클리어|Sin pistas|Sem dicas|Sans indice|Ohne Tipp|Senza aiuti|ไม่ใช้คำใบ้|Tanpa petunjuk
achNoHintDesc|ヒントなしで1ステージ完成|Finish a stage without hints|不用提示完成一关|不用提示完成一關|힌트 없이 스테이지 완료|Termina un nivel sin pistas|Complete uma fase sem dicas|Termine un niveau sans indice|Ein Level ohne Tipp lösen|Completa un livello senza aiuti|ผ่านด่านโดยไม่ใช้คำใบ้|Selesaikan level tanpa petunjuk
decorFlower|花壇|Flower bed|花坛|花壇|화단|Parterre|Canteiro|Massif de fleurs|Blumenbeet|Aiuola|แปลงดอกไม้|Taman bunga
decorTree|木|Tree|树|樹|나무|Árbol|Árvore|Arbre|Baum|Albero|ต้นไม้|Pohon
decorFence|フェンス|Fence|栅栏|柵欄|울타리|Valla|Cerca|Clôture|Zaun|Recinto|รั้ว|Pagar
decorPlayset|遊具|Play equipment|游乐设施|遊樂設施|놀이기구|Tobogán|Brinquedo|Jeu|Spielgerät|Giochi|เครื่องเล่น|Perosotan
decorBench|ベンチ|Bench|长椅|長椅|벤치|Banco|Banco|Banc|Bank|Panchina|ม้านั่ง|Bangku
decorPond|池|Pond|池塘|池塘|연못|Estanque|Lago|Bassin|Teich|Laghetto|สระน้ำ|Kolam
decorHouse|猫小屋|Cat house|猫屋|貓屋|고양이 집|Caseta|Casinha|Maisonnette|Katzenhaus|Casetta|บ้านแมว|Rumah kucing
share|シェア|Share|分享|分享|공유|Compartir|Compartilhar|Partager|Teilen|Condividi|แชร์|Bagikan
shareCopied|シェア用の文をコピーしました|Copied the share text|已复制分享文案|已複製分享文案|공유 문구를 복사했어요|Texto copiado|Texto copiado|Texte copié|Text kopiert|Testo copiato|คัดลอกข้อความแล้ว|Teks disalin
shareFailed|シェアできませんでした|Could not share|无法分享|無法分享|공유할 수 없어요|No se pudo compartir|Não foi possível compartilhar|Partage impossible|Teilen nicht möglich|Condivisione non riuscita|แชร์ไม่ได้|Gagal membagikan
beginner|初級|Beginner|初级|初級|초급|Principiante|Iniciante|Débutant|Anfänger|Principiante|เริ่มต้น|Pemula
intermediate|中級|Intermediate|中级|中級|중급|Intermedio|Intermediário|Intermédiaire|Fortgeschritten|Intermedio|ปานกลาง|Menengah
intermediateHint|初級を全クリアで中級解放|Clear every Beginner stage to unlock Intermediate|全通关初级关卡即解锁中级|全通關初級關卡即解鎖中級|초급 스테이지를 모두 클리어하면 중급이 열려요|Completa todas las etapas Principiante para abrir Intermedio|Complete todas as fases Iniciante para liberar Intermediário|Termine toutes les étapes Débutant pour ouvrir Intermédiaire|Löse alle Anfänger-Stufen, um Fortgeschritten zu öffnen|Completa tutte le fasi Principiante per aprire Intermedio|ผ่านทุกด่านเริ่มต้นเพื่อปลดล็อกปานกลาง|Selesaikan semua level Pemula untuk membuka Menengah
intermediateOpen|中級解放済み|Intermediate unlocked|已解锁中级|已解鎖中級|중급 해제됨|Intermedio desbloqueado|Intermediário liberado|Intermédiaire débloqué|Fortgeschritten freigeschaltet|Intermedio sbloccato|ปลดล็อกปานกลางแล้ว|Menengah terbuka
intermediateLockedNote|初級を全クリアで解放されます（無料）。|Unlocked free once every Beginner stage is cleared.|通关全部初级关卡后免费解锁|通關全部初級關卡後免費解鎖|초급을 모두 클리어하면 무료로 열려요|Se abre gratis al completar todas las etapas Principiante|Libera grátis ao completar todas as fases Iniciante|S'ouvre gratuitement après toutes les étapes Débutant|Kostenlos nach allen Anfänger-Stufen|Si apre gratis completando tutte le fasi Principiante|ปลดล็อกฟรีเมื่อผ่านครบทุกด่านเริ่มต้น|Terbuka gratis setelah semua level Pemula selesai
seeIntermediate|中級を見る|See Intermediate|查看中级|查看中級|중급 보기|Ver Intermedio|Ver Intermediário|Voir Intermédiaire|Fortgeschritten ansehen|Vedi Intermedio|ดูระดับปานกลาง|Lihat Menengah
playBeginner|初級を遊ぶ|Play Beginner|玩初级|玩初級|초급 플레이|Jugar Principiante|Jogar Iniciante|Jouer Débutant|Anfänger spielen|Gioca Principiante|เล่นระดับเริ่มต้น|Mainkan Pemula
tierBeginnerLine|基本の20種・100ステージ|20 cats · 100 stages|20种猫·100关|20種貓·100關|기본 20종·100스테이지|20 gatos · 100 etapas|20 gatos · 100 fases|20 chats · 100 étapes|20 Katzen · 100 Stufen|20 gatti · 100 fasi|20 ชนิด · 100 ด่าน|20 kucing · 100 level
tierIntermediateLine|初級クリアで次の20種・100ステージが無料解放|Clear Beginner to unlock 20 more cats · 100 stages free|通关初级即免费解锁另20种·100关|通關初級即免費解鎖另20種·100關|초급 클리어 시 다음 20종·100스테이지 무료|Completa Principiante y abre otros 20 gatos · 100 etapas|Complete Iniciante e libere mais 20 gatos · 100 fases|Termine Débutant et débloque 20 chats · 100 étapes de plus|Anfänger schafft 20 weitere Katzen · 100 Stufen gratis|Completa Principiante e sblocca altri 20 gatti · 100 fasi|ผ่านเริ่มต้นแล้วได้อีก 20 ชนิด · 100 ด่านฟรี|Selesaikan Pemula untuk 20 kucing · 100 level gratis
tierProLine|残り90種・大型ネコ科・図鑑全解放・ペントミノ|90 more cats, big cats, the whole book and pentominoes|其余90种·大型猫科·全图鉴·五格骨牌|其餘90種·大型貓科·全圖鑑·五格骨牌|나머지 90종·대형 고양잇과·도감 전체·펜토미노|90 gatos más, grandes felinos, la guía y los pentominós|Mais 90 gatos, grandes felinos, o guia e pentaminós|90 chats de plus, grands félins, l'encyclopédie et les pentominos|90 weitere Katzen, Großkatzen, das Buch und Pentominos|Altri 90 gatti, grandi felini, la guida e i pentamini|อีก 90 ชนิด แมวใหญ่ สารานุกรม และเพนโตมิโน|90 kucing lagi, kucing besar, buku, dan pentomino
parkZone_terrace|ひなたテラス|Sun terrace|阳光露台|陽光露台|햇살 테라스|Terraza al sol|Terraço do sol|Terrasse du soleil|Sonnenterrasse|Terrazza al sole|ระเบียงรับแดด|Teras matahari
parkZone_tower|キャットタワー広場|Cat tower plaza|猫爬架广场|貓跳台廣場|캣타워 광장|Plaza de las torres|Praça das torres|Place des tours|Kratzbaum-Platz|Piazza delle torri|ลานคอนโดแมว|Lapangan menara
parkZone_forest|竹の小径|Bamboo path|竹林小径|竹林小徑|대나무 길|Sendero de bambú|Caminho de bambu|Sentier de bambou|Bambusweg|Sentiero di bambù|ทางไผ่|Jalur bambu
parkZone_flower|花の丘|Flower hill|花之丘|花之丘|꽃 언덕|Colina de las flores|Colina das flores|Colline fleurie|Blumenhügel|Collina fiorita|เนินดอกไม้|Bukit bunga
parkZone_pond|池のほとり|Pond side|池塘边|池塘邊|연못가|Orilla del estanque|Beira do lago|Bord de l’étang|Am Teich|Riva del laghetto|ริมสระ|Tepi kolam
parkZone_rock|大猫の岩山|Big cat rock|巨猫岩山|巨貓岩山|대형 고양이 바위산|Roca de los grandes felinos|Rocha dos grandes felinos|Rocher des grands félins|Großkatzenfelsen|Roccia dei grandi felini|หน้าผาแมวใหญ่|Batu kucing besar
parkAria|ドラッグで回せる、ねこたちの3Dパーク|The cats’ 3D park — drag to turn|可拖动的猫咪3D公园|可拖動的貓咪3D公園|드래그로 돌리는 고양이 3D 공원|El parque 3D de los gatos|O parque 3D dos gatos|Le parc 3D des chats|Der 3D-Katzenpark|Il parco 3D dei gatti|สวนแมว 3D ที่หมุนได้|Taman 3D kucing
parkNoWebgl|この端末では3Dパークを表示できません|This device cannot show the 3D park|此设备无法显示3D公园|此裝置無法顯示3D公園|이 기기에서는 3D 공원을 표시할 수 없어요|Este dispositivo no puede mostrar el parque 3D|Este dispositivo não pode mostrar o parque 3D|Cet appareil ne peut pas afficher le parc 3D|Dieses Gerät kann den 3D-Park nicht anzeigen|Questo dispositivo non può mostrare il parco 3D|อุปกรณ์นี้แสดงสวน 3D ไม่ได้|Perangkat ini tidak dapat menampilkan taman 3D
parkHint3d|1本指で回転・2本指で移動とズーム・猫をタップ|One finger to orbit · two to pan and zoom · tap a cat|单指旋转·双指移动缩放·点猫咪|單指旋轉·雙指移動縮放·點貓咪|한 손가락 회전·두 손가락 이동/확대·고양이 탭|Un dedo gira · dos desplazan y acercan · toca un gato|Um dedo gira · dois movem e aproximam · toque num gato|Un doigt tourne · deux déplacent et zooment · touche un chat|Ein Finger dreht · zwei verschieben und zoomen · Katze antippen|Un dito ruota · due spostano e ingrandiscono · tocca un gatto|หนึ่งนิ้วหมุน·สองนิ้วเลื่อนและซูม·แตะแมว|Satu jari memutar · dua menggeser dan zum · ketuk kucing
parkPlayAll|いっしょに遊ぶ|Play together|一起玩|一起玩|다 같이 놀기|Jugar juntos|Brincar juntos|Jouer ensemble|Zusammen spielen|Gioca insieme|เล่นด้วยกัน|Bermain bersama
parkPlayAllDone|みんなでジャンプ！|Everybody jump!|大家一起跳！|大家一起跳！|다 같이 점프!|¡Todos a saltar!|Todos a pular!|Tout le monde saute !|Alle springen!|Tutti a saltare!|กระโดดพร้อมกัน!|Semua melompat!
parkZoomIn|拡大|Zoom in|放大|放大|확대|Acercar|Aproximar|Zoomer|Vergrößern|Ingrandisci|ซูมเข้า|Perbesar
parkZoomOut|縮小|Zoom out|缩小|縮小|축소|Alejar|Afastar|Dézoomer|Verkleinern|Rimpicciolisci|ซูมออก|Perkecil
parkSeeAll|全体を見る|See the whole park|查看全园|查看全園|전체 보기|Ver todo el parque|Ver o parque todo|Voir tout le parc|Ganzen Park ansehen|Vedi tutto il parco|ดูสวนทั้งหมด|Lihat seluruh taman
parkAreaCount|エリア|areas|区域|區域|구역|zonas|zonas|zones|Areale|zone|โซน|area
parkSheetTitle|ねこを選ぶ|Choose cats|选择猫咪|選擇貓咪|고양이 선택|Elegir gatos|Escolher gatos|Choisir les chats|Katzen wählen|Scegli i gatti|เลือกแมว|Pilih kucing
parkDecoHint|獲得した飾りが公園に並びます|Earned decorations stand in the park|获得的装饰会摆在公园里|獲得的裝飾會擺在公園裡|획득한 장식이 공원에 놓여요|La decoración obtenida se coloca en el parque|A decoração obtida fica no parque|Les décorations gagnées sont dans le parc|Verdiente Deko steht im Park|Le decorazioni ottenute sono nel parco|ของตกแต่งที่ได้จะอยู่ในสวน|Dekorasi yang didapat berdiri di taman
parkEmptyTitle|まだ猫がいません|No cats yet|还没有猫咪|還沒有貓咪|아직 고양이가 없어요|Aún no hay gatos|Ainda não há gatos|Pas encore de chats|Noch keine Katzen|Ancora nessun gatto|ยังไม่มีแมว|Belum ada kucing
decorShow|飾る|Show|摆出|擺出|놓기|Mostrar|Mostrar|Afficher|Aufstellen|Mostra|วาง|Letakkan
`.trim();

const EXTRA = {};
for (const row of EXTRA_ROWS.split('\n')) {
  const [key, ...values] = row.split('|');
  EXTRA[key.trim()] = values.map((v) => v.trim());
}

export function languageIndex(code) {
  const i = LANGUAGES.indexOf(code);
  return i >= 0 ? i : 0;
}

export function translate(langIndex, key) {
  const lang = LANGUAGES[langIndex] || FALLBACK;
  const table = LOCALES[lang] || LOCALES[FALLBACK];
  if (table && typeof table[key] === 'string') return table[key];
  const extra = EXTRA[key];
  if (extra) return extra[langIndex] || extra[1] || key;
  return key;
}
