window.BREEDS = [
 ['柴犬','Shiba Inu','JP','日本','Japan','小型','Small','赤・黒褐色・胡麻など','Red, black and tan, sesame','立ち耳と巻き尾','Upright ears and a curled tail','日本で小動物や鳥の狩猟に使われてきました。','Historically used to hunt small game and birds in Japan.','頬や胸などに出る白っぽい毛を「裏白」と呼びます。','The pale markings around the cheeks and chest are called urajiro.',257,5],
 ['秋田犬','Akita','JP','日本','Japan','大型','Large','赤・白・虎毛など','Red, white, brindle','厚い毛と大きな巻き尾','Thick coat and a large curled tail','秋田地方の猟犬にルーツがあります。','Its roots lie in hunting dogs from Akita, Japan.','厚い被毛は上毛と下毛の二層です。','The thick coat has an outer layer and an undercoat.',255,5],
 ['チワワ','Chihuahua','MX','メキシコ','Mexico','超小型','Toy','フォーンなど多彩','Fawn and many other colors','丸い頭と大きな耳','Rounded head and large ears','メキシコのチワワ州にちなんだ名前です。','Named for the Mexican state of Chihuahua.','短毛と長毛のタイプがあります。','There are smooth-coated and long-coated varieties.',218,9],
 ['トイプードル','Toy Poodle','FR','フランス','France','超小型','Toy','茶・黒・白・フォーンなど','Brown, black, white, fawn','密にカールした毛','Dense, curly coat','プードルの祖先は水鳥の猟で活躍しました。','Poodle ancestors were used in waterfowl hunting.','トイはプードルの大きさ区分のひとつです。','Toy is one of the Poodle size varieties.',172,9],
 ['ポメラニアン','Pomeranian','DE','ドイツ','Germany','超小型','Toy','オレンジ・黒・白など','Orange, black, white','ふさふさの襟毛と尾','Fluffy ruff and plumed tail','FCIではジャーマン・スピッツの一種です。','The FCI classifies it as a variety of German Spitz.','首の周りの毛がえりのように広がります。','The fur around the neck forms a conspicuous ruff.',97,5],
 ['ダックスフンド','Dachshund','DE','ドイツ','Germany','小型','Small','赤・黒褐色など','Red, black and tan','長い胴と短い脚','Long body and short legs','ドイツで地中の穴に入る猟に使われました。','Developed in Germany for hunting below ground.','短毛・長毛・ワイヤーの毛質があります。','The coat can be smooth, long, or wire-haired.',148,4],
 ['ウェルシュ・コーギー','Pembroke Welsh Corgi','GB','英国（ウェールズ）','United Kingdom (Wales)','小型','Small','赤・セーブル・黒褐色など','Red, sable, black and tan','低い体高と大きな立ち耳','Low body and large upright ears','ウェールズの農場で牛を追う仕事をしました。','Worked as cattle herders on Welsh farms.','このゲームのコーギーはペンブロークです。','The Corgi in this game is the Pembroke variety.',39,1],
 ['フレンチブルドッグ','French Bulldog','FR','フランス','France','小型','Small','フォーン・ブリンドルなど','Fawn, brindle','短い鼻先とコウモリ耳','Short muzzle and bat ears','19世紀後半のパリで発展しました。','The breed developed in Paris in the late 1800s.','特徴的な立ち耳は「コウモリ耳」と呼ばれます。','The distinctive upright ears are known as bat ears.',101,9],
 ['シベリアンハスキー','Siberian Husky','US','米国（犬種標準）','United States (breed standard)','中型','Medium','黒・灰・赤・白など','Black, gray, red, white','厚い被毛と立ち耳','Thick coat and upright ears','シベリアのそり犬にルーツがあり、FCIの原産国表記は米国です。','It has roots in Siberian sled dogs; the FCI lists the United States as country of origin.','目の色には茶や青があり、左右で違う場合もあります。','Eyes may be brown or blue, and can differ from each other.',270,5],
 ['ゴールデンレトリバー','Golden Retriever','GB','英国（スコットランド）','United Kingdom (Scotland)','大型','Large','金色・クリーム系','Golden and cream shades','飾り毛と垂れ耳','Feathered coat and drop ears','スコットランドで獲物を持ち帰る猟犬として発展しました。','Developed in Scotland as a hunting retriever.','レトリバーは獲物を回収する役割から来た呼び名です。','The name retriever refers to bringing back game.',111,8],
 ['ダルメシアン','Dalmatian','HR','クロアチア','Croatia','中〜大型','Medium to large','白地に黒または茶の斑点','White with black or liver spots','丸い斑点と長い脚','Round spots and long legs','馬車に付き添う犬としても知られてきました。','Historically known for running alongside carriages.','斑点は生まれた後に目立ってきます。','The spots become visible after birth.',153,6],
 ['ビーグル','Beagle','GB','英国','United Kingdom','小型','Small','トライカラーなど','Tricolor and other hound colors','長い垂れ耳と尾の白い先','Long drop ears and a white tail tip','英国で小動物の足跡を追う猟犬として発展しました。','Developed in Britain as a scent hound for small game.','鼻でにおいを追うタイプの猟犬です。','It is a scenthound, using its nose to follow a trail.',161,6],
].map(([ja,en,code,cja,cen,sja,sen,coja,coen,tja,ten,hja,hen,fja,fen,number,group])=>({
  name:[ja,en],flag:String.fromCodePoint(...Array.from(code,c=>127397+c.charCodeAt(0))), country:[cja,cen], size:[sja,sen],
  coat:[coja,coen], trait:[tja,ten], history:[hja,hen], fact:[fja,fen],
  source:'https://www.fci.be/Nomenclature/Standards/'+String(number).padStart(3,'0')+'g'+String(group).padStart(2,'0')+'-en.pdf'
}));
const breedMetrics=[
 ['34–42 cm','7.7–10.4 kg','shiba-inu'],['58–70 cm','25–34 kg','japanese-akitainu'],['13–20 cm','≤2.7 kg','chihuahua'],
 ['≤25 cm','1.8–2.7 kg','poodle-toy'],['15–18 cm','1.4–3.2 kg','pomeranian'],['13–23 cm','≤5 kg / 7.3–14.5 kg','dachshund'],
 ['25–30 cm','≤13.6 kg','pembroke-welsh-corgi'],['28–33 cm','<12.7 kg','french-bulldog'],['51–60 cm','15.9–27.2 kg','siberian-husky'],
 ['55–61 cm','24.9–34 kg','golden-retriever'],['48–61 cm','20.4–31.8 kg','dalmatian'],['≤38 cm','<9.1 kg / 9.1–13.6 kg','beagle']
];
const traditionalWork=[
 ['小動物や鳥の猟','Hunting small game and birds'],['大型獣の猟','Hunting large game'],['伴侶犬','Companion dog'],
 ['伴侶犬（祖先は水鳥猟）','Companion dog with water-retriever ancestry'],['伴侶犬','Companion dog'],['穴に入る猟','Hunting below ground'],
 ['牛の群れを誘導','Herding cattle'],['伴侶犬','Companion dog'],['そりを引く','Pulling sleds'],
 ['獲物を拾って運ぶ','Retrieving game'],['馬車に付き添う','Accompanying carriages'],['においを追う猟','Hunting by scent']
];
window.BREEDS.forEach((breed,i)=>{
  const [height,weight,slug]=breedMetrics[i];
  breed.metrics=[height,weight,'https://www.akc.org/dog-breeds/'+slug+'/'];
  breed.work=traditionalWork[i];
});
window.BREEDS.push(
  {name:['ラブラドール・レトリーバー','Labrador Retriever'],flag:'🇬🇧',country:['英国（祖先はカナダ）','United Kingdom (ancestors from Canada)'],size:['大型','Large'],coat:['黒・黄・チョコレート','Black, yellow, chocolate'],trait:['幅広い頭とオッター・テイル','Broad head and otter tail'],history:['カナダのニューファンドランド島の作業犬を祖先とし、英国で回収犬として発展しました。','Its ancestors worked in Newfoundland, Canada. The breed developed in Britain as a retriever.'],fact:['太い付け根から先に向かって細くなる尾は、カワウソの尾にたとえられます。','The tail tapers from a thick base and is described as an otter tail.'],work:['獲物を拾って運ぶ','Retrieving game'],source:'https://www.fci.be/nomenclature/Standards/122g08-en.pdf',metrics:['55–62 cm','25–36 kg','https://www.akc.org/dog-breeds/labrador-retriever/']},
  {name:['ボーダー・コリー','Border Collie'],flag:'🇬🇧',country:['英国（英・スコットランド国境地域）','United Kingdom (English–Scottish border)'],size:['中型','Medium'],coat:['黒と白など','Black and white and other colors'],trait:['白い襟毛と先端の白い尾','White ruff and a white-tipped tail'],history:['英国の国境地帯で羊を扱う牧羊犬として発展しました。','Developed as a sheepdog in the border country of Britain.'],fact:['被毛には長めのタイプと短めのタイプがあります。','The coat may be moderately long or smooth.'],work:['羊の群れを誘導','Herding sheep'],source:'https://www.fci.be/en/nomenclature/BORDER-COLLIE-297.html',metrics:['46–56 cm','14–25 kg','https://www.akc.org/dog-breeds/border-collie/']},
  {name:['パグ','Pug'],flag:'🇨🇳',country:['中国（FCIの後援国は英国）','China (FCI patronage: Great Britain)'],size:['小型','Small'],coat:['フォーン・黒・銀・アプリコット','Fawn, black, silver, apricot'],trait:['短い鼻先、顔のしわと巻き尾','Short muzzle, facial wrinkles and curled tail'],history:['中国にルーツがあり、ヨーロッパにも渡りました。','The breed has roots in China and later reached Europe.'],fact:['耳にはローズ耳とボタン耳の形がみられます。','The ears may be rose-shaped or button-shaped.'],work:['伴侶犬','Companion dog'],source:'https://fci.be/en/nomenclature/PUG-253.html',metrics:['25–33 cm','6.3–8.2 kg','https://www.akc.org/dog-breeds/pug/']}
);
const breedGroups=[5,5,9,9,5,4,1,9,5,8,6,6,8,1,9];
window.BREEDS.push(
  {name:['サモエド','Samoyed'],flag:'🇷🇺',country:['ロシア','Russia'],size:['中型','Medium'],
   coat:['白、クリーム、または白地にビスケット色','White, cream, or white with biscuit'],
   trait:['厚い白い被毛とふさふさの尾','Thick white coat and plumed tail'],
   history:['名前はロシア北部やシベリアの人々に由来します。','It took its name from peoples of northern Russia and Siberia.'],
   fact:['口角が上がった様子は「サモエド・スマイル」と呼ばれます。','Its upturned mouth corners are often called a Samoyed smile.'],
   work:['トナカイの群れの誘導やそり引き','Herding reindeer and pulling sleds'],
   source:'https://www.fci.be/Nomenclature/Standards/212g05-en.pdf',metricSource:'FCI',metrics:['50–60 cm',null,'https://www.fci.be/Nomenclature/Standards/212g05-en.pdf'],
   countries:['RU'],checked:'2026-11-28'},
  {name:['パピヨン','Papillon'],flag:'🇫🇷🇧🇪',country:['フランスとベルギー','France and Belgium'],size:['超小型','Toy'],
   coat:['白地に色のある斑','White background with colored patches'],
   trait:['飾り毛のある大きな蝶形の耳','Large, fringed butterfly ears'],
   history:['コンチネンタル・トイ・スパニエルの立ち耳のタイプです。','It is the erect-eared variety of the Continental Toy Spaniel.'],
   fact:['パピヨンはフランス語で蝶を意味します。','Papillon means butterfly in French.'],
   work:['伴侶犬','Companion dog'],
   source:'https://www.fci.be/en/nomenclature/CONTINENTAL-TOY-SPANIEL-77.html',metricSource:'FCI',metrics:[null,null,'https://www.fci.be/en/nomenclature/CONTINENTAL-TOY-SPANIEL-77.html'],
   countries:['FR','BE'],checked:'2026-11-28'}
);
breedGroups.push(5,9);
const earTypes=[
 ['立ち耳','Upright ears'],['垂れ耳','Drop ears'],['長い垂れ耳','Long drop ears'],
 ['コウモリ耳','Bat ears'],['先端が折れる耳もある','Tip may fold'],['ボタン耳・ローズ耳','Button or rose ears'],['蝶形の立ち耳','Butterfly ears']
];
const tailTypes=[
 ['巻き尾','Curled tail'],['飾り毛のある尾','Plumed tail'],['先が細くなる尾','Tapered tail'],
 ['先が白い尾','White-tipped tail'],['短い尾','Short tail'],['カワウソのような尾','Otter tail'],['長い尾','Long tail']
];
const coatTypes=[
 ['二重の被毛','Double coat'],['短い被毛','Short coat'],['巻き毛','Curly coat'],['長く流れる被毛','Long flowing coat'],['短毛または長毛','Smooth or long coat'],['短毛・長毛・ワイヤー','Smooth, long, or wire coat'],['長めまたは短めの被毛','Rough or smooth coat']
];
const breedShapes=[
 [0,0,0],[0,0,0],[0,2,4],[1,1,2],[0,1,0],[2,6,5],[0,4,0],[3,4,1],
 [0,1,0],[1,1,0],[1,6,1],[2,3,1],[1,5,0],[4,3,6],[5,0,1],[0,1,0],[6,1,3]
];
window.BREEDS.forEach((breed,i)=>{
  const [ear,tail,hair]=breedShapes[i];
  breed.ears=earTypes[ear];breed.tail=tailTypes[tail];breed.hair=coatTypes[hair];
  breed.countries ||= Array.from(breed.flag).map(c=>String.fromCharCode(c.codePointAt(0)-127397)).join('').match(/.{2}/g);
});
window.BREEDS.push(
  {name:['マルチーズ','Maltese'],flag:'🇮🇹',country:['イタリア','Italy'],size:['超小型','Toy'],
   coat:['白','White'],trait:['まっすぐに長く流れる白い被毛','Long, straight white coat'],
   history:['地中海沿岸で古くから知られてきた小型の犬です。','A small dog long known around the Mediterranean.'],
   fact:['背中の被毛は左右に流れ、標準では縮れのない絹のような毛を求めます。','The silky hair falls straight to either side of the back.'],
   work:['伴侶犬','Companion dog'],ears:earTypes[1],tail:tailTypes[1],hair:coatTypes[3],
   source:'https://www.fci.be/Nomenclature/Standards/065g09-en.pdf',checked:'2026-11-28',countries:['IT']},
  {name:['ジャーマン・シェパード・ドッグ','German Shepherd Dog'],flag:'🇩🇪',country:['ドイツ','Germany'],size:['大型','Large'],
   coat:['黒褐色、黒、灰色など','Black and tan, black, or gray'],
   trait:['立ち耳、長い胴、ゆるくカーブする尾','Upright ears, long body, gently curved tail'],
   history:['19世紀末、ドイツの牧羊犬をもとに犬種として確立されました。','Established from German herding dogs in the late 19th century.'],
   fact:['被毛の長さで2つのタイプがあり、どちらも下毛を持ちます。','Both coat varieties have an undercoat.'],
   work:['羊の群れを誘導','Herding sheep'],ears:earTypes[0],tail:tailTypes[6],hair:coatTypes[0],
   source:'https://www.fci.be/Nomenclature/Standards/166g01-en.pdf',checked:'2026-11-28',countries:['DE']}
);
breedGroups.push(9,1);

// No.014: Pro expansion preview. Portraits and locale review pending.
for(const b of [{"name":["ヨークシャー・テリア","Yorkshire Terrier"],"flag":"🇬🇧","country":["英国","United Kingdom"],"size":["超小型","Toy"],"coat":["黒褐色","Black and tan"],"trait":["長い絹のような被毛","Long silky coat"],"history":["英国にゆかりのある犬種です。","A breed associated with United Kingdom."],"fact":["長い絹のような被毛","Long silky coat"],"work":["犬種標準を参照","See breed standard"],"source":"https://www.fci.be/en/nomenclature/","standard":86,"countries":["GB"],"proOnly":true,"earIndex":0,"tailIndex":1,"hairIndex":3},{"name":["シー・ズー","Shih Tzu"],"flag":"🇨🇳","country":["中国（チベット）","China (Tibet)"],"size":["小型","Small"],"coat":["白と茶","White and brown"],"trait":["長い被毛と短い鼻先","Long coat and short muzzle"],"history":["中国（チベット）にゆかりのある犬種です。","A breed associated with China (Tibet)."],"fact":["長い被毛と短い鼻先","Long coat and short muzzle"],"work":["伴侶犬","Companion dog"],"source":"https://www.fci.be/en/nomenclature/","standard":208,"countries":["CN"],"proOnly":true,"earIndex":1,"tailIndex":1,"hairIndex":3},{"name":["ミニチュア・シュナウザー","Miniature Schnauzer"],"flag":"🇩🇪","country":["ドイツ","Germany"],"size":["小型","Small"],"coat":["灰色","Gray"],"trait":["眉毛と口ひげ","Distinctive eyebrows and beard"],"history":["ドイツにゆかりのある犬種です。","A breed associated with Germany."],"fact":["眉毛と口ひげ","Distinctive eyebrows and beard"],"work":["犬種標準を参照","See breed standard"],"source":"https://www.fci.be/en/nomenclature/","standard":183,"countries":["DE"],"proOnly":true,"earIndex":4,"tailIndex":6,"hairIndex":1},{"name":["ビション・フリーゼ","Bichon Frise"],"flag":"🇫🇷🇧🇪","country":["フランスとベルギー","France and Belgium"],"size":["小型","Small"],"coat":["白","White"],"trait":["白い巻き毛","White curly coat"],"history":["フランスとベルギーにゆかりのある犬種です。","A breed associated with France and Belgium."],"fact":["白い巻き毛","White curly coat"],"work":["伴侶犬","Companion dog"],"source":"https://www.fci.be/en/nomenclature/","standard":215,"countries":["FR","BE"],"proOnly":true,"earIndex":1,"tailIndex":1,"hairIndex":2},{"name":["キャバリア・キング・チャールズ・スパニエル","Cavalier King Charles Spaniel"],"flag":"🇬🇧","country":["英国","United Kingdom"],"size":["小型","Small"],"coat":["白と茶","White and brown"],"trait":["長い飾り毛のある耳","Long feathered ears"],"history":["英国にゆかりのある犬種です。","A breed associated with United Kingdom."],"fact":["長い飾り毛のある耳","Long feathered ears"],"work":["伴侶犬","Companion dog"],"source":"https://www.fci.be/en/nomenclature/","standard":136,"countries":["GB"],"proOnly":true,"earIndex":2,"tailIndex":1,"hairIndex":3},{"name":["ボストン・テリア","Boston Terrier"],"flag":"🇺🇸","country":["米国","United States"],"size":["小型","Small"],"coat":["黒と白","Black and white"],"trait":["立ち耳と短い鼻先","Upright ears and short muzzle"],"history":["米国にゆかりのある犬種です。","A breed associated with United States."],"fact":["立ち耳と短い鼻先","Upright ears and short muzzle"],"work":["伴侶犬","Companion dog"],"source":"https://www.fci.be/en/nomenclature/","standard":140,"countries":["US"],"proOnly":true,"earIndex":3,"tailIndex":4,"hairIndex":1},{"name":["ジャック・ラッセル・テリア","Jack Russell Terrier"],"flag":"🇦🇺","country":["オーストラリア（起源は英国）","Australia (origin in Great Britain)"],"size":["小型","Small"],"coat":["白と茶","White and brown"],"trait":["白を主体とした被毛","Predominantly white coat"],"history":["オーストラリア（起源は英国）にゆかりのある犬種です。","A breed associated with Australia (origin in Great Britain)."],"fact":["白を主体とした被毛","Predominantly white coat"],"work":["犬種標準を参照","See breed standard"],"source":"https://www.fci.be/en/nomenclature/","standard":345,"countries":["AU"],"proOnly":true,"earIndex":4,"tailIndex":6,"hairIndex":5},{"name":["ウエスト・ハイランド・ホワイト・テリア","West Highland White Terrier"],"flag":"🇬🇧","country":["英国","United Kingdom"],"size":["小型","Small"],"coat":["白","White"],"trait":["白い被毛と立ち耳","White coat and upright ears"],"history":["英国にゆかりのある犬種です。","A breed associated with United Kingdom."],"fact":["白い被毛と立ち耳","White coat and upright ears"],"work":["犬種標準を参照","See breed standard"],"source":"https://www.fci.be/en/nomenclature/","standard":85,"countries":["GB"],"proOnly":true,"earIndex":0,"tailIndex":6,"hairIndex":0},{"name":["スコティッシュ・テリア","Scottish Terrier"],"flag":"🇬🇧","country":["英国","United Kingdom"],"size":["小型","Small"],"coat":["黒","Solid black"],"trait":["短い脚と長い口ひげ","Short legs and long beard"],"history":["英国にゆかりのある犬種です。","A breed associated with United Kingdom."],"fact":["短い脚と長い口ひげ","Short legs and long beard"],"work":["犬種標準を参照","See breed standard"],"source":"https://www.fci.be/en/nomenclature/","standard":73,"countries":["GB"],"proOnly":true,"earIndex":0,"tailIndex":6,"hairIndex":0},{"name":["イングリッシュ・コッカー・スパニエル","English Cocker Spaniel"],"flag":"🇬🇧","country":["英国","United Kingdom"],"size":["中型","Medium"],"coat":["ゴールド","Golden"],"trait":["長い垂れ耳","Long drop ears"],"history":["英国にゆかりのある犬種です。","A breed associated with United Kingdom."],"fact":["長い垂れ耳","Long drop ears"],"work":["犬種標準を参照","See breed standard"],"source":"https://www.fci.be/en/nomenclature/","standard":5,"countries":["GB"],"proOnly":true,"earIndex":2,"tailIndex":1,"hairIndex":3},{"name":["アメリカン・コッカー・スパニエル","American Cocker Spaniel"],"flag":"🇺🇸","country":["米国","United States"],"size":["小型","Small"],"coat":["クリーム","Cream"],"trait":["豊かな飾り毛","Abundant feathering"],"history":["米国にゆかりのある犬種です。","A breed associated with United States."],"fact":["豊かな飾り毛","Abundant feathering"],"work":["犬種標準を参照","See breed standard"],"source":"https://www.fci.be/en/nomenclature/","standard":167,"countries":["US"],"proOnly":true,"earIndex":2,"tailIndex":1,"hairIndex":3},{"name":["ロットワイラー","Rottweiler"],"flag":"🇩🇪","country":["ドイツ","Germany"],"size":["大型","Large"],"coat":["黒褐色","Black and tan"],"trait":["黒地に褐色のマーキング","Black coat with tan markings"],"history":["ドイツにゆかりのある犬種です。","A breed associated with Germany."],"fact":["黒地に褐色のマーキング","Black coat with tan markings"],"work":["犬種標準を参照","See breed standard"],"source":"https://www.fci.be/en/nomenclature/","standard":147,"countries":["DE"],"proOnly":true,"earIndex":1,"tailIndex":6,"hairIndex":1},{"name":["ドーベルマン","Dobermann"],"flag":"🇩🇪","country":["ドイツ","Germany"],"size":["大型","Large"],"coat":["黒褐色","Black and tan"],"trait":["引き締まった体と長い脚","Athletic body and long legs"],"history":["ドイツにゆかりのある犬種です。","A breed associated with Germany."],"fact":["引き締まった体と長い脚","Athletic body and long legs"],"work":["犬種標準を参照","See breed standard"],"source":"https://www.fci.be/en/nomenclature/","standard":143,"countries":["DE"],"proOnly":true,"earIndex":1,"tailIndex":6,"hairIndex":1},{"name":["ボクサー","Boxer"],"flag":"🇩🇪","country":["ドイツ","Germany"],"size":["大型","Large"],"coat":["フォーン","Fawn"],"trait":["短い鼻先と筋肉質の体","Short muzzle and muscular body"],"history":["ドイツにゆかりのある犬種です。","A breed associated with Germany."],"fact":["短い鼻先と筋肉質の体","Short muzzle and muscular body"],"work":["犬種標準を参照","See breed standard"],"source":"https://www.fci.be/en/nomenclature/","standard":144,"countries":["DE"],"proOnly":true,"earIndex":1,"tailIndex":6,"hairIndex":1},{"name":["バーニーズ・マウンテン・ドッグ","Bernese Mountain Dog"],"flag":"🇨🇭","country":["スイス","Switzerland"],"size":["大型","Large"],"coat":["トライカラー","Tricolor"],"trait":["黒・白・褐色の長い被毛","Long black white and tan coat"],"history":["スイスにゆかりのある犬種です。","A breed associated with Switzerland."],"fact":["黒・白・褐色の長い被毛","Long black white and tan coat"],"work":["犬種標準を参照","See breed standard"],"source":"https://www.fci.be/en/nomenclature/","standard":45,"countries":["CH"],"proOnly":true,"earIndex":1,"tailIndex":1,"hairIndex":0},{"name":["セント・バーナード","Saint Bernard"],"flag":"🇨🇭","country":["スイス","Switzerland"],"size":["大型","Large"],"coat":["白と茶","White and brown"],"trait":["大きな体と幅広い頭","Large body and broad head"],"history":["スイスにゆかりのある犬種です。","A breed associated with Switzerland."],"fact":["大きな体と幅広い頭","Large body and broad head"],"work":["犬種標準を参照","See breed standard"],"source":"https://www.fci.be/en/nomenclature/","standard":61,"countries":["CH"],"proOnly":true,"earIndex":1,"tailIndex":6,"hairIndex":0},{"name":["グレート・デーン","Great Dane"],"flag":"🇩🇪","country":["ドイツ","Germany"],"size":["大型","Large"],"coat":["フォーン","Fawn"],"trait":["非常に高い体高と長い脚","Very tall stature and long legs"],"history":["ドイツにゆかりのある犬種です。","A breed associated with Germany."],"fact":["非常に高い体高と長い脚","Very tall stature and long legs"],"work":["犬種標準を参照","See breed standard"],"source":"https://www.fci.be/en/nomenclature/","standard":235,"countries":["DE"],"proOnly":true,"earIndex":1,"tailIndex":6,"hairIndex":1},{"name":["ニューファンドランド","Newfoundland"],"flag":"🇨🇦","country":["カナダ","Canada"],"size":["大型","Large"],"coat":["黒","Solid black"],"trait":["大きな体と厚い被毛","Large body and thick coat"],"history":["カナダにゆかりのある犬種です。","A breed associated with Canada."],"fact":["大きな体と厚い被毛","Large body and thick coat"],"work":["犬種標準を参照","See breed standard"],"source":"https://www.fci.be/en/nomenclature/","standard":50,"countries":["CA"],"proOnly":true,"earIndex":1,"tailIndex":1,"hairIndex":0},{"name":["チャウ・チャウ","Chow Chow"],"flag":"🇨🇳","country":["中国","China"],"size":["中型","Medium"],"coat":["赤","Red"],"trait":["豊かな襟毛と巻き尾","Dense ruff and curled tail"],"history":["中国にゆかりのある犬種です。","A breed associated with China."],"fact":["豊かな襟毛と巻き尾","Dense ruff and curled tail"],"work":["犬種標準を参照","See breed standard"],"source":"https://www.fci.be/en/nomenclature/","standard":205,"countries":["CN"],"proOnly":true,"earIndex":0,"tailIndex":0,"hairIndex":0},{"name":["ウィペット","Whippet"],"flag":"🇬🇧","country":["英国","United Kingdom"],"size":["中型","Medium"],"coat":["フォーン","Fawn"],"trait":["細身の体と長い脚","Slender body and long legs"],"history":["英国にゆかりのある犬種です。","A breed associated with United Kingdom."],"fact":["細身の体と長い脚","Slender body and long legs"],"work":["犬種標準を参照","See breed standard"],"source":"https://www.fci.be/en/nomenclature/","standard":162,"countries":["GB"],"proOnly":true,"earIndex":5,"tailIndex":6,"hairIndex":1},{"name":["バセンジー","Basenji"],"flag":"🇨🇩","country":["コンゴ民主共和国","Democratic Republic of the Congo"],"size":["小型","Small"],"coat":["赤と白","Red and white"],"trait":["立ち耳と巻き尾","Upright ears and curled tail"],"history":["コンゴ民主共和国にゆかりのある犬種です。","A breed associated with Democratic Republic of the Congo."],"fact":["立ち耳と巻き尾","Upright ears and curled tail"],"work":["犬種標準を参照","See breed standard"],"source":"https://www.fci.be/en/nomenclature/","standard":43,"countries":["CD"],"proOnly":true,"earIndex":0,"tailIndex":0,"hairIndex":1}]){const {earIndex,tailIndex,hairIndex,...data}=b;window.BREEDS.push({...data,ears:earTypes[earIndex],tail:tailTypes[tailIndex],hair:coatTypes[hairIndex]});}
breedGroups.push(...[3, 9, 2, 9, 9, 9, 3, 3, 3, 8, 8, 2, 2, 2, 2, 2, 2, 2, 5, 10, 5]);

/* No.014追加: Pro用40〜99番。写真風の代表画像は別途制作し、未登録のまま維持する。 */
window.BREEDS.push(...[{"name":["オーストラリアン・シェパード","Australian Shepherd"],"flag":"🇺🇸","country":["米国","United States"],"size":["中型","Medium"],"coat":["黒・ブルーマール・レッドマールなど","Black, blue merle, red merle and more"],"trait":["中くらいの被毛と牧羊犬らしい体つき","Black, blue merle, red merle and more coat and breed-specific features"],"history":["米国に由来する犬種です。","A breed originating in United States."],"fact":["中くらいの被毛と牧羊犬らしい体つき","Black, blue merle, red merle and more coat and breed-specific features"],"work":["牧羊・牧畜犬","Sheepdogs and Cattle Dogs"],"source":"https://www.fci.be/en/nomenclature/","countries":["US"],"proOnly":true,"ears":["立ち耳","Upright ears"],"tail":["先が白い尾","White-tipped tail"],"hair":["二重の被毛","Double coat"]},{"name":["シェットランド・シープドッグ","Shetland Sheepdog"],"flag":"🇬🇧","country":["英国（シェトランド諸島）","United Kingdom (Shetland Islands)"],"size":["小型","Small"],"coat":["セーブル・黒・ブルーマールなど","Sable, black, blue merle and more"],"trait":["長い被毛と小さな立ち耳","Sable, black, blue merle and more coat and breed-specific features"],"history":["英国（シェトランド諸島）に由来する犬種です。","A breed originating in United Kingdom (Shetland Islands)."],"fact":["長い被毛と小さな立ち耳","Sable, black, blue merle and more coat and breed-specific features"],"work":["牧羊・牧畜犬","Sheepdogs and Cattle Dogs"],"source":"https://www.fci.be/en/nomenclature/","countries":["GB"],"proOnly":true,"ears":["立ち耳","Upright ears"],"tail":["飾り毛のある尾","Plumed tail"],"hair":["二重の被毛","Double coat"]},{"name":["ラフ・コリー","Rough Collie"],"flag":"🇬🇧","country":["英国（スコットランド）","United Kingdom (Scotland)"],"size":["大型","Large"],"coat":["セーブル・トライカラー・ブルーマールなど","Sable, tricolor, blue merle and more"],"trait":["長い飾り毛と細長い口先","Sable, tricolor, blue merle and more coat and breed-specific features"],"history":["英国（スコットランド）に由来する犬種です。","A breed originating in United Kingdom (Scotland)."],"fact":["長い飾り毛と細長い口先","Sable, tricolor, blue merle and more coat and breed-specific features"],"work":["牧羊・牧畜犬","Sheepdogs and Cattle Dogs"],"source":"https://www.fci.be/en/nomenclature/","countries":["GB"],"proOnly":true,"ears":["立ち耳","Upright ears"],"tail":["飾り毛のある尾","Plumed tail"],"hair":["長く流れる被毛","Long flowing coat"]},{"name":["ベルジアン・シェパード・ドッグ（マリノア）","Belgian Shepherd Dog (Malinois)"],"flag":"🇧🇪","country":["ベルギー","Belgium"],"size":["大型","Large"],"coat":["フォーンと黒の差し毛","Fawn with a black mask"],"trait":["立ち耳と短い被毛","Fawn with a black mask coat and breed-specific features"],"history":["ベルギーに由来する犬種です。","A breed originating in Belgium."],"fact":["立ち耳と短い被毛","Fawn with a black mask coat and breed-specific features"],"work":["牧羊・牧畜犬","Sheepdogs and Cattle Dogs"],"source":"https://www.fci.be/en/nomenclature/","countries":["BE"],"proOnly":true,"ears":["立ち耳","Upright ears"],"tail":["先が細くなる尾","Tapered tail"],"hair":["短い被毛","Short coat"]},{"name":["オーストラリアン・キャトル・ドッグ","Australian Cattle Dog"],"flag":"🇦🇺","country":["オーストラリア","Australia"],"size":["中型","Medium"],"coat":["ブルーまたはレッドの斑模様","Blue or red speckled"],"trait":["立ち耳と引き締まった体つき","Blue or red speckled coat and breed-specific features"],"history":["オーストラリアに由来する犬種です。","A breed originating in Australia."],"fact":["立ち耳と引き締まった体つき","Blue or red speckled coat and breed-specific features"],"work":["牧羊・牧畜犬","Sheepdogs and Cattle Dogs"],"source":"https://www.fci.be/en/nomenclature/","countries":["AU"],"proOnly":true,"ears":["立ち耳","Upright ears"],"tail":["巻き尾","Curled tail"],"hair":["二重の被毛","Double coat"]},{"name":["オールド・イングリッシュ・シープドッグ","Old English Sheepdog"],"flag":"🇬🇧","country":["英国","United Kingdom"],"size":["大型","Large"],"coat":["グレーと白","Gray and white"],"trait":["目を覆うほど豊かな長毛","Gray and white coat and breed-specific features"],"history":["英国に由来する犬種です。","A breed originating in United Kingdom."],"fact":["目を覆うほど豊かな長毛","Gray and white coat and breed-specific features"],"work":["牧羊・牧畜犬","Sheepdogs and Cattle Dogs"],"source":"https://www.fci.be/en/nomenclature/","countries":["GB"],"proOnly":true,"ears":["垂れ耳","Drop ears"],"tail":["飾り毛のある尾","Plumed tail"],"hair":["長く流れる被毛","Long flowing coat"]},{"name":["アラスカン・マラミュート","Alaskan Malamute"],"flag":"🇺🇸","country":["米国","United States"],"size":["大型","Large"],"coat":["グレー・黒・セーブルなど","Gray, black, sable and more"],"trait":["厚い二重毛とそり犬らしい体つき","Gray, black, sable and more coat and breed-specific features"],"history":["米国に由来する犬種です。","A breed originating in United States."],"fact":["厚い二重毛とそり犬らしい体つき","Gray, black, sable and more coat and breed-specific features"],"work":["スピッツ・原始的な犬","Spitz and primitive types"],"source":"https://www.fci.be/en/nomenclature/","countries":["US"],"proOnly":true,"ears":["立ち耳","Upright ears"],"tail":["巻き尾","Curled tail"],"hair":["二重の被毛","Double coat"]},{"name":["グレート・ピレニーズ","Great Pyrenees"],"flag":"🇫🇷","country":["フランス","France"],"size":["大型","Large"],"coat":["白、グレーやタンの斑を伴うこともある","White, sometimes with gray or tan markings"],"trait":["厚い白い被毛と大きな体","White, sometimes with gray or tan markings coat and breed-specific features"],"history":["フランスに由来する犬種です。","A breed originating in France."],"fact":["厚い白い被毛と大きな体","White, sometimes with gray or tan markings coat and breed-specific features"],"work":["ピンシャー・シュナウザー・モロッサーなど","Pinscher, Schnauzer, Molossoid breeds"],"source":"https://www.fci.be/en/nomenclature/","countries":["FR"],"proOnly":true,"ears":["垂れ耳","Drop ears"],"tail":["飾り毛のある尾","Plumed tail"],"hair":["二重の被毛","Double coat"]},{"name":["バセット・ハウンド","Basset Hound"],"flag":"🇫🇷","country":["フランス","France"],"size":["中型","Medium"],"coat":["トライカラーなど","Tricolor and other hound colors"],"trait":["長い垂れ耳と短い脚","Tricolor and other hound colors coat and breed-specific features"],"history":["フランスに由来する犬種です。","A breed originating in France."],"fact":["長い垂れ耳と短い脚","Tricolor and other hound colors coat and breed-specific features"],"work":["嗅覚ハウンド","Scent hounds"],"source":"https://www.fci.be/en/nomenclature/","countries":["FR"],"proOnly":true,"ears":["長い垂れ耳","Long drop ears"],"tail":["長い尾","Long tail"],"hair":["短い被毛","Short coat"]},{"name":["ブラッドハウンド","Bloodhound"],"flag":"🇧🇪","country":["ベルギー","Belgium"],"size":["大型","Large"],"coat":["ブラック＆タン、レバー＆タン、レッド","Black and tan, liver and tan, red"],"trait":["深いしわと長い垂れ耳","Black and tan, liver and tan, red coat and breed-specific features"],"history":["ベルギーに由来する犬種です。","A breed originating in Belgium."],"fact":["深いしわと長い垂れ耳","Black and tan, liver and tan, red coat and breed-specific features"],"work":["嗅覚ハウンド","Scent hounds"],"source":"https://www.fci.be/en/nomenclature/","countries":["BE"],"proOnly":true,"ears":["長い垂れ耳","Long drop ears"],"tail":["長い尾","Long tail"],"hair":["短い被毛","Short coat"]},{"name":["イタリアン・グレーハウンド","Italian Greyhound"],"flag":"🇮🇹","country":["イタリア","Italy"],"size":["小型","Small"],"coat":["フォーン・ブルー・ブラックなど","Fawn, blue, black and more"],"trait":["細身の体と長い脚","Fawn, blue, black and more coat and breed-specific features"],"history":["イタリアに由来する犬種です。","A breed originating in Italy."],"fact":["細身の体と長い脚","Fawn, blue, black and more coat and breed-specific features"],"work":["サイトハウンド","Sighthounds"],"source":"https://www.fci.be/en/nomenclature/","countries":["IT"],"proOnly":true,"ears":["ボタン耳・ローズ耳","Button or rose ears"],"tail":["長い尾","Long tail"],"hair":["短い被毛","Short coat"]},{"name":["ローデシアン・リッジバック","Rhodesian Ridgeback"],"flag":"🇿🇦","country":["南アフリカ","South Africa"],"size":["大型","Large"],"coat":["ライトウィートンからレッドウィートン","Light wheaten to red wheaten"],"trait":["背中に逆向きの毛の ridge がある","Light wheaten to red wheaten coat and breed-specific features"],"history":["南アフリカに由来する犬種です。","A breed originating in South Africa."],"fact":["背中に逆向きの毛の ridge がある","Light wheaten to red wheaten coat and breed-specific features"],"work":["嗅覚ハウンド","Scent hounds"],"source":"https://www.fci.be/en/nomenclature/","countries":["ZA"],"proOnly":true,"ears":["ボタン耳・ローズ耳","Button or rose ears"],"tail":["長い尾","Long tail"],"hair":["短い被毛","Short coat"]},{"name":["アフガン・ハウンド","Afghan Hound"],"flag":"🇦🇫","country":["アフガニスタン","Afghanistan"],"size":["大型","Large"],"coat":["多彩","Many colors"],"trait":["長く流れる被毛と細長い体","Many colors coat and breed-specific features"],"history":["アフガニスタンに由来する犬種です。","A breed originating in Afghanistan."],"fact":["長く流れる被毛と細長い体","Many colors coat and breed-specific features"],"work":["サイトハウンド","Sighthounds"],"source":"https://www.fci.be/en/nomenclature/","countries":["AF"],"proOnly":true,"ears":["長い垂れ耳","Long drop ears"],"tail":["長い尾","Long tail"],"hair":["長く流れる被毛","Long flowing coat"]},{"name":["サルーキ","Saluki"],"flag":"🇪🇬","country":["中東地域","Middle East"],"size":["大型","Large"],"coat":["白・クリーム・フォーン・グリズルなど","White, cream, fawn, grizzle and more"],"trait":["細身の体と飾り毛のある耳・尾","White, cream, fawn, grizzle and more coat and breed-specific features"],"history":["中東地域に由来する犬種です。","A breed originating in Middle East."],"fact":["細身の体と飾り毛のある耳・尾","White, cream, fawn, grizzle and more coat and breed-specific features"],"work":["サイトハウンド","Sighthounds"],"source":"https://www.fci.be/en/nomenclature/","countries":["EG"],"proOnly":true,"ears":["長い垂れ耳","Long drop ears"],"tail":["飾り毛のある尾","Plumed tail"],"hair":["長く流れる被毛","Long flowing coat"]},{"name":["ジャパニーズ・スピッツ","Japanese Spitz"],"flag":"🇯🇵","country":["日本","Japan"],"size":["小型","Small"],"coat":["白","White"],"trait":["白い二重毛と立ち耳","White coat and breed-specific features"],"history":["日本に由来する犬種です。","A breed originating in Japan."],"fact":["白い二重毛と立ち耳","White coat and breed-specific features"],"work":["スピッツ・原始的な犬","Spitz and primitive types"],"source":"https://www.fci.be/en/nomenclature/","countries":["JP"],"proOnly":true,"ears":["垂れ耳","Drop ears"],"tail":["巻き尾","Curled tail"],"hair":["二重の被毛","Double coat"]},{"name":["狆","Japanese Chin"],"flag":"🇯🇵","country":["日本","Japan"],"size":["超小型","Toy"],"coat":["白と黒、白と赤","White and black, white and red"],"trait":["短い鼻先と長い飾り毛の耳","White and black, white and red coat and breed-specific features"],"history":["日本に由来する犬種です。","A breed originating in Japan."],"fact":["短い鼻先と長い飾り毛の耳","White and black, white and red coat and breed-specific features"],"work":["愛玩犬","Companion and toy dogs"],"source":"https://www.fci.be/en/nomenclature/","countries":["JP"],"proOnly":true,"ears":["蝶形の立ち耳","Butterfly ears"],"tail":["飾り毛のある尾","Plumed tail"],"hair":["長く流れる被毛","Long flowing coat"]},{"name":["ペキニーズ","Pekingese"],"flag":"🇨🇳","country":["中国","China"],"size":["小型","Small"],"coat":["多彩","Many colors"],"trait":["低い体と豊かな長毛","Many colors coat and breed-specific features"],"history":["中国に由来する犬種です。","A breed originating in China."],"fact":["低い体と豊かな長毛","Many colors coat and breed-specific features"],"work":["愛玩犬","Companion and toy dogs"],"source":"https://www.fci.be/en/nomenclature/","countries":["CN"],"proOnly":true,"ears":["ボタン耳・ローズ耳","Button or rose ears"],"tail":["巻き尾","Curled tail"],"hair":["長く流れる被毛","Long flowing coat"]},{"name":["ラサ・アプソ","Lhasa Apso"],"flag":"🇨🇳","country":["チベット（中国）","Tibet (China)"],"size":["小型","Small"],"coat":["ゴールド・サンド・ハニーなど","Gold, sand, honey and more"],"trait":["床まで届く長い被毛","Gold, sand, honey and more coat and breed-specific features"],"history":["チベット（中国）に由来する犬種です。","A breed originating in Tibet (China)."],"fact":["床まで届く長い被毛","Gold, sand, honey and more coat and breed-specific features"],"work":["愛玩犬","Companion and toy dogs"],"source":"https://www.fci.be/en/nomenclature/","countries":["CN"],"proOnly":true,"ears":["先端が折れる耳もある","Tips may fold"],"tail":["長い尾","Long tail"],"hair":["長く流れる被毛","Long flowing coat"]},{"name":["ハバニーズ","Havanese"],"flag":"🇨🇺","country":["キューバ","Cuba"],"size":["小型","Small"],"coat":["多彩","Many colors"],"trait":["柔らかな長毛と垂れ耳","Many colors coat and breed-specific features"],"history":["キューバに由来する犬種です。","A breed originating in Cuba."],"fact":["柔らかな長毛と垂れ耳","Many colors coat and breed-specific features"],"work":["愛玩犬","Companion and toy dogs"],"source":"https://www.fci.be/en/nomenclature/","countries":["CU"],"proOnly":true,"ears":["垂れ耳","Drop ears"],"tail":["飾り毛のある尾","Plumed tail"],"hair":["長く流れる被毛","Long flowing coat"]},{"name":["コトン・ド・テュレアール","Coton de Tulear"],"flag":"🇲🇬","country":["マダガスカル","Madagascar"],"size":["小型","Small"],"coat":["白を主体に薄いグレーやフォーンもある","Predominantly white, sometimes light gray or fawn"],"trait":["綿のような白い被毛","Predominantly white, sometimes light gray or fawn coat and breed-specific features"],"history":["マダガスカルに由来する犬種です。","A breed originating in Madagascar."],"fact":["綿のような白い被毛","Predominantly white, sometimes light gray or fawn coat and breed-specific features"],"work":["愛玩犬","Companion and toy dogs"],"source":"https://www.fci.be/en/nomenclature/","countries":["MG"],"proOnly":true,"ears":["垂れ耳","Drop ears"],"tail":["巻き尾","Curled tail"],"hair":["長く流れる被毛","Long flowing coat"]},{"name":["ボロニーズ","Bolognese"],"flag":"🇮🇹","country":["イタリア","Italy"],"size":["小型","Small"],"coat":["白","White"],"trait":["白いふわふわの巻き毛","White coat and breed-specific features"],"history":["イタリアに由来する犬種です。","A breed originating in Italy."],"fact":["白いふわふわの巻き毛","White coat and breed-specific features"],"work":["愛玩犬","Companion and toy dogs"],"source":"https://www.fci.be/en/nomenclature/","countries":["IT"],"proOnly":true,"ears":["垂れ耳","Drop ears"],"tail":["巻き尾","Curled tail"],"hair":["巻き毛","Curly coat"]},{"name":["イングリッシュ・ブルドッグ","Bulldog"],"flag":"🇬🇧","country":["英国","United Kingdom"],"size":["中型","Medium"],"coat":["フォーン・ブリンドル・白など","Fawn, brindle, white and more"],"trait":["幅広い頭と短い鼻先","Fawn, brindle, white and more coat and breed-specific features"],"history":["英国に由来する犬種です。","A breed originating in United Kingdom."],"fact":["幅広い頭と短い鼻先","Fawn, brindle, white and more coat and breed-specific features"],"work":["ピンシャー・シュナウザー・モロッサーなど","Pinscher, Schnauzer, Molossoid breeds"],"source":"https://www.fci.be/en/nomenclature/","countries":["GB"],"proOnly":true,"ears":["コウモリ耳","Bat ears"],"tail":["短い尾","Short tail"],"hair":["短い被毛","Short coat"]},{"name":["ブル・テリア","Bull Terrier"],"flag":"🇬🇧","country":["英国","United Kingdom"],"size":["中型","Medium"],"coat":["白、ブリンドル、フォーンなど","White, brindle, fawn and more"],"trait":["卵形の頭と筋肉質の体","White, brindle, fawn and more coat and breed-specific features"],"history":["英国に由来する犬種です。","A breed originating in United Kingdom."],"fact":["卵形の頭と筋肉質の体","White, brindle, fawn and more coat and breed-specific features"],"work":["テリア","Terriers"],"source":"https://www.fci.be/en/nomenclature/","countries":["GB"],"proOnly":true,"ears":["立ち耳","Upright ears"],"tail":["長い尾","Long tail"],"hair":["短い被毛","Short coat"]},{"name":["スタッフォードシャー・ブル・テリア","Staffordshire Bull Terrier"],"flag":"🇬🇧","country":["英国","United Kingdom"],"size":["小型","Small"],"coat":["レッド・フォーン・白・ブリンドルなど","Red, fawn, white, brindle and more"],"trait":["幅広い頭と短い被毛","Red, fawn, white, brindle and more coat and breed-specific features"],"history":["英国に由来する犬種です。","A breed originating in United Kingdom."],"fact":["幅広い頭と短い被毛","Red, fawn, white, brindle and more coat and breed-specific features"],"work":["テリア","Terriers"],"source":"https://www.fci.be/en/nomenclature/","countries":["GB"],"proOnly":true,"ears":["コウモリ耳","Bat ears"],"tail":["短い尾","Short tail"],"hair":["短い被毛","Short coat"]},{"name":["アメリカン・スタッフォードシャー・テリア","American Staffordshire Terrier"],"flag":"🇺🇸","country":["米国","United States"],"size":["中型","Medium"],"coat":["多彩","Many colors"],"trait":["力強い体つきと短い被毛","Many colors coat and breed-specific features"],"history":["米国に由来する犬種です。","A breed originating in United States."],"fact":["力強い体つきと短い被毛","Many colors coat and breed-specific features"],"work":["テリア","Terriers"],"source":"https://www.fci.be/en/nomenclature/","countries":["US"],"proOnly":true,"ears":["コウモリ耳","Bat ears"],"tail":["短い尾","Short tail"],"hair":["短い被毛","Short coat"]},{"name":["シャー・ペイ","Chinese Shar-Pei"],"flag":"🇨🇳","country":["中国","China"],"size":["中型","Medium"],"coat":["クリーム・レッド・ブラックなど","Cream, red, black and more"],"trait":["深い皮膚のしわと小さな耳","Cream, red, black and more coat and breed-specific features"],"history":["中国に由来する犬種です。","A breed originating in China."],"fact":["深い皮膚のしわと小さな耳","Cream, red, black and more coat and breed-specific features"],"work":["ピンシャー・シュナウザー・モロッサーなど","Pinscher, Schnauzer, Molossoid breeds"],"source":"https://www.fci.be/en/nomenclature/","countries":["CN"],"proOnly":true,"ears":["ボタン耳・ローズ耳","Button or rose ears"],"tail":["短い尾","Short tail"],"hair":["短い被毛","Short coat"]},{"name":["ブルマスティフ","Bullmastiff"],"flag":"🇬🇧","country":["英国","United Kingdom"],"size":["大型","Large"],"coat":["フォーン・レッド・ブリンドル","Fawn, red, brindle"],"trait":["大きな体と短い鼻先","Fawn, red, brindle coat and breed-specific features"],"history":["英国に由来する犬種です。","A breed originating in United Kingdom."],"fact":["大きな体と短い鼻先","Fawn, red, brindle coat and breed-specific features"],"work":["ピンシャー・シュナウザー・モロッサーなど","Pinscher, Schnauzer, Molossoid breeds"],"source":"https://www.fci.be/en/nomenclature/","countries":["GB"],"proOnly":true,"ears":["コウモリ耳","Bat ears"],"tail":["短い尾","Short tail"],"hair":["短い被毛","Short coat"]},{"name":["イングリッシュ・マスティフ","English Mastiff"],"flag":"🇬🇧","country":["英国","United Kingdom"],"size":["超大型","Giant"],"coat":["フォーン・アプリコット・ブリンドル","Fawn, apricot, brindle"],"trait":["非常に大きな体と短い被毛","Fawn, apricot, brindle coat and breed-specific features"],"history":["英国に由来する犬種です。","A breed originating in United Kingdom."],"fact":["非常に大きな体と短い被毛","Fawn, apricot, brindle coat and breed-specific features"],"work":["ピンシャー・シュナウザー・モロッサーなど","Pinscher, Schnauzer, Molossoid breeds"],"source":"https://www.fci.be/en/nomenclature/","countries":["GB"],"proOnly":true,"ears":["コウモリ耳","Bat ears"],"tail":["短い尾","Short tail"],"hair":["短い被毛","Short coat"]},{"name":["カネ・コルソ","Cane Corso"],"flag":"🇮🇹","country":["イタリア","Italy"],"size":["大型","Large"],"coat":["ブラック・グレー・フォーンなど","Black, gray, fawn and more"],"trait":["大きな頭と引き締まった体","Black, gray, fawn and more coat and breed-specific features"],"history":["イタリアに由来する犬種です。","A breed originating in Italy."],"fact":["大きな頭と引き締まった体","Black, gray, fawn and more coat and breed-specific features"],"work":["ピンシャー・シュナウザー・モロッサーなど","Pinscher, Schnauzer, Molossoid breeds"],"source":"https://www.fci.be/en/nomenclature/","countries":["IT"],"proOnly":true,"ears":["コウモリ耳","Bat ears"],"tail":["短い尾","Short tail"],"hair":["短い被毛","Short coat"]},{"name":["ドゴ・アルヘンティーノ","Dogo Argentino"],"flag":"🇦🇷","country":["アルゼンチン","Argentina"],"size":["大型","Large"],"coat":["白","White"],"trait":["筋肉質の体と短い白毛","White coat and breed-specific features"],"history":["アルゼンチンに由来する犬種です。","A breed originating in Argentina."],"fact":["筋肉質の体と短い白毛","White coat and breed-specific features"],"work":["ピンシャー・シュナウザー・モロッサーなど","Pinscher, Schnauzer, Molossoid breeds"],"source":"https://www.fci.be/en/nomenclature/","countries":["AR"],"proOnly":true,"ears":["立ち耳","Upright ears"],"tail":["短い尾","Short tail"],"hair":["短い被毛","Short coat"]},{"name":["レオンベルガー","Leonberger"],"flag":"🇩🇪","country":["ドイツ","Germany"],"size":["超大型","Giant"],"coat":["ライオンイエローからレッドブラウン","Lion yellow to red-brown"],"trait":["たてがみ状の胸毛と大きな体","Lion yellow to red-brown coat and breed-specific features"],"history":["ドイツに由来する犬種です。","A breed originating in Germany."],"fact":["たてがみ状の胸毛と大きな体","Lion yellow to red-brown coat and breed-specific features"],"work":["ピンシャー・シュナウザー・モロッサーなど","Pinscher, Schnauzer, Molossoid breeds"],"source":"https://www.fci.be/en/nomenclature/","countries":["DE"],"proOnly":true,"ears":["垂れ耳","Drop ears"],"tail":["飾り毛のある尾","Plumed tail"],"hair":["二重の被毛","Double coat"]},{"name":["グレーター・スイス・マウンテン・ドッグ","Greater Swiss Mountain Dog"],"flag":"🇨🇭","country":["スイス","Switzerland"],"size":["大型","Large"],"coat":["ブラック・レッド・白のトライカラー","Black, red, and white tricolor"],"trait":["力強い体と三色の被毛","Black, red, and white tricolor coat and breed-specific features"],"history":["スイスに由来する犬種です。","A breed originating in Switzerland."],"fact":["力強い体と三色の被毛","Black, red, and white tricolor coat and breed-specific features"],"work":["ピンシャー・シュナウザー・モロッサーなど","Pinscher, Schnauzer, Molossoid breeds"],"source":"https://www.fci.be/en/nomenclature/","countries":["CH"],"proOnly":true,"ears":["垂れ耳","Drop ears"],"tail":["短い尾","Short tail"],"hair":["二重の被毛","Double coat"]},{"name":["イングリッシュ・スプリンガー・スパニエル","English Springer Spaniel"],"flag":"🇬🇧","country":["英国","United Kingdom"],"size":["中型","Medium"],"coat":["レバー＆白、ブラック＆白","Liver and white, black and white"],"trait":["長い垂れ耳と運動向きの体","Liver and white, black and white coat and breed-specific features"],"history":["英国に由来する犬種です。","A breed originating in United Kingdom."],"fact":["長い垂れ耳と運動向きの体","Liver and white, black and white coat and breed-specific features"],"work":["レトリーバー・フラッシング・ウォーター・ドッグ","Retrievers, flushing dogs, water dogs"],"source":"https://www.fci.be/en/nomenclature/","countries":["GB"],"proOnly":true,"ears":["長い垂れ耳","Long drop ears"],"tail":["飾り毛のある尾","Plumed tail"],"hair":["長く流れる被毛","Long flowing coat"]},{"name":["アイリッシュ・セター","Irish Setter"],"flag":"🇮🇪","country":["アイルランド","Ireland"],"size":["大型","Large"],"coat":["豊かなチェスナットレッド","Rich chestnut red"],"trait":["長い耳と赤い飾り毛","Rich chestnut red coat and breed-specific features"],"history":["アイルランドに由来する犬種です。","A breed originating in Ireland."],"fact":["長い耳と赤い飾り毛","Rich chestnut red coat and breed-specific features"],"work":["ポインティング・ドッグ","Pointing dogs"],"source":"https://www.fci.be/en/nomenclature/","countries":["IE"],"proOnly":true,"ears":["長い垂れ耳","Long drop ears"],"tail":["飾り毛のある尾","Plumed tail"],"hair":["長く流れる被毛","Long flowing coat"]},{"name":["イングリッシュ・セター","English Setter"],"flag":"🇬🇧","country":["英国","United Kingdom"],"size":["大型","Large"],"coat":["白地にベルトンの斑","White with belton flecking"],"trait":["羽毛のような飾り毛と斑模様","White with belton flecking coat and breed-specific features"],"history":["英国に由来する犬種です。","A breed originating in United Kingdom."],"fact":["羽毛のような飾り毛と斑模様","White with belton flecking coat and breed-specific features"],"work":["ポインティング・ドッグ","Pointing dogs"],"source":"https://www.fci.be/en/nomenclature/","countries":["GB"],"proOnly":true,"ears":["長い垂れ耳","Long drop ears"],"tail":["飾り毛のある尾","Plumed tail"],"hair":["長く流れる被毛","Long flowing coat"]},{"name":["ワイマラナー","Weimaraner"],"flag":"🇩🇪","country":["ドイツ","Germany"],"size":["大型","Large"],"coat":["シルバー・ノロジカ色・マウスグレー","Silver, roe-gray, mouse-gray"],"trait":["銀灰色の被毛と長い脚","Silver, roe-gray, mouse-gray coat and breed-specific features"],"history":["ドイツに由来する犬種です。","A breed originating in Germany."],"fact":["銀灰色の被毛と長い脚","Silver, roe-gray, mouse-gray coat and breed-specific features"],"work":["ポインティング・ドッグ","Pointing dogs"],"source":"https://www.fci.be/en/nomenclature/","countries":["DE"],"proOnly":true,"ears":["ボタン耳・ローズ耳","Button or rose ears"],"tail":["長い尾","Long tail"],"hair":["短い被毛","Short coat"]},{"name":["ジャーマン・ショートヘアード・ポインター","German Shorthaired Pointer"],"flag":"🇩🇪","country":["ドイツ","Germany"],"size":["大型","Large"],"coat":["レバーまたはレバー＆白","Liver or liver and white"],"trait":["斑模様の短毛と運動向きの体","Liver or liver and white coat and breed-specific features"],"history":["ドイツに由来する犬種です。","A breed originating in Germany."],"fact":["斑模様の短毛と運動向きの体","Liver or liver and white coat and breed-specific features"],"work":["ポインティング・ドッグ","Pointing dogs"],"source":"https://www.fci.be/en/nomenclature/","countries":["DE"],"proOnly":true,"ears":["ボタン耳・ローズ耳","Button or rose ears"],"tail":["長い尾","Long tail"],"hair":["短い被毛","Short coat"]},{"name":["ブルターニュ・スパニエル","Brittany"],"flag":"🇫🇷","country":["フランス","France"],"size":["中型","Medium"],"coat":["オレンジ＆白、レバー＆白","Orange and white, liver and white"],"trait":["コンパクトな体と垂れ耳","Orange and white, liver and white coat and breed-specific features"],"history":["フランスに由来する犬種です。","A breed originating in France."],"fact":["コンパクトな体と垂れ耳","Orange and white, liver and white coat and breed-specific features"],"work":["ポインティング・ドッグ","Pointing dogs"],"source":"https://www.fci.be/en/nomenclature/","countries":["FR"],"proOnly":true,"ears":["長い垂れ耳","Long drop ears"],"tail":["飾り毛のある尾","Plumed tail"],"hair":["長く流れる被毛","Long flowing coat"]},{"name":["イングリッシュ・ポインター","English Pointer"],"flag":"🇬🇧","country":["英国","United Kingdom"],"size":["大型","Large"],"coat":["レモン・オレンジ・レバー・ブラックなど","Lemon, orange, liver, black and more"],"trait":["引き締まった体と長い脚","Lemon, orange, liver, black and more coat and breed-specific features"],"history":["英国に由来する犬種です。","A breed originating in United Kingdom."],"fact":["引き締まった体と長い脚","Lemon, orange, liver, black and more coat and breed-specific features"],"work":["ポインティング・ドッグ","Pointing dogs"],"source":"https://www.fci.be/en/nomenclature/","countries":["GB"],"proOnly":true,"ears":["ボタン耳・ローズ耳","Button or rose ears"],"tail":["長い尾","Long tail"],"hair":["短い被毛","Short coat"]},{"name":["チェサピーク・ベイ・レトリーバー","Chesapeake Bay Retriever"],"flag":"🇺🇸","country":["米国","United States"],"size":["大型","Large"],"coat":["ブラウン・セッジ・デッドグラス","Brown, sedge, deadgrass"],"trait":["水をはじく波状の被毛","Brown, sedge, deadgrass coat and breed-specific features"],"history":["米国に由来する犬種です。","A breed originating in United States."],"fact":["水をはじく波状の被毛","Brown, sedge, deadgrass coat and breed-specific features"],"work":["レトリーバー・フラッシング・ウォーター・ドッグ","Retrievers, flushing dogs, water dogs"],"source":"https://www.fci.be/en/nomenclature/","countries":["US"],"proOnly":true,"ears":["垂れ耳","Drop ears"],"tail":["カワウソのような尾","Otter-like tail"],"hair":["二重の被毛","Double coat"]},{"name":["フラットコーテッド・レトリーバー","Flat-Coated Retriever"],"flag":"🇬🇧","country":["英国","United Kingdom"],"size":["大型","Large"],"coat":["ブラックまたはレバー","Black or liver"],"trait":["平らに寝る長毛と垂れ耳","Black or liver coat and breed-specific features"],"history":["英国に由来する犬種です。","A breed originating in United Kingdom."],"fact":["平らに寝る長毛と垂れ耳","Black or liver coat and breed-specific features"],"work":["レトリーバー・フラッシング・ウォーター・ドッグ","Retrievers, flushing dogs, water dogs"],"source":"https://www.fci.be/en/nomenclature/","countries":["GB"],"proOnly":true,"ears":["垂れ耳","Drop ears"],"tail":["飾り毛のある尾","Plumed tail"],"hair":["長く流れる被毛","Long flowing coat"]},{"name":["カーリーコーテッド・レトリーバー","Curly-Coated Retriever"],"flag":"🇬🇧","country":["英国","United Kingdom"],"size":["大型","Large"],"coat":["ブラックまたはレバー","Black or liver"],"trait":["密なカール毛と長い脚","Black or liver coat and breed-specific features"],"history":["英国に由来する犬種です。","A breed originating in United Kingdom."],"fact":["密なカール毛と長い脚","Black or liver coat and breed-specific features"],"work":["レトリーバー・フラッシング・ウォーター・ドッグ","Retrievers, flushing dogs, water dogs"],"source":"https://www.fci.be/en/nomenclature/","countries":["GB"],"proOnly":true,"ears":["ボタン耳・ローズ耳","Button or rose ears"],"tail":["カワウソのような尾","Otter-like tail"],"hair":["巻き毛","Curly coat"]},{"name":["ノヴァ・スコシア・ダック・トーリング・レトリーバー","Nova Scotia Duck Tolling Retriever"],"flag":"🇨🇦","country":["カナダ","Canada"],"size":["中型","Medium"],"coat":["レッドからオレンジ、白斑を伴う","Red to orange, with possible white markings"],"trait":["水辺向きの被毛とふさふさの尾","Red to orange, with possible white markings coat and breed-specific features"],"history":["カナダに由来する犬種です。","A breed originating in Canada."],"fact":["水辺向きの被毛とふさふさの尾","Red to orange, with possible white markings coat and breed-specific features"],"work":["レトリーバー・フラッシング・ウォーター・ドッグ","Retrievers, flushing dogs, water dogs"],"source":"https://www.fci.be/en/nomenclature/","countries":["CA"],"proOnly":true,"ears":["立ち耳","Upright ears"],"tail":["飾り毛のある尾","Plumed tail"],"hair":["二重の被毛","Double coat"]},{"name":["コモンドール","Komondor"],"flag":"🇭🇺","country":["ハンガリー","Hungary"],"size":["大型","Large"],"coat":["白","White"],"trait":["縄状に束になる長い被毛","White coat and breed-specific features"],"history":["ハンガリーに由来する犬種です。","A breed originating in Hungary."],"fact":["縄状に束になる長い被毛","White coat and breed-specific features"],"work":["牧羊・牧畜犬","Sheepdogs and Cattle Dogs"],"source":"https://www.fci.be/en/nomenclature/","countries":["HU"],"proOnly":true,"ears":["垂れ耳","Drop ears"],"tail":["飾り毛のある尾","Plumed tail"],"hair":["長く流れる被毛","Long flowing coat"]},{"name":["フィニッシュ・スピッツ","Finnish Spitz"],"flag":"🇫🇮","country":["フィンランド","Finland"],"size":["中型","Medium"],"coat":["レッドからゴールデンレッド","Red to golden-red"],"trait":["立ち耳と巻き尾","Red to golden-red coat and breed-specific features"],"history":["フィンランドに由来する犬種です。","A breed originating in Finland."],"fact":["立ち耳と巻き尾","Red to golden-red coat and breed-specific features"],"work":["スピッツ・原始的な犬","Spitz and primitive types"],"source":"https://www.fci.be/en/nomenclature/","countries":["FI"],"proOnly":true,"ears":["立ち耳","Upright ears"],"tail":["巻き尾","Curled tail"],"hair":["二重の被毛","Double coat"]},{"name":["ノルウェジアン・エルクハウンド","Norwegian Elkhound"],"flag":"🇳🇴","country":["ノルウェー","Norway"],"size":["中型","Medium"],"coat":["グレー","Gray"],"trait":["立ち耳と厚い被毛","Gray coat and breed-specific features"],"history":["ノルウェーに由来する犬種です。","A breed originating in Norway."],"fact":["立ち耳と厚い被毛","Gray coat and breed-specific features"],"work":["スピッツ・原始的な犬","Spitz and primitive types"],"source":"https://www.fci.be/en/nomenclature/","countries":["NO"],"proOnly":true,"ears":["立ち耳","Upright ears"],"tail":["巻き尾","Curled tail"],"hair":["二重の被毛","Double coat"]},{"name":["グレーハウンド","Greyhound"],"flag":"🇬🇧","country":["英国","United Kingdom"],"size":["大型","Large"],"coat":["多彩","Many colors"],"trait":["深い胸と長い脚の細身の体","Many colors coat and breed-specific features"],"history":["英国に由来する犬種です。","A breed originating in United Kingdom."],"fact":["深い胸と長い脚の細身の体","Many colors coat and breed-specific features"],"work":["サイトハウンド","Sighthounds"],"source":"https://www.fci.be/en/nomenclature/","countries":["GB"],"proOnly":true,"ears":["ボタン耳・ローズ耳","Button or rose ears"],"tail":["長い尾","Long tail"],"hair":["短い被毛","Short coat"]},{"name":["アイリッシュ・ウルフハウンド","Irish Wolfhound"],"flag":"🇮🇪","country":["アイルランド","Ireland"],"size":["超大型","Giant"],"coat":["グレー・ブリンドル・レッド・ブラックなど","Gray, brindle, red, black and more"],"trait":["非常に大きく、粗い被毛","Gray, brindle, red, black and more coat and breed-specific features"],"history":["アイルランドに由来する犬種です。","A breed originating in Ireland."],"fact":["非常に大きく、粗い被毛","Gray, brindle, red, black and more coat and breed-specific features"],"work":["サイトハウンド","Sighthounds"],"source":"https://www.fci.be/en/nomenclature/","countries":["IE"],"proOnly":true,"ears":["立ち耳","Upright ears"],"tail":["長い尾","Long tail"],"hair":["粗いまたは滑らかな被毛","Rough or smooth coat"]},{"name":["スコティッシュ・ディアハウンド","Scottish Deerhound"],"flag":"🇬🇧","country":["英国（スコットランド）","United Kingdom (Scotland)"],"size":["大型","Large"],"coat":["ブルーグレー・ブリンドル・イエローなど","Blue-gray, brindle, yellow and more"],"trait":["粗い被毛と長い脚","Blue-gray, brindle, yellow and more coat and breed-specific features"],"history":["英国（スコットランド）に由来する犬種です。","A breed originating in United Kingdom (Scotland)."],"fact":["粗い被毛と長い脚","Blue-gray, brindle, yellow and more coat and breed-specific features"],"work":["サイトハウンド","Sighthounds"],"source":"https://www.fci.be/en/nomenclature/","countries":["GB"],"proOnly":true,"ears":["ボタン耳・ローズ耳","Button or rose ears"],"tail":["長い尾","Long tail"],"hair":["粗いまたは滑らかな被毛","Rough or smooth coat"]},{"name":["ボーダー・テリア","Border Terrier"],"flag":"🇬🇧","country":["英国","United Kingdom"],"size":["小型","Small"],"coat":["グリズル＆タン、ブルー＆タンなど","Grizzle and tan, blue and tan"],"trait":["粗い被毛と短い口先","Grizzle and tan, blue and tan coat and breed-specific features"],"history":["英国に由来する犬種です。","A breed originating in United Kingdom."],"fact":["粗い被毛と短い口先","Grizzle and tan, blue and tan coat and breed-specific features"],"work":["テリア","Terriers"],"source":"https://www.fci.be/en/nomenclature/","countries":["GB"],"proOnly":true,"ears":["先端が折れる耳もある","Tips may fold"],"tail":["長い尾","Long tail"],"hair":["粗いまたは滑らかな被毛","Rough or smooth coat"]},{"name":["ケアーン・テリア","Cairn Terrier"],"flag":"🇬🇧","country":["英国（スコットランド）","United Kingdom (Scotland)"],"size":["小型","Small"],"coat":["クリーム・ウィートン・レッド・グレーなど","Cream, wheaten, red, gray and more"],"trait":["立ち耳と粗い二重毛","Cream, wheaten, red, gray and more coat and breed-specific features"],"history":["英国（スコットランド）に由来する犬種です。","A breed originating in United Kingdom (Scotland)."],"fact":["立ち耳と粗い二重毛","Cream, wheaten, red, gray and more coat and breed-specific features"],"work":["テリア","Terriers"],"source":"https://www.fci.be/en/nomenclature/","countries":["GB"],"proOnly":true,"ears":["立ち耳","Upright ears"],"tail":["長い尾","Long tail"],"hair":["粗いまたは滑らかな被毛","Rough or smooth coat"]},{"name":["ノーリッチ・テリア","Norwich Terrier"],"flag":"🇬🇧","country":["英国","United Kingdom"],"size":["小型","Small"],"coat":["レッド・ウィートン・ブラック＆タンなど","Red, wheaten, black and tan"],"trait":["小さな立ち耳と粗い被毛","Red, wheaten, black and tan coat and breed-specific features"],"history":["英国に由来する犬種です。","A breed originating in United Kingdom."],"fact":["小さな立ち耳と粗い被毛","Red, wheaten, black and tan coat and breed-specific features"],"work":["テリア","Terriers"],"source":"https://www.fci.be/en/nomenclature/","countries":["GB"],"proOnly":true,"ears":["立ち耳","Upright ears"],"tail":["短い尾","Short tail"],"hair":["粗いまたは滑らかな被毛","Rough or smooth coat"]},{"name":["ノーフォーク・テリア","Norfolk Terrier"],"flag":"🇬🇧","country":["英国","United Kingdom"],"size":["小型","Small"],"coat":["レッド・ウィートン・ブラック＆タンなど","Red, wheaten, black and tan"],"trait":["小さな折れ耳と粗い被毛","Red, wheaten, black and tan coat and breed-specific features"],"history":["英国に由来する犬種です。","A breed originating in United Kingdom."],"fact":["小さな折れ耳と粗い被毛","Red, wheaten, black and tan coat and breed-specific features"],"work":["テリア","Terriers"],"source":"https://www.fci.be/en/nomenclature/","countries":["GB"],"proOnly":true,"ears":["先端が折れる耳もある","Tips may fold"],"tail":["短い尾","Short tail"],"hair":["粗いまたは滑らかな被毛","Rough or smooth coat"]},{"name":["エアデール・テリア","Airedale Terrier"],"flag":"🇬🇧","country":["英国","United Kingdom"],"size":["大型","Large"],"coat":["ブラック＆タン、グリズル＆タン","Black and tan, grizzle and tan"],"trait":["長い頭部と粗い被毛","Black and tan, grizzle and tan coat and breed-specific features"],"history":["英国に由来する犬種です。","A breed originating in United Kingdom."],"fact":["長い頭部と粗い被毛","Black and tan, grizzle and tan coat and breed-specific features"],"work":["テリア","Terriers"],"source":"https://www.fci.be/en/nomenclature/","countries":["GB"],"proOnly":true,"ears":["立ち耳","Upright ears"],"tail":["長い尾","Long tail"],"hair":["粗いまたは滑らかな被毛","Rough or smooth coat"]},{"name":["ウェルシュ・テリア","Welsh Terrier"],"flag":"🇬🇧","country":["英国","United Kingdom"],"size":["中型","Medium"],"coat":["ブラック＆タンまたはグリズル＆タン","Black and tan or grizzle and tan"],"trait":["長方形の体と粗い被毛","Black and tan or grizzle and tan coat and breed-specific features"],"history":["英国に由来する犬種です。","A breed originating in United Kingdom."],"fact":["長方形の体と粗い被毛","Black and tan or grizzle and tan coat and breed-specific features"],"work":["テリア","Terriers"],"source":"https://www.fci.be/en/nomenclature/","countries":["GB"],"proOnly":true,"ears":["立ち耳","Upright ears"],"tail":["長い尾","Long tail"],"hair":["粗いまたは滑らかな被毛","Rough or smooth coat"]},{"name":["ケリー・ブルー・テリア","Kerry Blue Terrier"],"flag":"🇮🇪","country":["アイルランド","Ireland"],"size":["中型","Medium"],"coat":["ブルーの濃淡","Shades of blue"],"trait":["柔らかい波状の被毛と口ひげ","Shades of blue coat and breed-specific features"],"history":["アイルランドに由来する犬種です。","A breed originating in Ireland."],"fact":["柔らかい波状の被毛と口ひげ","Shades of blue coat and breed-specific features"],"work":["テリア","Terriers"],"source":"https://www.fci.be/en/nomenclature/","countries":["IE"],"proOnly":true,"ears":["先端が折れる耳もある","Tips may fold"],"tail":["長い尾","Long tail"],"hair":["巻き毛","Curly coat"]},{"name":["アイリッシュ・ソフトコーテッド・ウィートン・テリア","Soft Coated Wheaten Terrier"],"flag":"🇮🇪","country":["アイルランド","Ireland"],"size":["中型","Medium"],"coat":["ウィートン","Wheaten"],"trait":["柔らかな波状のウィートン色の被毛","Wheaten coat and breed-specific features"],"history":["アイルランドに由来する犬種です。","A breed originating in Ireland."],"fact":["柔らかな波状のウィートン色の被毛","Wheaten coat and breed-specific features"],"work":["テリア","Terriers"],"source":"https://www.fci.be/en/nomenclature/","countries":["IE"],"proOnly":true,"ears":["先端が折れる耳もある","Tips may fold"],"tail":["長い尾","Long tail"],"hair":["巻き毛","Curly coat"]},{"name":["スタンダード・シュナウザー","Standard Schnauzer"],"flag":"🇩🇪","country":["ドイツ","Germany"],"size":["中型","Medium"],"coat":["ペッパー＆ソルトまたはブラック","Pepper and salt or black"],"trait":["眉毛と口ひげ、粗い被毛","Pepper and salt or black coat and breed-specific features"],"history":["ドイツに由来する犬種です。","A breed originating in Germany."],"fact":["眉毛と口ひげ、粗い被毛","Pepper and salt or black coat and breed-specific features"],"work":["ピンシャー・シュナウザー・モロッサーなど","Pinscher, Schnauzer, Molossoid breeds"],"source":"https://www.fci.be/en/nomenclature/","countries":["DE"],"proOnly":true,"ears":["立ち耳","Upright ears"],"tail":["短い尾","Short tail"],"hair":["粗いまたは滑らかな被毛","Rough or smooth coat"]},{"name":["ジャイアント・シュナウザー","Giant Schnauzer"],"flag":"🇩🇪","country":["ドイツ","Germany"],"size":["大型","Large"],"coat":["ペッパー＆ソルトまたはブラック","Pepper and salt or black"],"trait":["大きな体と眉毛・口ひげ","Pepper and salt or black coat and breed-specific features"],"history":["ドイツに由来する犬種です。","A breed originating in Germany."],"fact":["大きな体と眉毛・口ひげ","Pepper and salt or black coat and breed-specific features"],"work":["ピンシャー・シュナウザー・モロッサーなど","Pinscher, Schnauzer, Molossoid breeds"],"source":"https://www.fci.be/en/nomenclature/","countries":["DE"],"proOnly":true,"ears":["立ち耳","Upright ears"],"tail":["短い尾","Short tail"],"hair":["粗いまたは滑らかな被毛","Rough or smooth coat"]},{"name":["ポルトガル・ウォーター・ドッグ","Portuguese Water Dog"],"flag":"🇵🇹","country":["ポルトガル","Portugal"],"size":["中型","Medium"],"coat":["ブラック・ブラウン・白など","Black, brown, white and more"],"trait":["水辺向きの巻き毛と水かきのある足","Black, brown, white and more coat and breed-specific features"],"history":["ポルトガルに由来する犬種です。","A breed originating in Portugal."],"fact":["水辺向きの巻き毛と水かきのある足","Black, brown, white and more coat and breed-specific features"],"work":["レトリーバー・フラッシング・ウォーター・ドッグ","Retrievers, flushing dogs, water dogs"],"source":"https://www.fci.be/en/nomenclature/","countries":["PT"],"proOnly":true,"ears":["垂れ耳","Drop ears"],"tail":["長い尾","Long tail"],"hair":["巻き毛","Curly coat"]}]);
breedGroups.push(...[1, 1, 1, 1, 1, 1, 5, 2, 6, 6, 10, 6, 10, 10, 5, 9, 9, 9, 9, 9, 9, 2, 3, 3, 3, 2, 2, 2, 2, 2, 2, 2, 8, 7, 7, 7, 7, 7, 7, 8, 8, 8, 8, 1, 5, 5, 10, 10, 10, 3, 3, 3, 3, 3, 3, 3, 3, 2, 2, 8]);

// Distinctive visible features of the additional encyclopedia breeds.
[
  [
    "厚い二重毛",
    "Thick double coat"
  ],
  [
    "長い飾り毛",
    "Long feathering"
  ],
  [
    "細長い口先",
    "Long, slender muzzle"
  ],
  [
    "筋肉質な体",
    "Muscular build"
  ],
  [
    "筋肉質な体",
    "Muscular build"
  ],
  [
    "顔を覆う長い毛",
    "Long hair falls over the face"
  ],
  [
    "厚い二重毛",
    "Thick double coat"
  ],
  [
    "胸元のたてがみ",
    "Mane around the chest"
  ],
  [
    "長い垂れ耳",
    "Long pendant ears"
  ],
  [
    "しわのある顔",
    "Wrinkled face"
  ],
  [
    "深い胸と長い脚",
    "Deep chest and long legs"
  ],
  [
    "背中の毛が帯状に逆向きに生える",
    "A ridge of hair grows against the coat along the back"
  ],
  [
    "絹のような被毛",
    "Silky fur"
  ],
  [
    "深い胸と長い脚",
    "Deep chest and long legs"
  ],
  [
    "小さな立ち耳",
    "Small, erect ears"
  ],
  [
    "幅広い頭と短い鼻先",
    "Broad head and short muzzle"
  ],
  [
    "幅広い頭と短い鼻先",
    "Broad head and short muzzle"
  ],
  [
    "顔を覆う長い毛",
    "Long hair falls over the face"
  ],
  [
    "絹のような被毛",
    "Silky fur"
  ],
  [
    "綿のような柔らかい被毛",
    "Soft, cotton-like coat"
  ],
  [
    "綿のような柔らかい被毛",
    "Soft, cotton-like coat"
  ],
  [
    "幅広い頭と短い鼻先",
    "Broad head and short muzzle"
  ],
  [
    "卵形の頭",
    "Egg-shaped head"
  ],
  [
    "筋肉質な体",
    "Muscular build"
  ],
  [
    "筋肉質な体",
    "Muscular build"
  ],
  [
    "しわのある顔",
    "Wrinkled face"
  ],
  [
    "幅広い頭と短い鼻先",
    "Broad head and short muzzle"
  ],
  [
    "筋肉質な体",
    "Muscular build"
  ],
  [
    "筋肉質な体",
    "Muscular build"
  ],
  [
    "筋肉質な体",
    "Muscular build"
  ],
  [
    "胸元のたてがみ",
    "Mane around the chest"
  ],
  [
    "筋肉質な体",
    "Muscular build"
  ],
  [
    "長い垂れ耳",
    "Long pendant ears"
  ],
  [
    "長い飾り毛",
    "Long feathering"
  ],
  [
    "長い飾り毛",
    "Long feathering"
  ],
  [
    "深い胸と長い脚",
    "Deep chest and long legs"
  ],
  [
    "筋肉質な体",
    "Muscular build"
  ],
  [
    "長い垂れ耳",
    "Long pendant ears"
  ],
  [
    "深い胸と長い脚",
    "Deep chest and long legs"
  ],
  [
    "水をはじく被毛",
    "Water-resistant coat"
  ],
  [
    "絹のような被毛",
    "Silky fur"
  ],
  [
    "密な巻き毛",
    "Dense curls"
  ],
  [
    "ふさふさした尾",
    "Bushy tail"
  ],
  [
    "縄状の被毛",
    "Corded coat"
  ],
  [
    "小さな立ち耳",
    "Small, erect ears"
  ],
  [
    "厚い二重毛",
    "Thick double coat"
  ],
  [
    "深い胸と長い脚",
    "Deep chest and long legs"
  ],
  [
    "粗い被毛",
    "Harsh-textured coat"
  ],
  [
    "粗い被毛",
    "Harsh-textured coat"
  ],
  [
    "粗い被毛",
    "Harsh-textured coat"
  ],
  [
    "小さな立ち耳",
    "Small, erect ears"
  ],
  [
    "小さな立ち耳",
    "Small, erect ears"
  ],
  [
    "折れ耳",
    "Folded ears"
  ],
  [
    "眉毛と口ひげ",
    "Bushy eyebrows and beard"
  ],
  [
    "眉毛と口ひげ",
    "Bushy eyebrows and beard"
  ],
  [
    "眉毛と口ひげ",
    "Bushy eyebrows and beard"
  ],
  [
    "絹のような被毛",
    "Silky fur"
  ],
  [
    "眉毛と口ひげ",
    "Bushy eyebrows and beard"
  ],
  [
    "眉毛と口ひげ",
    "Bushy eyebrows and beard"
  ],
  [
    "水をはじく被毛",
    "Water-resistant coat"
  ]
].forEach((trait, index) => { window.BREEDS[40 + index].trait = trait; });
