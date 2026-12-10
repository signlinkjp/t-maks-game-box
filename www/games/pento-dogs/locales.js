'use strict';
// No.017 hint controls and help text (zh-Hans, zh-Hant, ko, fr, de, es, it, pt, th, id).
Object.assign(translations, {
  'Enable hints':['启用提示','啟用提示','힌트 사용','Activer les indices','Hinweise aktivieren','Activar pistas','Attiva suggerimenti','Ativar dicas','เปิดคำใบ้','Aktifkan petunjuk'],
  'Hints are unlimited and show where a piece belongs. You place it yourself.':['提示不限次数，会显示拼块的正确位置。请自行放置拼块。','提示不限次數，會顯示拼塊的正確位置。請自行放置拼塊。','힌트는 횟수 제한 없이 조각의 정답 위치를 보여 줍니다. 조각은 직접 놓아야 합니다.','Les indices sont illimités et indiquent la bonne place d’une pièce. À vous de la poser.','Hinweise sind unbegrenzt und zeigen die richtige Position eines Teils. Du setzt es selbst ein.','Las pistas son ilimitadas y muestran dónde va una pieza. Tú debes colocarla.','I suggerimenti sono illimitati e mostrano la posizione corretta di un pezzo. Sta a te posizionarlo.','As dicas são ilimitadas e mostram a posição correta de uma peça. Você deve colocá-la.','ใช้คำใบ้ได้ไม่จำกัด โดยจะแสดงตำแหน่งที่ถูกต้องของชิ้นส่วน แต่คุณต้องวางเอง','Petunjuk dapat digunakan tanpa batas dan menunjukkan posisi kepingan yang benar. Kamu harus menempatkannya sendiri.'],
  'Turn hints on or off in Settings or before starting a stage. When on, a faint preview and the Hint button appear.':['可在设置中或开始关卡前开启或关闭提示。开启后会显示淡色预览和提示按钮。','可在設定中或開始關卡前開啟或關閉提示。開啟後會顯示淡色預覽和提示按鈕。','설정이나 스테이지 시작 전에 힌트를 켜거나 끌 수 있습니다. 켜면 흐린 완성 미리보기와 힌트 버튼이 표시됩니다.','Activez ou désactivez les indices dans les réglages ou avant un niveau. Une fois activés, un aperçu discret et le bouton Indice apparaissent.','Hinweise lassen sich in den Einstellungen oder vor einem Level ein- und ausschalten. Wenn sie aktiv sind, erscheinen eine blasse Vorschau und die Hinweistaste.','Activa o desactiva las pistas en Ajustes o antes de empezar un nivel. Si están activadas, verás una vista previa tenue y el botón Pista.','Attiva o disattiva i suggerimenti nelle impostazioni o prima di un livello. Se attivi, appaiono un’anteprima tenue e il pulsante Suggerimento.','Ative ou desative as dicas nas configurações ou antes de começar uma fase. Quando ativadas, aparecem uma prévia suave e o botão Dica.','เปิดหรือปิดคำใบ้ในการตั้งค่าหรือก่อนเริ่มด่าน เมื่อเปิดอยู่จะเห็นภาพตัวอย่างจาง ๆ และปุ่มคำใบ้','Aktifkan atau nonaktifkan petunjuk di Pengaturan atau sebelum memulai level. Saat aktif, pratinjau samar dan tombol Petunjuk akan muncul.']
});
// Additional translations, ordered zh-Hans, zh-Hant, ko, fr, de, es, it, pt, th, id.
for(const line of `
Accompanying carriages|随马车奔跑|隨馬車奔跑|마차 호위|Accompagner les calèches|Kutschen begleiten|Acompañar carruajes|Accompagnare carrozze|Acompanhar carruagens|วิ่งตามรถม้า|Mendampingi kereta kuda
Best moves|最少步数|最少步數|최소 조작|Record de coups|Wenigste Züge|Récord de movimientos|Record di mosse|Recorde de jogadas|จำนวนครั้งน้อยที่สุด|Gerakan terbaik
Black and white and other colors|黑白及其他颜色|黑白及其他顏色|흑백 및 기타 색|Noir et blanc et autres couleurs|Schwarz-Weiß und andere Farben|Blanco y negro y otros colores|Bianco e nero e altri colori|Preto e branco e outras cores|ดำขาวและสีอื่น ๆ|Hitam putih dan warna lain
Black, gray, red, white|黑、灰、红、白|黑、灰、紅、白|검정, 회색, 적색, 흰색|Noir, gris, roux, blanc|Schwarz, Grau, Rot, Weiß|Negro, gris, rojo, blanco|Nero, grigio, rosso, bianco|Preto, cinza, vermelho, branco|ดำ เทา แดง ขาว|Hitam, abu-abu, merah, putih
Black, yellow, chocolate|黑、黄、巧克力色|黑、黃、巧克力色|검정, 노랑, 초콜릿색|Noir, jaune, chocolat|Schwarz, Gelb, Schokoladenbraun|Negro, amarillo, chocolate|Nero, giallo, cioccolato|Preto, amarelo, chocolate|ดำ เหลือง ช็อกโกแลต|Hitam, kuning, cokelat
Breeds discovered|已发现犬种|已發現犬種|발견한 견종|Races découvertes|Entdeckte Rassen|Razas descubiertas|Razze scoperte|Raças descobertas|สายพันธุ์ที่พบ|Ras ditemukan
Broad head and otter tail|宽头与水獭尾|寬頭與水獺尾|넓은 머리와 수달 꼬리|Tête large et queue de loutre|Breiter Kopf und Otterrute|Cabeza ancha y cola de nutria|Testa larga e coda di lontra|Cabeça larga e cauda de lontra|หัวกว้างและหางเหมือนนาก|Kepala lebar dan ekor berang-berang
Brown, black, white, fawn|棕、黑、白、浅黄褐|棕、黑、白、淺黃褐|갈색, 검정, 흰색, 황갈색|Marron, noir, blanc, fauve|Braun, Schwarz, Weiß, Falb|Marrón, negro, blanco, leonado|Marrone, nero, bianco, fulvo|Marrom, preto, branco, fulvo|น้ำตาล ดำ ขาว น้ำตาลอ่อน|Cokelat, hitam, putih, cokelat muda
China (FCI patronage: Great Britain)|中国（FCI 负责国：英国）|中國（FCI 負責國：英國）|중국(FCI 표준 담당국: 영국)|Chine (patronage FCI : Grande-Bretagne)|China (FCI-Patronat: Großbritannien)|China (patrocinio FCI: Gran Bretaña)|Cina (patrocinio FCI: Gran Bretagna)|China (patronato FCI: Grã-Bretanha)|จีน (ประเทศอุปถัมภ์ตาม FCI: บริเตนใหญ่)|Tiongkok (patronase FCI: Britania Raya)
Choose a dog to show in the park.|选择要在公园显示的狗狗。|選擇要在公園顯示的狗狗。|공원에 표시할 개를 골라 주세요.|Choisis un chien à faire venir au parc.|Wähle einen Hund für den Park aus.|Elige un perro para mostrar en el parque.|Scegli un cane da mostrare nel parco.|Escolha um cão para exibir no parque.|เลือกสุนัขที่จะแสดงในสวน|Pilih anjing untuk ditampilkan di taman.
Choose dogs to show|选择显示的狗狗|選擇顯示的狗狗|표시할 개 선택|Choisir les chiens à afficher|Hunde für die Anzeige auswählen|Elegir perros para mostrar|Scegli i cani da mostrare|Escolher cães para exibir|เลือกสุนัขที่จะแสดง|Pilih anjing yang ditampilkan
Coats collected|已收集毛色|已收藏毛色|모은 털색|Robes collectionnées|Gesammelte Fellfarben|Pelajes reunidos|Mantelli raccolti|Pelagens colecionadas|สีขนที่สะสม|Warna bulu terkumpul
Companion dog|伴侣犬|伴侶犬|반려견|Chien de compagnie|Begleithund|Perro de compañía|Cane da compagnia|Cão de companhia|สุนัขเลี้ยงเป็นเพื่อน|Anjing pendamping
Companion dog with water-retriever ancestry|祖先曾在水中寻回猎物的伴侣犬|祖先曾在水中尋回獵物的伴侶犬|물에서 사냥감을 회수하던 견종의 후손인 반려견|Chien de compagnie issu de chiens de rapport à l’eau|Begleithund mit Wasser-Apportierhunden als Vorfahren|Perro de compañía descendiente de cobradores de agua|Cane da compagnia con antenati da riporto in acqua|Cão de companhia com ancestrais cobradores de água|สุนัขเพื่อนที่มีบรรพบุรุษคาบเหยื่อจากน้ำ|Anjing pendamping keturunan anjing pengambil buruan di air
Complete a puzzle to unlock this entry.|完成拼图即可解锁条目。|完成拼圖即可解鎖條目。|퍼즐을 완성하면 이 항목이 열립니다.|Termine un puzzle pour débloquer cette fiche.|Löse ein Puzzle, um den Eintrag freizuschalten.|Completa un puzle para desbloquear esta ficha.|Completa un puzzle per sbloccare questa scheda.|Conclua um quebra-cabeça para desbloquear esta ficha.|ต่อจิ๊กซอว์ให้เสร็จเพื่อปลดล็อกรายการนี้|Selesaikan teka-teki untuk membuka entri ini.
Complete the puzzle in as few moves as you can, without hints.|不用提示，以尽量少的步数完成拼图。|不用提示，以盡量少的步數完成拼圖。|힌트 없이 가능한 한 적은 조작으로 퍼즐을 완성하세요.|Termine le puzzle en le moins de coups possible, sans indice.|Löse das Puzzle ohne Hinweise in möglichst wenigen Zügen.|Resuelve el puzle en el menor número de movimientos, sin pistas.|Completa il puzzle con meno mosse possibili, senza aiuti.|Complete o quebra-cabeça com o mínimo de jogadas, sem dicas.|ต่อให้เสร็จโดยใช้การขยับน้อยที่สุดและไม่ใช้คำใบ้|Selesaikan teka-teki dengan sesedikit mungkin gerakan, tanpa petunjuk.
Complete your first puzzle to unlock quizzes.|完成第一个拼图即可解锁问答。|完成第一個拼圖即可解鎖問答。|첫 퍼즐을 완성하면 퀴즈가 열립니다.|Termine ton premier puzzle pour débloquer les quiz.|Löse dein erstes Puzzle, um Quizze freizuschalten.|Completa tu primer puzle para desbloquear las preguntas.|Completa il primo puzzle per sbloccare i quiz.|Conclua seu primeiro quebra-cabeça para desbloquear os quizzes.|ต่อจิ๊กซอว์แรกให้เสร็จเพื่อปลดล็อกแบบทดสอบ|Selesaikan teka-teki pertamamu untuk membuka kuis.
Correct!|答对了！|答對了！|정답!|Bonne réponse !|Richtig!|¡Correcto!|Esatto!|Correto!|ถูกต้อง!|Benar!
Could not import the save data.|无法导入存档。|無法匯入存檔。|진행 데이터를 가져오지 못했습니다.|Impossible d’importer la sauvegarde.|Spielstand konnte nicht importiert werden.|No se pudo importar la partida.|Impossibile importare il salvataggio.|Não foi possível importar o progresso.|นำเข้าข้อมูลบันทึกไม่ได้|Gagal mengimpor data simpanan.
Could not read or write the save data.|无法读取或写入存档。|無法讀取或寫入存檔。|진행 데이터를 읽거나 쓰지 못했습니다.|Impossible de lire ou d’écrire la sauvegarde.|Spielstand konnte nicht gelesen oder geschrieben werden.|No se pudo leer o escribir la partida.|Impossibile leggere o scrivere il salvataggio.|Não foi possível ler ou gravar o progresso.|อ่านหรือเขียนข้อมูลบันทึกไม่ได้|Gagal membaca atau menulis data simpanan.
Could not save settings on this device.|无法在此设备保存设置。|無法在此裝置儲存設定。|이 기기에 설정을 저장하지 못했습니다.|Impossible d’enregistrer les réglages sur cet appareil.|Einstellungen konnten auf diesem Gerät nicht gespeichert werden.|No se pudieron guardar los ajustes en este dispositivo.|Impossibile salvare le impostazioni su questo dispositivo.|Não foi possível salvar as configurações neste dispositivo.|บันทึกการตั้งค่าในอุปกรณ์นี้ไม่ได้|Gagal menyimpan pengaturan di perangkat ini.
Cream occurs in the breed and is shown separately from FCI standard colors.|该犬种存在奶油色，本应用将其与 FCI 标准毛色分开显示。|該犬種有奶油色，本應用將其與 FCI 標準毛色分開顯示。|크림색은 실제로 존재하며 FCI 표준 털색과 따로 표시됩니다.|La robe crème existe et est présentée à part des couleurs du standard FCI.|Creme kommt vor und wird getrennt von den FCI-Standardfarben angezeigt.|El crema existe y se muestra aparte de los colores del estándar FCI.|Il crema esiste ed è mostrato a parte rispetto ai colori dello standard FCI.|O creme existe e é exibido separadamente das cores do padrão FCI.|สีครีมมีจริงในสายพันธุ์นี้และแสดงแยกจากสีตามมาตรฐาน FCI|Warna krem memang ada dan ditampilkan terpisah dari warna standar FCI.
Croatia|克罗地亚|克羅埃西亞|크로아티아|Croatie|Kroatien|Croacia|Croazia|Croácia|โครเอเชีย|Kroasia
Dense, curly coat|浓密卷毛|濃密捲毛|촘촘한 곱슬털|Poil dense et bouclé|Dichtes, lockiges Fell|Pelaje denso y rizado|Pelo fitto e riccio|Pelagem densa e encaracolada|ขนหนาและหยิก|Bulu lebat dan keriting
Developed as a sheepdog in the border country of Britain.|在英国边境地区培育为牧羊犬。|在英國邊境地區培育為牧羊犬。|영국 국경 지역에서 양치기견으로 발전했습니다.|La race s’est développée comme chien de berger dans les régions frontalières britanniques.|Die Rasse entwickelte sich im britischen Grenzland als Hütehund.|Se desarrolló como perro pastor en la región fronteriza británica.|Si sviluppò come cane da pastore nella regione di confine britannica.|Desenvolveu-se como cão pastor na região fronteiriça britânica.|พัฒนาขึ้นเพื่อใช้ต้อนแกะแถบชายแดนบริเตน|Dikembangkan sebagai anjing penggembala domba di wilayah perbatasan Britania.
Developed in Britain as a scent hound for small game.|在英国培育为循气味追踪小型猎物的猎犬。|在英國培育為循氣味追蹤小型獵物的獵犬。|영국에서 냄새로 작은 사냥감을 추적하는 사냥개로 발전했습니다.|La race s’est développée en Grande-Bretagne pour chasser le petit gibier à l’odorat.|Die Rasse wurde in Großbritannien als Laufhund für Kleinwild entwickelt.|Se desarrolló en Gran Bretaña para rastrear caza menor por el olfato.|Fu sviluppato in Gran Bretagna come segugio da piccola selvaggina.|Foi desenvolvido na Grã-Bretanha para farejar caça de pequeno porte.|พัฒนาขึ้นในบริเตนเพื่อตามกลิ่นสัตว์ล่าขนาดเล็ก|Dikembangkan di Britania sebagai anjing pelacak buruan kecil.
Developed in Germany for hunting below ground.|在德国培育，用于洞穴狩猎。|在德國培育，用於洞穴狩獵。|독일에서 굴 사냥을 위해 발전했습니다.|La race a été développée en Allemagne pour la chasse sous terre.|Die Rasse wurde in Deutschland für die Baujagd entwickelt.|Se desarrolló en Alemania para cazar en madrigueras.|Fu sviluppato in Germania per la caccia in tana.|Foi desenvolvido na Alemanha para caçar em tocas.|พัฒนาขึ้นในเยอรมนีเพื่อล่าสัตว์ในโพรง|Dikembangkan di Jerman untuk berburu di liang.
Developed in Scotland as a hunting retriever.|在苏格兰培育为寻回猎物的猎犬。|在蘇格蘭培育為尋回獵物的獵犬。|스코틀랜드에서 사냥감을 회수하는 개로 발전했습니다.|La race s’est développée en Écosse comme chien de rapport.|Die Rasse wurde in Schottland als Apportierhund entwickelt.|Se desarrolló en Escocia como cobrador de caza.|Fu sviluppato in Scozia come cane da riporto.|Foi desenvolvido na Escócia para recolher a caça.|พัฒนาขึ้นในสกอตแลนด์เพื่อคาบเหยื่อกลับมา|Dikembangkan di Skotlandia untuk mengambil buruan.
Dog puzzle board. Use arrow keys and Enter to place.|狗狗拼图板。用方向键移动，按回车放置。|狗狗拼圖板。用方向鍵移動，按 Enter 放置。|개 퍼즐판입니다. 방향키로 이동하고 Enter로 놓으세요.|Plateau du puzzle. Utilise les flèches et Entrée pour poser la pièce.|Hundepuzzle. Mit den Pfeiltasten bewegen und mit Eingabe ablegen.|Tablero. Usa las flechas y Enter para colocar la pieza.|Tabellone. Usa le frecce e Invio per posizionare il pezzo.|Tabuleiro. Use as setas e Enter para posicionar a peça.|กระดานปริศนาสุนัข ใช้ลูกศรและ Enter เพื่อวาง|Papan teka-teki anjing. Gunakan tombol panah dan Enter untuk memasang.
Dog stage completion|犬种关卡进度|犬種關卡進度|개 스테이지 진행률|Niveaux canins terminés|Abgeschlossene Hunde-Level|Niveles de perros completados|Livelli canini completati|Fases de cães concluídas|ความคืบหน้าด่านสุนัข|Kemajuan level anjing
Dogs from this region are coming later.|该地区的犬种稍后加入。|此地區的犬種稍後加入。|이 지역의 견종은 나중에 추가됩니다.|Les chiens de cette région viendront plus tard.|Hunde aus dieser Region kommen später hinzu.|Los perros de esta región llegarán más adelante.|I cani di questa regione verranno aggiunti più avanti.|Os cães desta região chegarão mais tarde.|สุนัขจากภูมิภาคนี้จะเพิ่มในภายหลัง|Anjing dari wilayah ini akan ditambahkan nanti.
Dogs you discover come here to play.|你发现的狗狗会来这里玩。|你發現的狗狗會來這裡玩。|발견한 개들이 이곳에 와서 놀아요.|Les chiens que tu découvres viennent jouer ici.|Die entdeckten Hunde kommen zum Spielen hierher.|Los perros que descubras vendrán aquí a jugar.|I cani che scopri vengono qui a giocare.|Os cães que você descobre vêm brincar aqui.|สุนัขที่คุณพบจะมาเล่นที่นี่|Anjing yang kamu temukan datang bermain di sini.
Eyes may be brown or blue, and can differ from each other.|眼睛可以是棕色或蓝色，两眼颜色也可以不同。|眼睛可以是棕色或藍色，兩眼顏色也可以不同。|눈은 갈색이나 파란색이며 양쪽 색이 다를 수 있습니다.|Les yeux peuvent être bruns ou bleus, parfois de couleurs différentes.|Die Augen können braun oder blau sein und unterschiedliche Farben haben.|Los ojos pueden ser marrones o azules, incluso de distinto color.|Gli occhi possono essere marroni o azzurri, anche di colori diversi.|Os olhos podem ser castanhos ou azuis e ter cores diferentes entre si.|ดวงตาอาจเป็นสีน้ำตาลหรือฟ้า และสองข้างอาจต่างสีกัน|Mata bisa berwarna cokelat atau biru, dan kedua mata bisa berbeda warna.
Fawn and many other colors|浅黄褐及多种其他颜色|淺黃褐及多種其他顏色|황갈색 등 다양한 색|Fauve et de nombreuses autres couleurs|Falb und viele weitere Farben|Leonado y muchos otros colores|Fulvo e molti altri colori|Fulvo e muitas outras cores|น้ำตาลอ่อนและสีอื่นอีกหลายสี|Cokelat muda dan banyak warna lain
Fawn, black, silver, apricot|浅黄褐、黑、银、杏|淺黃褐、黑、銀、杏|황갈색, 검정, 은색, 살구색|Fauve, noir, argent, abricot|Falb, Schwarz, Silber, Apricot|Leonado, negro, plata, albaricoque|Fulvo, nero, argento, albicocca|Fulvo, preto, prata, damasco|น้ำตาลอ่อน ดำ เงิน แอปริคอต|Cokelat muda, hitam, perak, aprikot
Fawn, brindle|浅黄褐、虎斑|淺黃褐、虎斑|황갈색, 얼룩무늬|Fauve, bringé|Falb, gestromt|Leonado, atigrado|Fulvo, tigrato|Fulvo, tigrado|น้ำตาลอ่อน ลายเสือ|Cokelat muda, belang
Feathered coat and drop ears|饰毛与垂耳|飾毛與垂耳|깃털 모양 털과 처진 귀|Poil frangé et oreilles tombantes|Befederung und Hängeohren|Flecos en el pelaje y orejas caídas|Pelo frangiato e orecchie pendenti|Pelagem franjada e orelhas caídas|ขนเป็นพู่และหูตก|Bulu berjumbai dan telinga terkulai
Fill each rectangle with one of every piece. Reflections and 180° rotations count as one solution.|在长方形中使用每种拼块各一块。镜像和旋转 180° 视为同一解。|在長方形中使用每種拼塊各一塊。鏡像和旋轉 180° 視為同一解。|각 직사각형을 모든 조각 하나씩으로 채우세요. 거울상과 180° 회전은 같은 해답입니다.|Remplis chaque rectangle avec un exemplaire de chaque pièce. Les reflets et rotations de 180° comptent comme une seule solution.|Fülle jedes Rechteck mit je einem Teil jeder Form. Spiegelungen und 180°-Drehungen gelten als dieselbe Lösung.|Rellena cada rectángulo con una pieza de cada tipo. Los reflejos y giros de 180° cuentan como la misma solución.|Riempi ogni rettangolo usando un pezzo per tipo. Riflessioni e rotazioni di 180° contano come la stessa soluzione.|Preencha cada retângulo com uma peça de cada tipo. Reflexos e rotações de 180° contam como a mesma solução.|เติมสี่เหลี่ยมด้วยชิ้นส่วนแต่ละชนิดอย่างละหนึ่ง การสะท้อนและหมุน 180° นับเป็นคำตอบเดียวกัน|Isi setiap persegi panjang dengan satu keping setiap jenis. Pencerminan dan rotasi 180° dianggap satu solusi.
Fluffy ruff and plumed tail|蓬松颈毛与羽状尾|蓬鬆頸毛與羽狀尾|풍성한 목털과 깃털 모양 꼬리|Collerette touffue et queue en panache|Fluffige Halskrause und buschige Rute|Gorguera esponjosa y cola plumosa|Gorgiera folta e coda a pennacchio|Juba volumosa e cauda em pluma|ขนรอบคอฟูและหางเป็นพู่|Bulu leher mengembang dan ekor berjumbai
France|法国|法國|프랑스|France|Frankreich|Francia|Francia|França|ฝรั่งเศส|Prancis
Germany|德国|德國|독일|Allemagne|Deutschland|Alemania|Germania|Alemanha|เยอรมนี|Jerman
Golden and cream shades|金色与奶油色系|金色與奶油色系|금색과 크림색 계열|Nuances dorées et crème|Gold- und Cremetöne|Tonos dorados y crema|Tonalità dorate e crema|Tons dourados e creme|เฉดสีทองและครีม|Nuansa emas dan krem
Herding cattle|放牧牛群|放牧牛群|소 몰이|Conduire des bovins|Rinder hüten|Pastorear ganado bovino|Condurre il bestiame bovino|Pastorear gado bovino|ต้อนวัว|Menggembalakan sapi
Herding sheep|放牧羊群|放牧羊群|양 몰이|Conduire des moutons|Schafe hüten|Pastorear ovejas|Condurre le pecore|Pastorear ovelhas|ต้อนแกะ|Menggembalakan domba
Hint spots are occupied. Try removing some placed pieces.|提示位置已被占用。试着移走几块拼块。|提示位置已被占用。試著移走幾塊拼塊。|힌트 자리가 차 있습니다. 놓인 조각을 일부 빼 보세요.|Les cases de l’indice sont occupées. Essaie de retirer quelques pièces.|Die Hinweisfelder sind belegt. Entferne einige abgelegte Teile.|Las casillas de la pista están ocupadas. Retira algunas piezas colocadas.|Le caselle dell’aiuto sono occupate. Prova a togliere alcuni pezzi.|Os espaços da dica estão ocupados. Tente retirar algumas peças.|ช่องคำใบ้ถูกใช้แล้ว ลองนำบางชิ้นออก|Tempat petunjuk terisi. Coba lepaskan beberapa keping.
Historically known for running alongside carriages.|历史上以伴随马车奔跑而闻名。|歷史上以伴隨馬車奔跑而聞名。|예전에는 마차 곁을 달리는 개로 알려졌습니다.|La race était connue pour courir à côté des calèches.|Die Rasse war dafür bekannt, neben Kutschen herzulaufen.|La raza era conocida por correr junto a los carruajes.|La razza era nota per correre accanto alle carrozze.|A raça era conhecida por correr ao lado de carruagens.|ในอดีตเป็นที่รู้จักจากการวิ่งเคียงข้างรถม้า|Dahulu dikenal karena berlari di samping kereta kuda.
Historically used to hunt small game and birds in Japan.|过去在日本用于猎取小型猎物和鸟类。|過去在日本用於獵取小型獵物和鳥類。|일본에서 작은 동물과 새를 사냥하는 데 쓰였습니다.|Autrefois utilisé au Japon pour chasser le petit gibier et les oiseaux.|Früher in Japan zur Jagd auf Kleinwild und Vögel eingesetzt.|Se usaba en Japón para cazar animales pequeños y aves.|Era usato in Giappone per cacciare piccoli animali e uccelli.|Era usado no Japão para caçar animais pequenos e aves.|ในอดีตใช้ล่าสัตว์เล็กและนกในญี่ปุ่น|Dahulu digunakan di Jepang untuk berburu hewan kecil dan burung.
Hunting below ground|洞穴狩猎|洞穴狩獵|굴 사냥|Chasse sous terre|Baujagd|Caza en madrigueras|Caccia in tana|Caça em tocas|ล่าสัตว์ในโพรง|Berburu di liang
Hunting by scent|循气味狩猎|循氣味狩獵|냄새 추적 사냥|Chasse à l’odorat|Fährtenjagd|Caza por el olfato|Caccia olfattiva|Caça por faro|ล่าโดยตามกลิ่น|Berburu dengan penciuman
Hunting large game|狩猎大型猎物|狩獵大型獵物|큰 동물 사냥|Chasse au gros gibier|Großwildjagd|Caza mayor|Caccia grossa|Caça de grande porte|ล่าสัตว์ขนาดใหญ่|Berburu hewan besar
Hunting small game and birds|狩猎小型猎物和鸟类|狩獵小型獵物和鳥類|작은 동물과 새 사냥|Chasse au petit gibier et aux oiseaux|Jagd auf Kleinwild und Vögel|Caza menor y de aves|Caccia a piccoli animali e uccelli|Caça de animais pequenos e aves|ล่าสัตว์เล็กและนก|Berburu hewan kecil dan burung
It has roots in Siberian sled dogs; the FCI lists the United States as country of origin.|祖先为西伯利亚雪橇犬；FCI 所列原产国为美国。|祖先為西伯利亞雪橇犬；FCI 所列原產國為美國。|시베리아 썰매견이 조상이며 FCI는 미국을 원산지로 기록합니다.|Issu de chiens de traîneau sibériens, il est enregistré par la FCI comme originaire des États-Unis.|Er stammt von sibirischen Schlittenhunden ab. Die FCI nennt die USA als Ursprungsland.|Desciende de perros de trineo siberianos. La FCI registra a Estados Unidos como país de origen.|Discende da cani da slitta siberiani. La FCI indica gli Stati Uniti come paese d’origine.|Descende de cães de trenó siberianos. A FCI indica os Estados Unidos como país de origem.|สืบสายจากสุนัขลากเลื่อนในไซบีเรีย โดย FCI ระบุสหรัฐฯ เป็นประเทศต้นกำเนิด|Berasal dari anjing penarik kereta salju Siberia. FCI mencatat Amerika Serikat sebagai negara asal.
It is a scenthound, using its nose to follow a trail.|它是一种用嗅觉追踪踪迹的猎犬。|牠是一種用嗅覺追蹤蹤跡的獵犬。|코로 냄새 흔적을 따라가는 후각형 사냥개입니다.|C’est un chien courant qui suit les pistes à l’odorat.|Ein Laufhund, der Spuren mit der Nase verfolgt.|Es un sabueso que sigue rastros con el olfato.|È un segugio che segue le tracce con l’olfatto.|É um sabujo que segue rastros pelo faro.|เป็นสุนัขล่าที่ใช้จมูกตามรอยกลิ่น|Anjing ini mengikuti jejak dengan penciuman.
Its ancestors worked in Newfoundland, Canada. The breed developed in Britain as a retriever.|祖先在加拿大纽芬兰工作，犬种在英国发展为寻回犬。|祖先在加拿大紐芬蘭工作，犬種在英國發展為尋回犬。|조상은 캐나다 뉴펀들랜드의 작업견이며 영국에서 회수견으로 발전했습니다.|Ses ancêtres travaillaient à Terre-Neuve, au Canada. La race s’est développée en Grande-Bretagne comme chien de rapport.|Seine Vorfahren arbeiteten in Neufundland, Kanada. In Großbritannien entwickelte sich die Rasse zum Apportierhund.|Sus antepasados trabajaban en Terranova, Canadá. La raza se desarrolló en Gran Bretaña como cobrador.|Gli antenati lavoravano a Terranova, in Canada. La razza si sviluppò in Gran Bretagna come cane da riporto.|Seus ancestrais trabalhavam em Terra Nova, no Canadá. A raça se desenvolveu na Grã-Bretanha como cão de recolha.|บรรพบุรุษเป็นสุนัขทำงานในนิวฟันด์แลนด์ แคนาดา ต่อมาพัฒนาเป็นสุนัขคาบเหยื่อในบริเตน|Nenek moyangnya bekerja di Newfoundland, Kanada. Ras ini berkembang di Britania sebagai anjing pengambil buruan.
Its roots lie in hunting dogs from Akita, Japan.|祖先为日本秋田地区的猎犬。|祖先為日本秋田地區的獵犬。|일본 아키타 지역의 사냥개가 조상입니다.|La race descend de chiens de chasse de la région d’Akita, au Japon.|Die Rasse geht auf Jagdhunde aus Akita in Japan zurück.|La raza desciende de perros de caza de Akita, Japón.|La razza discende da cani da caccia di Akita, in Giappone.|A raça descende de cães de caça de Akita, no Japão.|สืบสายจากสุนัขล่าสัตว์ในภูมิภาคอากิตะ ประเทศญี่ปุ่น|Ras ini berasal dari anjing pemburu di Akita, Jepang.
Japan|日本|日本|일본|Japon|Japan|Japón|Giappone|Japão|ญี่ปุ่น|Jepang
Long body and short legs|长身短腿|長身短腿|긴 몸과 짧은 다리|Corps long et pattes courtes|Langer Körper und kurze Beine|Cuerpo largo y patas cortas|Corpo lungo e zampe corte|Corpo longo e patas curtas|ลำตัวยาวและขาสั้น|Tubuh panjang dan kaki pendek
Long drop ears and a white tail tip|长垂耳与白尾尖|長垂耳與白尾尖|길게 처진 귀와 흰 꼬리 끝|Longues oreilles tombantes et bout de queue blanc|Lange Hängeohren und weiße Rutenspitze|Orejas largas y caídas y punta de cola blanca|Orecchie lunghe e pendenti e punta della coda bianca|Orelhas longas e caídas e ponta da cauda branca|หูยาวตกและปลายหางสีขาว|Telinga panjang terkulai dan ujung ekor putih
Low body and large upright ears|贴地身形与大立耳|貼地身形與大立耳|낮은 체형과 큰 선 귀|Corps bas et grandes oreilles dressées|Niedriger Körper und große Stehohren|Cuerpo bajo y grandes orejas erguidas|Corpo basso e grandi orecchie dritte|Corpo baixo e orelhas grandes e eretas|ลำตัวเตี้ยและหูตั้งขนาดใหญ่|Tubuh rendah dan telinga besar tegak
Measurements (AKC)|体型尺寸（AKC）|體型尺寸（AKC）|체격 수치(AKC)|Mesures (AKC)|Maße (AKC)|Medidas (AKC)|Misure (AKC)|Medidas (AKC)|ขนาดตัว (AKC)|Ukuran tubuh (AKC)
Medium|中型|中型|중형|Moyen|Mittelgroß|Mediano|Medio|Médio|ขนาดกลาง|Sedang
Medium to large|中大型|中大型|중대형|Moyen à grand|Mittelgroß bis groß|Mediano a grande|Medio-grande|Médio a grande|กลางถึงใหญ่|Sedang hingga besar
Menu|菜单|選單|메뉴|Menu|Menü|Menú|Menu|Menu|เมนู|Menu
Mexico|墨西哥|墨西哥|멕시코|Mexique|Mexiko|México|Messico|México|เม็กซิโก|Meksiko
Named for the Mexican state of Chihuahua.|因墨西哥奇瓦瓦州而得名。|因墨西哥奇瓦瓦州而得名。|멕시코 치와와주의 이름을 땄습니다.|Porte le nom de l’État mexicain de Chihuahua.|Benannt nach dem mexikanischen Bundesstaat Chihuahua.|Toma su nombre del estado mexicano de Chihuahua.|Prende il nome dallo Stato messicano di Chihuahua.|Recebe o nome do estado mexicano de Chihuahua.|ตั้งชื่อตามรัฐชิวาวาในเม็กซิโก|Dinamai dari negara bagian Chihuahua di Meksiko.
Next|下一项|下一項|다음|Suivant|Weiter|Siguiente|Avanti|Próximo|ถัดไป|Berikutnya
Orange, black, white|橙、黑、白|橙、黑、白|주황, 검정, 흰색|Orange, noir, blanc|Orange, Schwarz, Weiß|Naranja, negro, blanco|Arancione, nero, bianco|Laranja, preto, branco|ส้ม ดำ ขาว|Jingga, hitam, putih
Piece|拼块|拼塊|조각|Pièce|Teil|Pieza|Pezzo|Peça|ชิ้นส่วน|Keping
Piece by piece,<br>meet the dogs!|一块一块，<br>拼出狗狗！|一塊一塊，<br>拼出狗狗！|한 조각씩<br>강아지를 만나요!|Pièce par pièce,<br>rencontre les chiens !|Teil für Teil<br>lernst du die Hunde kennen!|¡Pieza a pieza,<br>conoce a los perros!|Pezzo dopo pezzo,<br>incontra i cani!|Peça por peça,<br>conheça os cães!|ต่อทีละชิ้น<br>ไปพบสุนัขกัน!|Keping demi keping,<br>kenali anjing-anjingnya!
Piece tray|拼块托盘|拼塊托盤|조각 보관함|Bac à pièces|Teileablage|Bandeja de piezas|Vassoio dei pezzi|Bandeja de peças|ถาดชิ้นส่วน|Baki keping
Pinch to zoom. Drag empty space to pan when zoomed.|双指缩放。放大后拖动空白处可移动视野。|雙指縮放。放大後拖動空白處可移動畫面。|두 손가락으로 확대하고 빈 곳을 끌어 화면을 이동하세요.|Pince pour zoomer. Une fois agrandi, fais glisser une zone vide pour déplacer la vue.|Zoome mit zwei Fingern. Ziehe im vergrößerten Bild einen freien Bereich, um die Ansicht zu verschieben.|Pellizca para ampliar. Arrastra un espacio vacío para mover la vista ampliada.|Pizzica per ingrandire. Trascina uno spazio vuoto per muovere la vista ingrandita.|Faça o gesto de pinça para ampliar. Arraste um espaço vazio para mover a vista ampliada.|ใช้สองนิ้วซูม เมื่อต้องการเลื่อนภาพให้ลากที่ว่างตอนซูม|Cubit untuk memperbesar. Seret area kosong untuk menggeser tampilan yang diperbesar.
Place the selected piece on the dashed outline.|将所选拼块放在虚线轮廓上。|將所選拼塊放在虛線輪廓上。|선택한 조각을 점선 윤곽 위에 놓으세요.|Pose la pièce sélectionnée sur le contour en pointillés.|Lege das gewählte Teil auf den gestrichelten Umriss.|Coloca la pieza seleccionada sobre el contorno discontinuo.|Posiziona il pezzo selezionato sul contorno tratteggiato.|Coloque a peça selecionada no contorno tracejado.|วางชิ้นส่วนที่เลือกบนเส้นประ|Letakkan keping yang dipilih di garis putus-putus.
Play this breed|挑战该犬种|挑戰此犬種|이 견종으로 플레이|Jouer avec cette race|Mit dieser Rasse spielen|Jugar con esta raza|Gioca con questa razza|Jogar com esta raça|เล่นกับสายพันธุ์นี้|Main dengan ras ini
Play today’s puzzle|玩今日拼图|玩今日拼圖|오늘의 퍼즐 시작|Jouer au puzzle du jour|Tagesrätsel spielen|Jugar al puzle de hoy|Gioca al puzzle di oggi|Jogar o quebra-cabeça de hoje|เล่นปริศนาวันนี้|Mainkan teka-teki hari ini
Poodle ancestors were used in waterfowl hunting.|贵宾犬的祖先曾参与水禽狩猎。|貴賓犬的祖先曾參與水禽狩獵。|푸들의 조상은 물새 사냥에 쓰였습니다.|Les ancêtres du caniche servaient à chasser le gibier d’eau.|Die Vorfahren des Pudels wurden bei der Wasserwildjagd eingesetzt.|Los antepasados del caniche se utilizaban para cazar aves acuáticas.|Gli antenati del barbone erano usati per cacciare gli uccelli acquatici.|Os ancestrais do poodle eram usados na caça de aves aquáticas.|บรรพบุรุษของพุดเดิลเคยใช้ล่านกน้ำ|Nenek moyang pudel digunakan untuk berburu unggas air.
Poses collected|已收集姿势|已收藏姿勢|모은 자세|Poses collectionnées|Gesammelte Posen|Poses reunidas|Pose raccolte|Poses colecionadas|ท่าทางที่สะสม|Pose terkumpul
Previous|上一项|上一項|이전|Précédent|Zurück|Anterior|Indietro|Anterior|ก่อนหน้า|Sebelumnya
Progress could not be saved on this device.|此设备无法保存进度。|此裝置無法儲存進度。|이 기기에 진행 상황을 저장하지 못했습니다.|Impossible d’enregistrer la progression sur cet appareil.|Der Fortschritt konnte auf diesem Gerät nicht gespeichert werden.|No se pudo guardar el progreso en este dispositivo.|Impossibile salvare i progressi su questo dispositivo.|Não foi possível salvar o progresso neste dispositivo.|บันทึกความคืบหน้าในอุปกรณ์นี้ไม่ได้|Gagal menyimpan progres di perangkat ini.
Progress imported.|已导入进度。|已匯入進度。|진행 상황을 가져왔습니다.|Progression importée.|Fortschritt importiert.|Progreso importado.|Progressi importati.|Progresso importado.|นำเข้าความคืบหน้าแล้ว|Progres berhasil diimpor.
Progress stays on your device. The game uses no ads, tracking or account registration.|进度保存在设备上。游戏不使用广告、追踪或账户注册。|進度儲存在裝置上。遊戲不使用廣告、追蹤或帳戶註冊。|진행 상황은 기기에 저장됩니다. 게임에 광고, 추적, 계정 등록이 없습니다.|La progression reste sur ton appareil. Le jeu n’utilise ni publicité, ni suivi, ni inscription.|Dein Fortschritt bleibt auf deinem Gerät. Das Spiel nutzt keine Werbung, kein Tracking und keine Registrierung.|El progreso se guarda en tu dispositivo. El juego no usa anuncios, rastreo ni registro de cuentas.|I progressi restano sul dispositivo. Il gioco non usa annunci, tracciamento o registrazione.|O progresso fica no seu dispositivo. O jogo não usa anúncios, rastreamento ou cadastro.|ความคืบหน้าเก็บในอุปกรณ์ เกมไม่มีโฆษณา การติดตาม หรือการสมัครบัญชี|Progres tersimpan di perangkat. Gim tidak menggunakan iklan, pelacakan, atau pendaftaran akun.
Pulling sleds|拉雪橇|拉雪橇|썰매 끌기|Tirer des traîneaux|Schlitten ziehen|Tirar de trineos|Trainare slitte|Puxar trenós|ลากเลื่อนหิมะ|Menarik kereta salju
Red, black and tan|红色、黑褐色|紅色、黑褐色|적색, 검정과 황갈색|Roux, noir et feu|Rot, Schwarz mit Loh|Rojo, negro y fuego|Rosso, nero focato|Vermelho, preto e castanho|แดง ดำแต้มแทน|Merah, hitam dengan cokelat
Red, black and tan, sesame|红色、黑褐色、胡麻色|紅色、黑褐色、胡麻色|적색, 검정과 황갈색, 참깨색|Roux, noir et feu, sésame|Rot, Schwarz mit Loh, Sesam|Rojo, negro y fuego, sésamo|Rosso, nero focato, sesamo|Vermelho, preto e castanho, sésamo|แดง ดำแต้มแทน สีงา|Merah, hitam dengan cokelat, wijen
Red, sable, black and tan|红、貂色、黑褐色|紅、貂色、黑褐色|적색, 세이블, 검정과 황갈색|Roux, zibeline, noir et feu|Rot, Zobel, Schwarz mit Loh|Rojo, sable, negro y fuego|Rosso, zibellino, nero focato|Vermelho, zibelina, preto e castanho|แดง เซเบิล ดำแต้มแทน|Merah, sable, hitam dengan cokelat
Red, white, brindle|红、白、虎斑|紅、白、虎斑|적색, 흰색, 얼룩무늬|Roux, blanc, bringé|Rot, Weiß, gestromt|Rojo, blanco, atigrado|Rosso, bianco, tigrato|Vermelho, branco, tigrado|แดง ขาว ลายเสือ|Merah, putih, belang
Restart this board?|重新开始这个关卡吗？|要重新開始這個關卡嗎？|이 판을 다시 시작할까요?|Recommencer ce puzzle ?|Dieses Puzzle neu starten?|¿Reiniciar este tablero?|Ricominciare questo tabellone?|Reiniciar este tabuleiro?|เริ่มกระดานนี้ใหม่ไหม|Mulai ulang papan ini?
Retrieving game|寻回猎物|尋回獵物|사냥감 회수|Rapporter le gibier|Wild apportieren|Cobrar la caza|Riportare la selvaggina|Recolher a caça|คาบเหยื่อกลับมา|Mengambil buruan
Round spots and long legs|圆形斑点与长腿|圓形斑點與長腿|둥근 반점과 긴 다리|Taches rondes et longues pattes|Runde Flecken und lange Beine|Manchas redondas y patas largas|Macchie rotonde e zampe lunghe|Manchas redondas e patas longas|จุดกลมและขายาว|Bintik bulat dan kaki panjang
Rounded head and large ears|圆头大耳|圓頭大耳|둥근 머리와 큰 귀|Tête arrondie et grandes oreilles|Runder Kopf und große Ohren|Cabeza redondeada y orejas grandes|Testa arrotondata e grandi orecchie|Cabeça arredondada e orelhas grandes|หัวกลมและหูใหญ่|Kepala bulat dan telinga besar
Save data (JSON)|存档数据（JSON）|存檔資料（JSON）|진행 데이터(JSON)|Sauvegarde (JSON)|Spielstand (JSON)|Partida guardada (JSON)|Salvataggio (JSON)|Progresso salvo (JSON)|ข้อมูลบันทึก (JSON)|Data simpanan (JSON)
Saved pentomino solution|已保存的五格拼图解答|已儲存的五格拼圖解答|저장된 펜토미노 해답|Solution de pentomino enregistrée|Gespeicherte Pentomino-Lösung|Solución de pentominós guardada|Soluzione dei pentamini salvata|Solução de pentaminós salva|คำตอบเพนโตมิโนที่บันทึกไว้|Solusi pentomino tersimpan
Selected piece|所选拼块|所選拼塊|선택한 조각|Pièce sélectionnée|Gewähltes Teil|Pieza seleccionada|Pezzo selezionato|Peça selecionada|ชิ้นส่วนที่เลือก|Keping yang dipilih
Short muzzle and bat ears|短吻与蝙蝠耳|短吻與蝙蝠耳|짧은 주둥이와 박쥐 귀|Museau court et oreilles de chauve-souris|Kurze Schnauze und Fledermausohren|Hocico corto y orejas de murciélago|Muso corto e orecchie da pipistrello|Focinho curto e orelhas de morcego|ปากสั้นและหูค้างคาว|Moncong pendek dan telinga kelelawar
Short muzzle, facial wrinkles and curled tail|短吻、面部褶皱与卷尾|短吻、面部皺褶與捲尾|짧은 주둥이, 얼굴 주름, 말린 꼬리|Museau court, plis du visage et queue enroulée|Kurze Schnauze, Gesichtsfalten und Ringelrute|Hocico corto, arrugas faciales y cola enroscada|Muso corto, rughe sul viso e coda arricciata|Focinho curto, rugas no rosto e cauda enrolada|ปากสั้น หน้าย่น และหางม้วน|Moncong pendek, kerutan wajah, dan ekor melingkar
Size|体型|體型|크기|Taille|Größe|Tamaño|Taglia|Porte|ขนาดตัว|Ukuran
Small|小型|小型|소형|Petit|Klein|Pequeño|Piccolo|Pequeno|เล็ก|Kecil
Source: FCI breed standard|来源：FCI 犬种标准|來源：FCI 犬種標準|출처: FCI 견종 표준|Source : standard de race FCI|Quelle: FCI-Rassestandard|Fuente: estándar de raza de la FCI|Fonte: standard di razza FCI|Fonte: padrão da raça da FCI|แหล่งข้อมูล: มาตรฐานสายพันธุ์ FCI|Sumber: standar ras FCI
Support|辅助拼块|輔助拼塊|보조 조각|Pièce d’appoint|Zusatzteil|Pieza auxiliar|Pezzo ausiliario|Peça auxiliar|ชิ้นเสริม|Keping tambahan
Tap a dog to change its activity.|点击狗狗可改变它的动作。|點一下狗狗可改變牠的動作。|개를 탭하면 움직임이 바뀝니다.|Touche un chien pour changer son activité.|Tippe auf einen Hund, um seine Aktivität zu ändern.|Toca un perro para cambiar su actividad.|Tocca un cane per cambiare la sua attività.|Toque em um cão para mudar sua atividade.|แตะสุนัขเพื่อเปลี่ยนกิจกรรม|Ketuk anjing untuk mengubah kegiatannya.
The Corgi in this game is the Pembroke variety.|游戏中的柯基属于彭布罗克犬种。|遊戲中的柯基屬於彭布羅克犬種。|이 게임의 코기는 펨브로크입니다.|Le corgi de ce jeu est un Pembroke.|Der Corgi in diesem Spiel ist ein Pembroke.|El corgi de este juego es un Pembroke.|Il corgi di questo gioco è un Pembroke.|O corgi deste jogo é um Pembroke.|คอร์กีในเกมนี้เป็นพันธุ์เพ็มโบรค|Corgi di gim ini adalah jenis Pembroke.
The FCI classifies it as a variety of German Spitz.|FCI 将其归为德国狐狸犬的一种。|FCI 將其歸為德國狐狸犬的一種。|FCI는 저먼 스피츠의 한 종류로 분류합니다.|La FCI le classe comme une variété du spitz allemand.|Die FCI führt ihn als Varietät des Deutschen Spitzes.|La FCI lo clasifica como variedad del spitz alemán.|La FCI lo classifica come varietà dello spitz tedesco.|A FCI o classifica como variedade do spitz alemão.|FCI จัดให้เป็นชนิดหนึ่งของสปิตซ์เยอรมัน|FCI mengklasifikasikannya sebagai varietas Spitz Jerman.
The breed developed in Paris in the late 1800s.|犬种于19世纪末在巴黎发展成形。|犬種於19世紀末在巴黎發展成形。|19세기 후반 파리에서 발전한 견종입니다.|La race s’est développée à Paris à la fin du XIXᵉ siècle.|Die Rasse entwickelte sich Ende des 19. Jahrhunderts in Paris.|La raza se desarrolló en París a finales del siglo XIX.|La razza si sviluppò a Parigi alla fine del XIX secolo.|A raça se desenvolveu em Paris no fim do século XIX.|สายพันธุ์นี้พัฒนาขึ้นในปารีสช่วงปลายศตวรรษที่ 19|Ras ini berkembang di Paris pada akhir abad ke-19.
The breed has roots in China and later reached Europe.|犬种源自中国，后传入欧洲。|犬種源自中國，後傳入歐洲。|중국이 기원이며 이후 유럽에 전해졌습니다.|La race trouve ses origines en Chine et a ensuite gagné l’Europe.|Die Rasse stammt aus China und gelangte später nach Europa.|La raza tiene raíces en China y llegó después a Europa.|La razza ha origini cinesi e arrivò poi in Europa.|A raça tem raízes na China e depois chegou à Europa.|สายพันธุ์นี้มีต้นกำเนิดในจีนและเข้าสู่ยุโรปในภายหลัง|Ras ini berasal dari Tiongkok, lalu menyebar ke Eropa.
The coat can be smooth, long, or wire-haired.|被毛有短顺毛、长毛或刚毛。|被毛有短順毛、長毛或剛毛。|털은 짧은 털, 긴 털, 거친 털이 있습니다.|Le poil peut être ras, long ou dur.|Das Fell kann kurz, lang oder rau sein.|El pelo puede ser corto, largo o duro.|Il pelo può essere corto, lungo o ruvido.|O pelo pode ser curto, longo ou duro.|ขนอาจเป็นขนสั้นเรียบ ยาว หรือหยาบแข็ง|Bulunya bisa pendek halus, panjang, atau kasar.
The coat may be moderately long or smooth.|被毛可为中长毛或短顺毛。|被毛可為中長毛或短順毛。|털은 중간 길이 또는 짧고 매끄러운 형태입니다.|Le poil peut être mi-long ou court.|Das Fell kann mittellang oder kurz und glatt sein.|El pelo puede ser moderadamente largo o corto y liso.|Il pelo può essere di media lunghezza oppure corto e liscio.|O pelo pode ser moderadamente longo ou curto e liso.|ขนอาจยาวปานกลางหรือสั้นเรียบ|Bulunya bisa agak panjang atau pendek halus.
The distinctive upright ears are known as bat ears.|标志性的直立耳称为蝙蝠耳。|標誌性的直立耳稱為蝙蝠耳。|특유의 선 귀는 박쥐 귀라고 불립니다.|Ses oreilles dressées caractéristiques sont dites « de chauve-souris ».|Die typischen Stehohren heißen Fledermausohren.|Sus orejas erguidas características se llaman orejas de murciélago.|Le caratteristiche orecchie dritte sono dette «da pipistrello».|As orelhas eretas características são chamadas de orelhas de morcego.|หูตั้งอันเป็นเอกลักษณ์เรียกว่าหูค้างคาว|Telinga tegaknya yang khas disebut telinga kelelawar.
The ears may be rose-shaped or button-shaped.|耳朵可以是玫瑰耳或纽扣耳。|耳朵可以是玫瑰耳或鈕扣耳。|귀는 장미귀나 단추귀 형태일 수 있습니다.|Les oreilles peuvent être en rose ou en bouton.|Die Ohren können Rosen- oder Knopfohren sein.|Las orejas pueden ser en rosa o en botón.|Le orecchie possono essere a rosa o a bottone.|As orelhas podem ser em rosa ou em botão.|หูอาจเป็นทรงกุหลาบหรือทรงกระดุม|Telinganya bisa berbentuk mawar atau kancing.
The fur around the neck forms a conspicuous ruff.|颈部的毛形成醒目的领圈。|頸部的毛形成醒目的領圈。|목 주변 털이 눈에 띄는 장식털을 이룹니다.|Les poils du cou forment une collerette bien visible.|Das Fell am Hals bildet eine auffällige Halskrause.|El pelo del cuello forma una gorguera llamativa.|Il pelo intorno al collo forma una gorgiera evidente.|O pelo ao redor do pescoço forma uma juba bem visível.|ขนรอบคอฟูเด่นเหมือนแผงคอ|Bulu di sekitar leher membentuk kerah yang mencolok.
The name retriever refers to bringing back game.|寻回犬这个名称指把猎物带回来。|尋回犬這個名稱指把獵物帶回來。|리트리버라는 이름은 사냥감을 가져오는 역할을 뜻합니다.|Le nom retriever évoque l’action de rapporter le gibier.|Der Name Retriever bezieht sich auf das Apportieren von Wild.|El nombre retriever alude a la tarea de traer la presa de vuelta.|Il nome retriever si riferisce al riporto della selvaggina.|O nome retriever refere-se à tarefa de trazer a caça de volta.|ชื่อรีทรีฟเวอร์หมายถึงการคาบเหยื่อกลับมา|Nama retriever merujuk pada tugas membawa kembali buruan.
The pale markings around the cheeks and chest are called urajiro.|脸颊和胸部的浅色斑纹称为「里白」。|臉頰和胸部的淺色斑紋稱為「裏白」。|뺨과 가슴의 옅은 무늬를 우라지로라고 합니다.|Les marques claires des joues et du poitrail sont appelées urajiro.|Die hellen Zeichnungen an Wangen und Brust heißen Urajiro.|Las marcas claras de las mejillas y el pecho se llaman urajiro.|Le marcature chiare su guance e petto sono dette urajiro.|As marcas claras nas bochechas e no peito são chamadas urajiro.|ลายสีอ่อนบริเวณแก้มและอกเรียกว่าอุระจิโระ|Corak pucat di pipi dan dada disebut urajiro.
The spots become visible after birth.|斑点在出生后逐渐显现。|斑點在出生後逐漸顯現。|반점은 태어난 뒤에 나타납니다.|Les taches deviennent visibles après la naissance.|Die Flecken werden erst nach der Geburt sichtbar.|Las manchas se hacen visibles después del nacimiento.|Le macchie diventano visibili dopo la nascita.|As manchas ficam visíveis após o nascimento.|จุดบนขนเริ่มเห็นได้หลังคลอด|Bintik mulai terlihat setelah lahir.
The tail tapers from a thick base and is described as an otter tail.|尾根粗、尾尖细，因此被称为水獭尾。|尾根粗、尾尖細，因此被稱為水獺尾。|꼬리가 굵은 밑부분에서 끝으로 갈수록 가늘어져 수달 꼬리라고 합니다.|La queue, épaisse à la base et affinée vers la pointe, est dite « de loutre ».|Die Rute verjüngt sich von der dicken Basis zur Spitze und heißt Otterrute.|La cola se afina desde la base gruesa y se conoce como cola de nutria.|La coda si assottiglia dalla base spessa ed è detta «di lontra».|A cauda afina da base grossa para a ponta e é chamada de cauda de lontra.|หางโคนหนาและเรียวลงไปถึงปลาย จึงเรียกว่าหางนาก|Ekornya menipis dari pangkal yang tebal sehingga disebut ekor berang-berang.
The thick coat has an outer layer and an undercoat.|浓密被毛由外层毛和底毛组成。|濃密被毛由外層毛和底毛組成。|두꺼운 털은 겉털과 속털로 이루어져 있습니다.|Le pelage épais comporte un poil extérieur et un sous-poil.|Das dichte Fell besteht aus Deckhaar und Unterwolle.|El pelaje grueso tiene una capa externa y subpelo.|Il pelo folto comprende uno strato esterno e un sottopelo.|A pelagem espessa tem uma camada externa e subpelo.|ขนหนาประกอบด้วยขนชั้นนอกและขนชั้นใน|Bulu tebalnya terdiri dari lapisan luar dan lapisan bawah.
There are smooth-coated and long-coated varieties.|分为短顺毛与长毛两种。|分為短順毛與長毛兩種。|짧고 매끄러운 털과 긴 털의 두 종류가 있습니다.|Il existe des variétés à poil court et à poil long.|Es gibt kurzhaarige und langhaarige Varianten.|Hay variedades de pelo corto y de pelo largo.|Esistono varietà a pelo corto e a pelo lungo.|Há variedades de pelo curto e de pelo longo.|มีทั้งชนิดขนสั้นเรียบและขนยาว|Ada varietas bulu pendek halus dan bulu panjang.
Thick coat and a large curled tail|厚毛与大卷尾|厚毛與大捲尾|두꺼운 털과 큰 말린 꼬리|Pelage épais et grande queue enroulée|Dichtes Fell und große Ringelrute|Pelaje grueso y gran cola enroscada|Pelo folto e grande coda arricciata|Pelagem espessa e cauda grande e enrolada|ขนหนาและหางม้วนขนาดใหญ่|Bulu tebal dan ekor besar melingkar
Thick coat and upright ears|厚毛与立耳|厚毛與立耳|두꺼운 털과 선 귀|Pelage épais et oreilles dressées|Dichtes Fell und Stehohren|Pelaje grueso y orejas erguidas|Pelo folto e orecchie dritte|Pelagem espessa e orelhas eretas|ขนหนาและหูตั้ง|Bulu tebal dan telinga tegak
This piece cannot go here. Find a spot inside the outline.|拼块不能放在这里。请在轮廓内找位置。|拼塊不能放在這裡。請在輪廓內找位置。|이곳에는 조각을 놓을 수 없습니다. 윤곽 안쪽을 찾아보세요.|Cette pièce ne peut pas aller ici. Cherche une place dans le contour.|Das Teil passt hier nicht. Suche einen Platz im Umriss.|La pieza no encaja aquí. Busca un espacio dentro del contorno.|Il pezzo non può stare qui. Cerca uno spazio nel contorno.|A peça não cabe aqui. Procure um espaço dentro do contorno.|วางชิ้นส่วนตรงนี้ไม่ได้ ลองหาที่ว่างในเส้นขอบ|Keping tidak bisa dipasang di sini. Cari tempat di dalam garis batas.
Toy|玩具型|玩具型|토이형|Toy|Toy|Toy|Toy|Toy|ทอย|Toy
Toy is one of the Poodle size varieties.|玩具型是贵宾犬的体型类别之一。|玩具型是貴賓犬的體型類別之一。|토이는 푸들의 크기 분류 중 하나입니다.|Toy est l’une des variétés de taille du caniche.|Toy ist eine der Größenvarianten des Pudels.|Toy es una de las variedades de tamaño del caniche.|Toy è una delle varietà di taglia del barbone.|Toy é uma das variedades de tamanho do poodle.|ทอยเป็นหนึ่งในประเภทขนาดของพุดเดิล|Toy adalah salah satu kategori ukuran pudel.
Tricolor and other hound colors|三色及其他猎犬毛色|三色及其他獵犬毛色|삼색 및 기타 사냥개 털색|Tricolore et autres couleurs de chiens courants|Dreifarbig und andere Laufhundfarben|Tricolor y otros colores de sabueso|Tricolore e altri colori da segugio|Tricolor e outras cores de sabujo|สามสีและสีอื่นของสุนัขล่าเนื้อ|Tiga warna dan warna anjing pelacak lainnya
United Kingdom|英国|英國|영국|Royaume-Uni|Vereinigtes Königreich|Reino Unido|Regno Unito|Reino Unido|สหราชอาณาจักร|Britania Raya
United Kingdom (English–Scottish border)|英国（英格兰—苏格兰边界）|英國（英格蘭—蘇格蘭邊界）|영국(잉글랜드·스코틀랜드 국경)|Royaume-Uni (frontière anglo-écossaise)|Vereinigtes Königreich (englisch-schottische Grenze)|Reino Unido (frontera anglo-escocesa)|Regno Unito (confine anglo-scozzese)|Reino Unido (fronteira anglo-escocesa)|สหราชอาณาจักร (ชายแดนอังกฤษ–สกอตแลนด์)|Britania Raya (perbatasan Inggris–Skotlandia)
United Kingdom (Scotland)|英国（苏格兰）|英國（蘇格蘭）|영국(스코틀랜드)|Royaume-Uni (Écosse)|Vereinigtes Königreich (Schottland)|Reino Unido (Escocia)|Regno Unito (Scozia)|Reino Unido (Escócia)|สหราชอาณาจักร (สกอตแลนด์)|Britania Raya (Skotlandia)
United Kingdom (Wales)|英国（威尔士）|英國（威爾斯）|영국(웨일스)|Royaume-Uni (pays de Galles)|Vereinigtes Königreich (Wales)|Reino Unido (Gales)|Regno Unito (Galles)|Reino Unido (País de Gales)|สหราชอาณาจักร (เวลส์)|Britania Raya (Wales)
United Kingdom (ancestors from Canada)|英国（祖先来自加拿大）|英國（祖先來自加拿大）|영국(조상은 캐나다 출신)|Royaume-Uni (ancêtres du Canada)|Vereinigtes Königreich (Vorfahren aus Kanada)|Reino Unido (antepasados de Canadá)|Regno Unito (antenati dal Canada)|Reino Unido (ancestrais do Canadá)|สหราชอาณาจักร (บรรพบุรุษจากแคนาดา)|Britania Raya (nenek moyang dari Kanada)
United States (breed standard)|美国（犬种标准）|美國（犬種標準）|미국(견종 표준)|États-Unis (standard de race)|USA (Rassestandard)|Estados Unidos (estándar de raza)|Stati Uniti (standard di razza)|Estados Unidos (padrão da raça)|สหรัฐอเมริกา (มาตรฐานสายพันธุ์)|Amerika Serikat (standar ras)
Upright ears and a curled tail|立耳与卷尾|立耳與捲尾|선 귀와 말린 꼬리|Oreilles dressées et queue enroulée|Stehohren und Ringelrute|Orejas erguidas y cola enroscada|Orecchie dritte e coda arricciata|Orelhas eretas e cauda enrolada|หูตั้งและหางม้วน|Telinga tegak dan ekor melingkar
View in Dog Book|在图鉴中查看|在圖鑑中查看|도감에서 보기|Voir dans le guide des chiens|Im Hundebuch ansehen|Ver en la guía canina|Vedi nella guida dei cani|Ver no guia de cães|ดูในคู่มือสุนัข|Lihat di panduan anjing
What coat is shown?|图中是哪种毛色？|圖中是哪種毛色？|그림 속 털색은 무엇일까요?|Quelle robe est représentée ?|Welche Fellfarbe ist abgebildet?|¿Qué pelaje se muestra?|Quale mantello è raffigurato?|Qual pelagem aparece na imagem?|ในภาพเป็นสีขนแบบใด|Warna bulu apa yang terlihat?
What is the name of this breed?|这是什么犬种？|這是什麼犬種？|이 견종의 이름은 무엇일까요?|Quel est le nom de cette race ?|Wie heißt diese Rasse?|¿Cómo se llama esta raza?|Come si chiama questa razza?|Qual é o nome desta raça?|สุนัขสายพันธุ์นี้ชื่ออะไร|Apa nama ras ini?
What work did this dog do?|这种狗过去做什么工作？|這種狗過去做什麼工作？|이 개는 어떤 일을 했을까요?|Quel travail ce chien faisait-il ?|Welche Aufgabe hatte dieser Hund?|¿Qué trabajo hacía este perro?|Che lavoro svolgeva questo cane?|Que trabalho este cão fazia?|สุนัขพันธุ์นี้เคยทำงานอะไร|Pekerjaan apa yang dahulu dilakukan anjing ini?
Where did this breed originate?|这个犬种源自哪里？|這個犬種源自哪裡？|이 견종의 원산지는 어디일까요?|D’où vient cette race ?|Woher stammt diese Rasse?|¿De dónde procede esta raza?|Da dove proviene questa razza?|De onde vem esta raça?|สายพันธุ์นี้มีต้นกำเนิดที่ไหน|Dari mana ras ini berasal?
Which dog has this silhouette?|哪个犬种有这样的轮廓？|哪個犬種有這樣的輪廓？|어떤 견종의 실루엣일까요?|Quel chien correspond à cette silhouette ?|Zu welchem Hund gehört dieser Umriss?|¿Qué perro tiene esta silueta?|Quale cane ha questa sagoma?|Qual cão tem esta silhueta?|เงารูปร่างนี้เป็นของสุนัขพันธุ์ใด|Anjing mana yang memiliki siluet ini?
Which feature describes this dog?|哪项是这只狗的特征？|哪項是這隻狗的特徵？|이 개의 특징은 무엇일까요?|Quelle caractéristique décrit ce chien ?|Welches Merkmal beschreibt diesen Hund?|¿Qué rasgo describe a este perro?|Quale caratteristica descrive questo cane?|Qual característica descreve este cão?|ลักษณะใดตรงกับสุนัขตัวนี้|Ciri mana yang menggambarkan anjing ini?
Which flag belongs to this dog?|哪面旗帜代表这个犬种的原产国？|哪面旗幟代表這個犬種的原產國？|이 견종의 원산지 국기는 무엇일까요?|Quel drapeau correspond à son pays d’origine ?|Welche Flagge gehört zum Ursprungsland dieses Hundes?|¿Qué bandera corresponde a su país de origen?|Quale bandiera corrisponde al suo paese d’origine?|Qual bandeira representa seu país de origem?|ธงใดเป็นของประเทศต้นกำเนิดสุนัขพันธุ์นี้|Bendera mana yang mewakili negara asal anjing ini?
White ruff and a white-tipped tail|白色颈毛与白尾尖|白色頸毛與白尾尖|흰 목털과 흰 꼬리 끝|Collerette blanche et bout de queue blanc|Weiße Halskrause und weiße Rutenspitze|Gorguera blanca y punta de cola blanca|Gorgiera bianca e punta della coda bianca|Juba branca e ponta da cauda branca|ขนรอบคอและปลายหางสีขาว|Bulu leher dan ujung ekor putih
White with black or liver spots|白底黑斑或肝色斑|白底黑斑或肝色斑|흰 바탕에 검정 또는 적갈색 반점|Blanc à taches noires ou foie|Weiß mit schwarzen oder leberbraunen Flecken|Blanco con manchas negras o hígado|Bianco con macchie nere o fegato|Branco com manchas pretas ou cor de fígado|ขาวแต้มจุดดำหรือน้ำตาลตับ|Putih dengan bintik hitam atau cokelat hati
Worked as cattle herders on Welsh farms.|曾在威尔士农场放牧牛群。|曾在威爾斯農場放牧牛群。|웨일스 농장에서 소를 몰았습니다.|Ces chiens conduisaient les bovins dans les fermes galloises.|Die Hunde hüteten Rinder auf walisischen Höfen.|Pastoreaban ganado en granjas galesas.|Conducevano il bestiame nelle fattorie gallesi.|Pastoreavam gado em fazendas galesas.|เคยทำงานต้อนวัวในฟาร์มเวลส์|Dahulu menggembalakan sapi di peternakan Wales.
Your completed solutions will appear here.|完成的解答会显示在这里。|完成的解答會顯示在這裡。|완성한 해답이 여기에 표시됩니다.|Tes solutions terminées apparaîtront ici.|Deine fertigen Lösungen erscheinen hier.|Tus soluciones completadas aparecerán aquí.|Le soluzioni completate appariranno qui.|As soluções concluídas aparecerão aqui.|คำตอบที่ทำเสร็จจะแสดงที่นี่|Solusi yang diselesaikan akan muncul di sini.
pieces|块拼块|塊拼塊|조각|pièces|Teile|piezas|pezzi|peças|ชิ้น|keping
(could not save)|（保存失败）|（儲存失敗）|(저장 실패)|(sauvegarde impossible)|(Speichern fehlgeschlagen)|(no se pudo guardar)|(salvataggio fallito)|(falha ao salvar)|(บันทึกไม่ได้)|(gagal menyimpan)
, placed|，已放置|，已放置|, 배치함|, posée|, abgelegt|, colocada|, posizionato|, colocada| วางแล้ว|, terpasang
The answer is “|正确答案是「|正確答案是「|정답은 “|La réponse est «|Die Antwort lautet „|La respuesta es «|La risposta è «|A resposta é «|คำตอบคือ “|Jawabannya adalah “
.”|」。|」。|”.| ».|“.|».|».|».|”|”.
100 pentomino solutions|100 个五格拼图解答|100 個五格拼圖解答|펜토미노 해답 100개|100 solutions de pentominos|100 Pentomino-Lösungen|100 soluciones de pentominós|100 soluzioni dei pentamini|100 soluções de pentaminós|คำตอบเพนโตมิโน 100 แบบ|100 solusi pentomino
Black and tan|黑褐色|黑褐色|검정과 황갈색|Noir et feu|Schwarz mit Loh|Negro y fuego|Nero focato|Preto e castanho|ดำแต้มแทน|Hitam dengan cokelat
Black and white|黑白色|黑白色|흑백|Noir et blanc|Schwarz-Weiß|Blanco y negro|Bianco e nero|Preto e branco|ดำและขาว|Hitam putih
Black spots|黑斑|黑斑|검은 반점|Taches noires|Schwarze Flecken|Manchas negras|Macchie nere|Manchas pretas|จุดดำ|Bintik hitam
Brown|棕色|棕色|갈색|Marron|Braun|Marrón|Marrone|Marrom|สีน้ำตาล|Cokelat
Chocolate|巧克力色|巧克力色|초콜릿색|Chocolat|Schokoladenbraun|Chocolate|Cioccolato|Chocolate|สีช็อกโกแลต|Cokelat tua
Choose a dog and pose|选择狗狗和姿势|選擇狗狗和姿勢|개와 자세를 골라요|Choisis un chien et une pose|Wähle Hund und Pose|Elige perro y postura|Scegli cane e posa|Escolha um cão e uma pose|เลือกสุนัขและท่าทาง|Pilih anjing dan pose
Classic|标准图案|標準圖案|기본 도안|Classique|Klassisch|Clásico|Classico|Clássico|แบบคลาสสิก|Klasik
Cream|奶油色|奶油色|크림색|Crème|Creme|Crema|Crema|Creme|สีครีม|Krem
Did you know?|你知道吗？|你知道嗎？|알고 있나요?|Le savais-tu ?|Schon gewusst?|¿Sabías que…?|Lo sapevi?|Você sabia?|รู้หรือไม่|Tahukah kamu?
Discover ten breeds|发现十种狗狗|發現十種狗狗|견종 10종 발견|Découvrir dix races|Zehn Rassen entdecken|Descubre diez razas|Scopri dieci razze|Descubra dez raças|พบสุนัข 10 สายพันธุ์|Temukan sepuluh ras
English name|英文名|英文名|영어 이름|Nom anglais|Englischer Name|Nombre en inglés|Nome inglese|Nome em inglês|ชื่อภาษาอังกฤษ|Nama Inggris
Europe collector|欧洲收藏家|歐洲收藏家|유럽 수집가|Collection d’Europe|Europa-Sammlung|Colección de Europa|Collezione d’Europa|Coleção da Europa|นักสะสมยุโรป|Kolektor Eropa
Fawn|浅黄褐色|淺黃褐色|황갈색|Fauve|Falb|Leonado|Fulvo|Fulvo|สีน้ำตาลอ่อน|Cokelat muda
Fill a rectangle with 12 pieces|用 12 块拼成长方形|用 12 塊拼成長方形|12개로 직사각형 채우기|Remplis un rectangle avec 12 pièces|Fülle ein Rechteck mit 12 Teilen|Llena un rectángulo con 12 piezas|Riempi un rettangolo con 12 pezzi|Preencha um retângulo com 12 peças|เติมสี่เหลี่ยมด้วย 12 ชิ้น|Isi persegi panjang dengan 12 keping
Find dogs by region|按地区寻找狗狗|按地區尋找狗狗|지역별로 개 찾기|Trouve les chiens par région|Finde Hunde nach Region|Encuentra perros por región|Trova i cani per regione|Encontre cães por região|ค้นหาสุนัขตามภูมิภาค|Temukan anjing menurut wilayah
First MASTER clear|首次通关大师级|首次通關大師級|MASTER 첫 완료|Premier niveau MASTER|Erstes MASTER-Level gelöst|Primer nivel MASTER|Primo livello MASTER|Primeira fase MASTER|ผ่านระดับ MASTER ครั้งแรก|Pertama menuntaskan MASTER
First dog|第一只狗狗|第一隻狗狗|첫 강아지|Premier chien|Erster Hund|Primer perro|Primo cane|Primeiro cão|สุนัขตัวแรก|Anjing pertama
Get to know the breeds|了解不同犬种|認識不同犬種|견종을 알아봐요|Découvre les races|Lerne die Rassen kennen|Conoce las razas|Conosci le razze|Conheça as raças|รู้จักสายพันธุ์ต่าง ๆ|Kenali berbagai ras
Golden|金色|金色|금색|Doré|Goldfarben|Dorado|Dorato|Dourado|สีทอง|Keemasan
Gray and white|灰白色|灰白色|회색과 흰색|Gris et blanc|Grau und Weiß|Gris y blanco|Grigio e bianco|Cinza e branco|เทาและขาว|Abu-abu dan putih
Japan collector|日本收藏家|日本收藏家|일본 수집가|Collection du Japon|Japan-Sammlung|Colección de Japón|Collezione del Giappone|Coleção do Japão|นักสะสมญี่ปุ่น|Kolektor Jepang
Language, text and sound|语言、文字与声音|語言、文字與聲音|언어, 글자, 소리|Langue, texte et son|Sprache, Text und Ton|Idioma, texto y sonido|Lingua, testo e suono|Idioma, texto e som|ภาษา ข้อความ และเสียง|Bahasa, teks, dan suara
Napping|打盹|打盹|낮잠|Sieste|Dösen|Siesta|Pisolo|Cochilo|งีบหลับ|Tidur siang
No-hint clear|无提示通关|無提示通關|힌트 없이 완료|Réussi sans indice|Ohne Hinweis gelöst|Resuelto sin pistas|Risolto senza aiuti|Concluído sem dica|ผ่านโดยไม่ใช้คำใบ้|Selesai tanpa petunjuk
Orange|橙色|橙色|주황색|Orange|Orange|Naranja|Arancione|Laranja|สีส้ม|Jingga
Red|红色|紅色|적색|Roux|Rot|Rojo|Rosso|Vermelho|สีแดง|Merah
Red and white|红白色|紅白色|적색과 흰색|Roux et blanc|Rot und Weiß|Rojo y blanco|Rosso e bianco|Vermelho e branco|แดงและขาว|Merah dan putih
See your badges|查看你的徽章|查看你的徽章|배지 보기|Voir tes badges|Sieh deine Abzeichen|Mira tus insignias|Guarda i tuoi distintivi|Veja seus emblemas|ดูตราที่ได้รับ|Lihat lencanamu
See your collected poses|查看收藏姿势|查看收藏姿勢|모은 자세 보기|Voir les poses collectionnées|Sieh deine gesammelten Posen|Mira tus posturas reunidas|Guarda le pose raccolte|Veja as poses colecionadas|ดูท่าทางที่สะสม|Lihat pose yang dikumpulkan
Sesame|胡麻色|胡麻色|참깨색|Sésame|Sesam|Sésamo|Sesamo|Sésamo|สีงา|Warna wijen
Set a record without hints|不用提示挑战纪录|不用提示挑戰紀錄|힌트 없이 기록 세우기|Établis un record sans indice|Stell einen Rekord ohne Hinweise auf|Marca un récord sin pistas|Stabilisci un record senza aiuti|Bata um recorde sem dicas|ทำสถิติโดยไม่ใช้คำใบ้|Buat rekor tanpa petunjuk
Sitting|坐着|坐著|앉아 있음|Assis|Sitzt|Sentado|Seduto|Sentado|กำลังนั่ง|Sedang duduk
Tricolor|三色|三色|삼색|Tricolore|Dreifarbig|Tricolor|Tricolore|Tricolor|สามสี|Tiga warna
Try today’s puzzle|挑战今日拼图|挑戰今日拼圖|오늘의 퍼즐에 도전|Essaie le puzzle du jour|Versuche das Tagesrätsel|Prueba el puzle de hoy|Prova il puzzle di oggi|Experimente o quebra-cabeça de hoje|ลองปริศนาวันนี้|Coba teka-teki hari ini
Visit your collected dogs|探望收藏的狗狗|探望收藏的狗狗|모은 개들을 만나 봐요|Rends visite à tes chiens|Besuche deine gesammelten Hunde|Visita a los perros que has reunido|Visita i cani raccolti|Visite os cães da sua coleção|ไปหาสุนัขที่สะสมไว้|Kunjungi anjing yang dikumpulkan
Walking|散步|散步|산책 중|En promenade|Spaziert|Paseando|A passeggio|Passeando|กำลังเดินเล่น|Sedang berjalan
What do you know about dogs?|你了解狗狗吗？|你了解狗狗嗎？|개에 대해 얼마나 알고 있나요?|Que sais-tu sur les chiens ?|Was weißt du über Hunde?|¿Qué sabes sobre los perros?|Cosa sai dei cani?|O que você sabe sobre cães?|คุณรู้จักสุนัขแค่ไหน|Apa yang kamu ketahui tentang anjing?
Yellow|黄色|黃色|노란색|Jaune|Gelb|Amarillo|Giallo|Amarelo|สีเหลือง|Kuning
Dogs|犬种|犬種|견종|Races|Rassen|Razas|Razze|Raças|สายพันธุ์|Ras
Dog puzzles|狗狗拼图|狗狗拼圖|개 퍼즐|Puzzles canins|Hundepuzzles|Puzles de perros|Puzzle di cani|Quebra-cabeças de cães|ปริศนาสุนัข|Teka-teki anjing
Sleep|睡觉|睡覺|잠자기|Dormir|Schlafen|Dormir|Dormire|Dormir|นอนหลับ|Tidur
Jump|跳跃|跳躍|뛰어오르기|Sauter|Springen|Saltar|Salta|Saltar|กระโดด|Melompat
Play bow|玩耍鞠躬|玩耍鞠躬|놀자고 엎드리기|Appel au jeu|Spielverbeugung|Reverencia de juego|Inchino di gioco|Reverência de brincadeira|ก้มชวนเล่น|Membungkuk mengajak bermain
Look back|回头|回頭|뒤돌아보기|Regarder en arrière|Zurückblicken|Mirar atrás|Guarda indietro|Olhar para trás|หันกลับมอง|Menoleh ke belakang
Stretch|伸展|伸展|기지개 켜기|S’étirer|Strecken|Estirarse|Stiracchiarsi|Alongar|ยืดตัว|Meregangkan tubuh
Samoyed|萨摩耶犬|薩摩耶犬|사모예드|Samoyède|Samojede|Samoyedo|Samoiedo|Samoieda|ซามอยด์|Samoyed
Papillon|蝴蝶犬|蝴蝶犬|파피용|Papillon|Papillon|Papillón|Papillon|Papillon|ปาปิยอง|Papillon
Russia|俄罗斯|俄羅斯|러시아|Russie|Russland|Rusia|Russia|Rússia|รัสเซีย|Rusia
France and Belgium|法国与比利时|法國與比利時|프랑스와 벨기에|France et Belgique|Frankreich und Belgien|Francia y Bélgica|Francia e Belgio|França e Bélgica|ฝรั่งเศสและเบลเยียม|Prancis dan Belgia
White|白色|白色|흰색|Blanc|Weiß|Blanco|Bianco|Branco|สีขาว|Putih
White and brown|白色与棕色|白色與棕色|흰색과 갈색|Blanc et marron|Weiß und Braun|Blanco y marrón|Bianco e marrone|Branco e marrom|ขาวและน้ำตาล|Putih dan cokelat
White and black|白色与黑色|白色與黑色|흰색과 검정|Blanc et noir|Weiß und Schwarz|Blanco y negro|Bianco e nero|Branco e preto|ขาวและดำ|Putih dan hitam
White, cream, or white with biscuit|白色、奶油色或白底浅饼干色|白色、奶油色或白底淺餅乾色|흰색, 크림색, 또는 옅은 비스킷색 무늬가 있는 흰색|Blanc, crème ou blanc et biscuit|Weiß, Creme oder Weiß mit Biskuit|Blanco, crema o blanco con galleta|Bianco, crema o bianco con biscotto|Branco, creme ou branco com biscoito|สีขาว สีครีม หรือขาวปนสีบิสกิต|Putih, krem, atau putih dengan warna biskuit
White background with colored patches|白底带色斑|白底帶色斑|흰 바탕에 색 무늬|Fond blanc à taches colorées|Weißer Grund mit farbigen Flecken|Fondo blanco con manchas de color|Fondo bianco con macchie colorate|Fundo branco com manchas coloridas|พื้นขาวมีปื้นสี|Dasar putih dengan bercak warna
Thick white coat and plumed tail|浓密白毛与蓬松尾巴|濃密白毛與蓬鬆尾巴|두꺼운 흰 털과 풍성한 꼬리|Épais pelage blanc et queue en panache|Dichtes weißes Fell und buschige Rute|Pelaje blanco espeso y cola plumosa|Pelo bianco folto e coda a pennacchio|Pelagem branca espessa e cauda em pluma|ขนขาวหนาและหางเป็นพู่|Bulu putih tebal dan ekor berjumbai
Large, fringed butterfly ears|大而有饰毛的蝴蝶耳|大而有飾毛的蝴蝶耳|장식털이 있는 큰 나비 귀|Grandes oreilles papillon frangées|Große, befederte Schmetterlingsohren|Grandes orejas de mariposa con flecos|Grandi orecchie a farfalla frangiate|Grandes orelhas de borboleta com franjas|หูทรงผีเสื้อขนาดใหญ่มีขนพู่|Telinga kupu-kupu besar berjumbai
It took its name from peoples of northern Russia and Siberia.|名称源自俄罗斯北部及西伯利亚的民族。|名稱源自俄羅斯北部及西伯利亞的民族。|러시아 북부와 시베리아 사람들의 이름에서 유래했습니다.|Son nom vient de peuples du nord de la Russie et de Sibérie.|Der Name geht auf Völker Nordrusslands und Sibiriens zurück.|Su nombre procede de pueblos del norte de Rusia y Siberia.|Il nome deriva da popoli della Russia settentrionale e della Siberia.|O nome vem de povos do norte da Rússia e da Sibéria.|ชื่อตั้งตามกลุ่มชนในรัสเซียตอนเหนือและไซบีเรีย|Namanya berasal dari kelompok masyarakat Rusia utara dan Siberia.
It is the erect-eared variety of the Continental Toy Spaniel.|它是大陆玩具猎鹬犬的立耳变种。|牠是大陸玩具獵鷸犬的立耳變種。|콘티넨탈 토이 스패니얼의 선 귀 변종입니다.|C’est la variété à oreilles droites de l’épagneul nain continental.|Er ist die stehohrige Variante des Kontinentalen Zwergspaniels.|Es la variedad de orejas erguidas del spaniel continental enano.|È la varietà a orecchie dritte dell’epagneul nano continentale.|É a variedade de orelhas eretas do spaniel anão continental.|เป็นชนิดหูตั้งของคอนทิเนนทัลทอยสแปเนียล|Ini varietas bertelinga tegak dari Continental Toy Spaniel.
Its upturned mouth corners are often called a Samoyed smile.|上翘的嘴角常被称为萨摩耶微笑。|上翹的嘴角常被稱為薩摩耶微笑。|입꼬리가 올라간 모습은 사모예드 미소라고도 불립니다.|Ses commissures relevées évoquent le sourire du samoyède.|Seine nach oben gerichteten Mundwinkel werden oft Samojedenlächeln genannt.|Las comisuras levantadas suelen llamarse sonrisa del samoyedo.|Gli angoli della bocca all’insù sono detti sorriso del samoiedo.|Os cantos levantados da boca são chamados de sorriso do samoieda.|มุมปากเชิดขึ้นมักเรียกว่ารอยยิ้มซามอยด์|Sudut mulut terangkat sering disebut senyum Samoyed.
Papillon means butterfly in French.|Papillon 在法语中意为蝴蝶。|Papillon 在法語中意為蝴蝶。|파피용은 프랑스어로 나비를 뜻합니다.|Papillon fait référence à la forme de ses oreilles.|Papillon bedeutet auf Französisch Schmetterling.|Papillon significa mariposa en francés.|Papillon significa farfalla in francese.|Papillon significa borboleta em francês.|ปาปิยองในภาษาฝรั่งเศสหมายถึงผีเสื้อ|Papillon berarti kupu-kupu dalam bahasa Prancis.
Herding reindeer and pulling sleds|放牧驯鹿与拉雪橇|放牧馴鹿與拉雪橇|순록 몰이와 썰매 끌기|Garder les rennes et tirer des traîneaux|Rentiere hüten und Schlitten ziehen|Pastorear renos y tirar de trineos|Condurre renne e trainare slitte|Pastorear renas e puxar trenós|ต้อนกวางเรนเดียร์และลากเลื่อน|Menggembalakan rusa kutub dan menarik kereta salju
Bench|长椅|長椅|벤치|Banc|Bank|Banco|Panchina|Banco|ม้านั่ง|Bangku
Center|中央|中央|가운데|Centre|Mitte|Centro|Centro|Centro|กลาง|Tengah
Coat texture|被毛质地|被毛質地|털의 질감|Texture du poil|Fellstruktur|Textura del pelaje|Consistenza del pelo|Textura da pelagem|ลักษณะเส้นขน|Tekstur bulu
Collected flags|已收集旗帜|已收藏旗幟|모은 국기|Drapeaux collectionnés|Gesammelte Flaggen|Banderas reunidas|Bandiere raccolte|Bandeiras colecionadas|ธงที่สะสม|Bendera dikumpulkan
Dog pentomino|狗狗五格拼图|狗狗五格拼圖|개 모양 펜토미노|Pentomino en forme de chien|Pentomino in Hundeform|Pentominó con forma de perro|Pentamino a forma di cane|Pentaminó em forma de cão|เพนโตมิโนรูปสุนัข|Pentomino berbentuk anjing
Doghouse|狗屋|狗屋|개집|Niche|Hundehütte|Caseta para perros|Cuccia|Casinha de cão|บ้านสุนัข|Rumah anjing
Ears|耳朵|耳朵|귀|Oreilles|Ohren|Orejas|Orecchie|Orelhas|หู|Telinga
Favorite|收藏喜爱|標為最愛|즐겨찾기|Favori|Favorit|Favorito|Preferito|Favorito|ตัวโปรด|Favorit
Flower bed|花坛|花壇|꽃밭|Massif de fleurs|Blumenbeet|Parterre de flores|Aiuola|Canteiro de flores|แปลงดอกไม้|Petak bunga
Latest discovery|最近发现|最近發現|최근 발견|Dernière découverte|Letzte Entdeckung|Último descubrimiento|Ultima scoperta|Última descoberta|การค้นพบล่าสุด|Temuan terbaru
Left|左边|左邊|왼쪽|Gauche|Links|Izquierda|Sinistra|Esquerda|ซ้าย|Kiri
Locked|未解锁|未解鎖|잠김|Verrouillé|Gesperrt|Sin desbloquear|Bloccato|Bloqueado|ยังล็อกอยู่|Terkunci
Mark favorites in My Dog Park.|可在狗狗公园标记最爱。|可在狗狗公園標記最愛。|강아지 공원에서 즐겨찾기를 지정할 수 있어요.|Ajoute tes favoris dans ton parc canin.|Markiere Favoriten im Hundepark.|Marca tus favoritos en el parque canino.|Segna i preferiti nel parco canino.|Marque favoritos no parque canino.|ทำเครื่องหมายตัวโปรดในสวนสุนัข|Tandai favorit di taman anjing.
Measurements (FCI)|体型尺寸（FCI）|體型尺寸（FCI）|체격 수치(FCI)|Mesures (FCI)|Maße (FCI)|Medidas (FCI)|Misure (FCI)|Medidas (FCI)|ขนาดตัว (FCI)|Ukuran tubuh (FCI)
Name your dog|给狗狗起名|幫狗狗取名|개에게 이름 붙이기|Donne un nom à ton chien|Gib deinem Hund einen Namen|Ponle nombre a tu perro|Dai un nome al tuo cane|Dê um nome ao seu cão|ตั้งชื่อสุนัข|Beri nama anjingmu
Park decorations|公园装饰|公園裝飾|공원 장식|Décorations du parc|Parkdekoration|Decoraciones del parque|Decorazioni del parco|Decorações do parque|ของตกแต่งสวน|Dekorasi taman
Pond|池塘|池塘|연못|Mare|Teich|Estanque|Laghetto|Lagoa|บ่อน้ำ|Kolam
Right|右边|右邊|오른쪽|Droite|Rechts|Derecha|Destra|Direita|ขวา|Kanan
Source checked|来源核对日期|來源查核日期|출처 확인일|Source vérifiée le|Quelle geprüft am|Fuente consultada el|Fonte verificata il|Fonte consultada em|วันที่ตรวจสอบแหล่งข้อมูล|Sumber diperiksa
Store away|收起|收起|보관하기|Ranger|Einlagern|Guardar|Riponi|Guardar|เก็บไว้|Simpan
Tail|尾巴|尾巴|꼬리|Queue|Rute|Cola|Coda|Cauda|หาง|Ekor
Tree|树|樹|나무|Arbre|Baum|Árbol|Albero|Árvore|ต้นไม้|Pohon
Try next|推荐下一关|推薦下一關|다음 추천|À essayer ensuite|Als Nächstes|Prueba después|Prova poi|Experimente a seguir|ลองด่านต่อไป|Coba berikutnya
What is this breed’s size category?|这种狗属于哪种体型？|這種狗屬於哪種體型？|이 견종은 어떤 크기 분류인가요?|À quelle catégorie de taille appartient cette race ?|Zu welcher Größenklasse gehört diese Rasse?|¿A qué categoría de tamaño pertenece esta raza?|A quale taglia appartiene questa razza?|A qual categoria de porte pertence esta raça?|สุนัขพันธุ์นี้จัดอยู่ในขนาดใด|Ras ini termasuk kategori ukuran apa?
What shape are the ears?|耳朵是什么形状？|耳朵是什麼形狀？|귀는 어떤 모양인가요?|Quelle forme ont ses oreilles ?|Welche Form haben die Ohren?|¿Qué forma tienen las orejas?|Che forma hanno le orecchie?|Qual é o formato das orelhas?|หูมีรูปร่างอย่างไร|Apa bentuk telinganya?
What shape is the tail?|尾巴是什么形状？|尾巴是什麼形狀？|꼬리는 어떤 모양인가요?|Quelle forme a sa queue ?|Welche Form hat die Rute?|¿Qué forma tiene la cola?|Che forma ha la coda?|Qual é o formato da cauda?|หางมีรูปร่างอย่างไร|Apa bentuk ekornya?
Which statement describes this breed’s history?|哪句话描述了这种狗的历史？|哪句話描述了這種狗的歷史？|어떤 설명이 이 견종의 역사와 맞나요?|Quelle phrase décrit l’histoire de cette race ?|Welche Aussage beschreibt die Geschichte dieser Rasse?|¿Qué frase describe la historia de esta raza?|Quale frase descrive la storia di questa razza?|Qual frase descreve a história desta raça?|ข้อความใดอธิบายประวัติของสายพันธุ์นี้|Pernyataan mana yang sesuai dengan sejarah ras ini?
Upright ears|立耳|立耳|선 귀|Oreilles dressées|Stehohren|Orejas erguidas|Orecchie dritte|Orelhas eretas|หูตั้ง|Telinga tegak
Drop ears|垂耳|垂耳|처진 귀|Oreilles tombantes|Hängeohren|Orejas caídas|Orecchie pendenti|Orelhas caídas|หูตก|Telinga terkulai
Long drop ears|长垂耳|長垂耳|길게 처진 귀|Longues oreilles tombantes|Lange Hängeohren|Orejas largas y caídas|Orecchie lunghe e pendenti|Orelhas longas e caídas|หูยาวตก|Telinga panjang terkulai
Bat ears|蝙蝠耳|蝙蝠耳|박쥐 귀|Oreilles de chauve-souris|Fledermausohren|Orejas de murciélago|Orecchie da pipistrello|Orelhas de morcego|หูค้างคาว|Telinga kelelawar
Tip may fold|耳尖可下折|耳尖可下折|끝이 접힐 수 있는 귀|La pointe peut se replier|Spitze kann umknicken|La punta puede doblarse|La punta può piegarsi|A ponta pode dobrar|ปลายหูอาจพับ|Ujung dapat terlipat
Button or rose ears|纽扣耳或玫瑰耳|鈕扣耳或玫瑰耳|단추 귀 또는 장미 귀|Oreilles en bouton ou en rose|Knopf- oder Rosenohren|Orejas en botón o en rosa|Orecchie a bottone o a rosa|Orelhas em botão ou em rosa|หูทรงกระดุมหรือทรงกุหลาบ|Telinga kancing atau mawar
Butterfly ears|蝴蝶耳|蝴蝶耳|나비 귀|Oreilles papillon|Schmetterlingsohren|Orejas de mariposa|Orecchie a farfalla|Orelhas de borboleta|หูทรงผีเสื้อ|Telinga kupu-kupu
Curled tail|卷尾|捲尾|말린 꼬리|Queue enroulée|Ringelrute|Cola enroscada|Coda arricciata|Cauda enrolada|หางม้วน|Ekor melingkar
Plumed tail|蓬松尾巴|蓬鬆尾巴|풍성한 꼬리|Queue en panache|Buschige Rute|Cola plumosa|Coda a pennacchio|Cauda em pluma|หางเป็นพู่|Ekor berjumbai
Tapered tail|渐细的尾巴|漸細的尾巴|끝으로 갈수록 가는 꼬리|Queue effilée|Spitz zulaufende Rute|Cola que se afina hacia la punta|Coda affusolata|Cauda afilada|หางเรียว|Ekor meruncing
White-tipped tail|白尾尖|白尾尖|끝이 흰 꼬리|Queue à bout blanc|Weiße Rutenspitze|Cola con punta blanca|Coda a punta bianca|Cauda de ponta branca|หางปลายขาว|Ekor berujung putih
Short tail|短尾|短尾|짧은 꼬리|Queue courte|Kurze Rute|Cola corta|Coda corta|Cauda curta|หางสั้น|Ekor pendek
Otter tail|水獭尾|水獺尾|수달 꼬리|Queue de loutre|Otterrute|Cola de nutria|Coda di lontra|Cauda de lontra|หางนาก|Ekor berang-berang
Long tail|长尾|長尾|긴 꼬리|Queue longue|Lange Rute|Cola larga|Coda lunga|Cauda longa|หางยาว|Ekor panjang
Double coat|双层被毛|雙層被毛|이중모|Double pelage|Doppeltes Fell|Pelaje doble|Doppio mantello|Pelagem dupla|ขนสองชั้น|Bulu dua lapis
Short coat|短毛|短毛|짧은 털|Poil court|Kurzes Fell|Pelo corto|Pelo corto|Pelo curto|ขนสั้น|Bulu pendek
Curly coat|卷毛|捲毛|곱슬털|Poil bouclé|Lockiges Fell|Pelo rizado|Pelo riccio|Pelo encaracolado|ขนหยิก|Bulu keriting
Long flowing coat|长而飘逸的被毛|長而飄逸的被毛|길게 흐르는 털|Poil long et flottant|Langes, fließendes Fell|Pelaje largo y fluido|Pelo lungo e fluente|Pelagem longa e fluida|ขนยาวพลิ้ว|Bulu panjang terurai
Smooth or long coat|短顺毛或长毛|短順毛或長毛|짧고 매끄러운 털 또는 긴 털|Poil ras ou long|Kurzhaar oder Langhaar|Pelo corto liso o largo|Pelo corto liscio o lungo|Pelo curto liso ou longo|ขนสั้นเรียบหรือขนยาว|Bulu pendek halus atau panjang
Smooth, long, or wire coat|短顺毛、长毛或刚毛|短順毛、長毛或剛毛|짧고 매끄러운 털, 긴 털 또는 거친 털|Poil ras, long ou dur|Kurzhaar, Langhaar oder Rauhaar|Pelo corto liso, largo o duro|Pelo corto liscio, lungo o duro|Pelo curto liso, longo ou duro|ขนสั้นเรียบ ขนยาว หรือขนหยาบแข็ง|Bulu pendek halus, panjang, atau kasar
Rough or smooth coat|长毛或短顺毛|長毛或短順毛|긴 털 또는 짧고 매끄러운 털|Poil long ou court|Langhaar oder Kurzhaar|Pelo largo o corto liso|Pelo lungo o corto liscio|Pelo longo ou curto liso|ขนยาวหรือสั้นเรียบ|Bulu panjang atau pendek halus
A small dog long known around the Mediterranean.|很早就在地中海沿岸为人所知的小型犬。|很早就在地中海沿岸為人所知的小型犬。|오래전부터 지중해 연안에 알려진 소형견입니다.|Petit chien connu depuis longtemps autour de la Méditerranée.|Seit Langem im Mittelmeerraum bekannter kleiner Hund.|Perro pequeño conocido desde antiguo en la región mediterránea.|Piccolo cane noto da tempo nell’area mediterranea.|Cão pequeno conhecido há muito tempo no Mediterrâneo.|สุนัขขนาดเล็กที่รู้จักกันมานานแถบทะเลเมดิเตอร์เรเนียน|Anjing kecil yang telah lama dikenal di kawasan Mediterania.
Advanced|进阶|進階|심화|Avancé|Fortgeschritten|Avanzado|Avanzato|Avançado|ขั้นสูง|Lanjutan
Beginner|入门|入門|입문|Débutant|Einstieg|Principiante|Principiante|Iniciante|เบื้องต้น|Pemula
Black and tan, black, or gray|黑褐色、黑色或灰色|黑褐色、黑色或灰色|검정과 황갈색, 검정 또는 회색|Noir et feu, noir ou gris|Schwarz mit Loh, Schwarz oder Grau|Negro y fuego, negro o gris|Nero focato, nero o grigio|Preto e castanho, preto ou cinza|ดำแต้มแทน ดำ หรือเทา|Hitam dengan cokelat, hitam, atau abu-abu
Both coat varieties have an undercoat.|两种被毛类型都有底毛。|兩種被毛類型都有底毛。|두 털 유형 모두 속털이 있습니다.|Les deux variétés de poil ont un sous-poil.|Beide Fellvarianten haben Unterwolle.|Ambas variedades tienen subpelo.|Entrambe le varietà hanno sottopelo.|As duas variedades têm subpelo.|ขนทั้งสองชนิดมีขนชั้นใน|Kedua varietas memiliki lapisan bulu bawah.
Established from German herding dogs in the late 19th century.|19世纪末由德国牧羊犬培育而成。|19世紀末由德國牧羊犬培育而成。|19세기 말 독일의 목양견을 바탕으로 확립된 견종입니다.|Race établie à la fin du XIXᵉ siècle à partir de chiens de berger allemands.|Entstand Ende des 19. Jahrhunderts aus deutschen Hütehunden.|La raza se estableció a finales del siglo XIX a partir de perros pastores alemanes.|La razza fu stabilita alla fine del XIX secolo a partire da cani da pastore tedeschi.|A raça foi estabelecida no fim do século XIX a partir de cães pastores alemães.|พัฒนาเป็นสายพันธุ์จากสุนัขต้อนสัตว์เยอรมันในปลายศตวรรษที่ 19|Dibakukan dari anjing penggembala Jerman pada akhir abad ke-19.
Favorites only|仅显示最爱|僅顯示最愛|즐겨찾기만|Favoris uniquement|Nur Favoriten|Solo favoritos|Solo preferiti|Só favoritos|เฉพาะตัวโปรด|Hanya favorit
Fence|围栏|圍欄|울타리|Clôture|Zaun|Valla|Recinzione|Cerca|รั้ว|Pagar
German Shepherd Dog|德国牧羊犬|德國牧羊犬|저먼 셰퍼드 독|Berger allemand|Deutscher Schäferhund|Pastor alemán|Pastore tedesco|Pastor-alemão|เยอรมันเชพเพิร์ด|Anjing Gembala Jerman
Gray|灰色|灰色|회색|Gris|Grau|Gris|Grigio|Cinza|สีเทา|Abu-abu
Italy|意大利|義大利|이탈리아|Italie|Italien|Italia|Italia|Itália|อิตาลี|Italia
Let’s run together!|一起跑吧！|一起跑吧！|함께 달려요!|Courons ensemble !|Laufen wir zusammen!|¡Corramos juntos!|Corriamo insieme!|Vamos correr juntos!|มาวิ่งด้วยกันเถอะ!|Ayo berlari bersama!
Long, straight white coat|白色长直毛|白色長直毛|길고 곧은 흰 털|Pelage blanc, long et droit|Langes, glattes weißes Fell|Pelaje blanco, largo y liso|Pelo bianco, lungo e liscio|Pelagem branca, longa e lisa|ขนขาวยาวตรง|Bulu putih panjang dan lurus
Maltese|马尔济斯犬|瑪爾濟斯犬|말티즈|Bichon maltais|Malteser|Bichón maltés|Maltese|Maltês|มอลทีส|Maltese
Park activities|公园活动|公園活動|공원 활동|Activités du parc|Parkaktivitäten|Actividades del parque|Attività del parco|Atividades do parque|กิจกรรมในสวน|Aktivitas taman
Play equipment|游乐设施|遊樂設施|놀이 시설|Jeux du parc|Spielgerät|Juegos del parque|Giochi del parco|Brinquedos do parque|เครื่องเล่น|Peralatan bermain
Run together|一起跑|一起跑|함께 달리기|Courir ensemble|Zusammen laufen|Correr juntos|Corri insieme|Correr juntos|วิ่งด้วยกัน|Berlari bersama
Solid black|纯黑色|純黑色|단색 검정|Noir uni|Einfarbig schwarz|Negro sólido|Nero uniforme|Preto sólido|สีดำล้วน|Hitam polos
The silky hair falls straight to either side of the back.|丝质被毛从背部向两侧垂下。|絲質被毛從背部向兩側垂下。|비단 같은 털이 등 양옆으로 곧게 내려옵니다.|Le poil soyeux tombe droit de chaque côté du dos.|Das seidige Haar fällt gerade zu beiden Seiten des Rückens.|El pelo sedoso cae recto a ambos lados del lomo.|Il pelo setoso scende diritto ai due lati del dorso.|O pelo sedoso cai reto para os dois lados do dorso.|ขนเรียบลื่นดุจไหมทิ้งตัวตรงลงสองข้างหลัง|Bulu halus bak sutra jatuh lurus di kedua sisi punggung.
Upright ears, long body, gently curved tail|立耳、长身和略弯的尾巴|立耳、長身和略彎的尾巴|선 귀, 긴 몸, 완만하게 휜 꼬리|Oreilles dressées, corps long et queue légèrement courbée|Stehohren, langer Körper und leicht gebogene Rute|Orejas erguidas, cuerpo largo y cola ligeramente curvada|Orecchie dritte, corpo lungo e coda leggermente curva|Orelhas eretas, corpo longo e cauda levemente curvada|หูตั้ง ลำตัวยาว และหางโค้งเล็กน้อย|Telinga tegak, tubuh panjang, dan ekor sedikit melengkung
View collected poses|观赏已收集姿势|欣賞已收藏姿勢|모은 자세 감상|Voir les poses collectionnées|Gesammelte Posen ansehen|Ver las posturas reunidas|Guarda le pose raccolte|Ver poses colecionadas|ชมท่าทางที่สะสม|Lihat pose yang dikumpulkan
`.trim().split('\n')){
  const [key,...words]=line.split('|');
  if(words.length!==10||words.some(word=>!word.trim()))throw new Error('Invalid locale row: '+key);
  translations[key]=words;
}

// No.009 share UI, ten additional locales in the existing order.
for(const line of `
Share|分享|分享|공유|Partager|Teilen|Compartir|Condividi|Compartilhar|แชร์|Bagikan
Tell a friend|推荐给朋友|推薦給朋友|친구에게 소개하기|Parler à un ami|Freunden empfehlen|Cuéntaselo a un amigo|Consiglia a un amico|Conte a um amigo|บอกต่อเพื่อน|Ceritakan ke teman
Meet dogs through puzzles!|通过拼图认识狗狗！|透過拼圖認識狗狗！|퍼즐로 강아지를 만나 보세요!|Rencontrez des chiens grâce aux puzzles !|Lerne Hunde durch Puzzles kennen!|¡Conoce perros con puzles!|Incontra i cani con i puzzle!|Conheça cães com quebra-cabeças!|พบกับสุนัขผ่านเกมปริศนา!|Kenali anjing lewat teka-teki!
Share text|分享文字|分享文字|공유 텍스트|Texte à partager|Text zum Teilen|Texto para compartir|Testo da condividere|Texto para compartilhar|ข้อความที่จะแชร์|Teks untuk dibagikan
Copy|复制|複製|복사|Copier|Kopieren|Copiar|Copia|Copiar|คัดลอก|Salin
Close|关闭|關閉|닫기|Fermer|Schließen|Cerrar|Chiudi|Fechar|ปิด|Tutup
`.trim().split('\n')){const [k,...words]=line.split('|');translations[k]=words;}

// Release settings and one-time Pro purchase, 10 additional languages.
for(const line of `
All stages|全部关卡|全部關卡|모든 스테이지|Tous les niveaux|Alle Level|Todos los niveles|Tutti i livelli|Todas as fases|ทุกด่าน|Semua level
Apple processes purchases and restores. Sharing and external links open only when requested.|购买和恢复由 Apple 处理。仅在用户操作时打开分享和外部链接。|購買和恢復由 Apple 處理。僅在使用者操作時開啟分享和外部連結。|구매와 복원은 Apple이 처리합니다. 공유와 외부 링크는 요청할 때만 열립니다.|Apple gère les achats et leur restauration. Le partage et les liens externes ne s’ouvrent que sur demande.|Apple verarbeitet Käufe und Wiederherstellungen. Teilen und externe Links werden nur auf Wunsch geöffnet.|Apple gestiona las compras y restauraciones. Solo se abren enlaces externos y opciones de compartir cuando lo solicitas.|Apple gestisce acquisti e ripristini. Condivisione e link esterni si aprono solo su richiesta.|A Apple processa compras e restaurações. Links externos e compartilhamento só abrem quando solicitados.|Apple จัดการการซื้อและการกู้คืน เปิดการแชร์และลิงก์ภายนอกเมื่อร้องขอเท่านั้น|Apple memproses pembelian dan pemulihan. Berbagi dan tautan eksternal hanya dibuka saat diminta.
Buy Pro|购买 Pro|購買 Pro|Pro 구매|Acheter Pro|Pro kaufen|Comprar Pro|Acquista Pro|Comprar Pro|ซื้อ Pro|Beli Pro
Contact|联系我们|聯絡我們|문의|Contact|Kontakt|Contacto|Contatti|Contato|ติดต่อ|Kontak
Could not verify purchase.|无法验证购买。|無法驗證購買。|구매를 확인하지 못했습니다.|Impossible de vérifier l’achat.|Kauf konnte nicht bestätigt werden.|No se pudo verificar la compra.|Impossibile verificare l’acquisto.|Não foi possível verificar a compra.|ตรวจสอบการซื้อไม่ได้|Pembelian tidak dapat diverifikasi.
Developer|开发者|開發者|개발자|Développeur|Entwickler|Desarrollador|Sviluppatore|Desenvolvedor|ผู้พัฒนา|Pengembang
Drag a placed piece back to the tray to remove it.|将已放置的拼块拖回托盘即可移除。|將已放置的拼塊拖回托盤即可移除。|놓은 조각을 트레이로 끌어 제거하세요.|Ramenez une pièce posée dans le plateau pour la retirer.|Ziehe ein platziertes Teil zurück in die Ablage, um es zu entfernen.|Arrastra una pieza colocada a la bandeja para quitarla.|Trascina un pezzo posizionato nel vassoio per rimuoverlo.|Arraste uma peça colocada de volta à bandeja para removê-la.|ลากชิ้นส่วนที่วางแล้วกลับถาดเพื่อนำออก|Seret keping yang sudah dipasang kembali ke baki untuk melepasnya.
Free|免费|免費|무료|Gratuit|Kostenlos|Gratis|Gratuito|Grátis|ฟรี|Gratis
Game progress and settings stay on your device. No ads, tracking or private servers.|游戏进度和设置保存在设备中。没有广告、跟踪或自有服务器。|遊戲進度和設定儲存在裝置上。沒有廣告、追蹤或自有伺服器。|게임 진행 상황과 설정은 기기에 저장됩니다. 광고, 추적, 자체 서버가 없습니다.|La progression et les réglages restent sur l’appareil. Sans publicité, suivi ni serveur privé.|Spielfortschritt und Einstellungen bleiben auf dem Gerät. Keine Werbung, kein Tracking, keine eigenen Server.|El progreso y los ajustes se guardan en el dispositivo. Sin anuncios, seguimiento ni servidores propios.|Progressi e impostazioni restano sul dispositivo. Nessuna pubblicità, tracciamento o server privato.|O progresso e as configurações ficam no dispositivo. Sem anúncios, rastreamento ou servidores próprios.|บันทึกความคืบหน้าและการตั้งค่าบนอุปกรณ์ ไม่มีโฆษณา การติดตาม หรือเซิร์ฟเวอร์ส่วนตัว|Progres dan pengaturan tersimpan di perangkat. Tanpa iklan, pelacakan, atau server sendiri.
Hints are disabled in no-hint challenges.|无提示挑战中不可使用提示。|無提示挑戰中不可使用提示。|노힌트 도전에서는 힌트를 사용할 수 없습니다.|Les indices sont désactivés dans les défis sans indice.|Bei Herausforderungen ohne Hinweise sind Hinweise deaktiviert.|Las pistas están desactivadas en los retos sin pistas.|I suggerimenti sono disattivati nelle sfide senza aiuti.|As dicas ficam desativadas nos desafios sem dicas.|โหมดท้าทายแบบไม่มีคำใบ้ไม่สามารถใช้คำใบ้ได้|Petunjuk dinonaktifkan dalam tantangan tanpa petunjuk.
Hints are unlimited and reveal the correct placement.|提示次数不限，并直接显示正确位置。|提示次數不限，並直接顯示正確位置。|힌트는 무제한이며 올바른 위치를 직접 보여 줍니다.|Les indices sont illimités et montrent le bon emplacement.|Hinweise sind unbegrenzt und zeigen die richtige Position.|Las pistas son ilimitadas y muestran la posición correcta.|I suggerimenti sono illimitati e mostrano la posizione corretta.|As dicas são ilimitadas e mostram a posição correta.|คำใบ้ใช้ได้ไม่จำกัดและแสดงตำแหน่งที่ถูกต้อง|Petunjuk tidak terbatas dan menunjukkan posisi yang benar.
Hints, Dog Book and basic controls are free. Purchases and restores require a connection.|提示、犬种图鉴和基本操作免费。购买和恢复需要联网。|提示、犬種圖鑑和基本操作免費。購買和恢復需要連線。|힌트, 도감 및 기본 조작은 무료입니다. 구매와 복원에는 연결이 필요합니다.|Les indices, le guide canin et les commandes de base sont gratuits. Les achats et restaurations nécessitent une connexion.|Hinweise, Hundebuch und Grundsteuerung sind kostenlos. Käufe und Wiederherstellungen benötigen eine Verbindung.|Las pistas, la guía canina y los controles básicos son gratis. Las compras y restauraciones requieren conexión.|Suggerimenti, guida e comandi di base sono gratuiti. Acquisti e ripristini richiedono una connessione.|Dicas, guia canino e controles básicos são grátis. Compras e restaurações exigem conexão.|คำใบ้ สารานุกรม และการควบคุมพื้นฐานฟรี การซื้อและกู้คืนต้องเชื่อมต่อ|Petunjuk, ensiklopedia, dan kontrol dasar gratis. Pembelian dan pemulihan memerlukan koneksi.
How to play|玩法说明|玩法說明|게임 방법|Comment jouer|Spielanleitung|Cómo jugar|Come giocare|Como jogar|วิธีเล่น|Cara bermain
Legacy stage|旧关卡|舊關卡|이전 스테이지|Ancien niveau|Früheres Level|Nivel anterior|Livello precedente|Fase anterior|ด่านเดิม|Level lama
Match shapes in EASY and NORMAL; match coat patterns in HARD and above.|EASY 和 NORMAL 匹配形状；HARD 及以上还需匹配毛色图案。|EASY 和 NORMAL 配對形狀；HARD 及以上還需配對毛色圖案。|EASY와 NORMAL은 모양을, HARD 이상은 털 무늬까지 맞추세요.|Associez les formes en EASY et NORMAL, et aussi les motifs du pelage à partir de HARD.|Passe bei EASY und NORMAL die Formen an, ab HARD auch die Fellmuster.|Encaja las formas en EASY y NORMAL; a partir de HARD, también los patrones del pelaje.|Abbina le forme in EASY e NORMAL; da HARD anche i motivi del mantello.|Encaixe as formas em EASY e NORMAL; a partir de HARD, também os padrões da pelagem.|จับคู่รูปร่างใน EASY และ NORMAL และลายขนใน HARD ขึ้นไป|Cocokkan bentuk pada EASY dan NORMAL, serta pola bulu pada HARD ke atas.
Match the coat pattern.|请匹配毛色图案。|請配對毛色圖案。|털 무늬를 맞추세요.|Faites correspondre le motif du pelage.|Passe das Fellmuster an.|Haz coincidir el patrón del pelaje.|Abbina il motivo del mantello.|Combine o padrão da pelagem.|จับคู่ลายขนให้ตรงกัน|Cocokkan pola bulu.
No purchase to restore.|没有可恢复的购买。|沒有可恢復的購買。|복원할 구매가 없습니다.|Aucun achat à restaurer.|Kein Kauf zum Wiederherstellen.|No hay compras que restaurar.|Nessun acquisto da ripristinare.|Nenhuma compra para restaurar.|ไม่มีการซื้อให้กู้คืน|Tidak ada pembelian untuk dipulihkan.
One-time purchase. Future breeds included.|一次性购买，包含未来新增犬种。|一次性購買，包含未來新增犬種。|일회성 구매. 향후 추가 견종 포함.|Achat unique. Futures races incluses.|Einmalkauf. Künftige Rassen inklusive.|Compra única. Incluye futuras razas.|Acquisto unico. Razze future incluse.|Compra única. Inclui raças futuras.|ซื้อครั้งเดียว รวมสายพันธุ์ที่จะเพิ่มในอนาคต|Pembelian sekali. Termasuk ras yang ditambahkan kelak.
Previously earned photos|以前获得的照片|先前獲得的照片|이전에 획득한 사진|Photos déjà obtenues|Früher erhaltene Fotos|Fotos obtenidas anteriormente|Foto ottenute in precedenza|Fotos obtidas anteriormente|ภาพที่ได้รับก่อนหน้านี้|Foto yang diperoleh sebelumnya
Privacy policy|隐私政策|隱私權政策|개인정보 처리방침|Politique de confidentialité|Datenschutzrichtlinie|Política de privacidad|Informativa sulla privacy|Política de privacidade|นโยบายความเป็นส่วนตัว|Kebijakan privasi
Purchase cancelled.|购买已取消。|購買已取消。|구매가 취소되었습니다.|Achat annulé.|Kauf abgebrochen.|Compra cancelada.|Acquisto annullato.|Compra cancelada.|ยกเลิกการซื้อแล้ว|Pembelian dibatalkan.
Purchase information unavailable.|无法获取购买信息。|無法取得購買資訊。|구매 정보를 불러올 수 없습니다.|Informations d’achat indisponibles.|Kaufinformationen nicht verfügbar.|Información de compra no disponible.|Informazioni di acquisto non disponibili.|Informações de compra indisponíveis.|ไม่สามารถรับข้อมูลการซื้อได้|Informasi pembelian tidak tersedia.
Purchase pending.|购买等待批准。|購買等待核准。|구매 승인 대기 중입니다.|Achat en attente.|Kauf ausstehend.|Compra pendiente.|Acquisto in attesa.|Compra pendente.|การซื้อรอการอนุมัติ|Pembelian tertunda.
Purchased|已购买|已購買|구매 완료|Acheté|Gekauft|Comprado|Acquistato|Comprado|ซื้อแล้ว|Sudah dibeli
Refresh purchase information|刷新购买信息|重新整理購買資訊|구매 정보 새로고침|Actualiser les informations d’achat|Kaufinformationen aktualisieren|Actualizar información de compra|Aggiorna informazioni di acquisto|Atualizar informações de compra|รีเฟรชข้อมูลการซื้อ|Perbarui informasi pembelian
Restore purchases|恢复购买|恢復購買|구매 복원|Restaurer les achats|Käufe wiederherstellen|Restaurar compras|Ripristina acquisti|Restaurar compras|กู้คืนการซื้อ|Pulihkan pembelian
`.trim().split('\n')){const [k,...words]=line.split('|');translations[k]=words;}
// No.014 breed names and localized draft profile descriptions. Native-speaker review pending.
for(const row of `
Yorkshire Terrier|约克夏梗|約克夏梗|요크셔 테리어|Yorkshire terrier|Yorkshire Terrier|Yorkshire terrier|Yorkshire terrier|Yorkshire terrier|ยอร์กเชียร์ เทอร์เรีย|Yorkshire Terrier
Shih Tzu|西施犬|西施犬|시추|Shih tzu|Shih Tzu|Shih tzu|Shih tzu|Shih tzu|ชิสุ|Shih Tzu
Miniature Schnauzer|迷你雪纳瑞|迷你雪納瑞|미니어처 슈나우저|Schnauzer nain|Zwergschnauzer|Schnauzer miniatura|Schnauzer nano|Schnauzer miniatura|มิเนียเจอร์ ชเนาเซอร์|Miniature Schnauzer
Bichon Frise|比熊犬|比熊犬|비숑 프리제|Bichon frisé|Bichon Frisé|Bichón frisé|Bichon frisé|Bichon frisé|บิชอง ฟริเซ่|Bichon Frise
Cavalier King Charles Spaniel|骑士查理王小猎犬|騎士查理王小獵犬|캐벌리어 킹 찰스 스패니얼|Cavalier King Charles|Cavalier King Charles Spaniel|Cavalier King Charles spaniel|Cavalier King Charles spaniel|Cavalier King Charles spaniel|คาวาเลียร์ คิง ชาร์ลส์ สแปเนียล|Cavalier King Charles Spaniel
Boston Terrier|波士顿梗|波士頓梗|보스턴 테리어|Boston terrier|Boston Terrier|Boston terrier|Boston terrier|Boston terrier|บอสตัน เทอร์เรีย|Boston Terrier
Jack Russell Terrier|杰克罗素梗|傑克羅素梗|잭 러셀 테리어|Jack Russell terrier|Jack Russell Terrier|Jack Russell terrier|Jack Russell terrier|Jack Russell terrier|แจ็ค รัสเซลล์ เทอร์เรีย|Jack Russell Terrier
West Highland White Terrier|西高地白梗|西高地白梗|웨스트 하이랜드 화이트 테리어|West Highland white terrier|West Highland White Terrier|West Highland white terrier|West Highland white terrier|West Highland white terrier|เวสต์ ไฮแลนด์ ไวท์ เทอร์เรีย|West Highland White Terrier
Scottish Terrier|苏格兰梗|蘇格蘭梗|스코티시 테리어|Terrier écossais|Scottish Terrier|Terrier escocés|Scottish terrier|Terrier escocês|สก็อตติช เทอร์เรีย|Scottish Terrier
English Cocker Spaniel|英国可卡犬|英國可卡犬|잉글리시 코커 스패니얼|Cocker anglais|English Cocker Spaniel|Cocker spaniel inglés|Cocker spaniel inglese|Cocker spaniel inglês|อิงลิช ค็อกเกอร์ สแปเนียล|English Cocker Spaniel
American Cocker Spaniel|美国可卡犬|美國可卡犬|아메리칸 코커 스패니얼|Cocker américain|American Cocker Spaniel|Cocker spaniel americano|Cocker spaniel americano|Cocker spaniel americano|อเมริกัน ค็อกเกอร์ สแปเนียล|American Cocker Spaniel
Rottweiler|罗威纳犬|羅威納犬|로트와일러|Rottweiler|Rottweiler|Rottweiler|Rottweiler|Rottweiler|ร็อตไวเลอร์|Rottweiler
Dobermann|杜宾犬|杜賓犬|도베르만|Dobermann|Dobermann|Dóberman|Dobermann|Dobermann|โดเบอร์แมน|Dobermann
Boxer|拳师犬|拳師犬|복서|Boxer|Deutscher Boxer|Bóxer|Boxer|Boxer|บ็อกเซอร์|Boxer
Bernese Mountain Dog|伯恩山犬|伯恩山犬|버니즈 마운틴 도그|Bouvier bernois|Berner Sennenhund|Boyero de Berna|Bovaro del Bernese|Boiadeiro de Berna|เบอร์นีส เมาน์เทน ด็อก|Bernese Mountain Dog
Saint Bernard|圣伯纳犬|聖伯納犬|세인트버나드|Saint-bernard|Bernhardiner|San bernardo|San bernardo|São-bernardo|เซนต์เบอร์นาร์ด|Saint Bernard
Great Dane|大丹犬|大丹犬|그레이트 데인|Dogue allemand|Deutsche Dogge|Gran danés|Alano|Dogue alemão|เกรตเดน|Great Dane
Newfoundland|纽芬兰犬|紐芬蘭犬|뉴펀들랜드|Terre-neuve|Neufundländer|Terranova|Terranova|Terra-nova|นิวฟันด์แลนด์|Newfoundland
Chow Chow|松狮犬|鬆獅犬|차우차우|Chow-chow|Chow-Chow|Chow chow|Chow chow|Chow chow|เชาเชา|Chow Chow
Whippet|惠比特犬|惠比特犬|휘핏|Whippet|Whippet|Whippet|Whippet|Whippet|วิปเพ็ต|Whippet
Basenji|巴仙吉犬|巴仙吉犬|바센지|Basenji|Basenji|Basenji|Basenji|Basenji|บาเซนจิ|Basenji
Australia (origin in Great Britain)|澳大利亚（起源于英国）|澳洲（起源於英國）|호주(기원은 영국)|Australie (origine britannique)|Australien (Ursprung Großbritannien)|Australia (origen británico)|Australia (origine britannica)|Austrália (origem britânica)|ออสเตรเลีย (ต้นกำเนิดในบริเตนใหญ่)|Australia (asal Inggris Raya)
Canada|加拿大|加拿大|캐나다|Canada|Kanada|Canadá|Canada|Canadá|แคนาดา|Kanada
China|中国|中國|중국|Chine|China|China|Cina|China|จีน|Tiongkok
China (Tibet)|中国（西藏）|中國（西藏）|중국(티베트)|Chine (Tibet)|China (Tibet)|China (Tíbet)|Cina (Tibet)|China (Tibete)|จีน (ทิเบต)|Tiongkok (Tibet)
Democratic Republic of the Congo|刚果民主共和国|剛果民主共和國|콩고민주공화국|République démocratique du Congo|Demokratische Republik Kongo|República Democrática del Congo|Repubblica Democratica del Congo|República Democrática do Congo|สาธารณรัฐประชาธิปไตยคองโก|Republik Demokratik Kongo
Switzerland|瑞士|瑞士|스위스|Suisse|Schweiz|Suiza|Svizzera|Suíça|สวิตเซอร์แลนด์|Swiss
United States|美国|美國|미국|États-Unis|Vereinigte Staaten|Estados Unidos|Stati Uniti|Estados Unidos|สหรัฐอเมริกา|Amerika Serikat
See breed standard|参阅犬种标准|參閱犬種標準|견종 표준 참조|Voir le standard de la race|Rassestandard beachten|Consultar el estándar racial|Consultare lo standard di razza|Consultar o padrão racial|ดูมาตรฐานสายพันธุ์|Lihat standar ras
Abundant feathering|丰富的饰毛|豐富的飾毛|풍성한 장식털|Franges abondantes|Reiche Befederung|Flecos abundantes|Frange abbondanti|Franjas abundantes|ขนประดับยาวหนา|Bulu hias lebat
Athletic body and long legs|健壮的身体和长腿|健壯的身體和長腿|탄탄한 몸과 긴 다리|Corps athlétique et longues pattes|Athletischer Körper und lange Beine|Cuerpo atlético y patas largas|Corpo atletico e zampe lunghe|Corpo atlético e pernas longas|ลำตัวแข็งแรงและขายาว|Tubuh atletis dan kaki panjang
Black coat with tan markings|黑底棕色斑纹|黑底棕色斑紋|검은 털에 황갈색 무늬|Robe noire avec marques feu|Schwarzes Fell mit lohfarbenen Abzeichen|Pelaje negro con marcas fuego|Mantello nero focato|Pelagem preta com marcas castanhas|ขนดำแต้มสีน้ำตาล|Bulu hitam dengan corak cokelat
Dense ruff and curled tail|浓密颈毛和卷尾|濃密頸毛和捲尾|풍성한 목털과 말린 꼬리|Collerette dense et queue enroulée|Dichte Halskrause und Ringelrute|Gorguera densa y cola enroscada|Collare folto e coda arrotolata|Juba densa e cauda enrolada|ขนคอหนาและหางม้วน|Bulu leher lebat dan ekor melingkar
Distinctive eyebrows and beard|显眼的眉毛和胡须|顯眼的眉毛和鬍鬚|뚜렷한 눈썹과 수염|Sourcils et barbe caractéristiques|Markante Augenbrauen und Bart|Cejas y barba características|Sopracciglia e barba caratteristiche|Sobrancelhas e barba marcantes|คิ้วและเคราเด่นชัด|Alis dan janggut khas
Large body and broad head|大体型和宽头|大體型和寬頭|큰 몸과 넓은 머리|Grand corps et tête large|Großer Körper und breiter Kopf|Cuerpo grande y cabeza ancha|Corpo grande e testa larga|Corpo grande e cabeça larga|ลำตัวใหญ่และหัวกว้าง|Tubuh besar dan kepala lebar
Large body and thick coat|大体型和厚被毛|大體型和厚被毛|큰 몸과 두꺼운 털|Grand corps et pelage épais|Großer Körper und dichtes Fell|Cuerpo grande y pelaje denso|Corpo grande e pelo folto|Corpo grande e pelagem espessa|ลำตัวใหญ่และขนหนา|Tubuh besar dan bulu tebal
Long black white and tan coat|黑白棕三色长毛|黑白棕三色長毛|검정 흰색 황갈색 긴 털|Poil long noir blanc et feu|Langes schwarz-weiß-lohfarbenes Fell|Pelo largo negro blanco y fuego|Pelo lungo nero bianco e focato|Pelo longo preto branco e castanho|ขนยาวสีดำ ขาว น้ำตาล|Bulu panjang hitam putih dan cokelat
Long coat and short muzzle|长毛和短吻|長毛和短吻|긴 털과 짧은 주둥이|Poil long et museau court|Langes Fell und kurze Schnauze|Pelo largo y hocico corto|Pelo lungo e muso corto|Pelo longo e focinho curto|ขนยาวและปากสั้น|Bulu panjang dan moncong pendek
Long feathered ears|长而有饰毛的耳朵|長而有飾毛的耳朵|긴 장식털 귀|Longues oreilles frangées|Lange befederte Ohren|Orejas largas con flecos|Orecchie lunghe frangiate|Orelhas longas com franjas|หูยาวมีขนประดับ|Telinga panjang berbulu hias
Long silky coat|丝滑长毛|絲滑長毛|길고 부드러운 털|Poil long et soyeux|Langes seidiges Fell|Pelo largo y sedoso|Pelo lungo e setoso|Pelo longo e sedoso|ขนยาวนุ่มเหมือนไหม|Bulu panjang halus
Predominantly white coat|以白色为主的被毛|以白色為主的被毛|흰색 위주의 털|Robe principalement blanche|Überwiegend weißes Fell|Pelaje predominantemente blanco|Mantello prevalentemente bianco|Pelagem predominantemente branca|ขนสีขาวเป็นหลัก|Bulu dominan putih
Short legs and long beard|短腿和长胡须|短腿和長鬍鬚|짧은 다리와 긴 수염|Pattes courtes et longue barbe|Kurze Beine und langer Bart|Patas cortas y barba larga|Zampe corte e barba lunga|Pernas curtas e barba longa|ขาสั้นและเครายาว|Kaki pendek dan janggut panjang
Short muzzle and muscular body|短吻和肌肉发达的身体|短吻和肌肉發達的身體|짧은 주둥이와 근육질 몸|Museau court et corps musclé|Kurze Schnauze und muskulöser Körper|Hocico corto y cuerpo musculoso|Muso corto e corpo muscoloso|Focinho curto e corpo musculoso|ปากสั้นและลำตัวกำยำ|Moncong pendek dan tubuh berotot
Slender body and long legs|纤细的身体和长腿|纖細的身體和長腿|날씬한 몸과 긴 다리|Corps élancé et longues pattes|Schlanker Körper und lange Beine|Cuerpo esbelto y patas largas|Corpo slanciato e zampe lunghe|Corpo esguio e pernas longas|ลำตัวเพรียวและขายาว|Tubuh ramping dan kaki panjang
Upright ears and curled tail|立耳和卷尾|立耳和捲尾|선 귀와 말린 꼬리|Oreilles dressées et queue enroulée|Stehohren und Ringelrute|Orejas erguidas y cola enroscada|Orecchie erette e coda arrotolata|Orelhas eretas e cauda enrolada|หูตั้งและหางม้วน|Telinga tegak dan ekor melingkar
Upright ears and short muzzle|立耳和短吻|立耳和短吻|선 귀와 짧은 주둥이|Oreilles dressées et museau court|Stehohren und kurze Schnauze|Orejas erguidas y hocico corto|Orecchie erette e muso corto|Orelhas eretas e focinho curto|หูตั้งและปากสั้น|Telinga tegak dan moncong pendek
Very tall stature and long legs|高大的身材和长腿|高大的身材和長腿|매우 큰 키와 긴 다리|Très grande taille et longues pattes|Sehr große Statur und lange Beine|Estatura muy alta y patas largas|Statura molto alta e zampe lunghe|Estatura muito alta e pernas longas|ตัวสูงมากและขายาว|Tubuh sangat tinggi dan kaki panjang
White coat and upright ears|白毛和立耳|白毛和立耳|흰 털과 선 귀|Poil blanc et oreilles dressées|Weißes Fell und Stehohren|Pelo blanco y orejas erguidas|Pelo bianco e orecchie erette|Pelo branco e orelhas eretas|ขนขาวและหูตั้ง|Bulu putih dan telinga tegak
White curly coat|白色卷毛|白色捲毛|흰 곱슬털|Poil blanc bouclé|Weißes lockiges Fell|Pelo blanco rizado|Pelo bianco riccio|Pelo branco encaracolado|ขนหยิกสีขาว|Bulu putih keriting
`.trim().split('\n')){const [k,...v]=row.split('|');translations[k]=v;}
// Country labels are already localized; format the neutral draft origin note consistently.
for(const country of ['Australia (origin in Great Britain)','Canada','China (Tibet)','China','Democratic Republic of the Congo','France and Belgium','Germany','Switzerland','United Kingdom','United States']){
 const c=translations[country];
 if(c?.length===10)translations['A breed associated with '+country+'.']=[`与${c[0]}有关的犬种。`,`與${c[1]}有關的犬種。`,`${c[2]}와 관련된 견종입니다.`,`Race associée à ${c[3]}.`,`Eine mit ${c[4]} verbundene Rasse.`,`Raza vinculada a ${c[5]}.`,`Razza associata a ${c[6]}.`,`Raça associada a ${c[7]}.`,`สายพันธุ์ที่เกี่ยวข้องกับ${c[8]}`,`Ras yang berkaitan dengan ${c[9]}.`];
}

// No.015 breed names and encyclopedia descriptions.
Object.assign(translations, {
  "Australian Shepherd": [
    "澳大利亚牧羊犬",
    "澳洲牧羊犬",
    "오스트레일리언 셰퍼드",
    "Berger australien",
    "Australian Shepherd",
    "Pastor australiano",
    "Pastore australiano",
    "Pastor-australiano",
    "ออสเตรเลียนเชพเพิร์ด",
    "Anjing gembala Australia"
  ],
  "Shetland Sheepdog": [
    "喜乐蒂牧羊犬",
    "喜樂蒂牧羊犬",
    "셔틀랜드 쉽독",
    "Berger des Shetland",
    "Shetland Sheepdog",
    "Pastor de las Shetland",
    "Pastore delle Shetland",
    "Pastor-de-shetland",
    "เชตแลนด์ชีปด็อก",
    "Anjing gembala Shetland"
  ],
  "Rough Collie": [
    "长毛柯利牧羊犬",
    "長毛柯利牧羊犬",
    "러프 콜리",
    "Colley à poil long",
    "Langhaarcollie",
    "Collie de pelo largo",
    "Collie a pelo lungo",
    "Collie de pelo longo",
    "รัฟคอลลี่",
    "Collie berbulu panjang"
  ],
  "Belgian Shepherd Dog (Malinois)": [
    "比利时牧羊犬（马里努阿）",
    "比利時牧羊犬（瑪利諾）",
    "벨지안 말리노이즈",
    "Berger belge malinois",
    "Belgischer Schäferhund (Malinois)",
    "Pastor belga malinois",
    "Pastore belga malinois",
    "Pastor-belga malinois",
    "เบลเยียนมาลินอยส์",
    "Anjing gembala Belgia (Malinois)"
  ],
  "Australian Cattle Dog": [
    "澳大利亚牧牛犬",
    "澳洲牧牛犬",
    "오스트레일리언 캐틀 도그",
    "Bouvier australien",
    "Australian Cattle Dog",
    "Boyero australiano",
    "Bovaro australiano",
    "Boiadeiro-australiano",
    "ออสเตรเลียนแคตเทิลด็อก",
    "Anjing penggembala sapi Australia"
  ],
  "Old English Sheepdog": [
    "古代英国牧羊犬",
    "古代英國牧羊犬",
    "올드 잉글리시 쉽독",
    "Bobtail",
    "Bobtail",
    "Antiguo pastor inglés",
    "Bobtail",
    "Antigo cão de pastor inglês",
    "โอลด์อิงลิชชีปด็อก",
    "Anjing gembala Inggris kuno"
  ],
  "Alaskan Malamute": [
    "阿拉斯加雪橇犬",
    "阿拉斯加雪橇犬",
    "알래스칸 말라뮤트",
    "Malamute de l’Alaska",
    "Alaskan Malamute",
    "Malamute de Alaska",
    "Alaskan Malamute",
    "Malamute-do-alasca",
    "อลาสกันมาลามิวต์",
    "Malamute Alaska"
  ],
  "Great Pyrenees": [
    "大白熊犬",
    "大白熊犬",
    "그레이트 피레니즈",
    "Chien de montagne des Pyrénées",
    "Pyrenäenberghund",
    "Perro de montaña de los Pirineos",
    "Cane da montagna dei Pirenei",
    "Cão de montanha dos Pirenéus",
    "เกรตพิเรนีส",
    "Anjing gunung Pirenia"
  ],
  "Basset Hound": [
    "巴吉度猎犬",
    "巴吉度獵犬",
    "바셋 하운드",
    "Basset hound",
    "Basset Hound",
    "Basset hound",
    "Basset hound",
    "Basset hound",
    "บาสเซ็ตฮาวนด์",
    "Basset hound"
  ],
  "Bloodhound": [
    "寻血猎犬",
    "尋血獵犬",
    "블러드하운드",
    "Chien de Saint-Hubert",
    "Bloodhound",
    "Perro de San Huberto",
    "Bloodhound",
    "Cão de Santo Humberto",
    "บลัดฮาวนด์",
    "Bloodhound"
  ],
  "Italian Greyhound": [
    "意大利灵缇",
    "義大利靈緹",
    "이탈리안 그레이하운드",
    "Petit lévrier italien",
    "Italienisches Windspiel",
    "Pequeño lebrel italiano",
    "Piccolo levriero italiano",
    "Pequeno lebrel italiano",
    "อิตาเลียนเกรย์ฮาวนด์",
    "Greyhound Italia"
  ],
  "Rhodesian Ridgeback": [
    "罗得西亚脊背犬",
    "羅德西亞脊背犬",
    "로디지안 리지백",
    "Chien de Rhodésie à crête dorsale",
    "Rhodesian Ridgeback",
    "Crestado rodesiano",
    "Rhodesian Ridgeback",
    "Leão-da-rodésia",
    "โรดีเชียนริดจ์แบ็ก",
    "Rhodesian ridgeback"
  ],
  "Afghan Hound": [
    "阿富汗猎犬",
    "阿富汗獵犬",
    "아프간 하운드",
    "Lévrier afghan",
    "Afghanischer Windhund",
    "Galgo afgano",
    "Levriero afgano",
    "Galgo afegão",
    "อัฟกันฮาวนด์",
    "Anjing pemburu Afganistan"
  ],
  "Saluki": [
    "萨路基猎犬",
    "薩路基獵犬",
    "살루키",
    "Saluki",
    "Saluki",
    "Saluki",
    "Saluki",
    "Saluki",
    "ซาลูกี",
    "Saluki"
  ],
  "Japanese Spitz": [
    "日本尖嘴犬",
    "日本狐狸犬",
    "재패니즈 스피츠",
    "Spitz japonais",
    "Japanspitz",
    "Spitz japonés",
    "Spitz giapponese",
    "Spitz japonês",
    "เจแปนนิสสปิตซ์",
    "Spitz Jepang"
  ],
  "Japanese Chin": [
    "日本狆",
    "日本狆",
    "재패니즈 친",
    "Épagneul japonais",
    "Japan-Chin",
    "Chin japonés",
    "Chin giapponese",
    "Chin japonês",
    "เจแปนนิสชิน",
    "Chin Jepang"
  ],
  "Pekingese": [
    "北京犬",
    "北京犬",
    "페키니즈",
    "Pékinois",
    "Pekinese",
    "Pequinés",
    "Pechinese",
    "Pequinês",
    "ปักกิ่ง",
    "Pekingese"
  ],
  "Lhasa Apso": [
    "拉萨犬",
    "拉薩犬",
    "라사 압소",
    "Lhassa apso",
    "Lhasa Apso",
    "Lhasa apso",
    "Lhasa apso",
    "Lhasa apso",
    "ลาซาแอปโซ",
    "Lhasa apso"
  ],
  "Havanese": [
    "哈瓦那犬",
    "哈瓦那犬",
    "하바니즈",
    "Bichon havanais",
    "Havaneser",
    "Bichón habanero",
    "Bichon havanais",
    "Bichon havanês",
    "ฮาวานีส",
    "Havanese"
  ],
  "Coton de Tulear": [
    "图莱亚尔棉花犬",
    "圖萊亞爾棉花犬",
    "꼬똥 드 툴레아",
    "Coton de Tuléar",
    "Coton de Tuléar",
    "Cotón de Tuléar",
    "Coton de Tuléar",
    "Coton de Tuléar",
    "โกตงเดอตูเลอาร์",
    "Coton de Tuléar"
  ],
  "Bolognese": [
    "博洛尼亚比熊犬",
    "波隆那比熊犬",
    "볼로네즈",
    "Bichon bolonais",
    "Bologneser",
    "Bichón boloñés",
    "Bolognese",
    "Bichon bolonhês",
    "โบโลเนส",
    "Bolognese"
  ],
  "Bulldog": [
    "英国斗牛犬",
    "英國鬥牛犬",
    "잉글리시 불도그",
    "Bouledogue anglais",
    "Englische Bulldogge",
    "Bulldog inglés",
    "Bulldog inglese",
    "Buldogue inglês",
    "อิงลิชบูลด็อก",
    "Bulldog Inggris"
  ],
  "Bull Terrier": [
    "牛头梗",
    "牛頭梗",
    "불 테리어",
    "Bull terrier",
    "Bullterrier",
    "Bull terrier",
    "Bull terrier",
    "Bull terrier",
    "บูลเทอร์เรีย",
    "Bull terrier"
  ],
  "Staffordshire Bull Terrier": [
    "斯塔福郡斗牛梗",
    "斯塔福郡鬥牛㹴",
    "스태퍼드셔 불 테리어",
    "Staffordshire bull terrier",
    "Staffordshire Bullterrier",
    "Staffordshire bull terrier",
    "Staffordshire bull terrier",
    "Staffordshire bull terrier",
    "สแตฟฟอร์ดเชียร์บูลเทอร์เรีย",
    "Staffordshire bull terrier"
  ],
  "American Staffordshire Terrier": [
    "美国斯塔福郡梗",
    "美國斯塔福郡㹴",
    "아메리칸 스태퍼드셔 테리어",
    "American Staffordshire terrier",
    "American Staffordshire Terrier",
    "American Staffordshire terrier",
    "American Staffordshire terrier",
    "American Staffordshire terrier",
    "อเมริกันสแตฟฟอร์ดเชียร์เทอร์เรีย",
    "American Staffordshire terrier"
  ],
  "Chinese Shar-Pei": [
    "沙皮犬",
    "沙皮犬",
    "샤페이",
    "Shar-peï",
    "Shar-Pei",
    "Shar pei",
    "Shar Pei",
    "Shar-pei",
    "ชาเป่ย",
    "Shar pei"
  ],
  "Bullmastiff": [
    "斗牛獒犬",
    "鬥牛獒犬",
    "불마스티프",
    "Bullmastiff",
    "Bullmastiff",
    "Bullmastiff",
    "Bullmastiff",
    "Bullmastiff",
    "บูลมาสทิฟฟ์",
    "Bullmastiff"
  ],
  "English Mastiff": [
    "英国獒犬",
    "英國獒犬",
    "잉글리시 마스티프",
    "Mastiff anglais",
    "Englischer Mastiff",
    "Mastín inglés",
    "Mastino inglese",
    "Mastim inglês",
    "อิงลิชมาสทิฟฟ์",
    "Mastiff Inggris"
  ],
  "Cane Corso": [
    "卡斯罗犬",
    "卡斯羅犬",
    "카네 코르소",
    "Cane corso",
    "Cane Corso",
    "Cane corso",
    "Cane corso",
    "Cane corso",
    "คาเนคอร์โซ",
    "Cane corso"
  ],
  "Dogo Argentino": [
    "阿根廷杜高犬",
    "阿根廷杜高犬",
    "도고 아르헨티노",
    "Dogue argentin",
    "Dogo Argentino",
    "Dogo argentino",
    "Dogo argentino",
    "Dogo argentino",
    "โดโกอาร์เจนติโน",
    "Dogo Argentino"
  ],
  "Leonberger": [
    "莱昂贝格犬",
    "蘭伯格犬",
    "레온베르거",
    "Leonberg",
    "Leonberger",
    "Leonberger",
    "Leonberger",
    "Leonberger",
    "ลีออนเบอร์เกอร์",
    "Leonberger"
  ],
  "Greater Swiss Mountain Dog": [
    "大瑞士山地犬",
    "大瑞士山地犬",
    "그레이터 스위스 마운틴 도그",
    "Grand bouvier suisse",
    "Grosser Schweizer Sennenhund",
    "Gran boyero suizo",
    "Grande bovaro svizzero",
    "Grande boiadeiro suíço",
    "เกรตเตอร์สวิสเมาน์เทนด็อก",
    "Anjing gunung Swiss besar"
  ],
  "English Springer Spaniel": [
    "英国史宾格犬",
    "英國史賓格犬",
    "잉글리시 스프링어 스패니얼",
    "Springer anglais",
    "English Springer Spaniel",
    "Springer spaniel inglés",
    "Springer spaniel inglese",
    "Springer spaniel inglês",
    "อิงลิชสปริงเกอร์สแปเนียล",
    "Springer spaniel Inggris"
  ],
  "Irish Setter": [
    "爱尔兰雪达犬",
    "愛爾蘭雪達犬",
    "아이리시 세터",
    "Setter irlandais rouge",
    "Irish Red Setter",
    "Setter irlandés rojo",
    "Setter irlandese rosso",
    "Setter irlandês vermelho",
    "ไอริชเซตเตอร์",
    "Setter Irlandia"
  ],
  "English Setter": [
    "英国雪达犬",
    "英國雪達犬",
    "잉글리시 세터",
    "Setter anglais",
    "English Setter",
    "Setter inglés",
    "Setter inglese",
    "Setter inglês",
    "อิงลิชเซตเตอร์",
    "Setter Inggris"
  ],
  "Weimaraner": [
    "魏玛猎犬",
    "威瑪獵犬",
    "바이마라너",
    "Braque de Weimar",
    "Weimaraner",
    "Braco de Weimar",
    "Bracco di Weimar",
    "Braco de Weimar",
    "ไวมาราเนอร์",
    "Weimaraner"
  ],
  "German Shorthaired Pointer": [
    "德国短毛指示犬",
    "德國短毛指示犬",
    "저먼 쇼트헤어드 포인터",
    "Braque allemand à poil court",
    "Deutsch Kurzhaar",
    "Braco alemán de pelo corto",
    "Bracco tedesco a pelo corto",
    "Braco alemão de pelo curto",
    "เยอรมันชอร์ตแฮร์พอยน์เตอร์",
    "Pointer Jerman berbulu pendek"
  ],
  "Brittany": [
    "布列塔尼猎犬",
    "布列塔尼獵犬",
    "브리타니",
    "Épagneul breton",
    "Epagneul Breton",
    "Epagneul bretón",
    "Epagneul breton",
    "Spaniel bretão",
    "บริตทานี",
    "Spaniel Breton"
  ],
  "English Pointer": [
    "英国指示犬",
    "英國指示犬",
    "잉글리시 포인터",
    "Pointer anglais",
    "English Pointer",
    "Pointer inglés",
    "Pointer inglese",
    "Pointer inglês",
    "อิงลิชพอยน์เตอร์",
    "Pointer Inggris"
  ],
  "Chesapeake Bay Retriever": [
    "切萨皮克湾寻回犬",
    "乞沙比克灣獵犬",
    "체서피크 베이 리트리버",
    "Retriever de la baie de Chesapeake",
    "Chesapeake Bay Retriever",
    "Retriever de la bahía de Chesapeake",
    "Chesapeake Bay Retriever",
    "Retriever da baía de Chesapeake",
    "เชซาพีกเบย์รีทรีฟเวอร์",
    "Retriever Teluk Chesapeake"
  ],
  "Flat-Coated Retriever": [
    "平毛寻回犬",
    "平毛尋回犬",
    "플랫코티드 리트리버",
    "Retriever à poil plat",
    "Flat-Coated Retriever",
    "Cobrador de pelo liso",
    "Retriever a pelo piatto",
    "Retriever de pelo liso",
    "แฟลตโคเต็ดรีทรีฟเวอร์",
    "Retriever berbulu lurus"
  ],
  "Curly-Coated Retriever": [
    "卷毛寻回犬",
    "捲毛尋回犬",
    "컬리코티드 리트리버",
    "Retriever à poil bouclé",
    "Curly-Coated Retriever",
    "Cobrador de pelo rizado",
    "Retriever a pelo riccio",
    "Retriever de pelo encaracolado",
    "เคอร์ลีโคเต็ดรีทรีฟเวอร์",
    "Retriever berbulu keriting"
  ],
  "Nova Scotia Duck Tolling Retriever": [
    "新斯科舍诱鸭寻回犬",
    "新斯科舍誘鴨尋回犬",
    "노바스코샤 덕 톨링 리트리버",
    "Retriever de la Nouvelle-Écosse",
    "Nova Scotia Duck Tolling Retriever",
    "Cobrador de Nueva Escocia",
    "Nova Scotia Duck Tolling Retriever",
    "Retriever da Nova Escócia",
    "โนวาสโกเชียดั๊กทอลลิงรีทรีฟเวอร์",
    "Retriever Nova Scotia"
  ],
  "Komondor": [
    "可蒙犬",
    "可蒙犬",
    "코몬도르",
    "Komondor",
    "Komondor",
    "Komondor",
    "Komondor",
    "Komondor",
    "โคมอนดอร์",
    "Komondor"
  ],
  "Finnish Spitz": [
    "芬兰尖嘴犬",
    "芬蘭狐狸犬",
    "피니시 스피츠",
    "Spitz finlandais",
    "Finnenspitz",
    "Spitz finlandés",
    "Spitz finlandese",
    "Spitz finlandês",
    "ฟินนิชสปิตซ์",
    "Spitz Finlandia"
  ],
  "Norwegian Elkhound": [
    "挪威猎麋犬",
    "挪威獵麋犬",
    "노르웨이 엘크하운드",
    "Chien d’élan norvégien",
    "Norwegischer Elchhund",
    "Cazador de alces noruego",
    "Cane da alce norvegese",
    "Cão de alces norueguês",
    "นอร์วีเจียนเอลก์ฮาวนด์",
    "Elkhound Norwegia"
  ],
  "Greyhound": [
    "灵缇",
    "靈緹",
    "그레이하운드",
    "Greyhound",
    "Greyhound",
    "Galgo inglés",
    "Levriero inglese",
    "Galgo inglês",
    "เกรย์ฮาวนด์",
    "Greyhound"
  ],
  "Irish Wolfhound": [
    "爱尔兰猎狼犬",
    "愛爾蘭獵狼犬",
    "아이리시 울프하운드",
    "Lévrier irlandais",
    "Irischer Wolfshund",
    "Lobero irlandés",
    "Levriero irlandese",
    "Lébrel irlandês",
    "ไอริชวูล์ฟฮาวนด์",
    "Wolfhound Irlandia"
  ],
  "Scottish Deerhound": [
    "苏格兰猎鹿犬",
    "蘇格蘭獵鹿犬",
    "스코티시 디어하운드",
    "Lévrier écossais",
    "Schottischer Hirschhund",
    "Lebrel escocés",
    "Levriero scozzese",
    "Lébrel escocês",
    "สกอตติชเดียร์ฮาวนด์",
    "Deerhound Skotlandia"
  ],
  "Border Terrier": [
    "边境梗",
    "邊境㹴",
    "보더 테리어",
    "Border terrier",
    "Border Terrier",
    "Border terrier",
    "Border terrier",
    "Border terrier",
    "บอร์เดอร์เทอร์เรีย",
    "Border terrier"
  ],
  "Cairn Terrier": [
    "凯恩梗",
    "凱恩㹴",
    "케언 테리어",
    "Cairn terrier",
    "Cairn Terrier",
    "Cairn terrier",
    "Cairn terrier",
    "Cairn terrier",
    "แคร์นเทอร์เรีย",
    "Cairn terrier"
  ],
  "Norwich Terrier": [
    "诺里奇梗",
    "諾里奇㹴",
    "노리치 테리어",
    "Norwich terrier",
    "Norwich Terrier",
    "Norwich terrier",
    "Norwich terrier",
    "Norwich terrier",
    "นอริชเทอร์เรีย",
    "Norwich terrier"
  ],
  "Norfolk Terrier": [
    "诺福克梗",
    "諾福克㹴",
    "노퍽 테리어",
    "Norfolk terrier",
    "Norfolk Terrier",
    "Norfolk terrier",
    "Norfolk terrier",
    "Norfolk terrier",
    "นอร์ฟอล์กเทอร์เรีย",
    "Norfolk terrier"
  ],
  "Airedale Terrier": [
    "万能梗",
    "萬能㹴",
    "에어데일 테리어",
    "Airedale terrier",
    "Airedale Terrier",
    "Airedale terrier",
    "Airedale terrier",
    "Airedale terrier",
    "แอร์เดลเทอร์เรีย",
    "Airedale terrier"
  ],
  "Welsh Terrier": [
    "威尔士梗",
    "威爾斯㹴",
    "웰시 테리어",
    "Welsh terrier",
    "Welsh Terrier",
    "Terrier galés",
    "Welsh terrier",
    "Terrier galês",
    "เวลช์เทอร์เรีย",
    "Welsh terrier"
  ],
  "Kerry Blue Terrier": [
    "凯利蓝梗",
    "凱利藍㹴",
    "케리 블루 테리어",
    "Terrier Kerry Blue",
    "Kerry Blue Terrier",
    "Kerry blue terrier",
    "Kerry blue terrier",
    "Kerry blue terrier",
    "เคอร์รีบลูเทอร์เรีย",
    "Kerry blue terrier"
  ],
  "Soft Coated Wheaten Terrier": [
    "爱尔兰软毛麦色梗",
    "愛爾蘭軟毛麥色㹴",
    "소프트 코티드 휘튼 테리어",
    "Terrier irlandais à poil doux",
    "Irish Soft Coated Wheaten Terrier",
    "Terrier irlandés de pelo suave",
    "Terrier irlandese a pelo morbido",
    "Terrier irlandês de pelo macio",
    "ซอฟต์โคเต็ดวีเทนเทอร์เรีย",
    "Terrier Irlandia berbulu lembut"
  ],
  "Standard Schnauzer": [
    "标准雪纳瑞",
    "標準雪納瑞",
    "스탠더드 슈나우저",
    "Schnauzer moyen",
    "Mittelschnauzer",
    "Schnauzer mediano",
    "Schnauzer medio",
    "Schnauzer médio",
    "สแตนดาร์ดชเนาเซอร์",
    "Schnauzer standar"
  ],
  "Giant Schnauzer": [
    "巨型雪纳瑞",
    "巨型雪納瑞",
    "자이언트 슈나우저",
    "Schnauzer géant",
    "Riesenschnauzer",
    "Schnauzer gigante",
    "Schnauzer gigante",
    "Schnauzer gigante",
    "ไจแอนต์ชเนาเซอร์",
    "Schnauzer raksasa"
  ],
  "Portuguese Water Dog": [
    "葡萄牙水犬",
    "葡萄牙水犬",
    "포르투기즈 워터 도그",
    "Chien d’eau portugais",
    "Portugiesischer Wasserhund",
    "Perro de agua portugués",
    "Cane da acqua portoghese",
    "Cão de água português",
    "โปรตุกีสวอเตอร์ด็อก",
    "Anjing air Portugal"
  ],
  "Giant": [
    "巨型",
    "巨型",
    "초대형",
    "Géant",
    "Sehr groß",
    "Gigante",
    "Gigante",
    "Gigante",
    "ใหญ่มาก",
    "Sangat besar"
  ],
  "Otter-like tail": [
    "水獭状尾巴",
    "水獺狀尾巴",
    "수달처럼 굵은 꼬리",
    "Queue de loutre",
    "Otterrute",
    "Cola de nutria",
    "Coda di lontra",
    "Cauda de lontra",
    "หางคล้ายหางนาก",
    "Ekor menyerupai ekor berang-berang"
  ],
  "Tips may fold": [
    "耳尖可能向前折",
    "耳尖可能向前折",
    "귀 끝이 접히기도 함",
    "Pointes des oreilles parfois repliées",
    "Ohrspitzen teils nach vorn gekippt",
    "Las puntas de las orejas pueden doblarse",
    "Le punte delle orecchie possono piegarsi",
    "As pontas das orelhas podem dobrar",
    "ปลายหูอาจพับลง",
    "Ujung telinga dapat terlipat"
  ],
  "Middle East": [
    "中东",
    "中東",
    "중동",
    "Moyen-Orient",
    "Naher Osten",
    "Oriente Medio",
    "Medio Oriente",
    "Oriente Médio",
    "ตะวันออกกลาง",
    "Timur Tengah"
  ],
  "Tibet (China)": [
    "中国西藏",
    "中國西藏",
    "티베트(중국)",
    "Tibet (Chine)",
    "Tibet (China)",
    "Tíbet (China)",
    "Tibet (Cina)",
    "Tibete (China)",
    "ทิเบต (จีน)",
    "Tibet (Tiongkok)"
  ],
  "United Kingdom (Shetland Islands)": [
    "英国（设得兰群岛）",
    "英國（設德蘭群島）",
    "영국(셰틀랜드 제도)",
    "Royaume-Uni (îles Shetland)",
    "Vereinigtes Königreich (Shetlandinseln)",
    "Reino Unido (islas Shetland)",
    "Regno Unito (isole Shetland)",
    "Reino Unido (ilhas Shetland)",
    "สหราชอาณาจักร (หมู่เกาะเชตแลนด์)",
    "Britania Raya (Kepulauan Shetland)"
  ],
  "Terriers": [
    "梗犬",
    "㹴犬",
    "테리어",
    "Terriers",
    "Terrier",
    "Terriers",
    "Terrier",
    "Terriers",
    "สุนัขเทอร์เรีย",
    "Anjing terrier"
  ],
  "Pointing dogs": [
    "指示猎犬",
    "指示獵犬",
    "포인팅 견종",
    "Chiens d’arrêt",
    "Vorstehhunde",
    "Perros de muestra",
    "Cani da ferma",
    "Cães de aponte",
    "สุนัขชี้เป้า",
    "Anjing penunjuk buruan"
  ],
  "Scent hounds": [
    "嗅觉猎犬",
    "嗅覺獵犬",
    "후각 하운드",
    "Chiens courants",
    "Laufhunde",
    "Sabuesos",
    "Segugi",
    "Sabujos",
    "สุนัขล่าเนื้อด้วยกลิ่น",
    "Anjing pemburu pelacak bau"
  ],
  "Sighthounds": [
    "视觉猎犬",
    "視覺獵犬",
    "시각 하운드",
    "Lévriers",
    "Windhunde",
    "Lebreles",
    "Levrieri",
    "Lebréis",
    "สุนัขล่าเนื้อด้วยสายตา",
    "Anjing pemburu yang mengandalkan penglihatan"
  ],
  "Companion and toy dogs": [
    "伴侣犬与玩赏犬",
    "伴侶犬與玩賞犬",
    "반려견과 토이견",
    "Chiens d’agrément et de compagnie",
    "Gesellschafts- und Begleithunde",
    "Perros de compañía",
    "Cani da compagnia",
    "Cães de companhia",
    "สุนัขเลี้ยงเป็นเพื่อนและสุนัขขนาดเล็ก",
    "Anjing pendamping dan anjing toy"
  ],
  "Spitz and primitive types": [
    "尖嘴犬和原始犬种",
    "尖嘴犬與原始犬種",
    "스피츠와 원시형 견종",
    "Spitz et chiens de type primitif",
    "Spitze und Hunde vom Urtyp",
    "Perros tipo spitz y tipo primitivo",
    "Spitz e cani di tipo primitivo",
    "Spitz e cães de tipo primitivo",
    "สุนัขพันธุ์สปิตซ์และสายพันธุ์ดั้งเดิม",
    "Anjing spitz dan ras primitif"
  ],
  "Sheepdogs and Cattle Dogs": [
    "牧羊犬和牧牛犬",
    "牧羊犬與牧牛犬",
    "목양견과 목축견",
    "Chiens de berger et de bouvier",
    "Hüte- und Treibhunde",
    "Perros de pastor y boyeros",
    "Cani da pastore e bovari",
    "Cães de pastor e boiadeiros",
    "สุนัขต้อนแกะและต้อนวัว",
    "Anjing penggembala domba dan sapi"
  ],
  "Retrievers, flushing dogs, water dogs": [
    "寻回犬、激飞猎犬和水犬",
    "尋回犬、驚飛獵犬與水犬",
    "리트리버, 플러싱 도그, 워터 도그",
    "Rapporteurs, leveurs de gibier et chiens d’eau",
    "Apportier-, Stöber- und Wasserhunde",
    "Cobradores, levantadores y perros de agua",
    "Cani da riporto, da cerca e da acqua",
    "Cães cobradores, levantadores e de água",
    "สุนัขคาบเหยื่อ สุนัขไล่นก และสุนัขน้ำ",
    "Anjing pengambil buruan, penghalau buruan, dan anjing air"
  ],
  "Pinscher, Schnauzer, Molossoid breeds": [
    "宾莎犬、雪纳瑞和獒类犬等",
    "賓莎犬、雪納瑞與獒類犬等",
    "핀셔, 슈나우저, 몰로서 등",
    "Pinschers, schnauzers et molossoïdes, entre autres",
    "Pinscher, Schnauzer, Molosser und weitere",
    "Pinschers, schnauzers y molosoides, entre otros",
    "Pinscher, schnauzer e molossoidi, tra gli altri",
    "Pinschers, schnauzers e molossoides, entre outros",
    "พินเชอร์ ชเนาเซอร์ โมลอสเซอร์ และกลุ่มที่เกี่ยวข้อง",
    "Pinscher, schnauzer, molosser, dan ras terkait"
  ],
  "Many colors": [
    "多种毛色",
    "多種毛色",
    "다양한 털색",
    "Couleurs variées",
    "Verschiedene Farben",
    "Colores variados",
    "Vari colori",
    "Cores variadas",
    "มีหลายสี",
    "Beragam warna"
  ],
  "Shades of blue": [
    "深浅不同的蓝色",
    "深淺不同的藍色",
    "다양한 농도의 청색",
    "Nuances de bleu",
    "Verschiedene Blautöne",
    "Tonos de azul",
    "Sfumature di blu",
    "Tons de azul",
    "สีบลูหลายเฉด",
    "Berbagai nuansa biru"
  ],
  "White with belton flecking": [
    "白底带细小色斑",
    "白底帶細小色斑",
    "흰 바탕에 잔점무늬",
    "Blanc moucheté (belton)",
    "Weiß mit Belton-Tüpfelung",
    "Blanco moteado (belton)",
    "Bianco con picchiettature belton",
    "Branco salpicado (belton)",
    "พื้นขาวมีจุดเล็กแบบเบลตัน",
    "Putih berbintik halus (belton)"
  ],
  "Black, red, and white tricolor": [
    "黑、红、白三色",
    "黑、紅、白三色",
    "검정·적색·흰색의 삼색",
    "Tricolore noir, roux et blanc",
    "Dreifarbig in Schwarz, Rot und Weiß",
    "Tricolor negro, rojo y blanco",
    "Tricolore nero, rosso e bianco",
    "Tricolor preto, vermelho e branco",
    "สามสี ดำ แดง และขาว",
    "Tiga warna hitam, merah, dan putih"
  ],
  "Rich chestnut red": [
    "浓郁的栗红色",
    "濃郁的栗紅色",
    "짙은 밤색을 띤 적색",
    "Rouge châtain intense",
    "Sattes Kastanienrot",
    "Rojo castaño intenso",
    "Rosso castano intenso",
    "Vermelho-castanho intenso",
    "แดงเกาลัดเข้ม",
    "Merah kastanye pekat"
  ],
  "Fawn with a black mask": [
    "浅黄褐色，面部黑色",
    "淺黃褐色，臉部黑色",
    "황갈색 털과 검은 마스크",
    "Fauve à masque noir",
    "Falb mit schwarzer Maske",
    "Leonado con máscara negra",
    "Fulvo con maschera nera",
    "Fulvo com máscara preta",
    "สีน้ำตาลแกมเหลืองและหน้ากากดำ",
    "Cokelat kekuningan dengan wajah hitam"
  ],
  "Light wheaten to red wheaten": [
    "浅麦色至红麦色",
    "淺麥色至紅麥色",
    "옅은 밀색에서 붉은 밀색까지",
    "Froment clair à froment rouge",
    "Hellweizen bis Rotweizen",
    "De trigo claro a trigo rojizo",
    "Dal grano chiaro al grano rossiccio",
    "De trigo claro a trigo avermelhado",
    "สีข้าวสาลีอ่อนถึงสีข้าวสาลีอมแดง",
    "Warna gandum muda hingga gandum kemerahan"
  ],
  "Lion yellow to red-brown": [
    "狮黄色至红褐色",
    "獅黃色至紅褐色",
    "사자털 같은 황색부터 적갈색까지",
    "Du jaune lion au brun rouge",
    "Löwengelb bis Rotbraun",
    "De amarillo león a pardo rojizo",
    "Dal giallo leone al bruno rossiccio",
    "Do amarelo-leão ao castanho-avermelhado",
    "สีเหลืองสิงโตถึงน้ำตาลแดง",
    "Kuning singa hingga cokelat kemerahan"
  ],
  "Blue or red speckled": [
    "蓝色或红色斑点",
    "藍色或紅色斑點",
    "청색 또는 적색 반점",
    "Bleu ou rouge moucheté",
    "Blau oder rot gesprenkelt",
    "Azul o rojo moteado",
    "Blu o rosso picchiettato",
    "Azul ou vermelho salpicado",
    "ลายจุดสีบลูหรือแดง",
    "Berbintik biru atau merah"
  ],
  "Red to golden-red": [
    "红色至金红色",
    "紅色至金紅色",
    "적색부터 황금빛 적색까지",
    "Du roux au roux doré",
    "Rot bis Goldrot",
    "De rojo a rojo dorado",
    "Dal rosso al rosso dorato",
    "Do vermelho ao vermelho-dourado",
    "สีแดงถึงแดงอมทอง",
    "Merah hingga merah keemasan"
  ],
  "Red to orange, with possible white markings": [
    "红色至橙色，可有白斑",
    "紅色至橙色，可有白斑",
    "적색에서 주황색까지, 흰 무늬가 있기도 함",
    "Du roux à l’orange, parfois marqué de blanc",
    "Rot bis Orange, teils mit weißen Abzeichen",
    "De rojo a naranja, a veces con marcas blancas",
    "Dal rosso all’arancio, talvolta con macchie bianche",
    "Do vermelho ao laranja, às vezes com marcas brancas",
    "แดงถึงส้ม อาจมีแต้มขาว",
    "Merah hingga jingga, terkadang dengan bercak putih"
  ],
  "White, sometimes with gray or tan markings": [
    "白色，有时带灰色或黄褐色斑纹",
    "白色，有時帶灰色或黃褐色斑紋",
    "흰색, 때로 회색이나 황갈색 무늬",
    "Blanc, parfois marqué de gris ou de fauve",
    "Weiß, manchmal mit grauen oder lohfarbenen Abzeichen",
    "Blanco, a veces con marcas grises o fuego",
    "Bianco, talvolta con macchie grigie o fulve",
    "Branco, às vezes com marcas cinza ou canela",
    "ขาว บางตัวมีแต้มเทาหรือน้ำตาลแทน",
    "Putih, terkadang dengan bercak abu-abu atau cokelat tan"
  ],
  "Predominantly white, sometimes light gray or fawn": [
    "以白色为主，有时带浅灰或浅黄褐色",
    "以白色為主，有時帶淺灰或淺黃褐色",
    "주로 흰색이며 때로 연회색이나 황갈색이 섞임",
    "Principalement blanc, parfois teinté de gris clair ou de fauve",
    "Überwiegend weiß, gelegentlich hellgrau oder falb schattiert",
    "Predomina el blanco, a veces con gris claro o leonado",
    "Prevalentemente bianco, talvolta sfumato di grigio chiaro o fulvo",
    "Predominantemente branco, às vezes com cinza-claro ou fulvo",
    "ขาวเป็นหลัก บางตัวมีเทาอ่อนหรือน้ำตาลแกมเหลือง",
    "Terutama putih, terkadang dengan abu-abu muda atau cokelat kekuningan"
  ],
  "Tricolor and other hound colors": [
    "三色及其他常见猎犬毛色",
    "三色及其他常見獵犬毛色",
    "삼색 등 하운드의 다양한 털색",
    "Tricolore et autres robes de chiens courants",
    "Dreifarbig und weitere Laufhundfarben",
    "Tricolor y otros colores de sabueso",
    "Tricolore e altri mantelli tipici dei segugi",
    "Tricolor e outras cores de sabujos",
    "สามสีและสีอื่นที่พบในสุนัขล่าเนื้อ",
    "Tiga warna dan warna lain khas anjing pemburu"
  ],
  "Belgium": [
    "比利时",
    "比利時",
    "벨기에",
    "Belgique",
    "Belgien",
    "Bélgica",
    "Belgio",
    "Bélgica",
    "เบลเยียม",
    "Belgia"
  ],
  "Australia": [
    "澳大利亚",
    "澳洲",
    "오스트레일리아",
    "Australie",
    "Australien",
    "Australia",
    "Australia",
    "Austrália",
    "ออสเตรเลีย",
    "Australia"
  ],
  "South Africa": [
    "南非",
    "南非",
    "남아프리카",
    "Afrique du Sud",
    "Südafrika",
    "Sudáfrica",
    "Sudafrica",
    "África do Sul",
    "แอฟริกาใต้",
    "Afrika Selatan"
  ],
  "Afghanistan": [
    "阿富汗",
    "阿富汗",
    "아프가니스탄",
    "Afghanistan",
    "Afghanistan",
    "Afganistán",
    "Afghanistan",
    "Afeganistão",
    "อัฟกานิสถาน",
    "Afganistan"
  ],
  "Cuba": [
    "古巴",
    "古巴",
    "쿠바",
    "Cuba",
    "Kuba",
    "Cuba",
    "Cuba",
    "Cuba",
    "คิวบา",
    "Kuba"
  ],
  "Madagascar": [
    "马达加斯加",
    "馬達加斯加",
    "마다가스카르",
    "Madagascar",
    "Madagaskar",
    "Madagascar",
    "Madagascar",
    "Madagascar",
    "มาดากัสการ์",
    "Madagaskar"
  ],
  "Argentina": [
    "阿根廷",
    "阿根廷",
    "아르헨티나",
    "Argentine",
    "Argentinien",
    "Argentina",
    "Argentina",
    "Argentina",
    "อาร์เจนตินา",
    "Argentina"
  ],
  "Ireland": [
    "爱尔兰",
    "愛爾蘭",
    "아일랜드",
    "Irlande",
    "Irland",
    "Irlanda",
    "Irlanda",
    "Irlanda",
    "ไอร์แลนด์",
    "Irlandia"
  ],
  "Hungary": [
    "匈牙利",
    "匈牙利",
    "헝가리",
    "Hongrie",
    "Ungarn",
    "Hungría",
    "Ungheria",
    "Hungria",
    "ฮังการี",
    "Hungaria"
  ],
  "Finland": [
    "芬兰",
    "芬蘭",
    "핀란드",
    "Finlande",
    "Finnland",
    "Finlandia",
    "Finlandia",
    "Finlândia",
    "ฟินแลนด์",
    "Finlandia"
  ],
  "Norway": [
    "挪威",
    "挪威",
    "노르웨이",
    "Norvège",
    "Norwegen",
    "Noruega",
    "Norvegia",
    "Noruega",
    "นอร์เวย์",
    "Norwegia"
  ],
  "Portugal": [
    "葡萄牙",
    "葡萄牙",
    "포르투갈",
    "Portugal",
    "Portugal",
    "Portugal",
    "Portogallo",
    "Portugal",
    "โปรตุเกส",
    "Portugal"
  ],
  "Black, blue merle, red merle and more": [
    "黑色、蓝陨石色、红陨石色等",
    "黑色、藍大理石色、紅大理石色等",
    "검정, 블루 멀, 레드 멀 등",
    "noir, bleu merle, rouge merle entre autres",
    "Schwarz, Blue Merle, Red Merle u. a.",
    "negro, azul merlé, rojo merlé y otros",
    "nero, blu merle, rosso merle e altri",
    "preto, azul-merle, vermelho-merle e outras",
    "ดำ, บลูเมิร์ล, เรดเมิร์ล เป็นต้น",
    "hitam, merle biru, merle merah, dan lainnya"
  ],
  "A breed originating in United States.": [
    "原产地：美国",
    "原產地：美國",
    "원산지: 미국",
    "Origine : États-Unis",
    "Herkunft: Vereinigte Staaten",
    "Origen: Estados Unidos",
    "Origine: Stati Uniti",
    "Origem: Estados Unidos",
    "ถิ่นกำเนิด: สหรัฐอเมริกา",
    "Asal: Amerika Serikat"
  ],
  "Black, blue merle, red merle and more coat and breed-specific features": [
    "毛色：黑色、蓝陨石色、红陨石色等",
    "毛色：黑色、藍大理石色、紅大理石色等",
    "털색: 검정, 블루 멀, 레드 멀 등",
    "Robe : noir, bleu merle, rouge merle entre autres",
    "Fellfarbe: Schwarz, Blue Merle, Red Merle u. a.",
    "Pelaje: negro, azul merlé, rojo merlé y otros",
    "Mantello: nero, blu merle, rosso merle e altri",
    "Pelagem: preto, azul-merle, vermelho-merle e outras",
    "สีขน: ดำ, บลูเมิร์ล, เรดเมิร์ล เป็นต้น",
    "Warna bulu: hitam, merle biru, merle merah, dan lainnya"
  ],
  "Sable, black, blue merle and more": [
    "貂色、黑色、蓝陨石色等",
    "貂色、黑色、藍大理石色等",
    "세이블, 검정, 블루 멀 등",
    "zibeline, noir, bleu merle entre autres",
    "Zobel, Schwarz, Blue Merle u. a.",
    "cebellina, negro, azul merlé y otros",
    "zibellino, nero, blu merle e altri",
    "zibelina, preto, azul-merle e outras",
    "เซเบิล, ดำ, บลูเมิร์ล เป็นต้น",
    "sable, hitam, merle biru, dan lainnya"
  ],
  "A breed originating in United Kingdom (Shetland Islands).": [
    "原产地：英国（设得兰群岛）",
    "原產地：英國（設德蘭群島）",
    "원산지: 영국(셰틀랜드 제도)",
    "Origine : Royaume-Uni (îles Shetland)",
    "Herkunft: Vereinigtes Königreich (Shetlandinseln)",
    "Origen: Reino Unido (islas Shetland)",
    "Origine: Regno Unito (isole Shetland)",
    "Origem: Reino Unido (ilhas Shetland)",
    "ถิ่นกำเนิด: สหราชอาณาจักร (หมู่เกาะเชตแลนด์)",
    "Asal: Britania Raya (Kepulauan Shetland)"
  ],
  "Sable, black, blue merle and more coat and breed-specific features": [
    "毛色：貂色、黑色、蓝陨石色等",
    "毛色：貂色、黑色、藍大理石色等",
    "털색: 세이블, 검정, 블루 멀 등",
    "Robe : zibeline, noir, bleu merle entre autres",
    "Fellfarbe: Zobel, Schwarz, Blue Merle u. a.",
    "Pelaje: cebellina, negro, azul merlé y otros",
    "Mantello: zibellino, nero, blu merle e altri",
    "Pelagem: zibelina, preto, azul-merle e outras",
    "สีขน: เซเบิล, ดำ, บลูเมิร์ล เป็นต้น",
    "Warna bulu: sable, hitam, merle biru, dan lainnya"
  ],
  "Sable, tricolor, blue merle and more": [
    "貂色、三色、蓝陨石色等",
    "貂色、三色、藍大理石色等",
    "세이블, 삼색, 블루 멀 등",
    "zibeline, tricolore, bleu merle entre autres",
    "Zobel, Dreifarbig, Blue Merle u. a.",
    "cebellina, tricolor, azul merlé y otros",
    "zibellino, tricolore, blu merle e altri",
    "zibelina, tricolor, azul-merle e outras",
    "เซเบิล, สามสี, บลูเมิร์ล เป็นต้น",
    "sable, tiga warna, merle biru, dan lainnya"
  ],
  "A breed originating in United Kingdom (Scotland).": [
    "原产地：英国（苏格兰）",
    "原產地：英國（蘇格蘭）",
    "원산지: 영국(스코틀랜드)",
    "Origine : Royaume-Uni (Écosse)",
    "Herkunft: Vereinigtes Königreich (Schottland)",
    "Origen: Reino Unido (Escocia)",
    "Origine: Regno Unito (Scozia)",
    "Origem: Reino Unido (Escócia)",
    "ถิ่นกำเนิด: สหราชอาณาจักร (สกอตแลนด์)",
    "Asal: Britania Raya (Skotlandia)"
  ],
  "Sable, tricolor, blue merle and more coat and breed-specific features": [
    "毛色：貂色、三色、蓝陨石色等",
    "毛色：貂色、三色、藍大理石色等",
    "털색: 세이블, 삼색, 블루 멀 등",
    "Robe : zibeline, tricolore, bleu merle entre autres",
    "Fellfarbe: Zobel, Dreifarbig, Blue Merle u. a.",
    "Pelaje: cebellina, tricolor, azul merlé y otros",
    "Mantello: zibellino, tricolore, blu merle e altri",
    "Pelagem: zibelina, tricolor, azul-merle e outras",
    "สีขน: เซเบิล, สามสี, บลูเมิร์ล เป็นต้น",
    "Warna bulu: sable, tiga warna, merle biru, dan lainnya"
  ],
  "A breed originating in Belgium.": [
    "原产地：比利时",
    "原產地：比利時",
    "원산지: 벨기에",
    "Origine : Belgique",
    "Herkunft: Belgien",
    "Origen: Bélgica",
    "Origine: Belgio",
    "Origem: Bélgica",
    "ถิ่นกำเนิด: เบลเยียม",
    "Asal: Belgia"
  ],
  "Fawn with a black mask coat and breed-specific features": [
    "毛色：浅黄褐色，面部黑色",
    "毛色：淺黃褐色，臉部黑色",
    "털색: 황갈색 털과 검은 마스크",
    "Robe : Fauve à masque noir",
    "Fellfarbe: Falb mit schwarzer Maske",
    "Pelaje: Leonado con máscara negra",
    "Mantello: Fulvo con maschera nera",
    "Pelagem: Fulvo com máscara preta",
    "สีขน: สีน้ำตาลแกมเหลืองและหน้ากากดำ",
    "Warna bulu: Cokelat kekuningan dengan wajah hitam"
  ],
  "A breed originating in Australia.": [
    "原产地：澳大利亚",
    "原產地：澳洲",
    "원산지: 오스트레일리아",
    "Origine : Australie",
    "Herkunft: Australien",
    "Origen: Australia",
    "Origine: Australia",
    "Origem: Austrália",
    "ถิ่นกำเนิด: ออสเตรเลีย",
    "Asal: Australia"
  ],
  "Blue or red speckled coat and breed-specific features": [
    "毛色：蓝色或红色斑点",
    "毛色：藍色或紅色斑點",
    "털색: 청색 또는 적색 반점",
    "Robe : Bleu ou rouge moucheté",
    "Fellfarbe: Blau oder rot gesprenkelt",
    "Pelaje: Azul o rojo moteado",
    "Mantello: Blu o rosso picchiettato",
    "Pelagem: Azul ou vermelho salpicado",
    "สีขน: ลายจุดสีบลูหรือแดง",
    "Warna bulu: Berbintik biru atau merah"
  ],
  "A breed originating in United Kingdom.": [
    "原产地：英国",
    "原產地：英國",
    "원산지: 영국",
    "Origine : Royaume-Uni",
    "Herkunft: Vereinigtes Königreich",
    "Origen: Reino Unido",
    "Origine: Regno Unito",
    "Origem: Reino Unido",
    "ถิ่นกำเนิด: สหราชอาณาจักร",
    "Asal: Britania Raya"
  ],
  "Gray and white coat and breed-specific features": [
    "毛色：灰白色",
    "毛色：灰白色",
    "털색: 회색과 흰색",
    "Robe : Gris et blanc",
    "Fellfarbe: Grau und Weiß",
    "Pelaje: Gris y blanco",
    "Mantello: Grigio e bianco",
    "Pelagem: Cinza e branco",
    "สีขน: เทาและขาว",
    "Warna bulu: Abu-abu dan putih"
  ],
  "Gray, black, sable and more": [
    "灰色、黑色、貂色等",
    "灰色、黑色、貂色等",
    "회색, 검정, 세이블 등",
    "gris, noir, zibeline entre autres",
    "Grau, Schwarz, Zobel u. a.",
    "gris, negro, cebellina y otros",
    "grigio, nero, zibellino e altri",
    "cinza, preto, zibelina e outras",
    "เทา, ดำ, เซเบิล เป็นต้น",
    "abu-abu, hitam, sable, dan lainnya"
  ],
  "Gray, black, sable and more coat and breed-specific features": [
    "毛色：灰色、黑色、貂色等",
    "毛色：灰色、黑色、貂色等",
    "털색: 회색, 검정, 세이블 등",
    "Robe : gris, noir, zibeline entre autres",
    "Fellfarbe: Grau, Schwarz, Zobel u. a.",
    "Pelaje: gris, negro, cebellina y otros",
    "Mantello: grigio, nero, zibellino e altri",
    "Pelagem: cinza, preto, zibelina e outras",
    "สีขน: เทา, ดำ, เซเบิล เป็นต้น",
    "Warna bulu: abu-abu, hitam, sable, dan lainnya"
  ],
  "A breed originating in France.": [
    "原产地：法国",
    "原產地：法國",
    "원산지: 프랑스",
    "Origine : France",
    "Herkunft: Frankreich",
    "Origen: Francia",
    "Origine: Francia",
    "Origem: França",
    "ถิ่นกำเนิด: ฝรั่งเศส",
    "Asal: Prancis"
  ],
  "White, sometimes with gray or tan markings coat and breed-specific features": [
    "毛色：白色，有时带灰色或黄褐色斑纹",
    "毛色：白色，有時帶灰色或黃褐色斑紋",
    "털색: 흰색, 때로 회색이나 황갈색 무늬",
    "Robe : Blanc, parfois marqué de gris ou de fauve",
    "Fellfarbe: Weiß, manchmal mit grauen oder lohfarbenen Abzeichen",
    "Pelaje: Blanco, a veces con marcas grises o fuego",
    "Mantello: Bianco, talvolta con macchie grigie o fulve",
    "Pelagem: Branco, às vezes com marcas cinza ou canela",
    "สีขน: ขาว บางตัวมีแต้มเทาหรือน้ำตาลแทน",
    "Warna bulu: Putih, terkadang dengan bercak abu-abu atau cokelat tan"
  ],
  "Tricolor and other hound colors coat and breed-specific features": [
    "毛色：三色及其他猎犬毛色",
    "毛色：三色及其他獵犬毛色",
    "털색: 삼색 및 기타 사냥개 털색",
    "Robe : Tricolore et autres couleurs de chiens courants",
    "Fellfarbe: Dreifarbig und andere Laufhundfarben",
    "Pelaje: Tricolor y otros colores de sabueso",
    "Mantello: Tricolore e altri colori da segugio",
    "Pelagem: Tricolor e outras cores de sabujo",
    "สีขน: สามสีและสีอื่นของสุนัขล่าเนื้อ",
    "Warna bulu: Tiga warna dan warna anjing pelacak lainnya"
  ],
  "Black and tan, liver and tan, red": [
    "黑色与黄褐色、肝褐色与黄褐色、红色",
    "黑色與黃褐色、肝褐色與黃褐色、紅色",
    "검정·황갈색, 간색·황갈색, 적색",
    "noir et feu, foie et feu, roux",
    "Schwarz und Lohfarben, Leberbraun und Lohfarben, Rot",
    "negro y fuego, hígado y fuego, rojo",
    "nero e focato, fegato e focato, rosso",
    "preto e canela, fígado e canela, vermelho",
    "ดำ และ น้ำตาลแทน, น้ำตาลตับ และ น้ำตาลแทน, แดง",
    "hitam dan cokelat tan, cokelat hati dan cokelat tan, merah"
  ],
  "Black and tan, liver and tan, red coat and breed-specific features": [
    "毛色：黑色与黄褐色、肝褐色与黄褐色、红色",
    "毛色：黑色與黃褐色、肝褐色與黃褐色、紅色",
    "털색: 검정·황갈색, 간색·황갈색, 적색",
    "Robe : noir et feu, foie et feu, roux",
    "Fellfarbe: Schwarz und Lohfarben, Leberbraun und Lohfarben, Rot",
    "Pelaje: negro y fuego, hígado y fuego, rojo",
    "Mantello: nero e focato, fegato e focato, rosso",
    "Pelagem: preto e canela, fígado e canela, vermelho",
    "สีขน: ดำ และ น้ำตาลแทน, น้ำตาลตับ และ น้ำตาลแทน, แดง",
    "Warna bulu: hitam dan cokelat tan, cokelat hati dan cokelat tan, merah"
  ],
  "Fawn, blue, black and more": [
    "浅黄褐色、蓝色、黑色等",
    "淺黃褐色、藍色、黑色等",
    "황갈색, 청색, 검정 등",
    "fauve, bleu, noir entre autres",
    "Falb, Blau, Schwarz u. a.",
    "leonado, azul, negro y otros",
    "fulvo, blu, nero e altri",
    "fulvo, azul, preto e outras",
    "น้ำตาลแกมเหลือง, บลู, ดำ เป็นต้น",
    "cokelat kekuningan, biru, hitam, dan lainnya"
  ],
  "A breed originating in Italy.": [
    "原产地：意大利",
    "原產地：義大利",
    "원산지: 이탈리아",
    "Origine : Italie",
    "Herkunft: Italien",
    "Origen: Italia",
    "Origine: Italia",
    "Origem: Itália",
    "ถิ่นกำเนิด: อิตาลี",
    "Asal: Italia"
  ],
  "Fawn, blue, black and more coat and breed-specific features": [
    "毛色：浅黄褐色、蓝色、黑色等",
    "毛色：淺黃褐色、藍色、黑色等",
    "털색: 황갈색, 청색, 검정 등",
    "Robe : fauve, bleu, noir entre autres",
    "Fellfarbe: Falb, Blau, Schwarz u. a.",
    "Pelaje: leonado, azul, negro y otros",
    "Mantello: fulvo, blu, nero e altri",
    "Pelagem: fulvo, azul, preto e outras",
    "สีขน: น้ำตาลแกมเหลือง, บลู, ดำ เป็นต้น",
    "Warna bulu: cokelat kekuningan, biru, hitam, dan lainnya"
  ],
  "A breed originating in South Africa.": [
    "原产地：南非",
    "原產地：南非",
    "원산지: 남아프리카",
    "Origine : Afrique du Sud",
    "Herkunft: Südafrika",
    "Origen: Sudáfrica",
    "Origine: Sudafrica",
    "Origem: África do Sul",
    "ถิ่นกำเนิด: แอฟริกาใต้",
    "Asal: Afrika Selatan"
  ],
  "Light wheaten to red wheaten coat and breed-specific features": [
    "毛色：浅麦色至红麦色",
    "毛色：淺麥色至紅麥色",
    "털색: 옅은 밀색에서 붉은 밀색까지",
    "Robe : Froment clair à froment rouge",
    "Fellfarbe: Hellweizen bis Rotweizen",
    "Pelaje: De trigo claro a trigo rojizo",
    "Mantello: Dal grano chiaro al grano rossiccio",
    "Pelagem: De trigo claro a trigo avermelhado",
    "สีขน: สีข้าวสาลีอ่อนถึงสีข้าวสาลีอมแดง",
    "Warna bulu: Warna gandum muda hingga gandum kemerahan"
  ],
  "A breed originating in Afghanistan.": [
    "原产地：阿富汗",
    "原產地：阿富汗",
    "원산지: 아프가니스탄",
    "Origine : Afghanistan",
    "Herkunft: Afghanistan",
    "Origen: Afganistán",
    "Origine: Afghanistan",
    "Origem: Afeganistão",
    "ถิ่นกำเนิด: อัฟกานิสถาน",
    "Asal: Afganistan"
  ],
  "Many colors coat and breed-specific features": [
    "毛色：多种毛色",
    "毛色：多種毛色",
    "털색: 다양한 털색",
    "Robe : Couleurs variées",
    "Fellfarbe: Verschiedene Farben",
    "Pelaje: Colores variados",
    "Mantello: Vari colori",
    "Pelagem: Cores variadas",
    "สีขน: มีหลายสี",
    "Warna bulu: Beragam warna"
  ],
  "White, cream, fawn, grizzle and more": [
    "白色、奶油色、浅黄褐色、灰杂色等",
    "白色、奶油色、淺黃褐色、灰雜色等",
    "흰색, 크림색, 황갈색, 그리즐 등",
    "blanc, crème, fauve, grisonné entre autres",
    "Weiß, Creme, Falb, Grizzle u. a.",
    "blanco, crema, leonado, gris entrepelado y otros",
    "bianco, crema, fulvo, grigiastro e altri",
    "branco, creme, fulvo, grisalho e outras",
    "ขาว, ครีม, น้ำตาลแกมเหลือง, เทาแซม เป็นต้น",
    "putih, krem, cokelat kekuningan, abu-abu campuran, dan lainnya"
  ],
  "A breed originating in Middle East.": [
    "原产地：中东",
    "原產地：中東",
    "원산지: 중동",
    "Origine : Moyen-Orient",
    "Herkunft: Naher Osten",
    "Origen: Oriente Medio",
    "Origine: Medio Oriente",
    "Origem: Oriente Médio",
    "ถิ่นกำเนิด: ตะวันออกกลาง",
    "Asal: Timur Tengah"
  ],
  "White, cream, fawn, grizzle and more coat and breed-specific features": [
    "毛色：白色、奶油色、浅黄褐色、灰杂色等",
    "毛色：白色、奶油色、淺黃褐色、灰雜色等",
    "털색: 흰색, 크림색, 황갈색, 그리즐 등",
    "Robe : blanc, crème, fauve, grisonné entre autres",
    "Fellfarbe: Weiß, Creme, Falb, Grizzle u. a.",
    "Pelaje: blanco, crema, leonado, gris entrepelado y otros",
    "Mantello: bianco, crema, fulvo, grigiastro e altri",
    "Pelagem: branco, creme, fulvo, grisalho e outras",
    "สีขน: ขาว, ครีม, น้ำตาลแกมเหลือง, เทาแซม เป็นต้น",
    "Warna bulu: putih, krem, cokelat kekuningan, abu-abu campuran, dan lainnya"
  ],
  "A breed originating in Japan.": [
    "原产地：日本",
    "原產地：日本",
    "원산지: 일본",
    "Origine : Japon",
    "Herkunft: Japan",
    "Origen: Japón",
    "Origine: Giappone",
    "Origem: Japão",
    "ถิ่นกำเนิด: ญี่ปุ่น",
    "Asal: Jepang"
  ],
  "White coat and breed-specific features": [
    "毛色：白色",
    "毛色：白色",
    "털색: 흰색",
    "Robe : Blanc",
    "Fellfarbe: Weiß",
    "Pelaje: Blanco",
    "Mantello: Bianco",
    "Pelagem: Branco",
    "สีขน: สีขาว",
    "Warna bulu: Putih"
  ],
  "White and black, white and red": [
    "白色与黑色、白色与红色",
    "白色與黑色、白色與紅色",
    "흰색·검정, 흰색·적색",
    "blanc et noir, blanc et roux",
    "Weiß und Schwarz, Weiß und Rot",
    "blanco y negro, blanco y rojo",
    "bianco e nero, bianco e rosso",
    "branco e preto, branco e vermelho",
    "ขาว และ ดำ, ขาว และ แดง",
    "putih dan hitam, putih dan merah"
  ],
  "White and black, white and red coat and breed-specific features": [
    "毛色：白色与黑色、白色与红色",
    "毛色：白色與黑色、白色與紅色",
    "털색: 흰색·검정, 흰색·적색",
    "Robe : blanc et noir, blanc et roux",
    "Fellfarbe: Weiß und Schwarz, Weiß und Rot",
    "Pelaje: blanco y negro, blanco y rojo",
    "Mantello: bianco e nero, bianco e rosso",
    "Pelagem: branco e preto, branco e vermelho",
    "สีขน: ขาว และ ดำ, ขาว และ แดง",
    "Warna bulu: putih dan hitam, putih dan merah"
  ],
  "A breed originating in China.": [
    "原产地：中国",
    "原產地：中國",
    "원산지: 중국",
    "Origine : Chine",
    "Herkunft: China",
    "Origen: China",
    "Origine: Cina",
    "Origem: China",
    "ถิ่นกำเนิด: จีน",
    "Asal: Tiongkok"
  ],
  "Gold, sand, honey and more": [
    "金色、沙色、蜜色等",
    "金色、沙色、蜜色等",
    "금색, 모래색, 꿀색 등",
    "doré, sable clair, miel entre autres",
    "Gold, Sandfarben, Honigfarben u. a.",
    "dorado, arena, miel y otros",
    "dorato, sabbia, miele e altri",
    "dourado, areia, mel e outras",
    "ทอง, ทราย, น้ำผึ้ง เป็นต้น",
    "keemasan, warna pasir, warna madu, dan lainnya"
  ],
  "A breed originating in Tibet (China).": [
    "原产地：中国西藏",
    "原產地：中國西藏",
    "원산지: 티베트(중국)",
    "Origine : Tibet (Chine)",
    "Herkunft: Tibet (China)",
    "Origen: Tíbet (China)",
    "Origine: Tibet (Cina)",
    "Origem: Tibete (China)",
    "ถิ่นกำเนิด: ทิเบต (จีน)",
    "Asal: Tibet (Tiongkok)"
  ],
  "Gold, sand, honey and more coat and breed-specific features": [
    "毛色：金色、沙色、蜜色等",
    "毛色：金色、沙色、蜜色等",
    "털색: 금색, 모래색, 꿀색 등",
    "Robe : doré, sable clair, miel entre autres",
    "Fellfarbe: Gold, Sandfarben, Honigfarben u. a.",
    "Pelaje: dorado, arena, miel y otros",
    "Mantello: dorato, sabbia, miele e altri",
    "Pelagem: dourado, areia, mel e outras",
    "สีขน: ทอง, ทราย, น้ำผึ้ง เป็นต้น",
    "Warna bulu: keemasan, warna pasir, warna madu, dan lainnya"
  ],
  "A breed originating in Cuba.": [
    "原产地：古巴",
    "原產地：古巴",
    "원산지: 쿠바",
    "Origine : Cuba",
    "Herkunft: Kuba",
    "Origen: Cuba",
    "Origine: Cuba",
    "Origem: Cuba",
    "ถิ่นกำเนิด: คิวบา",
    "Asal: Kuba"
  ],
  "A breed originating in Madagascar.": [
    "原产地：马达加斯加",
    "原產地：馬達加斯加",
    "원산지: 마다가스카르",
    "Origine : Madagascar",
    "Herkunft: Madagaskar",
    "Origen: Madagascar",
    "Origine: Madagascar",
    "Origem: Madagascar",
    "ถิ่นกำเนิด: มาดากัสการ์",
    "Asal: Madagaskar"
  ],
  "Predominantly white, sometimes light gray or fawn coat and breed-specific features": [
    "毛色：以白色为主，有时带浅灰或浅黄褐色",
    "毛色：以白色為主，有時帶淺灰或淺黃褐色",
    "털색: 주로 흰색이며 때로 연회색이나 황갈색이 섞임",
    "Robe : Principalement blanc, parfois teinté de gris clair ou de fauve",
    "Fellfarbe: Überwiegend weiß, gelegentlich hellgrau oder falb schattiert",
    "Pelaje: Predomina el blanco, a veces con gris claro o leonado",
    "Mantello: Prevalentemente bianco, talvolta sfumato di grigio chiaro o fulvo",
    "Pelagem: Predominantemente branco, às vezes com cinza-claro ou fulvo",
    "สีขน: ขาวเป็นหลัก บางตัวมีเทาอ่อนหรือน้ำตาลแกมเหลือง",
    "Warna bulu: Terutama putih, terkadang dengan abu-abu muda atau cokelat kekuningan"
  ],
  "Fawn, brindle, white and more": [
    "浅黄褐色、虎斑、白色等",
    "淺黃褐色、虎斑、白色等",
    "황갈색, 호랑무늬, 흰색 등",
    "fauve, bringé, blanc entre autres",
    "Falb, Gestromt, Weiß u. a.",
    "leonado, atigrado, blanco y otros",
    "fulvo, tigrato, bianco e altri",
    "fulvo, tigrado, branco e outras",
    "น้ำตาลแกมเหลือง, ลายเสือ, ขาว เป็นต้น",
    "cokelat kekuningan, belang harimau, putih, dan lainnya"
  ],
  "Fawn, brindle, white and more coat and breed-specific features": [
    "毛色：浅黄褐色、虎斑、白色等",
    "毛色：淺黃褐色、虎斑、白色等",
    "털색: 황갈색, 호랑무늬, 흰색 등",
    "Robe : fauve, bringé, blanc entre autres",
    "Fellfarbe: Falb, Gestromt, Weiß u. a.",
    "Pelaje: leonado, atigrado, blanco y otros",
    "Mantello: fulvo, tigrato, bianco e altri",
    "Pelagem: fulvo, tigrado, branco e outras",
    "สีขน: น้ำตาลแกมเหลือง, ลายเสือ, ขาว เป็นต้น",
    "Warna bulu: cokelat kekuningan, belang harimau, putih, dan lainnya"
  ],
  "White, brindle, fawn and more": [
    "白色、虎斑、浅黄褐色等",
    "白色、虎斑、淺黃褐色等",
    "흰색, 호랑무늬, 황갈색 등",
    "blanc, bringé, fauve entre autres",
    "Weiß, Gestromt, Falb u. a.",
    "blanco, atigrado, leonado y otros",
    "bianco, tigrato, fulvo e altri",
    "branco, tigrado, fulvo e outras",
    "ขาว, ลายเสือ, น้ำตาลแกมเหลือง เป็นต้น",
    "putih, belang harimau, cokelat kekuningan, dan lainnya"
  ],
  "White, brindle, fawn and more coat and breed-specific features": [
    "毛色：白色、虎斑、浅黄褐色等",
    "毛色：白色、虎斑、淺黃褐色等",
    "털색: 흰색, 호랑무늬, 황갈색 등",
    "Robe : blanc, bringé, fauve entre autres",
    "Fellfarbe: Weiß, Gestromt, Falb u. a.",
    "Pelaje: blanco, atigrado, leonado y otros",
    "Mantello: bianco, tigrato, fulvo e altri",
    "Pelagem: branco, tigrado, fulvo e outras",
    "สีขน: ขาว, ลายเสือ, น้ำตาลแกมเหลือง เป็นต้น",
    "Warna bulu: putih, belang harimau, cokelat kekuningan, dan lainnya"
  ],
  "Red, fawn, white, brindle and more": [
    "红色、浅黄褐色、白色、虎斑等",
    "紅色、淺黃褐色、白色、虎斑等",
    "적색, 황갈색, 흰색, 호랑무늬 등",
    "roux, fauve, blanc, bringé entre autres",
    "Rot, Falb, Weiß, Gestromt u. a.",
    "rojo, leonado, blanco, atigrado y otros",
    "rosso, fulvo, bianco, tigrato e altri",
    "vermelho, fulvo, branco, tigrado e outras",
    "แดง, น้ำตาลแกมเหลือง, ขาว, ลายเสือ เป็นต้น",
    "merah, cokelat kekuningan, putih, belang harimau, dan lainnya"
  ],
  "Red, fawn, white, brindle and more coat and breed-specific features": [
    "毛色：红色、浅黄褐色、白色、虎斑等",
    "毛色：紅色、淺黃褐色、白色、虎斑等",
    "털색: 적색, 황갈색, 흰색, 호랑무늬 등",
    "Robe : roux, fauve, blanc, bringé entre autres",
    "Fellfarbe: Rot, Falb, Weiß, Gestromt u. a.",
    "Pelaje: rojo, leonado, blanco, atigrado y otros",
    "Mantello: rosso, fulvo, bianco, tigrato e altri",
    "Pelagem: vermelho, fulvo, branco, tigrado e outras",
    "สีขน: แดง, น้ำตาลแกมเหลือง, ขาว, ลายเสือ เป็นต้น",
    "Warna bulu: merah, cokelat kekuningan, putih, belang harimau, dan lainnya"
  ],
  "Cream, red, black and more": [
    "奶油色、红色、黑色等",
    "奶油色、紅色、黑色等",
    "크림색, 적색, 검정 등",
    "crème, roux, noir entre autres",
    "Creme, Rot, Schwarz u. a.",
    "crema, rojo, negro y otros",
    "crema, rosso, nero e altri",
    "creme, vermelho, preto e outras",
    "ครีม, แดง, ดำ เป็นต้น",
    "krem, merah, hitam, dan lainnya"
  ],
  "Cream, red, black and more coat and breed-specific features": [
    "毛色：奶油色、红色、黑色等",
    "毛色：奶油色、紅色、黑色等",
    "털색: 크림색, 적색, 검정 등",
    "Robe : crème, roux, noir entre autres",
    "Fellfarbe: Creme, Rot, Schwarz u. a.",
    "Pelaje: crema, rojo, negro y otros",
    "Mantello: crema, rosso, nero e altri",
    "Pelagem: creme, vermelho, preto e outras",
    "สีขน: ครีม, แดง, ดำ เป็นต้น",
    "Warna bulu: krem, merah, hitam, dan lainnya"
  ],
  "Fawn, red, brindle": [
    "浅黄褐色、红色、虎斑",
    "淺黃褐色、紅色、虎斑",
    "황갈색, 적색, 호랑무늬",
    "fauve, roux, bringé",
    "Falb, Rot, Gestromt",
    "leonado, rojo, atigrado",
    "fulvo, rosso, tigrato",
    "fulvo, vermelho, tigrado",
    "น้ำตาลแกมเหลือง, แดง, ลายเสือ",
    "cokelat kekuningan, merah, belang harimau"
  ],
  "Fawn, red, brindle coat and breed-specific features": [
    "毛色：浅黄褐色、红色、虎斑",
    "毛色：淺黃褐色、紅色、虎斑",
    "털색: 황갈색, 적색, 호랑무늬",
    "Robe : fauve, roux, bringé",
    "Fellfarbe: Falb, Rot, Gestromt",
    "Pelaje: leonado, rojo, atigrado",
    "Mantello: fulvo, rosso, tigrato",
    "Pelagem: fulvo, vermelho, tigrado",
    "สีขน: น้ำตาลแกมเหลือง, แดง, ลายเสือ",
    "Warna bulu: cokelat kekuningan, merah, belang harimau"
  ],
  "Fawn, apricot, brindle": [
    "浅黄褐色、杏色、虎斑",
    "淺黃褐色、杏色、虎斑",
    "황갈색, 살구색, 호랑무늬",
    "fauve, abricot, bringé",
    "Falb, Apricot, Gestromt",
    "leonado, albaricoque, atigrado",
    "fulvo, albicocca, tigrato",
    "fulvo, damasco, tigrado",
    "น้ำตาลแกมเหลือง, แอปริคอต, ลายเสือ",
    "cokelat kekuningan, aprikot, belang harimau"
  ],
  "Fawn, apricot, brindle coat and breed-specific features": [
    "毛色：浅黄褐色、杏色、虎斑",
    "毛色：淺黃褐色、杏色、虎斑",
    "털색: 황갈색, 살구색, 호랑무늬",
    "Robe : fauve, abricot, bringé",
    "Fellfarbe: Falb, Apricot, Gestromt",
    "Pelaje: leonado, albaricoque, atigrado",
    "Mantello: fulvo, albicocca, tigrato",
    "Pelagem: fulvo, damasco, tigrado",
    "สีขน: น้ำตาลแกมเหลือง, แอปริคอต, ลายเสือ",
    "Warna bulu: cokelat kekuningan, aprikot, belang harimau"
  ],
  "Black, gray, fawn and more": [
    "黑色、灰色、浅黄褐色等",
    "黑色、灰色、淺黃褐色等",
    "검정, 회색, 황갈색 등",
    "noir, gris, fauve entre autres",
    "Schwarz, Grau, Falb u. a.",
    "negro, gris, leonado y otros",
    "nero, grigio, fulvo e altri",
    "preto, cinza, fulvo e outras",
    "ดำ, เทา, น้ำตาลแกมเหลือง เป็นต้น",
    "hitam, abu-abu, cokelat kekuningan, dan lainnya"
  ],
  "Black, gray, fawn and more coat and breed-specific features": [
    "毛色：黑色、灰色、浅黄褐色等",
    "毛色：黑色、灰色、淺黃褐色等",
    "털색: 검정, 회색, 황갈색 등",
    "Robe : noir, gris, fauve entre autres",
    "Fellfarbe: Schwarz, Grau, Falb u. a.",
    "Pelaje: negro, gris, leonado y otros",
    "Mantello: nero, grigio, fulvo e altri",
    "Pelagem: preto, cinza, fulvo e outras",
    "สีขน: ดำ, เทา, น้ำตาลแกมเหลือง เป็นต้น",
    "Warna bulu: hitam, abu-abu, cokelat kekuningan, dan lainnya"
  ],
  "A breed originating in Argentina.": [
    "原产地：阿根廷",
    "原產地：阿根廷",
    "원산지: 아르헨티나",
    "Origine : Argentine",
    "Herkunft: Argentinien",
    "Origen: Argentina",
    "Origine: Argentina",
    "Origem: Argentina",
    "ถิ่นกำเนิด: อาร์เจนตินา",
    "Asal: Argentina"
  ],
  "A breed originating in Germany.": [
    "原产地：德国",
    "原產地：德國",
    "원산지: 독일",
    "Origine : Allemagne",
    "Herkunft: Deutschland",
    "Origen: Alemania",
    "Origine: Germania",
    "Origem: Alemanha",
    "ถิ่นกำเนิด: เยอรมนี",
    "Asal: Jerman"
  ],
  "Lion yellow to red-brown coat and breed-specific features": [
    "毛色：狮黄色至红褐色",
    "毛色：獅黃色至紅褐色",
    "털색: 사자털 같은 황색부터 적갈색까지",
    "Robe : Du jaune lion au brun rouge",
    "Fellfarbe: Löwengelb bis Rotbraun",
    "Pelaje: De amarillo león a pardo rojizo",
    "Mantello: Dal giallo leone al bruno rossiccio",
    "Pelagem: Do amarelo-leão ao castanho-avermelhado",
    "สีขน: สีเหลืองสิงโตถึงน้ำตาลแดง",
    "Warna bulu: Kuning singa hingga cokelat kemerahan"
  ],
  "A breed originating in Switzerland.": [
    "原产地：瑞士",
    "原產地：瑞士",
    "원산지: 스위스",
    "Origine : Suisse",
    "Herkunft: Schweiz",
    "Origen: Suiza",
    "Origine: Svizzera",
    "Origem: Suíça",
    "ถิ่นกำเนิด: สวิตเซอร์แลนด์",
    "Asal: Swiss"
  ],
  "Black, red, and white tricolor coat and breed-specific features": [
    "毛色：黑、红、白三色",
    "毛色：黑、紅、白三色",
    "털색: 검정·적색·흰색의 삼색",
    "Robe : Tricolore noir, roux et blanc",
    "Fellfarbe: Dreifarbig in Schwarz, Rot und Weiß",
    "Pelaje: Tricolor negro, rojo y blanco",
    "Mantello: Tricolore nero, rosso e bianco",
    "Pelagem: Tricolor preto, vermelho e branco",
    "สีขน: สามสี ดำ แดง และขาว",
    "Warna bulu: Tiga warna hitam, merah, dan putih"
  ],
  "Liver and white, black and white": [
    "肝褐色与白色、黑色与白色",
    "肝褐色與白色、黑色與白色",
    "간색·흰색, 검정·흰색",
    "foie et blanc, noir et blanc",
    "Leberbraun und Weiß, Schwarz und Weiß",
    "hígado y blanco, negro y blanco",
    "fegato e bianco, nero e bianco",
    "fígado e branco, preto e branco",
    "น้ำตาลตับ และ ขาว, ดำ และ ขาว",
    "cokelat hati dan putih, hitam dan putih"
  ],
  "Liver and white, black and white coat and breed-specific features": [
    "毛色：肝褐色与白色、黑色与白色",
    "毛色：肝褐色與白色、黑色與白色",
    "털색: 간색·흰색, 검정·흰색",
    "Robe : foie et blanc, noir et blanc",
    "Fellfarbe: Leberbraun und Weiß, Schwarz und Weiß",
    "Pelaje: hígado y blanco, negro y blanco",
    "Mantello: fegato e bianco, nero e bianco",
    "Pelagem: fígado e branco, preto e branco",
    "สีขน: น้ำตาลตับ และ ขาว, ดำ และ ขาว",
    "Warna bulu: cokelat hati dan putih, hitam dan putih"
  ],
  "A breed originating in Ireland.": [
    "原产地：爱尔兰",
    "原產地：愛爾蘭",
    "원산지: 아일랜드",
    "Origine : Irlande",
    "Herkunft: Irland",
    "Origen: Irlanda",
    "Origine: Irlanda",
    "Origem: Irlanda",
    "ถิ่นกำเนิด: ไอร์แลนด์",
    "Asal: Irlandia"
  ],
  "Rich chestnut red coat and breed-specific features": [
    "毛色：浓郁的栗红色",
    "毛色：濃郁的栗紅色",
    "털색: 짙은 밤색을 띤 적색",
    "Robe : Rouge châtain intense",
    "Fellfarbe: Sattes Kastanienrot",
    "Pelaje: Rojo castaño intenso",
    "Mantello: Rosso castano intenso",
    "Pelagem: Vermelho-castanho intenso",
    "สีขน: แดงเกาลัดเข้ม",
    "Warna bulu: Merah kastanye pekat"
  ],
  "White with belton flecking coat and breed-specific features": [
    "毛色：白底带细小色斑",
    "毛色：白底帶細小色斑",
    "털색: 흰 바탕에 잔점무늬",
    "Robe : Blanc moucheté (belton)",
    "Fellfarbe: Weiß mit Belton-Tüpfelung",
    "Pelaje: Blanco moteado (belton)",
    "Mantello: Bianco con picchiettature belton",
    "Pelagem: Branco salpicado (belton)",
    "สีขน: พื้นขาวมีจุดเล็กแบบเบลตัน",
    "Warna bulu: Putih berbintik halus (belton)"
  ],
  "Silver, roe-gray, mouse-gray": [
    "银色、鹿灰色、鼠灰色",
    "銀色、鹿灰色、鼠灰色",
    "은색, 노루빛 회색, 쥐색",
    "argenté, gris chevreuil, gris souris",
    "Silber, Rehgrau, Mausgrau",
    "plateado, gris corzo, gris ratón",
    "argento, grigio capriolo, grigio topo",
    "prateado, cinza-corço, cinza-rato",
    "เงิน, เทาอมสีน้ำตาล, เทาหนู",
    "perak, abu-abu rusa, abu-abu tikus"
  ],
  "Silver, roe-gray, mouse-gray coat and breed-specific features": [
    "毛色：银色、鹿灰色、鼠灰色",
    "毛色：銀色、鹿灰色、鼠灰色",
    "털색: 은색, 노루빛 회색, 쥐색",
    "Robe : argenté, gris chevreuil, gris souris",
    "Fellfarbe: Silber, Rehgrau, Mausgrau",
    "Pelaje: plateado, gris corzo, gris ratón",
    "Mantello: argento, grigio capriolo, grigio topo",
    "Pelagem: prateado, cinza-corço, cinza-rato",
    "สีขน: เงิน, เทาอมสีน้ำตาล, เทาหนู",
    "Warna bulu: perak, abu-abu rusa, abu-abu tikus"
  ],
  "Liver or liver and white": [
    "肝褐色或肝褐色与白色",
    "肝褐色或肝褐色與白色",
    "간색 또는 간색·흰색",
    "foie ou foie et blanc",
    "Leberbraun oder Leberbraun und Weiß",
    "hígado o hígado y blanco",
    "fegato o fegato e bianco",
    "fígado ou fígado e branco",
    "น้ำตาลตับ หรือ น้ำตาลตับ และ ขาว",
    "cokelat hati atau cokelat hati dan putih"
  ],
  "Liver or liver and white coat and breed-specific features": [
    "毛色：肝褐色或肝褐色与白色",
    "毛色：肝褐色或肝褐色與白色",
    "털색: 간색 또는 간색·흰색",
    "Robe : foie ou foie et blanc",
    "Fellfarbe: Leberbraun oder Leberbraun und Weiß",
    "Pelaje: hígado o hígado y blanco",
    "Mantello: fegato o fegato e bianco",
    "Pelagem: fígado ou fígado e branco",
    "สีขน: น้ำตาลตับ หรือ น้ำตาลตับ และ ขาว",
    "Warna bulu: cokelat hati atau cokelat hati dan putih"
  ],
  "Orange and white, liver and white": [
    "橙色与白色、肝褐色与白色",
    "橙色與白色、肝褐色與白色",
    "주황색·흰색, 간색·흰색",
    "orange et blanc, foie et blanc",
    "Orange und Weiß, Leberbraun und Weiß",
    "naranja y blanco, hígado y blanco",
    "arancio e bianco, fegato e bianco",
    "laranja e branco, fígado e branco",
    "ส้ม และ ขาว, น้ำตาลตับ และ ขาว",
    "jingga dan putih, cokelat hati dan putih"
  ],
  "Orange and white, liver and white coat and breed-specific features": [
    "毛色：橙色与白色、肝褐色与白色",
    "毛色：橙色與白色、肝褐色與白色",
    "털색: 주황색·흰색, 간색·흰색",
    "Robe : orange et blanc, foie et blanc",
    "Fellfarbe: Orange und Weiß, Leberbraun und Weiß",
    "Pelaje: naranja y blanco, hígado y blanco",
    "Mantello: arancio e bianco, fegato e bianco",
    "Pelagem: laranja e branco, fígado e branco",
    "สีขน: ส้ม และ ขาว, น้ำตาลตับ และ ขาว",
    "Warna bulu: jingga dan putih, cokelat hati dan putih"
  ],
  "Lemon, orange, liver, black and more": [
    "柠檬色、橙色、肝褐色、黑色等",
    "檸檬色、橙色、肝褐色、黑色等",
    "레몬색, 주황색, 간색, 검정 등",
    "citron, orange, foie, noir entre autres",
    "Zitronengelb, Orange, Leberbraun, Schwarz u. a.",
    "limón, naranja, hígado, negro y otros",
    "limone, arancio, fegato, nero e altri",
    "limão, laranja, fígado, preto e outras",
    "เลมอน, ส้ม, น้ำตาลตับ, ดำ เป็นต้น",
    "kuning lemon, jingga, cokelat hati, hitam, dan lainnya"
  ],
  "Lemon, orange, liver, black and more coat and breed-specific features": [
    "毛色：柠檬色、橙色、肝褐色、黑色等",
    "毛色：檸檬色、橙色、肝褐色、黑色等",
    "털색: 레몬색, 주황색, 간색, 검정 등",
    "Robe : citron, orange, foie, noir entre autres",
    "Fellfarbe: Zitronengelb, Orange, Leberbraun, Schwarz u. a.",
    "Pelaje: limón, naranja, hígado, negro y otros",
    "Mantello: limone, arancio, fegato, nero e altri",
    "Pelagem: limão, laranja, fígado, preto e outras",
    "สีขน: เลมอน, ส้ม, น้ำตาลตับ, ดำ เป็นต้น",
    "Warna bulu: kuning lemon, jingga, cokelat hati, hitam, dan lainnya"
  ],
  "Brown, sedge, deadgrass": [
    "棕色、莎草色、枯草色",
    "棕色、莎草色、枯草色",
    "갈색, 사초색, 마른 풀색",
    "brun, couleur de carex, herbe sèche",
    "Braun, Seggenfarben, Trockenes Gras",
    "marrón, color junco, hierba seca",
    "marrone, color giunco, erba secca",
    "marrom, cor de junco, erva seca",
    "น้ำตาล, สีกก, สีหญ้าแห้ง",
    "cokelat, warna teki, warna rumput kering"
  ],
  "Brown, sedge, deadgrass coat and breed-specific features": [
    "毛色：棕色、莎草色、枯草色",
    "毛色：棕色、莎草色、枯草色",
    "털색: 갈색, 사초색, 마른 풀색",
    "Robe : brun, couleur de carex, herbe sèche",
    "Fellfarbe: Braun, Seggenfarben, Trockenes Gras",
    "Pelaje: marrón, color junco, hierba seca",
    "Mantello: marrone, color giunco, erba secca",
    "Pelagem: marrom, cor de junco, erva seca",
    "สีขน: น้ำตาล, สีกก, สีหญ้าแห้ง",
    "Warna bulu: cokelat, warna teki, warna rumput kering"
  ],
  "Black or liver": [
    "黑色或肝褐色",
    "黑色或肝褐色",
    "검정 또는 간색",
    "noir ou foie",
    "Schwarz oder Leberbraun",
    "negro o hígado",
    "nero o fegato",
    "preto ou fígado",
    "ดำ หรือ น้ำตาลตับ",
    "hitam atau cokelat hati"
  ],
  "Black or liver coat and breed-specific features": [
    "毛色：黑色或肝褐色",
    "毛色：黑色或肝褐色",
    "털색: 검정 또는 간색",
    "Robe : noir ou foie",
    "Fellfarbe: Schwarz oder Leberbraun",
    "Pelaje: negro o hígado",
    "Mantello: nero o fegato",
    "Pelagem: preto ou fígado",
    "สีขน: ดำ หรือ น้ำตาลตับ",
    "Warna bulu: hitam atau cokelat hati"
  ],
  "A breed originating in Canada.": [
    "原产地：加拿大",
    "原產地：加拿大",
    "원산지: 캐나다",
    "Origine : Canada",
    "Herkunft: Kanada",
    "Origen: Canadá",
    "Origine: Canada",
    "Origem: Canadá",
    "ถิ่นกำเนิด: แคนาดา",
    "Asal: Kanada"
  ],
  "Red to orange, with possible white markings coat and breed-specific features": [
    "毛色：红色至橙色，可有白斑",
    "毛色：紅色至橙色，可有白斑",
    "털색: 적색에서 주황색까지, 흰 무늬가 있기도 함",
    "Robe : Du roux à l’orange, parfois marqué de blanc",
    "Fellfarbe: Rot bis Orange, teils mit weißen Abzeichen",
    "Pelaje: De rojo a naranja, a veces con marcas blancas",
    "Mantello: Dal rosso all’arancio, talvolta con macchie bianche",
    "Pelagem: Do vermelho ao laranja, às vezes com marcas brancas",
    "สีขน: แดงถึงส้ม อาจมีแต้มขาว",
    "Warna bulu: Merah hingga jingga, terkadang dengan bercak putih"
  ],
  "A breed originating in Hungary.": [
    "原产地：匈牙利",
    "原產地：匈牙利",
    "원산지: 헝가리",
    "Origine : Hongrie",
    "Herkunft: Ungarn",
    "Origen: Hungría",
    "Origine: Ungheria",
    "Origem: Hungria",
    "ถิ่นกำเนิด: ฮังการี",
    "Asal: Hungaria"
  ],
  "A breed originating in Finland.": [
    "原产地：芬兰",
    "原產地：芬蘭",
    "원산지: 핀란드",
    "Origine : Finlande",
    "Herkunft: Finnland",
    "Origen: Finlandia",
    "Origine: Finlandia",
    "Origem: Finlândia",
    "ถิ่นกำเนิด: ฟินแลนด์",
    "Asal: Finlandia"
  ],
  "Red to golden-red coat and breed-specific features": [
    "毛色：红色至金红色",
    "毛色：紅色至金紅色",
    "털색: 적색부터 황금빛 적색까지",
    "Robe : Du roux au roux doré",
    "Fellfarbe: Rot bis Goldrot",
    "Pelaje: De rojo a rojo dorado",
    "Mantello: Dal rosso al rosso dorato",
    "Pelagem: Do vermelho ao vermelho-dourado",
    "สีขน: สีแดงถึงแดงอมทอง",
    "Warna bulu: Merah hingga merah keemasan"
  ],
  "A breed originating in Norway.": [
    "原产地：挪威",
    "原產地：挪威",
    "원산지: 노르웨이",
    "Origine : Norvège",
    "Herkunft: Norwegen",
    "Origen: Noruega",
    "Origine: Norvegia",
    "Origem: Noruega",
    "ถิ่นกำเนิด: นอร์เวย์",
    "Asal: Norwegia"
  ],
  "Gray coat and breed-specific features": [
    "毛色：灰色",
    "毛色：灰色",
    "털색: 회색",
    "Robe : Gris",
    "Fellfarbe: Grau",
    "Pelaje: Gris",
    "Mantello: Grigio",
    "Pelagem: Cinza",
    "สีขน: สีเทา",
    "Warna bulu: Abu-abu"
  ],
  "Gray, brindle, red, black and more": [
    "灰色、虎斑、红色、黑色等",
    "灰色、虎斑、紅色、黑色等",
    "회색, 호랑무늬, 적색, 검정 등",
    "gris, bringé, roux, noir entre autres",
    "Grau, Gestromt, Rot, Schwarz u. a.",
    "gris, atigrado, rojo, negro y otros",
    "grigio, tigrato, rosso, nero e altri",
    "cinza, tigrado, vermelho, preto e outras",
    "เทา, ลายเสือ, แดง, ดำ เป็นต้น",
    "abu-abu, belang harimau, merah, hitam, dan lainnya"
  ],
  "Gray, brindle, red, black and more coat and breed-specific features": [
    "毛色：灰色、虎斑、红色、黑色等",
    "毛色：灰色、虎斑、紅色、黑色等",
    "털색: 회색, 호랑무늬, 적색, 검정 등",
    "Robe : gris, bringé, roux, noir entre autres",
    "Fellfarbe: Grau, Gestromt, Rot, Schwarz u. a.",
    "Pelaje: gris, atigrado, rojo, negro y otros",
    "Mantello: grigio, tigrato, rosso, nero e altri",
    "Pelagem: cinza, tigrado, vermelho, preto e outras",
    "สีขน: เทา, ลายเสือ, แดง, ดำ เป็นต้น",
    "Warna bulu: abu-abu, belang harimau, merah, hitam, dan lainnya"
  ],
  "Blue-gray, brindle, yellow and more": [
    "蓝灰色、虎斑、黄色等",
    "藍灰色、虎斑、黃色等",
    "청회색, 호랑무늬, 노란색 등",
    "gris bleu, bringé, jaune entre autres",
    "Blaugrau, Gestromt, Gelb u. a.",
    "gris azulado, atigrado, amarillo y otros",
    "grigio-blu, tigrato, giallo e altri",
    "cinza-azulado, tigrado, amarelo e outras",
    "เทาอมฟ้า, ลายเสือ, เหลือง เป็นต้น",
    "abu-abu kebiruan, belang harimau, kuning, dan lainnya"
  ],
  "Blue-gray, brindle, yellow and more coat and breed-specific features": [
    "毛色：蓝灰色、虎斑、黄色等",
    "毛色：藍灰色、虎斑、黃色等",
    "털색: 청회색, 호랑무늬, 노란색 등",
    "Robe : gris bleu, bringé, jaune entre autres",
    "Fellfarbe: Blaugrau, Gestromt, Gelb u. a.",
    "Pelaje: gris azulado, atigrado, amarillo y otros",
    "Mantello: grigio-blu, tigrato, giallo e altri",
    "Pelagem: cinza-azulado, tigrado, amarelo e outras",
    "สีขน: เทาอมฟ้า, ลายเสือ, เหลือง เป็นต้น",
    "Warna bulu: abu-abu kebiruan, belang harimau, kuning, dan lainnya"
  ],
  "Grizzle and tan, blue and tan": [
    "灰杂色与黄褐色、蓝色与黄褐色",
    "灰雜色與黃褐色、藍色與黃褐色",
    "그리즐·황갈색, 청색·황갈색",
    "grisonné et feu, bleu et feu",
    "Grizzle und Lohfarben, Blau und Lohfarben",
    "gris entrepelado y fuego, azul y fuego",
    "grigiastro e focato, blu e focato",
    "grisalho e canela, azul e canela",
    "เทาแซม และ น้ำตาลแทน, บลู และ น้ำตาลแทน",
    "abu-abu campuran dan cokelat tan, biru dan cokelat tan"
  ],
  "Grizzle and tan, blue and tan coat and breed-specific features": [
    "毛色：灰杂色与黄褐色、蓝色与黄褐色",
    "毛色：灰雜色與黃褐色、藍色與黃褐色",
    "털색: 그리즐·황갈색, 청색·황갈색",
    "Robe : grisonné et feu, bleu et feu",
    "Fellfarbe: Grizzle und Lohfarben, Blau und Lohfarben",
    "Pelaje: gris entrepelado y fuego, azul y fuego",
    "Mantello: grigiastro e focato, blu e focato",
    "Pelagem: grisalho e canela, azul e canela",
    "สีขน: เทาแซม และ น้ำตาลแทน, บลู และ น้ำตาลแทน",
    "Warna bulu: abu-abu campuran dan cokelat tan, biru dan cokelat tan"
  ],
  "Cream, wheaten, red, gray and more": [
    "奶油色、小麦色、红色、灰色等",
    "奶油色、小麥色、紅色、灰色等",
    "크림색, 밀색, 적색, 회색 등",
    "crème, froment, roux, gris entre autres",
    "Creme, Weizenfarben, Rot, Grau u. a.",
    "crema, trigo, rojo, gris y otros",
    "crema, grano, rosso, grigio e altri",
    "creme, trigo, vermelho, cinza e outras",
    "ครีม, สีข้าวสาลี, แดง, เทา เป็นต้น",
    "krem, warna gandum, merah, abu-abu, dan lainnya"
  ],
  "Cream, wheaten, red, gray and more coat and breed-specific features": [
    "毛色：奶油色、小麦色、红色、灰色等",
    "毛色：奶油色、小麥色、紅色、灰色等",
    "털색: 크림색, 밀색, 적색, 회색 등",
    "Robe : crème, froment, roux, gris entre autres",
    "Fellfarbe: Creme, Weizenfarben, Rot, Grau u. a.",
    "Pelaje: crema, trigo, rojo, gris y otros",
    "Mantello: crema, grano, rosso, grigio e altri",
    "Pelagem: creme, trigo, vermelho, cinza e outras",
    "สีขน: ครีม, สีข้าวสาลี, แดง, เทา เป็นต้น",
    "Warna bulu: krem, warna gandum, merah, abu-abu, dan lainnya"
  ],
  "Red, wheaten, black and tan": [
    "红色、小麦色、黑色与黄褐色",
    "紅色、小麥色、黑色與黃褐色",
    "적색, 밀색, 검정·황갈색",
    "roux, froment, noir et feu",
    "Rot, Weizenfarben, Schwarz und Lohfarben",
    "rojo, trigo, negro y fuego",
    "rosso, grano, nero e focato",
    "vermelho, trigo, preto e canela",
    "แดง, สีข้าวสาลี, ดำ และ น้ำตาลแทน",
    "merah, warna gandum, hitam dan cokelat tan"
  ],
  "Red, wheaten, black and tan coat and breed-specific features": [
    "毛色：红色、小麦色、黑色与黄褐色",
    "毛色：紅色、小麥色、黑色與黃褐色",
    "털색: 적색, 밀색, 검정·황갈색",
    "Robe : roux, froment, noir et feu",
    "Fellfarbe: Rot, Weizenfarben, Schwarz und Lohfarben",
    "Pelaje: rojo, trigo, negro y fuego",
    "Mantello: rosso, grano, nero e focato",
    "Pelagem: vermelho, trigo, preto e canela",
    "สีขน: แดง, สีข้าวสาลี, ดำ และ น้ำตาลแทน",
    "Warna bulu: merah, warna gandum, hitam dan cokelat tan"
  ],
  "Black and tan, grizzle and tan": [
    "黑色与黄褐色、灰杂色与黄褐色",
    "黑色與黃褐色、灰雜色與黃褐色",
    "검정·황갈색, 그리즐·황갈색",
    "noir et feu, grisonné et feu",
    "Schwarz und Lohfarben, Grizzle und Lohfarben",
    "negro y fuego, gris entrepelado y fuego",
    "nero e focato, grigiastro e focato",
    "preto e canela, grisalho e canela",
    "ดำ และ น้ำตาลแทน, เทาแซม และ น้ำตาลแทน",
    "hitam dan cokelat tan, abu-abu campuran dan cokelat tan"
  ],
  "Black and tan, grizzle and tan coat and breed-specific features": [
    "毛色：黑色与黄褐色、灰杂色与黄褐色",
    "毛色：黑色與黃褐色、灰雜色與黃褐色",
    "털색: 검정·황갈색, 그리즐·황갈색",
    "Robe : noir et feu, grisonné et feu",
    "Fellfarbe: Schwarz und Lohfarben, Grizzle und Lohfarben",
    "Pelaje: negro y fuego, gris entrepelado y fuego",
    "Mantello: nero e focato, grigiastro e focato",
    "Pelagem: preto e canela, grisalho e canela",
    "สีขน: ดำ และ น้ำตาลแทน, เทาแซม และ น้ำตาลแทน",
    "Warna bulu: hitam dan cokelat tan, abu-abu campuran dan cokelat tan"
  ],
  "Black and tan or grizzle and tan": [
    "黑色与黄褐色或灰杂色与黄褐色",
    "黑色與黃褐色或灰雜色與黃褐色",
    "검정·황갈색 또는 그리즐·황갈색",
    "noir et feu ou grisonné et feu",
    "Schwarz und Lohfarben oder Grizzle und Lohfarben",
    "negro y fuego o gris entrepelado y fuego",
    "nero e focato o grigiastro e focato",
    "preto e canela ou grisalho e canela",
    "ดำ และ น้ำตาลแทน หรือ เทาแซม และ น้ำตาลแทน",
    "hitam dan cokelat tan atau abu-abu campuran dan cokelat tan"
  ],
  "Black and tan or grizzle and tan coat and breed-specific features": [
    "毛色：黑色与黄褐色或灰杂色与黄褐色",
    "毛色：黑色與黃褐色或灰雜色與黃褐色",
    "털색: 검정·황갈색 또는 그리즐·황갈색",
    "Robe : noir et feu ou grisonné et feu",
    "Fellfarbe: Schwarz und Lohfarben oder Grizzle und Lohfarben",
    "Pelaje: negro y fuego o gris entrepelado y fuego",
    "Mantello: nero e focato o grigiastro e focato",
    "Pelagem: preto e canela ou grisalho e canela",
    "สีขน: ดำ และ น้ำตาลแทน หรือ เทาแซม และ น้ำตาลแทน",
    "Warna bulu: hitam dan cokelat tan atau abu-abu campuran dan cokelat tan"
  ],
  "Shades of blue coat and breed-specific features": [
    "毛色：深浅不同的蓝色",
    "毛色：深淺不同的藍色",
    "털색: 다양한 농도의 청색",
    "Robe : Nuances de bleu",
    "Fellfarbe: Verschiedene Blautöne",
    "Pelaje: Tonos de azul",
    "Mantello: Sfumature di blu",
    "Pelagem: Tons de azul",
    "สีขน: สีบลูหลายเฉด",
    "Warna bulu: Berbagai nuansa biru"
  ],
  "Wheaten": [
    "小麦色",
    "小麥色",
    "밀색",
    "froment",
    "Weizenfarben",
    "trigo",
    "grano",
    "trigo",
    "สีข้าวสาลี",
    "warna gandum"
  ],
  "Wheaten coat and breed-specific features": [
    "毛色：小麦色",
    "毛色：小麥色",
    "털색: 밀색",
    "Robe : froment",
    "Fellfarbe: Weizenfarben",
    "Pelaje: trigo",
    "Mantello: grano",
    "Pelagem: trigo",
    "สีขน: สีข้าวสาลี",
    "Warna bulu: warna gandum"
  ],
  "Pepper and salt or black": [
    "椒盐色或黑色",
    "椒鹽色或黑色",
    "솔트 앤 페퍼 또는 검정",
    "poivre et sel ou noir",
    "Pfeffersalz oder Schwarz",
    "sal y pimienta o negro",
    "pepe e sale o nero",
    "sal e pimenta ou preto",
    "เกลือพริกไทย หรือ ดำ",
    "merica dan garam atau hitam"
  ],
  "Pepper and salt or black coat and breed-specific features": [
    "毛色：椒盐色或黑色",
    "毛色：椒鹽色或黑色",
    "털색: 솔트 앤 페퍼 또는 검정",
    "Robe : poivre et sel ou noir",
    "Fellfarbe: Pfeffersalz oder Schwarz",
    "Pelaje: sal y pimienta o negro",
    "Mantello: pepe e sale o nero",
    "Pelagem: sal e pimenta ou preto",
    "สีขน: เกลือพริกไทย หรือ ดำ",
    "Warna bulu: merica dan garam atau hitam"
  ],
  "Black, brown, white and more": [
    "黑色、棕色、白色等",
    "黑色、棕色、白色等",
    "검정, 갈색, 흰색 등",
    "noir, brun, blanc entre autres",
    "Schwarz, Braun, Weiß u. a.",
    "negro, marrón, blanco y otros",
    "nero, marrone, bianco e altri",
    "preto, marrom, branco e outras",
    "ดำ, น้ำตาล, ขาว เป็นต้น",
    "hitam, cokelat, putih, dan lainnya"
  ],
  "A breed originating in Portugal.": [
    "原产地：葡萄牙",
    "原產地：葡萄牙",
    "원산지: 포르투갈",
    "Origine : Portugal",
    "Herkunft: Portugal",
    "Origen: Portugal",
    "Origine: Portogallo",
    "Origem: Portugal",
    "ถิ่นกำเนิด: โปรตุเกส",
    "Asal: Portugal"
  ],
  "Black, brown, white and more coat and breed-specific features": [
    "毛色：黑色、棕色、白色等",
    "毛色：黑色、棕色、白色等",
    "털색: 검정, 갈색, 흰색 등",
    "Robe : noir, brun, blanc entre autres",
    "Fellfarbe: Schwarz, Braun, Weiß u. a.",
    "Pelaje: negro, marrón, blanco y otros",
    "Mantello: nero, marrone, bianco e altri",
    "Pelagem: preto, marrom, branco e outras",
    "สีขน: ดำ, น้ำตาล, ขาว เป็นต้น",
    "Warna bulu: hitam, cokelat, putih, dan lainnya"
  ]
});

Object.assign(translations, {
  "Long feathering": [
    "长饰毛",
    "長飾毛",
    "긴 장식털",
    "Longues franges",
    "Lange Befederung",
    "Flecos largos",
    "Frange lunghe",
    "Franjas longas",
    "ขนประดับยาว",
    "Bulu hias panjang"
  ],
  "Long, slender muzzle": [
    "细长的口吻",
    "細長的口吻",
    "길고 가는 주둥이",
    "Museau long et fin",
    "Langer, schmaler Fang",
    "Hocico largo y fino",
    "Muso lungo e sottile",
    "Focinho longo e fino",
    "ปากเรียวยาว",
    "Moncong panjang dan ramping"
  ],
  "Muscular build": [
    "肌肉发达",
    "肌肉發達",
    "근육질 체형",
    "Corps musclé",
    "Muskulöser Körperbau",
    "Cuerpo musculoso",
    "Corpo muscoloso",
    "Corpo musculoso",
    "ลำตัวมีกล้ามเนื้อ",
    "Tubuh berotot"
  ],
  "Thick double coat": [
    "浓密的双层被毛",
    "濃密的雙層被毛",
    "두꺼운 이중모",
    "Fourrure double et épaisse",
    "Dichtes Doppelfell",
    "Manto doble y espeso",
    "Doppio mantello folto",
    "Pelagem dupla e densa",
    "ขนสองชั้นหนาแน่น",
    "Bulu ganda yang tebal"
  ],
  "Long hair falls over the face": [
    "长毛垂覆脸部",
    "長毛垂覆臉部",
    "얼굴을 덮는 긴 털",
    "De longs poils retombent sur la face",
    "Langes Haar fällt ins Gesicht",
    "Pelo largo sobre la cara",
    "Pelo lungo che ricade sul muso",
    "Pelos longos caem sobre o rosto",
    "ขนยาวปรกใบหน้า",
    "Bulu panjang menutupi wajah"
  ],
  "Long pendant ears": [
    "长长的垂耳",
    "長長的垂耳",
    "길게 늘어진 귀",
    "Longues oreilles tombantes",
    "Lange Hängeohren",
    "Orejas largas y caídas",
    "Orecchie lunghe e pendenti",
    "Orelhas longas e caídas",
    "ใบหูยาวห้อยลง",
    "Telinga panjang terkulai"
  ],
  "Deep chest and long legs": [
    "胸深腿长",
    "胸深腿長",
    "깊은 가슴과 긴 다리",
    "Poitrine profonde et longues pattes",
    "Tiefer Brustkorb und lange Beine",
    "Pecho profundo y patas largas",
    "Torace profondo e zampe lunghe",
    "Peito profundo e pernas longas",
    "อกลึกและขายาว",
    "Dada dalam dan kaki panjang"
  ],
  "A ridge of hair grows against the coat along the back": [
    "背部有一条逆向生长的毛脊",
    "背部有一條逆向生長的毛脊",
    "등에 털이 반대 방향으로 자라는 줄이 있음",
    "Une bande de poils pousse à rebours le long du dos",
    "Ein Haarstreifen auf dem Rücken wächst gegen den Strich",
    "Una franja de pelo crece a contrapelo en el lomo",
    "Una striscia di pelo cresce in senso inverso sul dorso",
    "Uma faixa de pelos cresce ao contrário no dorso",
    "มีแนวขนย้อนบนสันหลัง",
    "Sejalur bulu di punggung tumbuh berlawanan arah"
  ],
  "Broad head and short muzzle": [
    "头宽，口吻短",
    "頭寬，口吻短",
    "넓은 머리와 짧은 주둥이",
    "Tête large et museau court",
    "Breiter Kopf und kurzer Fang",
    "Cabeza ancha y hocico corto",
    "Testa larga e muso corto",
    "Cabeça larga e focinho curto",
    "หัวกว้างและปากสั้น",
    "Kepala lebar dan moncong pendek"
  ],
  "Soft, cotton-like coat": [
    "棉絮般柔软的被毛",
    "棉絮般柔軟的被毛",
    "솜처럼 부드러운 털",
    "Poil doux comme du coton",
    "Weiches, baumwollartiges Fell",
    "Pelaje suave como el algodón",
    "Pelo morbido come il cotone",
    "Pelagem macia como algodão",
    "ขนนุ่มคล้ายสำลี",
    "Bulu lembut seperti kapas"
  ],
  "Egg-shaped head": [
    "卵形头部",
    "卵形頭部",
    "달걀 모양 머리",
    "Tête en forme d’œuf",
    "Eiförmiger Kopf",
    "Cabeza en forma de huevo",
    "Testa a forma di uovo",
    "Cabeça em forma de ovo",
    "หัวรูปไข่",
    "Kepala berbentuk telur"
  ],
  "Wrinkled face": [
    "面部有皱纹",
    "臉部有皺紋",
    "주름진 얼굴",
    "Face plissée",
    "Faltiges Gesicht",
    "Cara arrugada",
    "Muso rugoso",
    "Rosto enrugado",
    "ใบหน้ามีรอยย่น",
    "Wajah berkerut"
  ],
  "Mane around the chest": [
    "胸前有鬃毛",
    "胸前有鬃毛",
    "가슴 둘레의 갈기털",
    "Crinière sur le poitrail",
    "Mähne an der Brust",
    "Melena en el pecho",
    "Criniera sul petto",
    "Juba no peito",
    "มีขนแผงอก",
    "Surai di dada"
  ],
  "Silky fur": [
    "丝滑的被毛",
    "絲滑的被毛",
    "비단처럼 부드러운 털",
    "Pelage soyeux",
    "Seidiges Fell",
    "Pelaje sedoso",
    "Mantello setoso",
    "Pelagem sedosa",
    "ขนนุ่มลื่นเหมือนไหม",
    "Bulu sehalus sutra"
  ],
  "Water-resistant coat": [
    "被毛能防水",
    "被毛能防水",
    "물을 튕겨 내는 털",
    "Pelage résistant à l’eau",
    "Wasserabweisendes Fell",
    "Pelaje resistente al agua",
    "Mantello resistente all’acqua",
    "Pelagem resistente à água",
    "ขนช่วยกันน้ำ",
    "Bulu tahan air"
  ],
  "Dense curls": [
    "浓密的卷毛",
    "濃密的捲毛",
    "촘촘한 곱슬털",
    "Boucles serrées",
    "Dichte Locken",
    "Rizos densos",
    "Ricci fitti",
    "Cachos densos",
    "ขนหยิกแน่น",
    "Bulu keriting rapat"
  ],
  "Corded coat": [
    "绳索状被毛",
    "繩索狀被毛",
    "끈처럼 꼬인 털",
    "Poil cordé",
    "Schnürenfell",
    "Pelaje en cordones",
    "Mantello a corde",
    "Pelagem em cordões",
    "ขนจับเป็นเส้นเชือก",
    "Bulu berbentuk untaian tali"
  ],
  "Harsh-textured coat": [
    "粗硬的被毛",
    "粗硬的被毛",
    "거친 털",
    "Poil rêche",
    "Raues Fell",
    "Pelo áspero",
    "Pelo ruvido",
    "Pelo áspero",
    "ขนหยาบ",
    "Bulu kasar"
  ],
  "Bushy eyebrows and beard": [
    "浓眉和胡须",
    "濃眉和鬍鬚",
    "덥수룩한 눈썹과 수염",
    "Sourcils fournis et barbe",
    "Buschige Brauen und Bart",
    "Cejas pobladas y barba",
    "Sopracciglia folte e barba",
    "Sobrancelhas espessas e barba",
    "ขนคิ้วและเคราดก",
    "Alis lebat dan janggut"
  ],
  "Small, erect ears": [
    "小而直立的耳朵",
    "小而直立的耳朵",
    "작게 선 귀",
    "Petites oreilles dressées",
    "Kleine Stehohren",
    "Orejas pequeñas y erguidas",
    "Orecchie piccole ed erette",
    "Orelhas pequenas e eretas",
    "หูตั้งขนาดเล็ก",
    "Telinga kecil tegak"
  ],
  "Folded ears": [
    "折耳",
    "摺耳",
    "접힌 귀",
    "Oreilles repliées",
    "Kippohren",
    "Orejas plegadas",
    "Orecchie ripiegate",
    "Orelhas dobradas",
    "หูพับ",
    "Telinga terlipat"
  ],
  "Bushy tail": [
    "蓬松的尾巴",
    "蓬鬆的尾巴",
    "풍성한 꼬리",
    "Queue touffue",
    "Buschige Rute",
    "Cola tupida",
    "Coda folta",
    "Cauda felpuda",
    "หางเป็นพวง",
    "Ekor berbulu lebat"
  ]
});

Object.assign(translations,{"Complete a puzzle to unlock breed details.":["完成拼图即可解锁犬种详情。","完成拼圖即可解鎖犬種詳情。","퍼즐을 완성하면 견종 상세 정보가 열립니다.","Terminez un puzzle pour débloquer les détails de la race.","Löse ein Puzzle, um die Rassedetails freizuschalten.","Completa un puzle para desbloquear los detalles de la raza.","Completa un puzzle per sbloccare i dettagli della razza.","Conclua um quebra-cabeça para desbloquear os detalhes da raça.","ต่อจิ๊กซอว์ให้เสร็จเพื่อปลดล็อกรายละเอียดสายพันธุ์","Selesaikan teka-teki untuk membuka detail ras."]});

// PENTO DOGS No.021 — result sharing and the quiz photo label (12 languages).
Object.assign(translations, {
  'Photo of the dog':['狗狗照片','狗狗照片','강아지 사진','Photo du chien','Foto des Hundes','Foto del perro','Foto del cane','Foto do cão','รูปสุนัข','Foto anjing'],
  'Share result':['分享结果','分享結果','결과 공유','Partager le résultat','Ergebnis teilen','Compartir resultado','Condividi risultato','Compartilhar resultado','แชร์ผลลัพธ์','Bagikan hasil']
});
Object.assign(translations, {
  'Scroll piece list up':['向上滚动拼块列表','向上捲動拼塊列表','조각 목록 위로 스크롤','Faire défiler les pièces vers le haut','Teileliste nach oben scrollen','Desplazar la lista de piezas hacia arriba','Scorri l’elenco dei pezzi verso l’alto','Rolar a lista de peças para cima','เลื่อนรายการชิ้นส่วนขึ้น','Gulir daftar keping ke atas'],
  'Scroll piece list down':['向下滚动拼块列表','向下捲動拼塊列表','조각 목록 아래로 스크롤','Faire défiler les pièces vers le bas','Teileliste nach unten scrollen','Desplazar la lista de piezas hacia abajo','Scorri l’elenco dei pezzi verso il basso','Rolar a lista de peças para baixo','เลื่อนรายการชิ้นส่วนลง','Gulir daftar keping ke bawah']
});
Object.assign(translations, {
  'Which breed is in the photo?':['照片里是哪一种狗？','照片裡是哪一種狗？','사진 속 견종은?','Quelle race est sur la photo ?','Welche Rasse ist auf dem Foto?','¿Qué raza aparece en la foto?','Che razza c’è nella foto?','Qual raça está na foto?','ภาพนี้คือสายพันธุ์ไหน','Ras apa di foto ini?'],
  'What coat is shown in the photo?':['照片中的毛色是？','照片中的毛色是？','사진 속 털색은?','Quelle robe voit-on sur la photo ?','Welche Fellfarbe zeigt das Foto?','¿Qué pelaje se ve en la foto?','Quale mantello si vede nella foto?','Qual pelagem aparece na foto?','สีขนในภาพคืออะไร','Warna bulu apa di foto ini?']
});

// No.023 — the 3D dog run: HUD, dog sheet and the park card.
Object.assign(translations, {
  'A dog run you can drag to turn':['可拖动旋转的狗狗乐园','可拖動旋轉的狗狗樂園','드래그로 돌려 볼 수 있는 도그런','Un terrain de jeu à faire tourner','Ein Hundepark, den du drehen kannst','Un parque canino que puedes girar','Un parco canino da ruotare','Um parque canino que pode girar','สวนสุนัขที่หมุนได้ด้วยการลาก','Taman anjing yang bisa diputar'],
  'Activity in the park':['公园里的动作','公園裡的動作','공원에서의 동작','Action dans le parc','Aktivität im Park','Acción en el parque','Azione nel parco','Ação no parque','ท่าทางในสวน','Gerakan di taman'],
  'Back':['返回','返回','뒤로','Retour','Zurück','Volver','Indietro','Voltar','ย้อนกลับ','Kembali'],
  'Choose dogs':['选择狗狗','選擇狗狗','강아지 선택','Choisir les chiens','Hunde wählen','Elegir perros','Scegli i cani','Escolher cães','เลือกสุนัข','Pilih anjing'],
  'Dogs you discover come here to play.':['クリアした犬がここに遊びに来ます。','發現的狗狗會來這裡玩耍。','발견한 강아지가 이곳에 놀러 옵니다.','Les chiens découverts viennent jouer ici.','Entdeckte Hunde kommen hierher zum Spielen.','Los perros que descubres vienen aquí a jugar.','I cani scoperti vengono qui a giocare.','Os cães que você descobre vêm brincar aqui.','สุนัขที่คุณค้นพบจะมาวิ่งเล่นที่นี่','Anjing yang kamu temukan datang bermain ke sini.'],
  'Done':['完成','完成','완료','Terminé','Fertig','Listo','Fatto','Concluído','เสร็จ','Selesai'],
  'Jump to an area':['エリアへ移動','移動到區域','구역으로 이동','Aller à une zone','Zu einem Bereich springen','Ir a una zona','Vai a una zona','Ir para uma área','ไปยังโซน','Pindah ke area'],
  'No dogs yet':['まだ犬がいません','還沒有狗狗','아직 강아지가 없어요','Pas encore de chiens','Noch keine Hunde','Todavía no hay perros','Nessun cane per ora','Ainda sem cães','ยังไม่มีสุนัข','Belum ada anjing'],
  'One finger to orbit · two to pan and zoom · tap a dog':['1本指で回転 ・ 2本指で移動とズーム ・ 犬をタップ','單指旋轉・雙指移動與縮放・點一下狗狗','한 손가락 회전 · 두 손가락 이동과 확대 · 강아지 탭','Un doigt pour tourner · deux pour déplacer et zoomer · touchez un chien','Ein Finger dreht · zwei verschieben und zoomen · tippe einen Hund an','Un dedo gira · dos desplazan y amplían · toca un perro','Un dito ruota · due spostano e ingrandiscono · tocca un cane','Um dedo gira · dois movem e ampliam · toque num cão','หนึ่งนิ้วหมุน สองนิ้วเลื่อนและซูม แตะที่สุนัข','Satu jari memutar · dua menggeser dan memperbesar · ketuk anjing'],
  'See the whole park':['全体を見る','看整個公園','전체 보기','Voir tout le parc','Den ganzen Park sehen','Ver todo el parque','Vedi tutto il parco','Ver o parque inteiro','ดูสวนทั้งหมด','Lihat seluruh taman'],
  'Tap a dog for its name and book':['犬をタップすると名前と図鑑が出ます','點一下狗狗看名字和圖鑑','강아지를 탭하면 이름과 도감이 나옵니다','Touchez un chien pour son nom et sa fiche','Tippe einen Hund für Name und Buch','Toca un perro para ver su nombre y ficha','Tocca un cane per nome e scheda','Toque num cão para ver o nome e a ficha','แตะที่สุนัขเพื่อดูชื่อและสารานุกรม','Ketuk anjing untuk nama dan ensiklopedia'],
  'This device cannot show the 3D park.':['この端末では3Dパークを表示できません。','此裝置無法顯示3D公園。','이 기기에서는 3D 공원을 표시할 수 없습니다.','Cet appareil ne peut pas afficher le parc 3D.','Dieses Gerät kann den 3D-Park nicht anzeigen.','Este dispositivo no puede mostrar el parque 3D.','Questo dispositivo non può mostrare il parco 3D.','Este dispositivo não pode mostrar o parque 3D.','อุปกรณ์นี้ไม่สามารถแสดงสวน 3 มิติได้','Perangkat ini tidak dapat menampilkan taman 3D.'],
  'Up to 8 dogs at a time. Favorites come first.':['パークに出せるのは8ひきまで。お気に入りが先に並びます。','公園最多8隻，我的最愛優先。','공원에는 최대 8마리까지. 즐겨찾기가 먼저 나옵니다.','Jusqu’à 8 chiens à la fois. Vos favoris d’abord.','Bis zu 8 Hunde auf einmal. Favoriten zuerst.','Hasta 8 perros a la vez. Primero los favoritos.','Fino a 8 cani alla volta. Prima i preferiti.','Até 8 cães por vez. Os favoritos primeiro.','ในสวนได้สูงสุด 8 ตัว รายการโปรดมาก่อน','Maksimal 8 anjing. Favorit tampil lebih dulu.'],
  'dogs':['匹','隻','마리','chiens','Hunde','perros','cani','cães','ตัว','ekor']
});

// 1.0.2: 5段階とわんこパークの解放条件（EXPERT = 12ピース）。
Object.assign(translations, {
  'Park unlock':['解锁公园','解鎖公園','공원 해금','Débloque le parc','Park-Freischaltung','Desbloquea el parque','Sblocca il parco','Desbloqueia o parque','ปลดล็อกสวน','Buka taman'],
  'Clear EXPERT (12 pieces) to bring that dog into My Dog Park.':['通关EXPERT（12块）即可让这只狗来到我的狗狗公园。','通關EXPERT（12塊）即可讓這隻狗來到我的狗狗公園。','EXPERT(12조각)를 클리어하면 이 강아지가 나의 강아지 공원에 옵니다.','Terminez EXPERT (12 pièces) pour faire venir ce chien dans mon parc canin.','Löse EXPERT (12 Teile), um diesen Hund in deinen Hundepark zu holen.','Completa EXPERT (12 piezas) para traer a este perro a mi parque canino.','Completa EXPERT (12 pezzi) per portare questo cane nel mio parco canino.','Complete EXPERT (12 peças) para trazer este cão ao meu parque canino.','เคลียร์ EXPERT (12 ชิ้น) เพื่อให้สุนัขตัวนี้มาอยู่ในสวนสุนัขของฉัน','Selesaikan EXPERT (12 keping) agar anjing ini datang ke Taman Anjingku.'],
  'A dog comes here once you clear its EXPERT (12-piece) board.':['通关该犬种的EXPERT（12块）后，狗狗就会来到这里。','通關該犬種的EXPERT（12塊）後，狗狗就會來到這裡。','해당 견종의 EXPERT(12조각)를 클리어하면 강아지가 이곳에 옵니다.','Un chien arrive ici dès que vous terminez son plateau EXPERT (12 pièces).','Ein Hund kommt hierher, sobald du sein EXPERT-Brett (12 Teile) löst.','Un perro llega aquí cuando completas su tablero EXPERT (12 piezas).','Un cane arriva qui quando completi la sua tavola EXPERT (12 pezzi).','Um cão chega aqui quando você completa o tabuleiro EXPERT (12 peças).','สุนัขจะมาที่นี่เมื่อคุณเคลียร์กระดาน EXPERT (12 ชิ้น) ของมัน','Anjing datang ke sini setelah kamu menyelesaikan papan EXPERT (12 keping) miliknya.']
});
