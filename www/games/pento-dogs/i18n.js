'use strict';
const languageCodes=['ja','en','zh-Hans','zh-Hant','ko','fr','de','es','it','pt','th','id'];
const languageNames=['日本語','English','简体中文','繁體中文','한국어','Français','Deutsch','Español','Italiano','Português','ไทย','Bahasa Indonesia'];
// Core controls share one catalog. Breed names and untranslated prose use English.
const translations=Object.fromEntries(`
Play|开始游戏|開始遊戲|플레이|Jouer|Spielen|Jugar|Gioca|Jogar|เล่น|Main
Dog Book|犬种图鉴|犬種圖鑑|견종 도감|Encyclopédie|Hundebuch|Guía canina|Guida canina|Guia canino|สารานุกรมสุนัข|Ensiklopedia anjing
Collection|收藏|收藏|컬렉션|Collection|Sammlung|Colección|Collezione|Coleção|คอลเลกชัน|Koleksi
My Dog Park|我的狗狗公园|我的狗狗公園|나의 강아지 공원|Mon parc canin|Mein Hundepark|Mi parque canino|Il mio parco canino|Meu parque canino|สวนสุนัขของฉัน|Taman anjingku
Pentomino|五格骨牌|五格骨牌|펜토미노|Pentominos|Pentominos|Pentominós|Pentamini|Pentaminós|เพนโตมิโน|Pentomino
Daily|每日挑战|每日挑戰|오늘의 퍼즐|Défi du jour|Tagesrätsel|Reto diario|Sfida del giorno|Desafio diário|ปริศนาประจำวัน|Teka-teki harian
Quiz|问答|問答|퀴즈|Quiz|Quiz|Preguntas|Quiz|Quiz|แบบทดสอบ|Kuis
Settings|设置|設定|설정|Réglages|Einstellungen|Ajustes|Impostazioni|Configurações|การตั้งค่า|Pengaturan
Language|语言|語言|언어|Langue|Sprache|Idioma|Lingua|Idioma|ภาษา|Bahasa
Text size|字号|字級|글자 크기|Taille du texte|Schriftgröße|Tamaño del texto|Dimensione testo|Tamanho do texto|ขนาดตัวอักษร|Ukuran teks
Standard|标准|標準|기본|Standard|Standard|Normal|Normale|Padrão|มาตรฐาน|Standar
Large|大|大|크게|Grand|Groß|Grande|Grande|Grande|ใหญ่|Besar
Extra large|特大|特大|아주 크게|Très grand|Sehr groß|Muy grande|Molto grande|Muito grande|ใหญ่มาก|Sangat besar
Sound effects|音效|音效|효과음|Effets sonores|Toneffekte|Efectos de sonido|Effetti sonori|Efeitos sonoros|เอฟเฟกต์เสียง|Efek suara
Reduce motion|减少动画|減少動畫|동작 줄이기|Réduire les animations|Animationen reduzieren|Reducir animaciones|Riduci animazioni|Reduzir animações|ลดการเคลื่อนไหว|Kurangi animasi
Vibration (supported devices)|振动（支持的设备）|震動（支援的裝置）|진동(지원 기기)|Vibration (si disponible)|Vibration (falls verfügbar)|Vibración (si es compatible)|Vibrazione (se supportata)|Vibração (se disponível)|การสั่น (อุปกรณ์ที่รองรับ)|Getaran (perangkat yang mendukung)
‹ Back|‹ 返回|‹ 返回|‹ 뒤로|‹ Retour|‹ Zurück|‹ Atrás|‹ Indietro|‹ Voltar|‹ กลับ|‹ Kembali
‹ Stages|‹ 关卡|‹ 關卡|‹ 스테이지|‹ Niveaux|‹ Level|‹ Niveles|‹ Livelli|‹ Fases|‹ ด่าน|‹ Level
Rotate|旋转|旋轉|회전|Tourner|Drehen|Girar|Ruota|Girar|หมุน|Putar
Flip L/R|左右翻转|左右翻轉|좌우 반전|Miroir horizontal|Horizontal spiegeln|Reflejar H|Rifletti H|Espelhar H|พลิกซ้ายขวา|Balik kiri/kanan
Flip U/D|上下翻转|上下翻轉|상하 반전|Miroir vertical|Vertikal spiegeln|Reflejar V|Rifletti V|Espelhar V|พลิกบนล่าง|Balik atas/bawah
Undo|撤销|復原|실행 취소|Annuler|Rückgängig|Deshacer|Annulla|Desfazer|เลิกทำ|Urungkan
Remove|取下|取下|빼기|Retirer|Entfernen|Quitar|Rimuovi|Remover|นำออก|Lepas
Hint|提示|提示|힌트|Indice|Tipp|Pista|Aiuto|Dica|คำใบ้|Petunjuk
Restart|重来|重來|다시 시작|Recommencer|Neustart|Reiniciar|Ricomincia|Recomeçar|เริ่มใหม่|Mulai ulang
Zoom in|放大|放大|확대|Agrandir|Vergrößern|Acercar|Ingrandisci|Ampliar|ซูมเข้า|Perbesar
Zoom out|缩小|縮小|축소|Réduire|Verkleinern|Alejar|Riduci|Reduzir|ซูมออก|Perkecil
Reset view|重置视图|重設畫面|화면 초기화|Réinitialiser la vue|Ansicht zurücksetzen|Restablecer vista|Ripristina vista|Redefinir vista|คืนค่ามุมมอง|Setel ulang tampilan
Remaining |剩余 |剩餘 |남은 조각 |Restant : |Übrig: |Restantes: |Rimanenti: |Restam: |เหลือ |Tersisa 
Expand tray|展开拼块|展開拼塊|조각 목록 펼치기|Déployer le plateau|Ablage öffnen|Expandir bandeja|Espandi vassoio|Expandir bandeja|ขยายถาด|Perluas baki
Collapse tray|收起拼块|收起拼塊|조각 목록 접기|Replier le plateau|Ablage einklappen|Plegar bandeja|Comprimi vassoio|Recolher bandeja|ย่อถาด|Tutup baki
Sort and filter pieces|排序和筛选|排序和篩選|조각 정렬 및 필터|Trier et filtrer|Sortieren und filtern|Ordenar y filtrar|Ordina e filtra|Ordenar e filtrar|จัดเรียงและกรอง|Urutkan dan saring
Sort|排序|排序|정렬|Trier|Sortieren|Ordenar|Ordina|Ordenar|จัดเรียง|Urutkan
Shape|形状|形狀|모양|Forme|Form|Forma|Forma|Forma|รูปร่าง|Bentuk
Coat|毛色|毛色|털색|Robe|Fellfarbe|Pelaje|Mantello|Pelagem|สีขน|Warna bulu
All|全部|全部|모두|Tout|Alle|Todas|Tutti|Todos|ทั้งหมด|Semua
Original|默认|預設|기본 순서|Ordre initial|Original|Original|Ordine iniziale|Ordem original|ลำดับเดิม|Urutan awal
Largest first|从大到小|從大到小|큰 조각부터|Du plus grand au plus petit|Größte zuerst|Por tamaño|Dal più grande|Maiores primeiro|ใหญ่สุดก่อน|Terbesar dahulu
Unused only|仅未用|僅未使用|미사용만|Pièces restantes|Nur freie Teile|Solo sin usar|Solo inutilizzati|Só não usadas|เฉพาะที่ยังไม่ใช้|Hanya yang belum dipakai
Drag a piece, or select one and tap the board.|拖动拼块，或选中后点击棋盘。|拖動拼塊，或選取後點一下棋盤。|조각을 끌거나 선택하고 보드를 누르세요.|Glisse une pièce ou sélectionne-la et touche le plateau.|Ziehe ein Teil oder wähle es aus und tippe aufs Brett.|Arrastra una pieza o selecciónala y toca el tablero.|Trascina un pezzo o selezionalo e tocca il tabellone.|Arraste uma peça ou selecione e toque no tabuleiro.|ลากชิ้นส่วน หรือเลือกแล้วแตะกระดาน|Seret keping, atau pilih lalu ketuk papan.
New dog discovered!|发现新狗狗！|發現新狗狗！|새 강아지 발견!|Nouveau chien découvert !|Neuer Hund entdeckt!|¡Has descubierto un perro!|Nuovo cane scoperto!|Novo cão descoberto!|พบสุนัขตัวใหม่!|Anjing baru ditemukan!
Puzzle complete!|拼图完成！|拼圖完成！|퍼즐 완성!|Puzzle terminé !|Rätsel gelöst!|¡Puzle completado!|Puzzle completato!|Quebra-cabeça concluído!|ต่อสำเร็จแล้ว!|Teka-teki selesai!
Added to your collection!|已加入收藏！|已加入收藏！|컬렉션에 추가했어요!|Ajouté à ta collection !|Zur Sammlung hinzugefügt!|¡Añadido a tu colección!|Aggiunto alla collezione!|Adicionado à coleção!|เพิ่มลงในคอลเลกชันแล้ว!|Ditambahkan ke koleksi!
Rectangle complete!|长方形完成！|長方形完成！|직사각형 완성!|Rectangle terminé !|Rechteck fertig!|¡Rectángulo completo!|Rettangolo completo!|Retângulo completo!|ต่อสี่เหลี่ยมสำเร็จ!|Persegi panjang selesai!
Open Dog Book|查看犬种图鉴|查看犬種圖鑑|견종 도감 보기|Consulter l’encyclopédie|Hundebuch öffnen|Abrir la guía canina|Apri guida canina|Abrir guia canino|เปิดสารานุกรมสุนัข|Buka ensiklopedia
Choose a stage|选择关卡|選擇關卡|스테이지 선택|Choisir un niveau|Level wählen|Elegir nivel|Scegli un livello|Escolher fase|เลือกด่าน|Pilih level
Skip animation|跳过动画|略過動畫|애니메이션 건너뛰기|Passer l’animation|Animation überspringen|Omitir animación|Salta animazione|Pular animação|ข้ามแอนิเมชัน|Lewati animasi
Play Shiba Inu|拼柴犬|拼柴犬|시바견 퍼즐|Jouer avec un Shiba|Shiba-Puzzle starten|Jugar con un shiba|Gioca con lo Shiba|Jogar com um shiba|เล่นกับชิบะ|Main dengan Shiba
Dog quiz|狗狗问答|狗狗問答|강아지 퀴즈|Quiz canin|Hundequiz|Preguntas sobre perros|Quiz sui cani|Quiz canino|แบบทดสอบสุนัข|Kuis anjing
Next question|下一题|下一題|다음 문제|Question suivante|Nächste Frage|Siguiente pregunta|Prossima domanda|Próxima pergunta|คำถามถัดไป|Pertanyaan berikutnya
Origin|原产地|原產地|원산지|Origine|Herkunft|Origen|Origine|Origem|ถิ่นกำเนิด|Asal
Height|身高|身高|체고|Taille|Widerristhöhe|Altura|Altezza|Altura|ส่วนสูง|Tinggi
Weight|体重|體重|체중|Poids|Gewicht|Peso|Peso|Peso|น้ำหนัก|Berat
Features|特征|特徵|특징|Caractéristiques|Merkmale|Características|Caratteristiche|Características|ลักษณะ|Ciri-ciri
History|历史|歷史|역사|Histoire|Geschichte|Historia|Storia|História|ประวัติ|Sejarah
Traditional work|传统工作|傳統工作|전통 역할|Rôle traditionnel|Traditionelle Aufgabe|Trabajo tradicional|Lavoro tradizionale|Trabalho tradicional|หน้าที่ดั้งเดิม|Tugas tradisional
Collected poses|已收集姿势|已收藏姿勢|모은 자세|Poses obtenues|Gesammelte Posen|Poses reunidas|Pose raccolte|Poses coletadas|ท่าที่สะสม|Pose terkumpul
Collected coats|已收集毛色|已收藏毛色|모은 털색|Robes obtenues|Gesammelte Fellfarben|Pelajes reunidos|Mantelli raccolti|Pelagens coletadas|สีขนที่สะสม|Warna bulu terkumpul
Stage completion|关卡进度|關卡進度|스테이지 진행률|Niveaux terminés|Level-Fortschritt|Progreso de niveles|Livelli completati|Fases concluídas|ความคืบหน้าด่าน|Kemajuan level
Daily puzzle|每日拼图|每日拼圖|오늘의 퍼즐|Puzzle du jour|Tagesrätsel|Puzle diario|Puzzle del giorno|Quebra-cabeça diário|ปริศนาประจำวัน|Teka-teki harian
Pentomino Challenge|五格骨牌挑战|五格骨牌挑戰|펜토미노 챌린지|Défi pentominos|Pentomino-Challenge|Reto de pentominós|Sfida dei pentamini|Desafio dos pentaminós|ชาเลนจ์เพนโตมิโน|Tantangan pentomino
Sit|坐下|坐下|앉기|Assis|Sitzen|Sentado|Seduto|Sentado|นั่ง|Duduk
Stand|站立|站立|서기|Debout|Stehen|De pie|In piedi|Em pé|ยืน|Berdiri
Lie down|伏下|趴下|엎드리기|Couché|Liegen|Tumbado|Sdraiato|Deitado|หมอบ|Berbaring
Walk|行走|行走|걷기|Marche|Gehen|Caminar|Cammina|Caminhar|เดิน|Berjalan
Run|奔跑|奔跑|달리기|Course|Laufen|Correr|Corri|Correr|วิ่ง|Berlari
`.trim().split('\n').map(row=>{const [label,...values]=row.split('|');return [label.trim(),values];}));
function translate(language,ja,en){
  if(language===0)return ja;
  if(language===1)return en;
  return (en.startsWith(' ')?' ':'')+(translations[en.trim()]?.[language-2]||en.trim())+(en.endsWith(' ')?' ':'');
}

const additionalRows=`
World Map|世界地图|世界地圖|세계 지도|Carte du monde|Weltkarte|Mapa mundial|Mappa del mondo|Mapa-múndi|แผนที่โลก|Peta dunia
Challenge|挑战|挑戰|도전|Défi|Herausforderung|Desafío|Sfida|Desafio|ชาเลนจ์|Tantangan
Achievements|成就|成就|업적|Succès|Erfolge|Logros|Obiettivi|Conquistas|ความสำเร็จ|Pencapaian
Resume last stage|继续上次关卡|繼續上次關卡|지난 스테이지 이어하기|Reprendre le dernier niveau|Letztes Level fortsetzen|Continuar el último nivel|Riprendi l’ultimo livello|Retomar última fase|เล่นด่านล่าสุดต่อ|Lanjutkan level terakhir
Practice controls|操作练习|操作練習|조작 연습|S’exercer aux commandes|Steuerung üben|Practicar los controles|Esercitati con i comandi|Praticar controles|ฝึกการควบคุม|Latih kontrol
Skip practice|跳过练习|略過練習|연습 건너뛰기|Passer l’exercice|Übung überspringen|Saltar práctica|Salta esercizio|Pular prática|ข้ามการฝึก|Lewati latihan
Practice complete!|练习完成！|練習完成！|연습 완료!|Exercice terminé !|Übung abgeschlossen!|¡Práctica completa!|Esercizio concluso!|Prática concluída!|ฝึกเสร็จแล้ว!|Latihan selesai!
Move a piece onto the shape.|把拼块放进轮廓里。|把拼塊放進輪廓裡。|조각을 도형 위로 옮기세요.|Déplace une pièce sur la forme.|Bewege ein Teil auf die Form.|Mueve una pieza a la figura.|Sposta un pezzo sulla forma.|Mova uma peça até a figura.|ย้ายชิ้นส่วนไปบนรูปทรง|Pindahkan keping ke bentuknya.
Piece lift|拼块抬起高度|拼塊抬起高度|조각 들어올리기 높이|Hauteur de levée|Teile anheben|Altura de la pieza|Altezza del pezzo|Altura da peça|ความสูงชิ้นส่วน|Tinggi angkat keping
Snap sensitivity|吸附灵敏度|吸附靈敏度|맞물림 감도|Sensibilité d’aimantation|Einrastempfindlichkeit|Sensibilidad de encaje|Sensibilità di aggancio|Sensibilidade de encaixe|ความไวในการดูดเข้าที่|Kepekaan penempelan
Low|低|低|낮음|Faible|Niedrig|Baja|Bassa|Baixa|ต่ำ|Rendah
High|高|高|높음|Élevée|Hoch|Alta|Alta|Alta|สูง|Tinggi
Japan and East Asia|日本与东亚|日本與東亞|일본·동아시아|Japon et Asie de l’Est|Japan und Ostasien|Japón y Asia oriental|Giappone e Asia orientale|Japão e Ásia Oriental|ญี่ปุ่นและเอเชียตะวันออก|Jepang dan Asia Timur
Europe|欧洲|歐洲|유럽|Europe|Europa|Europa|Europa|Europa|ยุโรป|Eropa
North America|北美洲|北美洲|북아메리카|Amérique du Nord|Nordamerika|América del Norte|America settentrionale|América do Norte|อเมริกาเหนือ|Amerika Utara
South America|南美洲|南美洲|남아메리카|Amérique du Sud|Südamerika|América del Sur|America meridionale|América do Sul|อเมริกาใต้|Amerika Selatan
Africa|非洲|非洲|아프리카|Afrique|Afrika|África|Africa|África|แอฟริกา|Afrika
Central Asia and Middle East|中亚与中东|中亞與中東|중앙아시아·중동|Asie centrale et Moyen-Orient|Zentralasien und Nahost|Asia central y Oriente Medio|Asia centrale e Medio Oriente|Ásia Central e Oriente Médio|เอเชียกลางและตะวันออกกลาง|Asia Tengah dan Timur Tengah
Oceania|大洋洲|大洋洲|오세아니아|Océanie|Ozeanien|Oceanía|Oceania|Oceania|โอเชียเนีย|Oseania
Other regions|其他地区|其他地區|기타 지역|Autres régions|Weitere Regionen|Otras regiones|Altre regioni|Outras regiões|ภูมิภาคอื่น|Wilayah lain
Search breed or origin|搜索犬种或原产地|搜尋犬種或原產地|견종 또는 원산지 검색|Chercher une race ou une origine|Rasse oder Herkunft suchen|Buscar raza u origen|Cerca razza o origine|Buscar raça ou origem|ค้นหาสายพันธุ์หรือถิ่นกำเนิด|Cari ras atau asal
Discovered only|仅已发现|僅已發現|발견한 견종만|Races découvertes|Nur entdeckte Rassen|Solo descubiertas|Solo scoperte|Só descobertas|เฉพาะที่ค้นพบ|Hanya yang ditemukan
Solution album|解答图册|解答圖冊|해답 모음|Album de solutions|Lösungsalbum|Álbum de soluciones|Album delle soluzioni|Álbum de soluções|อัลบั้มวิธีแก้|Album solusi
Solutions found|已找到的解答|已找到的解答|발견한 해답|Solutions trouvées|Gefundene Lösungen|Soluciones encontradas|Soluzioni trovate|Soluções encontradas|วิธีแก้ที่พบ|Solusi ditemukan
Breed group|犬种组别|犬種組別|견종 그룹|Groupe de race|Rassegruppe|Grupo de raza|Gruppo di razza|Grupo da raça|กลุ่มสายพันธุ์|Kelompok ras
No-hint challenge|无提示挑战|無提示挑戰|무힌트 도전|Défi sans indice|Herausforderung ohne Tipp|Desafío sin pistas|Sfida senza aiuti|Desafio sem dicas|ชาเลนจ์ไม่ใช้คำใบ้|Tantangan tanpa petunjuk
Share save file|共享存档文件|分享存檔檔案|저장 파일 공유|Partager la sauvegarde|Spielstand teilen|Compartir partida|Condividi salvataggio|Compartilhar progresso|แชร์ไฟล์บันทึก|Bagikan file simpanan
Import save file|导入存档文件|匯入存檔檔案|저장 파일 가져오기|Importer la sauvegarde|Spielstand importieren|Importar partida|Importa salvataggio|Importar progresso|นำเข้าไฟล์บันทึก|Impor file simpanan
Move saved progress|迁移存档|移轉存檔|진행 상황 옮기기|Transférer la progression|Spielstand übertragen|Mover progreso guardado|Trasferisci progressi|Transferir progresso|ย้ายข้อมูลที่บันทึก|Pindahkan progres
Export data|导出数据|匯出資料|데이터 내보내기|Exporter les données|Daten exportieren|Exportar datos|Esporta dati|Exportar dados|ส่งออกข้อมูล|Ekspor data
Import data|导入数据|匯入資料|데이터 가져오기|Importer les données|Daten importieren|Importar datos|Importa dati|Importar dados|นำเข้าข้อมูล|Impor data
Shiba Inu|柴犬|柴犬|시바견|Shiba Inu|Shiba Inu|Shiba inu|Shiba Inu|Shiba inu|ชิบะอินุ|Shiba Inu
Akita|秋田犬|秋田犬|아키타견|Akita|Akita|Akita|Akita|Akita|อากิตะ|Akita
Chihuahua|吉娃娃|吉娃娃|치와와|Chihuahua|Chihuahua|Chihuahua|Chihuahua|Chihuahua|ชิวาวา|Chihuahua
Toy Poodle|玩具贵宾犬|玩具貴賓犬|토이 푸들|Caniche toy|Toypudel|Caniche toy|Barboncino toy|Poodle toy|ทอยพุดเดิล|Pudel toy
Pomeranian|博美犬|博美犬|포메라니안|Spitz nain|Zwergspitz|Pomerania|Volpino di Pomerania|Lulu da Pomerânia|ปอมเมอเรเนียน|Pomeranian
Dachshund|腊肠犬|臘腸犬|닥스훈트|Teckel|Dackel|Teckel|Bassotto|Dachshund|ดัชชุน|Dachshund
Pembroke Welsh Corgi|彭布罗克威尔士柯基|彭布羅克威爾斯柯基|웰시 코기 펨브로크|Welsh Corgi Pembroke|Welsh Corgi Pembroke|Corgi galés de Pembroke|Welsh Corgi Pembroke|Welsh Corgi Pembroke|เวลช์คอร์กีเพ็มโบรค|Welsh Corgi Pembroke
French Bulldog|法国斗牛犬|法國鬥牛犬|프렌치 불도그|Bouledogue français|Französische Bulldogge|Bulldog francés|Bulldog francese|Buldogue francês|เฟรนช์บูลด็อก|Bulldog Prancis
Siberian Husky|西伯利亚哈士奇|西伯利亞哈士奇|시베리안 허스키|Husky de Sibérie|Siberian Husky|Husky siberiano|Husky siberiano|Husky siberiano|ไซบีเรียนฮัสกี|Husky Siberia
Golden Retriever|金毛寻回犬|黃金獵犬|골든 리트리버|Golden Retriever|Golden Retriever|Golden retriever|Golden Retriever|Golden retriever|โกลเด้นรีทรีฟเวอร์|Golden Retriever
Dalmatian|斑点犬|斑點犬|달마티안|Dalmatien|Dalmatiner|Dálmata|Dalmata|Dálmata|ดัลเมเชียน|Dalmatian
Beagle|比格犬|米格魯|비글|Beagle|Beagle|Beagle|Beagle|Beagle|บีเกิล|Beagle
Labrador Retriever|拉布拉多寻回犬|拉布拉多尋回犬|래브라도 리트리버|Labrador Retriever|Labrador Retriever|Labrador retriever|Labrador Retriever|Labrador retriever|ลาบราดอร์รีทรีฟเวอร์|Labrador Retriever
Border Collie|边境牧羊犬|邊境牧羊犬|보더 콜리|Border Collie|Border Collie|Border collie|Border Collie|Border collie|บอร์เดอร์คอลลี่|Border Collie
Pug|巴哥犬|巴哥犬|퍼그|Carlin|Mops|Carlino|Carlino|Pug|ปั๊ก|Pug
Beginner|初级|初級|초급|Débutant|Anfänger|Principiante|Principiante|Iniciante|เริ่มต้น|Pemula
Intermediate|中级|中級|중급|Intermédiaire|Fortgeschritten|Intermedio|Intermedio|Intermediário|ปานกลาง|Menengah
Clear every Beginner board to unlock Intermediate|通关全部初级关卡即可解锁中级|通關全部初級關卡即可解鎖中級|초급 보드를 모두 클리어하면 중급이 열립니다|Terminez tous les plateaux Débutant pour débloquer Intermédiaire|Löse alle Anfänger-Bretter, um Fortgeschritten freizuschalten|Completa todos los tableros Principiante para desbloquear Intermedio|Completa tutte le tavole Principiante per sbloccare Intermedio|Complete todos os tabuleiros Iniciante para liberar Intermediário|เล่นกระดานเริ่มต้นให้ครบเพื่อปลดล็อกปานกลาง|Selesaikan semua papan Pemula untuk membuka Menengah
Intermediate unlocked|中级已解锁|中級已解鎖|중급 해제됨|Intermédiaire débloqué|Fortgeschritten freigeschaltet|Intermedio desbloqueado|Intermedio sbloccato|Intermediário liberado|ปลดล็อกปานกลางแล้ว|Menengah terbuka
EASY / NORMAL for breeds 19–37 is open.|19〜37号犬种的EASY / NORMAL已开放|19〜37號犬種的EASY / NORMAL已開放|19〜37번 견종의 EASY / NORMAL을 즐길 수 있어요|EASY / NORMAL pour les races 19 à 37 est ouvert.|EASY / NORMAL für die Rassen 19–37 ist offen.|EASY / NORMAL para las razas 19–37 está abierto.|EASY / NORMAL per le razze 19–37 è aperto.|EASY / NORMAL para as raças 19–37 está aberto.|EASY / NORMAL ของสายพันธุ์ 19–37 เปิดแล้ว|EASY / NORMAL untuk ras 19–37 terbuka.
Beginner cleared|初级通关|初級通關|초급 클리어|Débutant terminé|Anfänger geschafft|Principiante completado|Principiante completato|Iniciante concluído|ผ่านระดับเริ่มต้นแล้ว|Pemula selesai
Clear every Beginner board to play EASY / NORMAL for breeds 19–37 for free.|通关全部初级关卡即可免费游玩19〜37号犬种的EASY / NORMAL|通關全部初級關卡即可免費遊玩19〜37號犬種的EASY / NORMAL|초급 보드를 모두 클리어하면 19〜37번 견종의 EASY / NORMAL을 무료로 즐길 수 있어요|Terminez tous les plateaux Débutant pour jouer EASY / NORMAL des races 19 à 37 gratuitement.|Löse alle Anfänger-Bretter, um EASY / NORMAL der Rassen 19–37 kostenlos zu spielen.|Completa todos los tableros Principiante para jugar gratis EASY / NORMAL de las razas 19–37.|Completa tutte le tavole Principiante per giocare gratis EASY / NORMAL delle razze 19–37.|Complete todos os tabuleiros Iniciante para jogar EASY / NORMAL das raças 19–37 grátis.|เล่นกระดานเริ่มต้นให้ครบเพื่อเล่น EASY / NORMAL ของสายพันธุ์ 19–37 ฟรี|Selesaikan semua papan Pemula untuk memainkan EASY / NORMAL ras 19–37 gratis.
HARD and above, and the whole book, open with Pro.|HARD以上和全部图鉴由Pro解锁|HARD以上與全部圖鑑由Pro解鎖|HARD 이상과 도감 전체는 Pro에서 열립니다|HARD et plus, ainsi que toute l'encyclopédie, s'ouvrent avec Pro.|HARD und höher sowie das ganze Buch öffnen sich mit Pro.|HARD y superior, y toda la guía, se abren con Pro.|HARD e superiori, e tutta la guida, si aprono con Pro.|HARD e acima, e todo o guia, abrem com Pro.|HARD ขึ้นไปและสารานุกรมทั้งหมดเปิดด้วย Pro|HARD ke atas dan seluruh buku terbuka dengan Pro.
Play Beginner|玩初级|玩初級|초급 플레이|Jouer Débutant|Anfänger spielen|Jugar Principiante|Gioca Principiante|Jogar Iniciante|เล่นระดับเริ่มต้น|Mainkan Pemula
boards|盘面|盤面|보드|plateaux|Bretter|tableros|tavole|tabuleiros|กระดาน|papan
unlocked|已解锁|已解鎖|해제됨|débloqué|freigeschaltet|desbloqueado|sbloccato|liberado|ปลดล็อกแล้ว|terbuka
unlocked by clearing every Beginner board|通关全部初级后解锁|通關全部初級後解鎖|초급 전체 클리어로 해제|débloqué en terminant tous les plateaux Débutant|frei nach allen Anfänger-Brettern|se abre al completar todos los tableros Principiante|si apre completando tutte le tavole Principiante|liberado ao concluir todos os tabuleiros Iniciante|ปลดล็อกเมื่อเล่นกระดานเริ่มต้นครบ|terbuka setelah semua papan Pemula selesai
`;
for(const line of additionalRows.trim().split('\n')){
  const [key,...translationsForKey]=line.split('|');
  translations[key]=translationsForKey;
}
