/* PENTO VEHICLES — 12 languages.
 *
 * Japanese lives in the app's tr('日本語','English') calls, English is the key,
 * and the ten other languages are looked up by that English key:
 *
 *   English | zh-Hans | zh-Hant | ko | es | pt | fr | de | it | th | id
 *
 * Vehicle names and their educational descriptions ship in Japanese and
 * English (as in PENTO ATLAS, where long-form content is shown in English);
 * everything around them — navigation, settings, the store, dialogs, the
 * puzzle UI — is translated here. tests check that every language carries
 * every key the app asks for.
 */
const LANGUAGE_KEYS = ['ja', 'en', 'zh-Hans', 'zh-Hant', 'ko', 'es', 'pt', 'fr', 'de', 'it', 'th', 'id'];
const LANGUAGE_NAMES = ['日本語', 'English', '简体中文', '繁體中文', '한국어', 'Español', 'Português', 'Français', 'Deutsch', 'Italiano', 'ไทย', 'Bahasa Indonesia'];
const LANGUAGE_TAGS = ['ja-JP', 'en-US', 'zh-Hans', 'zh-Hant', 'ko-KR', 'es-ES', 'pt-BR', 'fr-FR', 'de-DE', 'it-IT', 'th-TH', 'id-ID'];

const UI_ROWS = `
Locked|已锁定|已鎖定|잠김|Bloqueado|Bloqueado|Verrouillé|Gesperrt|Bloccato|ล็อกอยู่|Terkunci
Puzzle preview|拼图预览|拼圖預覽|퍼즐 미리보기|Vista del puzle|Prévia do quebra-cabeça|Aperçu du puzzle|Puzzle-Vorschau|Anteprima puzzle|ตัวอย่างปริศนา|Pratinjau teka-teki
Close|关闭|關閉|닫기|Cerrar|Fechar|Fermer|Schließen|Chiudi|ปิด|Tutup
Play the vehicle puzzle!|来玩交通工具拼图吧！|來玩交通工具拼圖吧！|탈것 퍼즐을 해 보세요!|¡Juega al puzle de vehículos!|Jogue o quebra-cabeça de veículos!|Jouez au puzzle des véhicules !|Spiele das Fahrzeugpuzzle!|Gioca al puzzle dei veicoli!|มาเล่นปริศนายานพาหนะกัน!|Mainkan teka-teki kendaraan!
URL copied.|已复制网址。|已複製網址。|주소를 복사했습니다.|URL copiada.|URL copiado.|URL copiée.|URL kopiert.|URL copiato.|คัดลอก URL แล้ว|URL disalin.
Share the Safari preview URL.|请分享 Safari 预览版的网址。|請分享 Safari 預覽版的網址。|Safari 미리보기 주소를 공유해 주세요.|Comparte la URL de la vista previa de Safari.|Compartilhe a URL da prévia do Safari.|Partagez l’URL de l’aperçu Safari.|Teile die Safari-Vorschau-URL.|Condividi l’URL dell’anteprima Safari.|แชร์ URL ตัวอย่างใน Safari|Bagikan URL pratinjau Safari.
collected · Complete HARD to unlock a photo|已收集 · 通关 HARD 解锁照片|已收集 · 通關 HARD 解鎖照片|수집 · HARD를 완료하면 사진 해금|recogidos · completa HARD para desbloquear una foto|coletados · conclua HARD para liberar uma foto|collectés · terminez HARD pour débloquer une photo|gesammelt · HARD abschließen, um ein Foto freizuschalten|raccolti · completa HARD per sbloccare una foto|สะสมแล้ว · ผ่าน HARD เพื่อปลดล็อกภาพ|terkumpul · selesaikan HARD untuk membuka foto
🔒 Complete HARD to unlock|🔒 通关 HARD 解锁|🔒 通關 HARD 解鎖|🔒 HARD 완료 시 해금|🔒 Completa HARD para desbloquear|🔒 Conclua HARD para liberar|🔒 Terminez HARD pour débloquer|🔒 HARD abschließen zum Freischalten|🔒 Completa HARD per sbloccare|🔒 ผ่าน HARD เพื่อปลดล็อก|🔒 Selesaikan HARD untuk membuka
✓ Photo collected|✓ 照片已收集|✓ 照片已收集|✓ 사진 수집 완료|✓ Foto recogida|✓ Foto coletada|✓ Photo collectée|✓ Foto gesammelt|✓ Foto raccolta|✓ เก็บภาพแล้ว|✓ Foto terkumpul
Previous|上一页|上一頁|이전|Anterior|Anterior|Précédent|Zurück|Precedente|ก่อนหน้า|Sebelumnya
Next|下一页|下一頁|다음|Siguiente|Próximo|Suivant|Weiter|Successivo|ถัดไป|Berikutnya
All|全部|全部|전체|Todos|Todos|Tous|Alle|Tutti|ทั้งหมด|Semua
Drag to explore the vehicle park|拖动探索交通工具公园|拖動探索交通工具公園|끌어서 탈것 공원을 둘러보세요|Arrastra para explorar el parque de vehículos|Arraste para explorar o parque de veículos|Faites glisser pour explorer le parc|Ziehen, um den Fahrzeugpark zu erkunden|Trascina per esplorare il parco|ลากเพื่อสำรวจสวนยานพาหนะ|Geser untuk menjelajahi taman kendaraan
Back|返回|返回|뒤로|Volver|Voltar|Retour|Zurück|Indietro|ย้อนกลับ|Kembali
Vehicle park|交通工具公园|交通工具公園|탈것 공원|Parque de vehículos|Parque de veículos|Parc des véhicules|Fahrzeugpark|Parco dei veicoli|สวนยานพาหนะ|Taman kendaraan
vehicles|辆|輛|대|vehículos|veículos|véhicules|Fahrzeuge|veicoli|คัน|kendaraan
Growth|成长|成長|성장|Crecimiento|Crescimento|Croissance|Wachstum|Crescita|การเติบโต|Pertumbuhan
Zoom out|缩小|縮小|축소|Alejar|Diminuir zoom|Zoom arrière|Verkleinern|Riduci|ซูมออก|Perkecil
Zoom in|放大|放大|확대|Acercar|Aumentar zoom|Zoom avant|Vergrößern|Ingrandisci|ซูมเข้า|Perbesar
Tap a vehicle to see it at work|点按交通工具看它工作|點按交通工具看它工作|탈것을 눌러 하는 일을 보세요|Toca un vehículo para verlo trabajar|Toque num veículo para vê-lo trabalhar|Touchez un véhicule pour le voir travailler|Tippe ein Fahrzeug an, um es bei der Arbeit zu sehen|Tocca un veicolo per vederlo al lavoro|แตะยานพาหนะเพื่อดูการทำงาน|Ketuk kendaraan untuk melihatnya bekerja
Clear puzzles to bring vehicles into town|通关拼图，把交通工具带进城市|通關拼圖，把交通工具帶進城市|퍼즐을 완료해 탈것을 마을로|Completa puzles para traer vehículos a la ciudad|Conclua quebra-cabeças para trazer veículos à cidade|Terminez des puzzles pour faire venir des véhicules|Löse Puzzles, um Fahrzeuge in die Stadt zu holen|Completa i puzzle per portare i veicoli in città|ผ่านปริศนาเพื่อนำยานพาหนะเข้าสู่เมือง|Selesaikan teka-teki untuk membawa kendaraan ke kota
Jump to an area|跳到区域|跳到區域|구역으로 이동|Ir a una zona|Ir para uma área|Aller à une zone|Zu einem Bereich springen|Vai a una zona|ไปยังพื้นที่|Lompat ke area
Shuffle|换一批|換一批|바꾸기|Cambiar|Trocar|Mélanger|Mischen|Cambia|สลับ|Acak
City overview|城市全景|城市全景|도시 전체 보기|Vista de la ciudad|Visão da cidade|Vue de la ville|Stadtübersicht|Panoramica città|ภาพรวมเมือง|Ikhtisar kota
No vehicles yet|还没有交通工具|還沒有交通工具|아직 탈것이 없습니다|Aún no hay vehículos|Ainda não há veículos|Pas encore de véhicules|Noch keine Fahrzeuge|Ancora nessun veicolo|ยังไม่มียานพาหนะ|Belum ada kendaraan
Clear one puzzle and it appears in this town.|通关一个拼图，它就会出现在这座城市。|通關一個拼圖，它就會出現在這座城市。|퍼즐 하나를 완료하면 이 마을에 나타납니다.|Completa un puzle y aparecerá en esta ciudad.|Conclua um quebra-cabeça e ele aparece nesta cidade.|Terminez un puzzle et il apparaît dans cette ville.|Löse ein Puzzle und es erscheint in dieser Stadt.|Completa un puzzle e apparirà in questa città.|ผ่านปริศนาหนึ่งข้อแล้วมันจะปรากฏในเมืองนี้|Selesaikan satu teka-teki dan ia muncul di kota ini.
Play a puzzle|玩拼图|玩拼圖|퍼즐 하기|Jugar un puzle|Jogar um quebra-cabeça|Jouer un puzzle|Puzzle spielen|Gioca un puzzle|เล่นปริศนา|Mainkan teka-teki
Drag to walk the town · pinch or double-tap to zoom|拖动逛城市 · 双指缩放或双击放大|拖動逛城市 · 雙指縮放或雙擊放大|끌어서 마을을 걷고 · 핀치나 두 번 탭으로 확대|Arrastra para recorrer la ciudad · pellizca o toca dos veces para ampliar|Arraste para andar pela cidade · faça pinça ou toque duas vezes para ampliar|Faites glisser pour parcourir la ville · pincez ou double-touchez pour zoomer|Ziehen zum Gehen · zoomen mit Pinch oder Doppeltipp|Trascina per girare la città · pizzica o tocca due volte per zoomare|ลากเพื่อเดินชมเมือง · หุบนิ้วหรือแตะสองครั้งเพื่อซูม|Geser untuk berkeliling kota · cubit atau ketuk dua kali untuk memperbesar
← Back|← 返回|← 返回|← 뒤로|← Volver|← Voltar|← Retour|← Zurück|← Indietro|← ย้อนกลับ|← Kembali
Settings|设置|設定|설정|Ajustes|Configurações|Réglages|Einstellungen|Impostazioni|การตั้งค่า|Pengaturan
Home|首页|首頁|홈|Inicio|Início|Accueil|Start|Home|หน้าแรก|Beranda
Play|游玩|遊玩|플레이|Jugar|Jogar|Jouer|Spielen|Gioca|เล่น|Main
Book|图鉴|圖鑑|도감|Guía|Guia|Encyclopédie|Buch|Guida|สารานุกรม|Buku
Collection|收藏|收藏|컬렉션|Colección|Coleção|Collection|Sammlung|Collezione|คอลเลกชัน|Koleksi
Park|公园|公園|공원|Parque|Parque|Parc|Park|Parco|สวน|Taman
Build vehicles from around the world.|组装世界各地的交通工具。|組裝世界各地的交通工具。|세계의 탈것을 조립하세요.|Construye vehículos de todo el mundo.|Monte veículos do mundo inteiro.|Assemblez des véhicules du monde entier.|Baue Fahrzeuge aus aller Welt.|Costruisci veicoli di tutto il mondo.|ประกอบยานพาหนะจากทั่วโลก|Rakit kendaraan dari seluruh dunia.
Continue|继续|繼續|계속|Continuar|Continuar|Continuer|Weiter|Continua|เล่นต่อ|Lanjutkan
Start puzzle|开始拼图|開始拼圖|퍼즐 시작|Empezar puzle|Começar quebra-cabeça|Commencer le puzzle|Puzzle starten|Inizia il puzzle|เริ่มปริศนา|Mulai teka-teki
Your discoveries|你的发现|你的發現|발견 기록|Tus descubrimientos|Suas descobertas|Vos découvertes|Deine Entdeckungen|Le tue scoperte|การค้นพบของคุณ|Penemuanmu
stages cleared|关已通关|關已通關|스테이지 완료|fases completadas|fases concluídas|niveaux terminés|Stufen geschafft|livelli completati|ด่านที่ผ่านแล้ว|level selesai
Puzzle|拼图|拼圖|퍼즐|Puzle|Quebra-cabeça|Puzzle|Puzzle|Puzzle|ปริศนา|Teka-teki
15 pure pentomino puzzles|15 个纯五格骨牌拼图|15 個純五格骨牌拼圖|순수 펜토미노 15개|15 puzles de pentominós puros|15 quebra-cabeças de pentaminós puros|15 puzzles pentominos purs|15 reine Pentomino-Puzzles|15 puzzle pentamini puri|ปริศนาเพนโตมิโนแท้ 15 ข้อ|15 teka-teki pentomino murni
Vehicle book|交通工具图鉴|交通工具圖鑑|탈것 도감|Guía de vehículos|Guia de veículos|Encyclopédie des véhicules|Fahrzeugbuch|Guida dei veicoli|สารานุกรมหยานพาหนะ|Buku kendaraan
Vehicle quiz|交通工具问答|交通工具問答|탈것 퀴즈|Preguntas de vehículos|Quiz de veículos|Quiz des véhicules|Fahrzeugquiz|Quiz dei veicoli|แบบทดสอบยานพาหนะ|Kuis kendaraan
Daily|每日|每日|오늘의|Diario|Diário|Du jour|Täglich|Giornaliero|ประจำวัน|Harian
Achievements|成就|成就|업적|Logros|Conquistas|Succès|Erfolge|Obiettivi|ความสำเร็จ|Pencapaian
Share|分享|分享|공유|Compartir|Compartilhar|Partager|Teilen|Condividi|แชร์|Bagikan
First vehicle|第一辆交通工具|第一輛交通工具|첫 탈것|Primer vehículo|Primeiro veículo|Premier véhicule|Erstes Fahrzeug|Primo veicolo|ยานพาหนะคันแรก|Kendaraan pertama
Five stages|五个关卡|五個關卡|스테이지 5개|Cinco fases|Cinco fases|Cinq niveaux|Fünf Stufen|Cinque livelli|ห้าด่าน|Lima level
Photo collector|照片收藏家|照片收藏家|사진 수집가|Coleccionista de fotos|Colecionador de fotos|Collectionneur de photos|Fotosammler|Collezionista di foto|นักสะสมภาพ|Kolektor foto
Five vehicles|五种交通工具|五種交通工具|탈것 5종|Cinco vehículos|Cinco veículos|Cinq véhicules|Fünf Fahrzeuge|Cinque veicoli|ยานพาหนะ 5 ชนิด|Lima kendaraan
Quiz expert|问答达人|問答達人|퀴즈 달인|Experto en preguntas|Expert em quiz|Expert du quiz|Quizprofi|Esperto di quiz|เซียนคำถาม|Ahli kuis
Achievements and badges|成就与徽章|成就與徽章|업적과 배지|Logros e insignias|Conquistas e medalhas|Succès et badges|Erfolge und Abzeichen|Obiettivi e badge|ความสำเร็จและเหรียญ|Pencapaian dan lencana
Unlocked|已解锁|已解鎖|해금|Desbloqueado|Desbloqueado|Débloqué|Freigeschaltet|Sbloccato|ปลดล็อกแล้ว|Terbuka
Choose a vehicle|选择交通工具|選擇交通工具|탈것 선택|Elige un vehículo|Escolha um veículo|Choisissez un véhicule|Wähle ein Fahrzeug|Scegli un veicolo|เลือกยานพาหนะ|Pilih kendaraan
Vehicle encyclopedia|交通工具图鉴|交通工具圖鑑|탈것 대백과|Enciclopedia de vehículos|Enciclopédia de veículos|Encyclopédie des véhicules|Fahrzeuglexikon|Enciclopedia dei veicoli|สารานุกรมหยานพาหนะ|Ensiklopedia kendaraan
Pure pentomino · 15 puzzles|纯五格骨牌 · 15 关|純五格骨牌 · 15 關|순수 펜토미노 · 15문제|Pentominós puros · 15 puzles|Pentaminós puros · 15 quebra-cabeças|Pentominos purs · 15 puzzles|Reine Pentomino · 15 Puzzles|Pentamini puri · 15 puzzle|เพนโตมิโนแท้ · 15 ข้อ|Pentomino murni · 15 teka-teki
Use F, I, L, P, N, T, U, V, W, X, Y and Z once each. Alternative tilings count.|使用 F、I、L、P、N、T、U、V、W、X、Y、Z 各一次。其他拼法也算通过。|使用 F、I、L、P、N、T、U、V、W、X、Y、Z 各一次。其他拼法也算通過。|F, I, L, P, N, T, U, V, W, X, Y, Z를 각각 한 번씩 사용합니다. 다른 배열도 정답입니다.|Usa F, I, L, P, N, T, U, V, W, X, Y y Z una vez cada una. Otras soluciones también valen.|Use F, I, L, P, N, T, U, V, W, X, Y e Z uma vez cada. Outras soluções também valem.|Utilisez F, I, L, P, N, T, U, V, W, X, Y et Z une fois chacun. D’autres solutions comptent.|Nutze F, I, L, P, N, T, U, V, W, X, Y und Z je einmal. Andere Lösungen zählen.|Usa F, I, L, P, N, T, U, V, W, X, Y e Z una volta ciascuno. Contano anche altre soluzioni.|ใช้ F, I, L, P, N, T, U, V, W, X, Y และ Z อย่างละครั้ง วิธีอื่นก็ถือว่าถูก|Gunakan F, I, L, P, N, T, U, V, W, X, Y, dan Z masing-masing sekali. Susunan lain juga sah.
cells|格|格|칸|casillas|casas|cases|Felder|caselle|ช่อง|kotak
pieces|块|塊|조각|piezas|peças|pièces|Teile|pezzi|ชิ้น|keping
Choose your difficulty.|选择难度。|選擇難度。|난이도를 선택하세요.|Elige la dificultad.|Escolha a dificuldade.|Choisissez la difficulté.|Wähle die Schwierigkeit.|Scegli la difficoltà.|เลือกความยาก|Pilih tingkat kesulitan.
Photo unlock|照片解锁条件|照片解鎖條件|사진 해금 조건|Desbloqueo de foto|Liberação de foto|Déblocage de photo|Foto-Freischaltung|Sblocco foto|เงื่อนไขปลดล็อกภาพ|Syarat buka foto
Enlarge image|放大图片|放大圖片|이미지 확대|Ampliar imagen|Ampliar imagem|Agrandir l’image|Bild vergrößern|Ingrandisci immagine|ขยายภาพ|Perbesar gambar
Puzzles completed|已完成拼图|已完成拼圖|완료한 퍼즐|Puzles completados|Quebra-cabeças concluídos|Puzzles terminés|Gelöste Puzzles|Puzzle completati|ปริศนาที่ผ่านแล้ว|Teka-teki selesai
Original AI-generated reference image, not a photograph or specification of a particular model.|AI 生成的原创参考图，并非特定车型的照片或规格。|AI 生成的原創參考圖，並非特定車型的照片或規格。|AI가 만든 참고 이미지이며 특정 모델의 사진이나 제원이 아닙니다.|Imagen de referencia original generada por IA, no una foto ni las especificaciones de un modelo concreto.|Imagem de referência original gerada por IA, não uma foto nem as especificações de um modelo específico.|Image de référence originale générée par IA, ni photo ni fiche technique d’un modèle précis.|Originale KI-Referenzgrafik, kein Foto und keine Angaben zu einem bestimmten Modell.|Immagine di riferimento originale generata dall’IA, non una foto né la scheda di un modello specifico.|ภาพอ้างอิงต้นฉบับที่สร้างด้วย AI ไม่ใช่ภาพถ่ายหรือข้อมูลจำเพาะของรุ่นใดรุ่นหนึ่ง|Gambar referensi orisinal buatan AI, bukan foto atau spesifikasi model tertentu.
Favorite|收藏|收藏|즐겨찾기|Favorito|Favorito|Favori|Favorit|Preferito|รายการโปรด|Favorit
Add favorite|加入收藏|加入收藏|즐겨찾기 추가|Añadir a favoritos|Adicionar aos favoritos|Ajouter aux favoris|Zu Favoriten|Aggiungi ai preferiti|เพิ่มในรายการโปรด|Tambah favorit
Play this vehicle|用这个交通工具游玩|用這個交通工具遊玩|이 탈것으로 플레이|Jugar con este vehículo|Jogar com este veículo|Jouer ce véhicule|Mit diesem Fahrzeug spielen|Gioca con questo veicolo|เล่นกับยานพาหนะนี้|Mainkan kendaraan ini
Language|语言|語言|언어|Idioma|Idioma|Langue|Sprache|Lingua|ภาษา|Bahasa
Text size|文字大小|文字大小|글자 크기|Tamaño del texto|Tamanho do texto|Taille du texte|Textgröße|Dimensione testo|ขนาดตัวอักษร|Ukuran teks
Hints (position only, unlimited)|提示（仅位置·无限）|提示（僅位置·無限）|힌트 (위치만·무제한)|Pistas (solo posición, ilimitadas)|Dicas (somente posição, ilimitadas)|Indices (position seulement, illimités)|Hinweise (nur Position, unbegrenzt)|Suggerimenti (solo posizione, illimitati)|คำใบ้ (เฉพาะตำแหน่ง ไม่จำกัด)|Petunjuk (hanya posisi, tanpa batas)
Sound effects|音效|音效|효과음|Efectos de sonido|Efeitos sonoros|Effets sonores|Soundeffekte|Effetti sonori|เอฟเฟกต์เสียง|Efek suara
BGM (starts after a tap)|背景音乐（点按后播放）|背景音樂（點按後播放）|BGM (탭하면 재생)|Música (empieza tras un toque)|Música (começa após um toque)|Musique (démarre après un toucher)|Musik (startet nach Tippen)|Musica (parte dopo un tocco)|เพลงประกอบ (เริ่มหลังแตะ)|Musik (mulai setelah ketuk)
Vibration (supported devices)|振动（支持的设备）|振動（支援的裝置）|진동 (지원 기기)|Vibración (dispositivos compatibles)|Vibração (dispositivos compatíveis)|Vibration (appareils compatibles)|Vibration (unterstützte Geräte)|Vibrazione (dispositivi compatibili)|การสั่น (อุปกรณ์ที่รองรับ)|Getaran (perangkat yang mendukung)
Reduce animation|减少动画|減少動畫|애니메이션 줄이기|Reducir animación|Reduzir animação|Réduire les animations|Animation reduzieren|Riduci animazioni|ลดแอนิเมชัน|Kurangi animasi
Completed!|完成！|完成！|완성!|¡Completado!|Concluído!|Terminé !|Geschafft!|Completato!|สำเร็จ!|Selesai!
A 60-cell board using each of the 12 pieces once.|60 格棋盘，12 种骨牌各用一次。|60 格棋盤，12 種骨牌各用一次。|60칸 판에 12개 조각을 각각 한 번씩.|Un tablero de 60 casillas con cada una de las 12 piezas.|Um tabuleiro de 60 casas com cada uma das 12 peças.|Un plateau de 60 cases avec chacune des 12 pièces.|Ein 60-Felder-Brett mit jedem der 12 Teile einmal.|Una tavola da 60 caselle con ognuno dei 12 pezzi.|กระดาน 60 ช่องโดยใช้ชิ้นทั้ง 12 อย่างละครั้ง|Papan 60 kotak dengan 12 keping masing-masing sekali.
Pure pentomino list|纯五格骨牌列表|純五格骨牌列表|순수 펜토미노 목록|Lista de pentominós puros|Lista de pentaminós puros|Liste des pentominos purs|Liste reiner Pentominos|Elenco pentamini puri|รายการเพนโตมิโนแท้|Daftar pentomino murni
Next puzzle|下一题|下一題|다음 문제|Siguiente puzle|Próximo quebra-cabeça|Puzzle suivant|Nächstes Puzzle|Puzzle successivo|ปริศนาถัดไป|Teka-teki berikutnya
Photo unlocked! Added to your collection.|照片已解锁！已加入收藏。|照片已解鎖！已加入收藏。|사진 해금! 컬렉션에 추가했습니다.|¡Foto desbloqueada! Añadida a tu colección.|Foto liberada! Adicionada à sua coleção.|Photo débloquée ! Ajoutée à votre collection.|Foto freigeschaltet! Zur Sammlung hinzugefügt.|Foto sbloccata! Aggiunta alla collezione.|ปลดล็อกภาพแล้ว! เพิ่มในคอลเลกชัน|Foto terbuka! Ditambahkan ke koleksi.
View collection|查看收藏|查看收藏|컬렉션 보기|Ver colección|Ver coleção|Voir la collection|Sammlung ansehen|Vedi collezione|ดูคอลเลกชัน|Lihat koleksi
Complete HARD to unlock the photo.|通关 HARD 即可解锁照片。|通關 HARD 即可解鎖照片。|HARD를 완료하면 사진이 해금됩니다.|Completa HARD para desbloquear la foto.|Conclua HARD para liberar a foto.|Terminez HARD pour débloquer la photo.|HARD abschließen, um das Foto freizuschalten.|Completa HARD per sbloccare la foto.|ผ่าน HARD เพื่อปลดล็อกภาพ|Selesaikan HARD untuk membuka foto.
View in book|在图鉴中查看|在圖鑑中查看|도감에서 보기|Ver en la guía|Ver no guia|Voir dans l’encyclopédie|Im Buch ansehen|Vedi nella guida|ดูในสารานุกรม|Lihat di buku
Next difficulty|下一个难度|下一個難度|다음 난이도|Siguiente dificultad|Próxima dificuldade|Difficulté suivante|Nächste Schwierigkeit|Difficoltà successiva|ระดับถัดไป|Kesulitan berikutnya
Correct|正确|正確|정답|Aciertos|Acertos|Bonnes réponses|Richtig|Corrette|ตอบถูก|Benar
What is this vehicle?|这是什么交通工具？|這是什麼交通工具？|이 탈것은 무엇일까요?|¿Qué vehículo es este?|Que veículo é este?|Quel est ce véhicule ?|Welches Fahrzeug ist das?|Che veicolo è?|นี่คือยานพาหนะอะไร|Kendaraan apa ini?
Correct!|正确！|正確！|정답!|¡Correcto!|Correto!|Correct !|Richtig!|Giusto!|ถูกต้อง!|Benar!
Answer: |答案：|答案：|정답: |Respuesta: |Resposta: |Réponse : |Antwort: |Risposta: |คำตอบ: |Jawaban: 
Next question|下一题|下一題|다음 문제|Siguiente pregunta|Próxima pergunta|Question suivante|Nächste Frage|Domanda successiva|คำถามถัดไป|Pertanyaan berikutnya
Restart this puzzle?|重新开始这个拼图？|重新開始這個拼圖？|이 퍼즐을 처음부터 다시 할까요?|¿Reiniciar este puzle?|Reiniciar este quebra-cabeça?|Recommencer ce puzzle ?|Dieses Puzzle neu starten?|Riavviare questo puzzle?|เริ่มปริศนานี้ใหม่?|Mulai ulang teka-teki ini?
Preview|预览|預覽|미리보기|Vista|Prévia|Aperçu|Vorschau|Anteprima|ตัวอย่าง|Pratinjau
Remaining|剩余|剩餘|남은 조각|Restantes|Restantes|Restantes|Übrig|Rimanenti|เหลือ|Sisa
Board zoom|棋盘缩放|棋盤縮放|판 확대|Zoom del tablero|Zoom do tabuleiro|Zoom du plateau|Brett-Zoom|Zoom tavola|ซูมกระดาน|Zoom papan
Only a correct shape and position reveals color. Select and place a piece.|只有形状与位置都正确才会显示颜色。选择并放置骨牌。|只有形狀與位置都正確才會顯示顏色。選擇並放置骨牌。|모양과 위치가 모두 맞아야 색이 나타납니다. 조각을 골라 놓으세요.|Solo una forma y posición correctas revelan el color. Elige y coloca una pieza.|Somente forma e posição corretas revelam a cor. Escolha e coloque uma peça.|Seule une forme et une position correctes révèlent la couleur. Choisissez et placez une pièce.|Nur richtige Form und Position zeigen Farbe. Wähle ein Teil und lege es ab.|Solo forma e posizione corrette rivelano il colore. Scegli e posiziona un pezzo.|รูปและตำแหน่งที่ถูกต้องเท่านั้นจึงจะแสดงสี เลือกและวางชิ้น|Hanya bentuk dan posisi yang benar yang menampilkan warna. Pilih dan letakkan keping.
Pieces|骨牌|骨牌|조각|Piezas|Peças|Pièces|Teile|Pezzi|ชิ้นส่วน|Keping
Selected|已选择|已選擇|선택됨|Seleccionado|Selecionado|Sélectionné|Ausgewählt|Selezionato|เลือกแล้ว|Dipilih
Collapse|收起|收合|접기|Contraer|Recolher|Réduire|Einklappen|Riduci|ย่อ|Ciutkan
Expand|展开|展開|펼치기|Ampliar|Expandir|Développer|Ausklappen|Espandi|ขยาย|Perluas
Piece|骨牌|骨牌|조각|Pieza|Peça|Pièce|Teil|Pezzo|ชิ้น|Keping
Rotate|旋转|旋轉|회전|Girar|Girar|Tourner|Drehen|Ruota|หมุน|Putar
Flip H|左右翻转|左右翻轉|좌우 반전|Voltear H|Inverter H|Retourner H|Spiegeln H|Rifletti H|พลิกซ้ายขวา|Balik H
Flip V|上下翻转|上下翻轉|상하 반전|Voltear V|Inverter V|Retourner V|Spiegeln V|Rifletti V|พลิกบนล่าง|Balik V
Remove|取下|取下|빼기|Quitar|Remover|Retirer|Entfernen|Rimuovi|นำออก|Lepas
Hint|提示|提示|힌트|Pista|Dica|Indice|Hinweis|Suggerimento|คำใบ้|Petunjuk
Restart|重新开始|重新開始|다시 시작|Reiniciar|Reiniciar|Recommencer|Neu starten|Riavvia|เริ่มใหม่|Mulai ulang
Hints on|提示开启|提示開啟|힌트 켜기|Pistas activas|Dicas ativas|Indices activés|Hinweise an|Suggerimenti attivi|เปิดคำใบ้|Petunjuk aktif
Cannot place here.|这里放不下。|這裡放不下。|여기에는 놓을 수 없습니다.|No cabe aquí.|Não cabe aqui.|Impossible de placer ici.|Passt hier nicht.|Non entra qui.|วางตรงนี้ไม่ได้|Tidak bisa diletakkan di sini.
Today’s vehicle: |今天的交通工具：|今天的交通工具：|오늘의 탈것: |Vehículo de hoy: |Veículo de hoje: |Véhicule du jour : |Fahrzeug von heute: |Veicolo di oggi: |ยานพาหนะวันนี้: |Kendaraan hari ini: 
Start!|出发！|出發！|출발!|¡Vamos!|Vamos!|C’est parti !|Los!|Via!|ไปเลย!|Mulai!
Skip|跳过|跳過|건너뛰기|Saltar|Pular|Passer|Überspringen|Salta|ข้าม|Lewati
Beginner|初级|初級|초급|Principiante|Iniciante|Débutant|Anfänger|Principiante|ระดับเริ่มต้น|Pemula
Intermediate|中级|中級|중급|Intermedio|Intermediário|Intermédiaire|Fortgeschritten|Intermedio|ระดับกลาง|Menengah
Advanced|高级|高級|고급|Avanzado|Avançado|Avancé|Experte|Avanzato|ระดับสูง|Mahir
Free|免费|免費|무료|Gratis|Grátis|Gratuit|Kostenlos|Gratis|ฟรี|Gratis
Free plan|免费版|免費版|무료 플랜|Plan gratis|Plano grátis|Version gratuite|Gratisversion|Piano gratuito|แผนฟรี|Paket gratis
PRO plan|PRO 版|PRO 版|PRO 플랜|Plan PRO|Plano PRO|Version PRO|PRO-Version|Piano PRO|แผน PRO|Paket PRO
Beginner stages are free. Clear both Beginner stages of a vehicle to open its Intermediate stages for free.|初级关卡免费。通关某交通工具的两个初级关卡，即可免费解锁其中级关卡。|初級關卡免費。通關某交通工具的兩個初級關卡，即可免費解鎖其中級關卡。|초급 스테이지는 무료입니다. 탈것 하나의 초급 스테이지 두 개를 완료하면 중급 스테이지가 무료로 열립니다.|Las fases de Principiante son gratis. Completa las dos de un vehículo para abrir sus fases Intermedias gratis.|As fases de Iniciante são grátis. Conclua as duas de um veículo para abrir as Intermediárias de graça.|Les niveaux Débutant sont gratuits. Terminez les deux d’un véhicule pour ouvrir ses niveaux Intermédiaire gratuitement.|Anfänger-Stufen sind kostenlos. Löse beide eines Fahrzeugs, um seine Fortgeschritten-Stufen gratis zu öffnen.|I livelli Principiante sono gratis. Completa i due di un veicolo per aprire gratis i livelli Intermedio.|ด่านเริ่มต้นฟรี ผ่านทั้งสองด่านของยานพาหนะหนึ่งเพื่อเปิดด่านกลางฟรี|Level Pemula gratis. Selesaikan kedua level Pemula sebuah kendaraan untuk membuka level Menengah gratis.
Clear both Beginner stages to unlock Intermediate|通关两个初级关卡解锁中级|通關兩個初級關卡解鎖中級|초급 2개를 완료하면 중급 해금|Completa las dos fases de Principiante para abrir Intermedio|Conclua as duas fases de Iniciante para abrir Intermediário|Terminez les deux niveaux Débutant pour ouvrir Intermédiaire|Beide Anfänger-Stufen lösen, um Fortgeschritten zu öffnen|Completa i due livelli Principiante per aprire Intermedio|ผ่านด่านเริ่มต้นทั้งสองเพื่อเปิดระดับกลาง|Selesaikan kedua level Pemula untuk membuka Menengah
Advanced stages are part of PRO|高级关卡属于 PRO|高級關卡屬於 PRO|고급 스테이지는 PRO 전용|Las fases Avanzadas son parte de PRO|As fases Avançadas fazem parte do PRO|Les niveaux Avancé font partie de PRO|Experten-Stufen sind Teil von PRO|I livelli Avanzato fanno parte di PRO|ด่านสูงเป็นส่วนหนึ่งของ PRO|Level Mahir bagian dari PRO
PRO only|仅限 PRO|僅限 PRO|PRO 전용|Solo PRO|Somente PRO|PRO uniquement|Nur PRO|Solo PRO|เฉพาะ PRO|Hanya PRO
Unlocked by clearing Beginner|通关初级后解锁|通關初級後解鎖|초급 완료 시 해금|Se abre al completar Principiante|Abre ao concluir Iniciante|Ouvert en terminant Débutant|Öffnet nach Anfänger|Si apre completando Principiante|เปิดเมื่อผ่านระดับเริ่มต้น|Terbuka setelah menyelesaikan Pemula
View PRO|查看 PRO|查看 PRO|PRO 보기|Ver PRO|Ver PRO|Voir PRO|PRO ansehen|Vedi PRO|ดู PRO|Lihat PRO
PENTO VEHICLES PRO|PENTO VEHICLES PRO|PENTO VEHICLES PRO|PENTO VEHICLES PRO|PENTO VEHICLES PRO|PENTO VEHICLES PRO|PENTO VEHICLES PRO|PENTO VEHICLES PRO|PENTO VEHICLES PRO|PENTO VEHICLES PRO|PENTO VEHICLES PRO
One-time purchase|一次性购买|一次購買|1회 구매|Compra única|Compra única|Achat unique|Einmalkauf|Acquisto unico|ซื้อครั้งเดียว|Pembelian sekali
All 100 Advanced stages|全部 100 个高级关卡|全部 100 個高級關卡|고급 스테이지 100개 전부|Las 100 fases Avanzadas|Todas as 100 fases Avançadas|Les 100 niveaux Avancé|Alle 100 Experten-Stufen|Tutti i 100 livelli Avanzato|ด่านสูงทั้ง 100 ด่าน|Semua 100 level Mahir
Every photo in the vehicle book|图鉴中的全部照片|圖鑑中的全部照片|도감의 모든 사진|Todas las fotos de la guía|Todas as fotos do guia|Toutes les photos de l’encyclopédie|Alle Fotos im Fahrzeugbuch|Tutte le foto della guida|ภาพทั้งหมดในสารานุกรม|Semua foto di buku kendaraan
All Beginner and Intermediate stages stay free|初级和中级关卡全部保持免费|初級和中級關卡全部保持免費|초급·중급 스테이지는 계속 무료|Las fases de Principiante e Intermedio siguen gratis|As fases de Iniciante e Intermediário continuam grátis|Les niveaux Débutant et Intermédiaire restent gratuits|Anfänger- und Fortgeschritten-Stufen bleiben gratis|I livelli Principiante e Intermedio restano gratis|ด่านเริ่มต้นและกลางยังฟรี|Level Pemula dan Menengah tetap gratis
No ads and no further charges|无广告，无追加收费|無廣告，無追加收費|광고 없음, 추가 결제 없음|Sin anuncios ni cargos adicionales|Sem anúncios e sem cobranças extras|Sans publicité ni frais supplémentaires|Keine Werbung, keine weiteren Kosten|Niente pubblicità né costi aggiuntivi|ไม่มีโฆษณาและไม่มีค่าใช้จ่ายเพิ่ม|Tanpa iklan dan tanpa biaya tambahan
Buy PRO|购买 PRO|購買 PRO|PRO 구매|Comprar PRO|Comprar PRO|Acheter PRO|PRO kaufen|Acquista PRO|ซื้อ PRO|Beli PRO
Restore purchases|恢复购买|恢復購買|구매 복원|Restaurar compras|Restaurar compras|Restaurer les achats|Käufe wiederherstellen|Ripristina acquisti|กู้คืนการซื้อ|Pulihkan pembelian
PRO unlocked|PRO 已解锁|PRO 已解鎖|PRO 해금|PRO desbloqueado|PRO desbloqueado|PRO débloqué|PRO freigeschaltet|PRO sbloccato|ปลดล็อก PRO แล้ว|PRO terbuka
Checking the store…|正在确认商店…|正在確認商店…|스토어 확인 중…|Comprobando la tienda…|Verificando a loja…|Vérification de la boutique…|Store wird geprüft…|Verifica dello store…|กำลังตรวจสอบร้านค้า…|Memeriksa toko…
Loading price…|正在获取价格…|正在取得價格…|가격 불러오는 중…|Cargando el precio…|Carregando o preço…|Chargement du prix…|Preis wird geladen…|Caricamento prezzo…|กำลังโหลดราคา…|Memuat harga…
Purchase pending|购买等待中|購買等待中|구매 대기 중|Compra pendiente|Compra pendente|Achat en attente|Kauf ausstehend|Acquisto in sospeso|รอการซื้อ|Pembelian tertunda
Purchase cancelled|已取消购买|已取消購買|구매 취소됨|Compra cancelada|Compra cancelada|Achat annulé|Kauf abgebrochen|Acquisto annullato|ยกเลิกการซื้อ|Pembelian dibatalkan
The product is not available right now.|目前无法购买该商品。|目前無法購買該商品。|지금은 상품을 이용할 수 없습니다.|El producto no está disponible ahora.|O produto não está disponível agora.|Le produit n’est pas disponible pour le moment.|Das Produkt ist derzeit nicht verfügbar.|Il prodotto non è disponibile ora.|สินค้านี้ไม่พร้อมจำหน่ายขณะนี้|Produk tidak tersedia saat ini.
The purchase could not be verified.|无法验证本次购买。|無法驗證本次購買。|구매를 확인할 수 없습니다.|No se pudo verificar la compra.|Não foi possível verificar a compra.|L’achat n’a pas pu être vérifié.|Der Kauf konnte nicht bestätigt werden.|Impossibile verificare l’acquisto.|ยืนยันการซื้อไม่ได้|Pembelian tidak dapat diverifikasi.
Purchases restored|已恢复购买|已恢復購買|구매를 복원했습니다|Compras restauradas|Compras restauradas|Achats restaurés|Käufe wiederhergestellt|Acquisti ripristinati|กู้คืนการซื้อแล้ว|Pembelian dipulihkan
Nothing to restore|没有可恢复的购买|沒有可恢復的購買|복원할 구매가 없습니다|No hay compras que restaurar|Não há compras para restaurar|Aucun achat à restaurer|Keine Käufe zum Wiederherstellen|Nessun acquisto da ripristinare|ไม่มีการซื้อให้กู้คืน|Tidak ada pembelian untuk dipulihkan
Purchases are available in the iOS app.|购买功能仅在 iOS 应用中提供。|購買功能僅在 iOS 應用中提供。|구매는 iOS 앱에서 이용할 수 있습니다.|Las compras están disponibles en la app de iOS.|As compras estão disponíveis no app para iOS.|Les achats sont disponibles dans l’app iOS.|Käufe sind in der iOS-App verfügbar.|Gli acquisti sono disponibili nell’app iOS.|การซื้อมีในแอป iOS|Pembelian tersedia di aplikasi iOS.
This preview unlocks PRO on this device without any charge.|此预览版仅在本设备上免费解锁 PRO，不会产生任何费用。|此預覽版僅在本裝置上免費解鎖 PRO，不會產生任何費用。|이 미리보기는 이 기기에서만 무료로 PRO를 열며 결제가 없습니다.|Esta vista previa desbloquea PRO en este dispositivo sin cargo alguno.|Esta prévia libera o PRO neste dispositivo sem qualquer cobrança.|Cet aperçu débloque PRO sur cet appareil sans aucun frais.|Diese Vorschau schaltet PRO auf diesem Gerät ohne Kosten frei.|Questa anteprima sblocca PRO su questo dispositivo senza alcun addebito.|ตัวอย่างนี้ปลดล็อก PRO ในเครื่องนี้โดยไม่มีค่าใช้จ่าย|Pratinjau ini membuka PRO di perangkat ini tanpa biaya.
Purchases are unavailable in this build.|此版本无法购买。|此版本無法購買。|이 빌드에서는 구매할 수 없습니다.|Las compras no están disponibles en esta versión.|As compras não estão disponíveis nesta versão.|Les achats ne sont pas disponibles dans cette version.|In diesem Build sind Käufe nicht verfügbar.|Gli acquisti non sono disponibili in questa build.|การซื้อไม่พร้อมในเวอร์ชันนี้|Pembelian tidak tersedia di versi ini.
Status|状态|狀態|상태|Estado|Status|Statut|Status|Stato|สถานะ|Status
Purchased|已购买|已購買|구매 완료|Comprado|Comprado|Acheté|Gekauft|Acquistato|ซื้อแล้ว|Dibeli
Not purchased|未购买|未購買|미구매|No comprado|Não comprado|Non acheté|Nicht gekauft|Non acquistato|ยังไม่ได้ซื้อ|Belum dibeli
Price|价格|價格|가격|Precio|Preço|Prix|Preis|Prezzo|ราคา|Harga
Your plan|你的版本|你的版本|내 플랜|Tu plan|Seu plano|Votre version|Dein Plan|Il tuo piano|แผนของคุณ|Paket Anda
Beginner cleared — Intermediate unlocked!|初级已通关 — 中级已解锁！|初級已通關 — 中級已解鎖！|초급 완료 — 중급 해금!|¡Principiante completado: Intermedio desbloqueado!|Iniciante concluído — Intermediário liberado!|Débutant terminé — Intermédiaire débloqué !|Anfänger geschafft — Fortgeschritten freigeschaltet!|Principiante completato: Intermedio sbloccato!|ผ่านระดับเริ่มต้นแล้ว — ปลดล็อกระดับกลาง!|Pemula selesai — Menengah terbuka!
Photo book fully unlocked|图鉴照片全部解锁|圖鑑照片全部解鎖|도감 사진 모두 해금|Todas las fotos desbloqueadas|Todas as fotos liberadas|Toutes les photos débloquées|Alle Fotos freigeschaltet|Tutte le foto sbloccate|ปลดล็อกภาพทั้งหมดแล้ว|Semua foto terbuka
About|关于|關於|정보|Acerca de|Sobre|À propos|Über|Informazioni|เกี่ยวกับ|Tentang
Privacy policy|隐私政策|隱私權政策|개인정보 처리방침|Política de privacidad|Política de privacidade|Politique de confidentialité|Datenschutz|Informativa sulla privacy|นโยบายความเป็นส่วนตัว|Kebijakan privasi
Version 1.0.0|版本 1.0.0|版本 1.0.0|버전 1.0.0|Versión 1.0.0|Versão 1.0.0|Version 1.0.0|Version 1.0.0|Versione 1.0.0|เวอร์ชัน 1.0.0|Versi 1.0.0
Offline play. Your progress is saved on this device.|离线游玩。进度保存在此设备。|離線遊玩。進度保存在此裝置。|오프라인 플레이. 진행 상황은 이 기기에 저장됩니다.|Juego sin conexión. El progreso se guarda en este dispositivo.|Jogo offline. O progresso fica neste dispositivo.|Jeu hors ligne. La progression est enregistrée sur cet appareil.|Offline spielen. Fortschritt wird auf diesem Gerät gespeichert.|Gioco offline. I progressi restano su questo dispositivo.|เล่นออฟไลน์ บันทึกความคืบหน้าในเครื่องนี้|Main offline. Progres tersimpan di perangkat ini.
Purchases and restoration use Apple StoreKit. The developer never sees your payment details.|购买与恢复通过 Apple StoreKit 完成，开发者不会看到你的支付信息。|購買與恢復透過 Apple StoreKit 完成，開發者不會看到你的付款資訊。|구매와 복원은 Apple StoreKit을 사용하며 개발자는 결제 정보를 볼 수 없습니다.|Las compras y la restauración usan Apple StoreKit. El desarrollador nunca ve tus datos de pago.|As compras e a restauração usam o Apple StoreKit. O desenvolvedor nunca vê seus dados de pagamento.|Les achats et la restauration utilisent Apple StoreKit. Le développeur ne voit jamais vos données de paiement.|Käufe und Wiederherstellung nutzen Apple StoreKit. Der Entwickler sieht nie deine Zahlungsdaten.|Acquisti e ripristino usano Apple StoreKit. Lo sviluppatore non vede mai i dati di pagamento.|การซื้อและการกู้คืนใช้ Apple StoreKit ผู้พัฒนาไม่เห็นข้อมูลการชำระเงิน|Pembelian dan pemulihan memakai Apple StoreKit. Pengembang tidak pernah melihat data pembayaranmu.
100 vehicles · 515 boards|100 种交通工具 · 515 个盘面|100 種交通工具 · 515 個盤面|탈것 100종 · 515개 판|100 vehículos · 515 tableros|100 veículos · 515 tabuleiros|100 véhicules · 515 plateaux|100 Fahrzeuge · 515 Bretter|100 veicoli · 515 tavole|ยานพาหนะ 100 ชนิด · 515 กระดาน|100 kendaraan · 515 papan
Beginner progress|初级进度|初級進度|초급 진행|Progreso de Principiante|Progresso de Iniciante|Progression Débutant|Anfänger-Fortschritt|Progresso Principiante|ความคืบหน้าระดับเริ่มต้น|Progres Pemula
Clear both Beginner stages.|请通关两个初级关卡。|請通關兩個初級關卡。|초급 스테이지 두 개를 완료하세요.|Completa las dos fases de Principiante.|Conclua as duas fases de Iniciante.|Terminez les deux niveaux Débutant.|Löse beide Anfänger-Stufen.|Completa i due livelli Principiante.|ผ่านด่านเริ่มต้นทั้งสอง|Selesaikan kedua level Pemula.
Open PRO|打开 PRO|開啟 PRO|PRO 열기|Abrir PRO|Abrir PRO|Ouvrir PRO|PRO öffnen|Apri PRO|เปิด PRO|Buka PRO
All photos open|全部照片已开放|全部照片已開放|모든 사진 공개|Todas las fotos abiertas|Todas as fotos abertas|Toutes les photos ouvertes|Alle Fotos offen|Tutte le foto aperte|ภาพทั้งหมดเปิดแล้ว|Semua foto terbuka
This stage is part of PRO.|此关卡属于 PRO。|此關卡屬於 PRO。|이 스테이지는 PRO 전용입니다.|Esta fase forma parte de PRO.|Esta fase faz parte do PRO.|Ce niveau fait partie de PRO.|Diese Stufe gehört zu PRO.|Questo livello fa parte di PRO.|ด่านนี้เป็นส่วนหนึ่งของ PRO|Level ini bagian dari PRO.
Intermediate unlocked|中级已解锁|中級已解鎖|중급 해금|Intermedio desbloqueado|Intermediário liberado|Intermédiaire débloqué|Fortgeschritten freigeschaltet|Intermedio sbloccato|ปลดล็อกระดับกลางแล้ว|Menengah terbuka
Keep playing to unlock Intermediate.|继续游玩以解锁中级。|繼續遊玩以解鎖中級。|계속 플레이해 중급을 해금하세요.|Sigue jugando para abrir Intermedio.|Continue jogando para abrir Intermediário.|Continuez à jouer pour ouvrir Intermédiaire.|Weiterspielen, um Fortgeschritten zu öffnen.|Continua a giocare per aprire Intermedio.|เล่นต่อเพื่อปลดล็อกระดับกลาง|Terus bermain untuk membuka Menengah.
Buy once, keep forever.|一次购买，永久保留。|一次購買，永久保留。|한 번 구매로 계속 사용.|Compra una vez, para siempre.|Compre uma vez, para sempre.|Achetez une fois, gardez pour toujours.|Einmal kaufen, für immer behalten.|Acquista una volta, per sempre.|ซื้อครั้งเดียวใช้ได้ตลอด|Beli sekali, pakai selamanya.
PRO is active on this device.|PRO 已在此设备启用。|PRO 已在此裝置啟用。|이 기기에서 PRO가 활성화되었습니다.|PRO está activo en este dispositivo.|O PRO está ativo neste dispositivo.|PRO est actif sur cet appareil.|PRO ist auf diesem Gerät aktiv.|PRO è attivo su questo dispositivo.|PRO เปิดใช้งานในเครื่องนี้แล้ว|PRO aktif di perangkat ini.
Price shown by the App Store at purchase.|价格以购买时 App Store 显示为准。|價格以購買時 App Store 顯示為準。|가격은 구매 시 App Store에 표시되는 금액입니다.|El precio lo muestra la App Store al comprar.|O preço é o mostrado pela App Store na compra.|Le prix affiché est celui de l’App Store au moment de l’achat.|Der Preis wird beim Kauf vom App Store angezeigt.|Il prezzo è quello mostrato dall’App Store all’acquisto.|ราคาตามที่ App Store แสดงตอนซื้อ|Harga sesuai yang ditampilkan App Store saat membeli.
Web preview (no charge)|网页预览（不收费）|網頁預覽（不收費）|웹 미리보기 (결제 없음)|Vista previa web (sin cargo)|Prévia web (sem cobrança)|Aperçu web (sans frais)|Web-Vorschau (kostenlos)|Anteprima web (senza addebito)|ตัวอย่างเว็บ (ไม่มีค่าใช้จ่าย)|Pratinjau web (tanpa biaya)
What PRO opens|PRO 解锁的内容|PRO 解鎖的內容|PRO로 열리는 것|Lo que abre PRO|O que o PRO libera|Ce que PRO débloque|Was PRO freischaltet|Cosa sblocca PRO|สิ่งที่ PRO ปลดล็อก|Apa yang dibuka PRO
One-time purchase: every Advanced stage and the whole vehicle book.|一次购买，解锁全部高级关卡与整本图鉴。|一次購買，解鎖全部高級關卡與整本圖鑑。|한 번 구매로 모든 고급 스테이지와 도감 전체를.|Una compra: todas las fases Avanzadas y toda la guía.|Uma compra: todas as fases Avançadas e todo o guia.|Un achat : tous les niveaux Avancé et toute l’encyclopédie.|Ein Kauf: alle Experten-Stufen und das ganze Fahrzeugbuch.|Un acquisto: tutti i livelli Avanzato e tutta la guida.|ซื้อครั้งเดียว: ด่านสูงทั้งหมดและสารานุกรมทั้งเล่ม|Sekali beli: semua level Mahir dan seluruh buku kendaraan.
PRO unlocked. Advanced stages and the whole book are open.|PRO 已解锁。高级关卡与整本图鉴已开放。|PRO 已解鎖。高級關卡與整本圖鑑已開放。|PRO 해금. 고급 스테이지와 도감 전체가 열렸습니다.|PRO desbloqueado. Las fases Avanzadas y toda la guía están abiertas.|PRO liberado. As fases Avançadas e todo o guia estão abertos.|PRO débloqué. Les niveaux Avancé et toute l’encyclopédie sont ouverts.|PRO freigeschaltet. Experten-Stufen und das ganze Buch sind offen.|PRO sbloccato. Livelli Avanzato e tutta la guida sono aperti.|ปลดล็อก PRO แล้ว ด่านสูงและสารานุกรมทั้งเล่มเปิดแล้ว|PRO terbuka. Level Mahir dan seluruh buku sudah terbuka.
Purchase pending. It will unlock after approval.|购买等待中。批准后将自动解锁。|購買等待中。批准後將自動解鎖。|구매 대기 중. 승인되면 자동으로 해금됩니다.|Compra pendiente. Se desbloqueará tras la aprobación.|Compra pendente. Será liberada após a aprovação.|Achat en attente. Il sera débloqué après validation.|Kauf ausstehend. Er wird nach der Freigabe entsperrt.|Acquisto in sospeso. Si sbloccherà dopo l’approvazione.|รอการซื้อ จะปลดล็อกหลังได้รับการอนุมัติ|Pembelian tertunda. Akan terbuka setelah disetujui.
The purchase could not be verified. Please try again.|无法验证本次购买，请重试。|無法驗證本次購買，請重試。|구매를 확인할 수 없습니다. 다시 시도해 주세요.|No se pudo verificar la compra. Inténtalo de nuevo.|Não foi possível verificar a compra. Tente novamente.|L’achat n’a pas pu être vérifié. Réessayez.|Der Kauf konnte nicht bestätigt werden. Bitte erneut versuchen.|Impossibile verificare l’acquisto. Riprova.|ยืนยันการซื้อไม่ได้ กรุณาลองอีกครั้ง|Pembelian tidak dapat diverifikasi. Coba lagi.
Refresh purchase information|刷新购买信息|重新整理購買資訊|구매 정보 새로고침|Actualizar la información de compra|Atualizar as informações de compra|Actualiser les informations d’achat|Kaufinformationen aktualisieren|Aggiorna le informazioni di acquisto|รีเฟรชข้อมูลการซื้อ|Muat ulang informasi pembelian
Intermediate stages open with PRO too|中级关卡也可通过 PRO 立即开放|中級關卡也可透過 PRO 立即開放|중급 스테이지도 PRO로 바로 열립니다|Las fases Intermedias también se abren con PRO|As fases Intermediárias também abrem com o PRO|Les niveaux Intermédiaire s’ouvrent aussi avec PRO|Auch Fortgeschritten-Stufen öffnen sich mit PRO|Anche i livelli Intermedio si aprono con PRO|ด่านกลางเปิดได้ทันทีด้วย PRO|Level Menengah juga terbuka dengan PRO
Normal|标准|標準|보통|Normal|Normal|Normal|Normal|Normale|ปกติ|Normal
Large|大|大|크게|Grande|Grande|Grand|Groß|Grande|ใหญ่|Besar
Extra large|特大|特大|아주 크게|Muy grande|Muito grande|Très grand|Sehr groß|Molto grande|ใหญ่มาก|Sangat besar
Advanced stages and the whole book are open|高级关卡与整本图鉴已开放|高級關卡與整本圖鑑已開放|고급 스테이지와 도감 전체가 열렸습니다|Las fases Avanzadas y toda la guía están abiertas|As fases Avançadas e todo o guia estão abertos|Les niveaux Avancé et toute l’encyclopédie sont ouverts|Experten-Stufen und das ganze Buch sind offen|Livelli Avanzato e tutta la guida sono aperti|ด่านสูงและสารานุกรมทั้งเล่มเปิดแล้ว|Level Mahir dan seluruh buku sudah terbuka
Beginner is free · Intermediate opens when Beginner is cleared|初级免费 · 通关初级后开放中级|初級免費 · 通關初級後開放中級|초급 무료 · 초급 완료 시 중급 개방|Principiante gratis · Intermedio se abre al completarlo|Iniciante grátis · Intermediário abre ao concluir|Débutant gratuit · Intermédiaire s’ouvre après l’avoir terminé|Anfänger gratis · Fortgeschritten öffnet nach Abschluss|Principiante gratis · Intermedio si apre al completamento|เริ่มต้นฟรี · เปิดระดับกลางเมื่อผ่านระดับเริ่มต้น|Pemula gratis · Menengah terbuka setelah Pemula selesai
Purchase cancelled.|已取消购买。|已取消購買。|구매를 취소했습니다.|Compra cancelada.|Compra cancelada.|Achat annulé.|Kauf abgebrochen.|Acquisto annullato.|ยกเลิกการซื้อแล้ว|Pembelian dibatalkan.
Advanced stages are part of PRO.|高级关卡属于 PRO。|高級關卡屬於 PRO。|고급 스테이지는 PRO 전용입니다.|Las fases Avanzadas forman parte de PRO.|As fases Avançadas fazem parte do PRO.|Les niveaux Avancé font partie de PRO.|Experten-Stufen gehören zu PRO.|I livelli Avanzato fanno parte di PRO.|ด่านสูงเป็นส่วนหนึ่งของ PRO|Level Mahir bagian dari PRO.
PRO benefits|PRO 特权|PRO 特權|PRO 혜택|Ventajas de PRO|Vantagens do PRO|Avantages de PRO|PRO-Vorteile|Vantaggi di PRO|สิทธิประโยชน์ PRO|Keuntungan PRO
All 100 Advanced (MASTER) stages|全部100个高级（MASTER）关卡|全部100個高級（MASTER）關卡|고급(MASTER) 스테이지 100개|Las 100 fases Avanzadas (MASTER)|As 100 fases Avançadas (MASTER)|Les 100 niveaux Avancé (MASTER)|Alle 100 Experten-Stufen (MASTER)|Tutti i 100 livelli Avanzato (MASTER)|ด่านสูง (MASTER) ทั้ง 100 ด่าน|Semua 100 level Mahir (MASTER)
HARD and Advanced clears unlock the collection and liven up the park!|通关 HARD／高级关卡，解锁收藏，让公园热闹起来！|通關 HARD／高級關卡，解鎖收藏，讓公園熱鬧起來！|HARD·고급 클리어로 컬렉션 해금, 공원이 활기차집니다!|¡Completar HARD y Avanzado abre la colección y anima el parque!|Concluir HARD e Avançado libera a coleção e anima o parque!|Terminez HARD et Avancé pour ouvrir la collection et animer le parc !|HARD und Experte abschließen öffnet die Sammlung und belebt den Park!|Completare HARD e Avanzato sblocca la collezione e anima il parco!|ผ่าน HARD/ระดับสูงเพื่อปลดล็อกคอลเลกชันและทำให้สวนคึกคัก!|Selesaikan HARD/Mahir untuk membuka koleksi dan menghidupkan taman!
One purchase opens all 100 Advanced stages and Intermediate right away.|一次购买即可解锁全部100个高级关卡，并立即开放中级。|一次購買即可解鎖全部100個高級關卡，並立即開放中級。|한 번 구매로 고급 100개와 중급이 바로 열립니다.|Una compra abre las 100 fases Avanzadas y las Intermedias al instante.|Uma compra abre as 100 fases Avançadas e as Intermediárias na hora.|Un achat ouvre les 100 niveaux Avancé et les niveaux Intermédiaire aussitôt.|Ein Kauf öffnet alle 100 Experten-Stufen und sofort Fortgeschritten.|Un acquisto apre tutti i 100 livelli Avanzato e subito gli Intermedi.|ซื้อครั้งเดียวเปิดด่านสูงทั้ง 100 และด่านกลางทันที|Sekali beli membuka 100 level Mahir dan Menengah langsung.
All 100 Advanced stages and the collection are open|全部100个高级关卡与收藏已开放|全部100個高級關卡與收藏已開放|고급 100개와 컬렉션이 열렸습니다|Las 100 fases Avanzadas y la colección están abiertas|As 100 fases Avançadas e a coleção estão abertas|Les 100 niveaux Avancé et la collection sont ouverts|Alle 100 Experten-Stufen und die Sammlung sind offen|Tutti i 100 livelli Avanzato e la collezione sono aperti|ด่านสูงทั้ง 100 และคอลเลกชันเปิดแล้ว|Semua 100 level Mahir dan koleksi terbuka
PRO unlocked. Advanced stages and the collection are open.|PRO 已解锁。高级关卡与收藏已开放。|PRO 已解鎖。高級關卡與收藏已開放。|PRO 해금. 고급 스테이지와 컬렉션이 열렸습니다.|PRO desbloqueado. Las fases Avanzadas y la colección están abiertas.|PRO liberado. As fases Avançadas e a coleção estão abertas.|PRO débloqué. Les niveaux Avancé et la collection sont ouverts.|PRO freigeschaltet. Experten-Stufen und die Sammlung sind offen.|PRO sbloccato. Livelli Avanzato e la collezione sono aperti.|ปลดล็อก PRO แล้ว ด่านสูงและคอลเลกชันเปิดแล้ว|PRO terbuka. Level Mahir dan koleksi sudah terbuka.
Settings and progress stay free.|设置与进度功能保持免费。|設定與進度功能保持免費。|설정과 진행 저장은 무료입니다.|Los ajustes y el progreso siguen gratis.|Ajustes e progresso continuam grátis.|Réglages et progression restent gratuits.|Einstellungen und Fortschritt bleiben gratis.|Impostazioni e progressi restano gratis.|การตั้งค่าและบันทึกความคืบหน้าฟรี|Pengaturan dan progres tetap gratis.
See the whole town|查看整个城市|查看整個城市|마을 전체 보기|Ver toda la ciudad|Ver a cidade inteira|Voir toute la ville|Ganze Stadt ansehen|Vedi tutta la città|ดูเมืองทั้งเมือง|Lihat seluruh kota
One finger to orbit · two to pan and zoom · tap a vehicle|单指旋转 · 双指移动和缩放 · 点按车辆|單指旋轉 · 雙指移動和縮放 · 點按車輛|한 손가락으로 회전 · 두 손가락으로 이동·확대 · 차량 탭|Un dedo para girar · dos para mover y acercar · toca un vehículo|Um dedo para girar · dois para mover e ampliar · toque num veículo|Un doigt pour tourner · deux pour déplacer et zoomer · touchez un véhicule|Ein Finger zum Drehen · zwei zum Verschieben und Zoomen · Fahrzeug antippen|Un dito per ruotare · due per spostare e zoomare · tocca un veicolo|หนึ่งนิ้วหมุน · สองนิ้วเลื่อนและซูม · แตะยานพาหนะ|Satu jari untuk memutar · dua untuk menggeser dan zoom · ketuk kendaraan
This device cannot show the 3D park.|此设备无法显示3D公园。|此裝置無法顯示3D公園。|이 기기에서는 3D 공원을 표시할 수 없습니다.|Este dispositivo no puede mostrar el parque 3D.|Este aparelho não pode mostrar o parque 3D.|Cet appareil ne peut pas afficher le parc 3D.|Dieses Gerät kann den 3D-Park nicht anzeigen.|Questo dispositivo non può mostrare il parco 3D.|อุปกรณ์นี้ไม่สามารถแสดงสวน 3D ได้|Perangkat ini tidak dapat menampilkan taman 3D.
Showing another set of vehicles|已切换到另一组车辆|已切換到另一組車輛|다른 차량 묶음을 표시합니다|Mostrando otro grupo de vehículos|Mostrando outro grupo de veículos|Autre série de véhicules affichée|Andere Fahrzeuge werden gezeigt|Mostro un altro gruppo di veicoli|กำลังแสดงชุดยานพาหนะอื่น|Menampilkan kumpulan kendaraan lain
All vehicles are on show|已显示全部车辆|已顯示全部車輛|모든 차량을 표시합니다|Todos los vehículos están a la vista|Todos os veículos estão à vista|Tous les véhicules sont affichés|Alle Fahrzeuge sind zu sehen|Tutti i veicoli sono visibili|แสดงยานพาหนะทั้งหมดแล้ว|Semua kendaraan ditampilkan
Tap to see it at work|点按即可看它工作|點按即可看它工作|탭하면 일하는 모습을 봅니다|Toca para verlo trabajar|Toque para vê-lo trabalhar|Touchez pour le voir travailler|Antippen, um es bei der Arbeit zu sehen|Tocca per vederlo al lavoro|แตะเพื่อดูมันทำงาน|Ketuk untuk melihatnya bekerja
A 3D vehicle park you can drag to turn|可拖动旋转的3D车辆公园|可拖動旋轉的3D車輛公園|드래그로 돌리는 3D 차량 공원|Un parque 3D de vehículos que puedes girar|Um parque 3D de veículos que você pode girar|Un parc 3D de véhicules à faire tourner|Ein 3D-Fahrzeugpark zum Drehen|Un parco 3D di veicoli da ruotare|สวนยานพาหนะ 3D ที่ลากหมุนได้|Taman kendaraan 3D yang bisa diputar
`;

const LOCALES = {};
for (const key of LANGUAGE_KEYS) LOCALES[key] = {};
for (const row of UI_ROWS.split('\n')) {
  const line = row.replace(/\r$/, '');
  if (!line || line.startsWith('#')) continue;
  const cells = line.split('|');
  let i = 0;
  for (const key of LANGUAGE_KEYS.slice(2)) {
    const value = cells[++i];
    if (value) LOCALES[key][cells[0]] = value;
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { LANGUAGE_KEYS, LANGUAGE_NAMES, LANGUAGE_TAGS, LOCALES, UI_ROWS };
}
