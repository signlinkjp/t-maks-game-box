/* PENTO BIRDS — 国鳥（ナショナルバード）
 *
 * 日本の国鳥はキジ。1947年（昭和22年）3月22日、日本鳥学会の第81回例会で
 * 選ばれた（法律で定めたものではない）。世界の国鳥は、公式に定められた鳥と、
 * 法律上の定めはないが国の象徴として親しまれている鳥の両方を載せ、
 * official で区別する（出典：各国政府・日本鳥学会・Wikipedia「List of national birds」）。
 *
 * 鳥の名前と解説は既存の図鑑と同じく日本語と英語。UI の見出しは locales.js の
 * 12言語を使う。birdId はこのアプリの図鑑に同じ種が収録されている場合だけ入れる。
 * 国名は ja / en のみ（図鑑の鳥名と同じ扱い）。
 */
const NATIONAL_BIRDS = [
  {
    id: "japan", code: "JP", country: { ja: "日本", en: "Japan" },
    bird: { ja: "キジ", en: "Green pheasant" }, sci: "Phasianus versicolor",
    birdId: "pheasant_green", official: true,
    since: { ja: "1947年3月22日", en: "22 March 1947" },
    by: { ja: "日本鳥学会（第81回例会）", en: "Ornithological Society of Japan (81st regular meeting)" },
    reason: {
      ja: "1947年、日本鳥学会が集まって話し合い、多数決でキジを国鳥に選びました。日本固有の鳥で一年中人里近くにすむこと、オスの緑と赤の羽色が美しく飛び立つ姿が力強いこと、メスが巣のまわりが焼けても卵やヒナを守る強い母性愛をもつこと、古事記・日本書紀・万葉集や桃太郎など昔から文学や芸術に登場することが理由です。",
      en: "In 1947 the Ornithological Society of Japan discussed the choice and voted for the green pheasant. It is a resident bird found only in Japan and lives close to villages all year; the male's green and red plumage is striking and his take-off powerful; the female guards her eggs and chicks even when the field around the nest burns; and the bird appears in the Kojiki, the Nihon Shoki, the Manyoshu and the folktale Momotaro."
    },
    facts: [
      { ja: "国鳥は法律で決まったものではなく、鳥の専門家である日本鳥学会の選定。", en: "No law names it: the country's ornithologists chose it." },
      { ja: "メスの母性愛は「焼け野の雉子、夜の鶴」ということわざに残る。", en: "The female's devotion survives in the proverb 'a pheasant in a burnt field, a crane at night'." },
      { ja: "古くは「きぎす」と呼ばれ、桃太郎の家来としても知られる。", en: "Old Japanese called it kigisu; it is also Momotaro's companion." }
    ]
  },
  {
    id: "usa", code: "US", country: { ja: "アメリカ", en: "United States" },
    bird: { ja: "ハクトウワシ", en: "Bald eagle" }, sci: "Haliaeetus leucocephalus",
    birdId: "eagle_bald", official: true,
    since: { ja: "1782年6月20日", en: "20 June 1782" },
    by: { ja: "大陸会議（国の紋章グレートシール）", en: "the Continental Congress (Great Seal)" },
    reason: {
      ja: "1782年、独立したばかりのアメリカが国の紋章（グレートシール）に選びました。強さ・自由・長寿の象徴で、6年かけて獲物をとる力強い姿が新しい国にふさわしいとされました。",
      en: "In 1782 the young United States put the bald eagle on its Great Seal. A symbol of strength, freedom and long life, the eagle was thought to suit a new nation."
    },
    facts: [
      { ja: "ベンジャミン・フランクリンが七面鳥を褒めた手紙は実在するが、公式に提案した記録はない。", en: "Benjamin Franklin did write praising the turkey, but never formally proposed it." },
      { ja: "1970年代には絶滅が心配されたが、保護で数を回復した。", en: "It came close to extinction in the 1970s and recovered under protection." }
    ]
  },
  {
    id: "uk", code: "GB", country: { ja: "イギリス", en: "United Kingdom" },
    bird: { ja: "ヨーロッパコマドリ", en: "European robin" }, sci: "Erithacus rubecula",
    official: false,
    since: { ja: "2015年（国民投票）", en: "2015 (public vote)" },
    by: { ja: "国民投票", en: "a public vote" },
    reason: {
      ja: "イギリスには法律で定めた国鳥はありません。2015年に行われた国民投票でコマドリが1位になり、以来「国の鳥」として親しまれています。庭にやってくる人なつこい姿と、冬に鳴くオレンジ色の胸が愛されています。",
      en: "Britain has no national bird in law. In a 2015 public vote the robin came first, and it has been treated as the national bird ever since — loved for its tame ways in gardens and its orange breast singing through winter."
    },
    facts: [
      { ja: "クリスマスカードに描かれる鳥としてもなじみ深い。", en: "It is the bird of countless Christmas cards." }
    ]
  },
  {
    id: "france", code: "FR", country: { ja: "フランス", en: "France" },
    bird: { ja: "ガリアの雄鶏（ニワトリ）", en: "Gallic rooster" }, sci: "Gallus gallus domesticus",
    official: false,
    since: { ja: "中世から", en: "since the Middle Ages" },
    by: { ja: "紋章・慣習", en: "heraldry and tradition" },
    reason: {
      ja: "フランスを表す「ガリアの雄鶏」。ラテン語の gallus が「雄鶏」と「ガリア人」の両方を意味したことから、中世に国の象徴として広まりました。法律で定めた国鳥ではありませんが、硬貨やスポーツのユニフォームにも描かれます。",
      en: "The Gallic rooster stands for France. Latin gallus means both 'rooster' and 'Gaul', so the bird became a national emblem in the Middle Ages. It is not a national bird in law, yet it appears on coins and sports shirts."
    },
    facts: [
      { ja: "「雄鶏」はフランス語で coq、コック（料理人）とは別の語。", en: "In French the bird is coq — not the same word as cook." }
    ]
  },
  {
    id: "germany", code: "DE", country: { ja: "ドイツ", en: "Germany" },
    bird: { ja: "イヌワシ", en: "Golden eagle" }, sci: "Aquila chrysaetos",
    birdId: "eagle_golden", official: false,
    since: { ja: "中世から", en: "since the Middle Ages" },
    by: { ja: "連邦の紋章（ブンデスアードラー）", en: "the federal coat of arms (Bundesadler)" },
    reason: {
      ja: "ドイツの国章に描かれる鷲（ブンデスアードラー）のモデルとされるのがイヌワシです。中世の帝国以来の紋章で、力と監視の象徴。法律で「国鳥」を定めた条文はありません。",
      en: "The eagle of Germany's coat of arms, the Bundesadler, is modelled on the golden eagle — an emblem since the medieval empire, standing for strength and watchfulness. No law names a national bird."
    },
    facts: [
      { ja: "ドイツの1ユーロ硬貨にも鷲が描かれている。", en: "The German one-euro coin carries the eagle too." }
    ]
  },
  {
    id: "india", code: "IN", country: { ja: "インド", en: "India" },
    bird: { ja: "インドクジャク", en: "Indian peafowl" }, sci: "Pavo cristatus",
    birdId: "peacock_indian", official: true,
    since: { ja: "1963年", en: "1963" },
    by: { ja: "インド政府", en: "the Government of India" },
    reason: {
      ja: "1963年に国鳥に制定されました。インド固有の鳥で、優雅さ・喜び・雨季の訪れを象徴します。ヒンドゥー教の神話にも深く結びつき、寺院や絵画に古くから描かれてきました。",
      en: "Declared the national bird in 1963, the peafowl is native to India and stands for grace, joy and the coming of the monsoon. It is woven into Hindu myth and has been painted in temples for centuries."
    },
    facts: [
      { ja: "オスの飾り羽は150枚ほどで、年に一度生えかわる。", en: "A male's train has about 150 feathers and regrows each year." }
    ]
  },
  {
    id: "china", code: "CN", country: { ja: "中国", en: "China" },
    bird: { ja: "タンチョウ", en: "Red-crowned crane" }, sci: "Grus japonensis",
    birdId: "crane_redcrown", official: false,
    since: { ja: "2007年に提案", en: "proposed in 2007" },
    by: { ja: "国家林業局（国務院の承認待ち）", en: "the State Forestry Administration (awaiting State Council approval)" },
    reason: {
      ja: "2007年に国鳥として提案されましたが、まだ正式には決まっていません。長寿と吉祥の象徴として、絵画や刺繍、磁器に古くから描かれ、中国の美しい鳥の代表とされてきました。",
      en: "Proposed as the national bird in 2007, it has not been formally adopted. As a symbol of long life and good fortune it has been painted, embroidered and glazed on porcelain for centuries."
    },
    facts: [
      { ja: "日本ではタンチョウ、中国では丹頂鶴（ダンディンハー）と呼ばれる。", en: "It is tancho in Japan and danding he in China." }
    ]
  },
  {
    id: "southkorea", code: "KR", country: { ja: "韓国", en: "South Korea" },
    bird: { ja: "カササギ", en: "Korean magpie" }, sci: "Pica serica",
    birdId: "magpie_eurasian", official: false,
    since: { ja: "古くから", en: "long tradition" },
    by: { ja: "慣習（法律上の定めなし）", en: "tradition (no law)" },
    reason: {
      ja: "法律で定めた国鳥ではありませんが、古くから吉報を運ぶ鳥として親しまれ、韓国の「国鳥」として広く紹介されています。正月や節句の絵にも登場し、北朝鮮も同じカササギを国鳥としています。",
      en: "There is no law, but the magpie has long been loved as a bringer of good news and is widely called Korea's national bird. It appears in New Year paintings, and North Korea names the same bird."
    },
    facts: [
      { ja: "日本では九州（佐賀など）にもすむ、白と黒のカラス科の鳥。", en: "A black-and-white crow relative that also lives in Kyushu, Japan." }
    ]
  },
  {
    id: "philippines", code: "PH", country: { ja: "フィリピン", en: "Philippines" },
    bird: { ja: "フィリピンワシ", en: "Philippine eagle" }, sci: "Pithecophaga jefferyi",
    official: true,
    since: { ja: "1995年", en: "1995" },
    by: { ja: "フィリピン政府", en: "the Philippine government" },
    reason: {
      ja: "1995年に国鳥に制定されました。世界最大級のワシで、フィリピンの森だけにすむ固有種です。サルや小動物を捕らえることから「猿食いワシ」とも呼ばれ、絶滅が心配されています。",
      en: "Declared the national bird in 1995, it is one of the largest eagles and lives only in Philippine forests. A hunter of monkeys and small animals, it is also called the monkey-eating eagle and is endangered."
    },
    facts: [
      { ja: "翼を広げると2mを超え、森の一番高い木に巣を作る。", en: "Its wingspan tops 2 m and it nests in the tallest trees." }
    ]
  },
  {
    id: "indonesia", code: "ID", country: { ja: "インドネシア", en: "Indonesia" },
    bird: { ja: "ジャワクマタカ", en: "Javan hawk-eagle" }, sci: "Nisaetus bartelsi",
    official: true,
    since: { ja: "1993年", en: "1993" },
    by: { ja: "インドネシア政府", en: "the Indonesian government" },
    reason: {
      ja: "1993年に国鳥に制定されました。ジャワ島の森にすむ固有種で、神話の鳥ガルーダのモデルの一つとされます。頭の後ろの長い冠羽が特徴です。",
      en: "Named the national bird in 1993, it is endemic to the forests of Java and is one of the models for the mythical Garuda. Its long crest feathers are unmistakable."
    },
    facts: [
      { ja: "インドネシアの国章にはガルーダが描かれている。", en: "Indonesia's coat of arms shows the Garuda." }
    ]
  },
  {
    id: "thailand", code: "TH", country: { ja: "タイ", en: "Thailand" },
    bird: { ja: "ハナコシアカキジ", en: "Siamese fireback" }, sci: "Lophura diardi",
    official: true,
    since: { ja: "1985年", en: "1985" },
    by: { ja: "タイ政府", en: "the Thai government" },
    reason: {
      ja: "1985年に国鳥に制定されました。タイの森にすむ固有のキジで、オスの赤い顔と銀色に輝く背中が特徴。東南アジアの照葉樹林を代表する鳥です。",
      en: "Declared the national bird in 1985, this pheasant is native to Thailand. The male's red face and shining silver back make it a striking representative of Southeast Asian forests."
    },
    facts: [
      { ja: "英名の fireback は、背中が炎のように光って見えることから。", en: "Its English name 'fireback' comes from the glowing back." }
    ]
  },
  {
    id: "malaysia", code: "MY", country: { ja: "マレーシア", en: "Malaysia" },
    bird: { ja: "サイチョウ", en: "Rhinoceros hornbill" }, sci: "Buceros rhinoceros",
    official: true,
    since: { ja: "国鳥", en: "national bird" },
    by: { ja: "マレーシア政府", en: "the Malaysian government" },
    reason: {
      ja: "マレーシアの国鳥で、サラワク州では州の象徴でもあります。大きな嘴の上の角（カスク）が特徴で、先住民の信仰や祭りに深く結びついてきました。",
      en: "Malaysia's national bird and the emblem of Sarawak, it is recognised by the casque on its great bill and is deeply tied to indigenous belief and festivals."
    },
    facts: [
      { ja: "木の穴にこもるメスに、オスが隙間から餌を運ぶ。", en: "The male feeds the female through a slit while she stays in a tree hole." }
    ]
  },
  {
    id: "nepal", code: "NP", country: { ja: "ネパール", en: "Nepal" },
    bird: { ja: "ニジキジ", en: "Himalayan monal" }, sci: "Lophophorus impejanus",
    official: true,
    since: { ja: "国鳥", en: "national bird" },
    by: { ja: "ネパール政府", en: "the Nepali government" },
    reason: {
      ja: "ネパールの国鳥で、現地語では「ダンフェ」と呼ばれます。ヒマラヤの高山帯にすみ、オスは青・緑・銅色に輝く羽と、頭の長い冠羽をもちます。",
      en: "Nepal's national bird, called danphe, lives in the high Himalaya. The male shines in blue, green and copper with a long crest."
    },
    facts: [
      { ja: "ネパールの紙幣や切手にも描かれている。", en: "It appears on Nepali banknotes and stamps." }
    ]
  },
  {
    id: "bhutan", code: "BT", country: { ja: "ブータン", en: "Bhutan" },
    bird: { ja: "ワタリガラス", en: "Common raven" }, sci: "Corvus corax",
    birdId: "raven_common", official: true,
    since: { ja: "国鳥", en: "national bird" },
    by: { ja: "ブータン政府", en: "the Bhutanese government" },
    reason: {
      ja: "ブータンの国鳥で、守護神マハーカーラが姿を変えた鳥と信じられています。王の冠にはカラスの頭が飾られ、国の守りを象徴しています。",
      en: "Bhutan's national bird is believed to be the protector deity Mahakala in bird form. The royal crown carries a raven's head as a sign of protection."
    },
    facts: [
      { ja: "黒くて大きなカラスで、飛ぶ技が巧み。", en: "A big black raven and a master of flight." }
    ]
  },
  {
    id: "srilanka", code: "LK", country: { ja: "スリランカ", en: "Sri Lanka" },
    bird: { ja: "セイロンヤケイ", en: "Sri Lanka junglefowl" }, sci: "Gallus lafayettii",
    official: true,
    since: { ja: "国鳥", en: "national bird" },
    by: { ja: "スリランカ政府", en: "the Sri Lankan government" },
    reason: {
      ja: "スリランカだけにすむヤケイで、国鳥です。ニワトリの祖先にあたる仲間で、オスの赤い肉垂と黄金色の首が目立ちます。切手や紙幣にも描かれています。",
      en: "A junglefowl found only in Sri Lanka and the national bird. A relative of the domestic chicken, the male shows red wattles and a golden neck, and appears on stamps and notes."
    },
    facts: [
      { ja: "セイロンはスリランカの旧称。", en: "Ceylon is the country's former name." }
    ]
  },
  {
    id: "bangladesh", code: "BD", country: { ja: "バングラデシュ", en: "Bangladesh" },
    bird: { ja: "シキチョウ", en: "Oriental magpie-robin" }, sci: "Copsychus saularis",
    official: true,
    since: { ja: "国鳥", en: "national bird" },
    by: { ja: "バングラデシュ政府", en: "the Bangladeshi government" },
    reason: {
      ja: "「ドエル」の名で親しまれる国鳥。国歌の一節にも歌われ、美しい声でさえずることから「歌う鳥」として愛されています。人里近くの庭や畑でよく見られます。",
      en: "Known as the doyel, it is the national bird and is named in the national anthem. Loved as a singer, it lives in gardens and fields close to people."
    },
    facts: [
      { ja: "2018年にバングラデシュの切手の図案にもなった。", en: "It has appeared on Bangladeshi stamps." }
    ]
  },
  {
    id: "pakistan", code: "PK", country: { ja: "パキスタン", en: "Pakistan" },
    bird: { ja: "イワシャコ", en: "Chukar partridge" }, sci: "Alectoris chukar",
    official: true,
    since: { ja: "国鳥", en: "national bird" },
    by: { ja: "パキスタン政府", en: "the Pakistani government" },
    reason: {
      ja: "パキスタンの国鳥。岩の多い乾いた山地にすむウズラの仲間で、つがいの愛情が深いこと、警戒心が強いことがたたえられています。",
      en: "Pakistan's national bird is a partridge of dry rocky hills, praised for its devotion to its mate and its wariness."
    },
    facts: [
      { ja: "「チャコール」という鳴き声が名前の由来。", en: "Its name comes from its chuckar call." }
    ]
  },
  {
    id: "mongolia", code: "MN", country: { ja: "モンゴル", en: "Mongolia" },
    bird: { ja: "セーカーハヤブサ", en: "Saker falcon" }, sci: "Falco cherrug",
    official: true,
    since: { ja: "国鳥", en: "national bird" },
    by: { ja: "モンゴル政府", en: "the Mongolian government" },
    reason: {
      ja: "モンゴルの国鳥。草原と岩山にすむ大型のハヤブサで、何世紀も続く鷹狩りの伝統と深く結びつき、力と速さの象徴とされています。冬には獲物を求めて草原を広く移動します。",
      en: "Mongolia's national bird is a large falcon of steppe and crag, bound up with the falconry tradition and taken as a symbol of power and speed."
    },
    facts: [
      { ja: "時速200kmを超える速さで獲物に迫ることがある。", en: "It can stoop on prey at over 200 km/h." }
    ]
  },
  {
    id: "uae", code: "AE", country: { ja: "アラブ首長国連邦", en: "United Arab Emirates" },
    bird: { ja: "セーカーハヤブサ", en: "Saker falcon" }, sci: "Falco cherrug",
    official: true,
    since: { ja: "国鳥", en: "national bird" },
    by: { ja: "UAE 政府", en: "the UAE government" },
    reason: {
      ja: "砂漠の鷹狩り文化を象徴する国鳥。国章にも鷹が描かれ、世代をこえて受けつがれてきた狩りの技と、砂漠の暮らしを表しています。",
      en: "The national bird stands for the desert falconry culture; the emblem of the UAE shows a falcon, honouring a craft and a desert life passed down through generations."
    },
    facts: [
      { ja: "鷹匠の技術はユネスコの無形文化遺産にも登録されている。", en: "Falconry is on UNESCO's intangible heritage list." }
    ]
  },
  {
    id: "newzealand", code: "NZ", country: { ja: "ニュージーランド", en: "New Zealand" },
    bird: { ja: "キーウィ", en: "North Island brown kiwi" }, sci: "Apteryx mantelli",
    birdId: "kiwi_northisland", official: false,
    since: { ja: "20世紀はじめから", en: "since the early 20th century" },
    by: { ja: "国民の慣習（法律上の定めなし）", en: "national tradition (no law)" },
    reason: {
      ja: "法律で定めた国鳥ではありませんが、ニュージーランドの象徴であり、国民の愛称にもなっています。飛べない固有種で、夜の森で長い嘴を土にさし、ミミズや昆虫を探します。",
      en: "No law names it, but the kiwi is New Zealand's emblem and the nickname of its people. A flightless native, it probes the night forest floor for worms and insects."
    },
    facts: [
      { ja: "卵は体の大きさに比べて非常に大きく、体重の2割ほどにもなる。", en: "Its egg is huge for its size — about a fifth of the bird's weight." }
    ]
  },
  {
    id: "australia", code: "AU", country: { ja: "オーストラリア", en: "Australia" },
    bird: { ja: "エミュー", en: "Emu" }, sci: "Dromaius novaehollandiae",
    official: false,
    since: { ja: "1912年（国章）", en: "1912 (coat of arms)" },
    by: { ja: "国章（公式の国鳥の定めはなし）", en: "the coat of arms (no official national bird)" },
    reason: {
      ja: "オーストラリアは公式の国鳥を定めていませんが、国章にカンガルーと並んでエミューが描かれ、事実上の国の鳥とされています。前へしか進めない鳥として、国の歩みを象徴しています。",
      en: "Australia has never adopted an official national bird, yet the emu stands beside the kangaroo on the coat of arms and is accepted as one. A bird that cannot walk backwards, it stands for the nation moving forward."
    },
    facts: [
      { ja: "ダチョウに次いで世界で2番目に大きい鳥。", en: "The second-tallest bird after the ostrich." }
    ]
  },
  {
    id: "canada", code: "CA", country: { ja: "カナダ", en: "Canada" },
    bird: { ja: "ハイイロカケス", en: "Canada jay" }, sci: "Perisoreus canadensis",
    official: false,
    since: { ja: "2016年", en: "2016" },
    by: { ja: "王立カナダ地理学会（政府は非公認）", en: "Royal Canadian Geographical Society (not recognised by the government)" },
    reason: {
      ja: "2016年、王立カナダ地理学会が専門家の選考と国民投票で国鳥に選びました。政府は正式には認めていません。北の森に一年中すみ、人なつこく、冬にも巣作りを始めるたくましい鳥です。",
      en: "In 2016 the Royal Canadian Geographical Society chose the Canada jay through an expert panel and a public vote; the government does not recognise it. It lives in northern forest all year, tame and hardy, nesting even in winter."
    },
    facts: [
      { ja: "別名「ウィスキージャック」。", en: "Also called whisky jack." }
    ]
  },
  {
    id: "mexico", code: "MX", country: { ja: "メキシコ", en: "Mexico" },
    bird: { ja: "イヌワシ", en: "Golden eagle" }, sci: "Aquila chrysaetos",
    birdId: "eagle_golden", official: true,
    since: { ja: "国章", en: "the coat of arms" },
    by: { ja: "メキシコ政府", en: "the Mexican government" },
    reason: {
      ja: "国旗と国章に描かれる国鳥。アステカの伝説で、蛇をくわえたワシがサボテンにとまる土地に都を築いたとされ、その光景がいまも国の紋章になっています。",
      en: "The national bird of the flag and coat of arms. Aztec legend says the capital was founded where an eagle holding a snake landed on a cactus — the scene still on the emblem."
    },
    facts: [
      { ja: "国章のワシは蛇をくわえ、サボテンにとまっている。", en: "The eagle grips a snake on a cactus." }
    ]
  },
  {
    id: "chile", code: "CL", country: { ja: "チリ", en: "Chile" },
    bird: { ja: "アンデスコンドル", en: "Andean condor" }, sci: "Vultur gryphus",
    birdId: "condor_andean", official: true,
    since: { ja: "国章", en: "the coat of arms" },
    by: { ja: "チリ政府", en: "the Chilean government" },
    reason: {
      ja: "国章に描かれる国鳥。アンデス山脈にすむ世界最大級の猛禽で、翼を広げると3mを超えます。空高く輪を描いて飛ぶ姿が、国の自由の象徴とされます。",
      en: "The national bird of the coat of arms is one of the largest birds of prey, living in the Andes with a wingspan over 3 m. Circling high, it stands for freedom."
    },
    facts: [
      { ja: "ほとんど羽ばたかず、上昇気流に乗って飛ぶ。", en: "It rides thermals instead of flapping." }
    ]
  },
  {
    id: "peru", code: "PE", country: { ja: "ペルー", en: "Peru" },
    bird: { ja: "アンデスイワドリ", en: "Andean cock-of-the-rock" }, sci: "Rupicola peruvianus",
    official: true,
    since: { ja: "国鳥", en: "national bird" },
    by: { ja: "ペルー政府", en: "the Peruvian government" },
    reason: {
      ja: "ペルーの国鳥。アンデスの雲霧林にすみ、オスは鮮やかな赤橙色の羽と大きな冠羽をもちます。岩の多い場所に巣を作り、求愛のダンスを見せます。",
      en: "Peru's national bird lives in Andean cloud forest. The male is brilliant orange-red with a big crest, nests among rocks and performs a courtship dance."
    },
    facts: [
      { ja: "メスは地味な褐色で、巣は岩の窪みに作る。", en: "The female is dull brown and nests in rock hollows." }
    ]
  },
  {
    id: "guatemala", code: "GT", country: { ja: "グアテマラ", en: "Guatemala" },
    bird: { ja: "ケツァール", en: "Resplendent quetzal" }, sci: "Pharomachrus mocinno",
    birdId: "quetzal_resplendent", official: true,
    since: { ja: "国鳥", en: "national bird" },
    by: { ja: "グアテマラ政府", en: "the Guatemalan government" },
    reason: {
      ja: "グアテマラの国鳥で、通貨の名前にもなっています。マヤの神話では自由の象徴とされ、飼うと死ぬと信じられていました。オスの長い尾羽は1mに達します。",
      en: "Guatemala's national bird and the name of its currency. In Maya myth it stood for freedom and was said to die in captivity. A male's tail streamers reach a metre."
    },
    facts: [
      { ja: "緑に輝く羽は、角度によって色が変わる。", en: "Its green feathers shift colour with the angle of light." }
    ]
  },
  {
    id: "panama", code: "PA", country: { ja: "パナマ", en: "Panama" },
    bird: { ja: "オウギワシ", en: "Harpy eagle" }, sci: "Harpia harpyja",
    official: true,
    since: { ja: "国鳥", en: "national bird" },
    by: { ja: "パナマ政府", en: "the Panamanian government" },
    reason: {
      ja: "パナマの国鳥。世界でもっとも強いワシの一つで、熱帯雨林の高い樹冠にすみます。顔の羽が円盤状に広がり、遠くの音を聞き分けるのに役立ちます。",
      en: "Panama's national bird is among the strongest eagles, living in the rainforest canopy. Its facial disc helps it hear the faintest sounds."
    },
    facts: [
      { ja: "爪はクマの爪ほどもあるという。", en: "Its talons are said to be as big as a bear's claws." }
    ]
  },
  {
    id: "colombia", code: "CO", country: { ja: "コロンビア", en: "Colombia" },
    bird: { ja: "アンデスコンドル", en: "Andean condor" }, sci: "Vultur gryphus",
    birdId: "condor_andean", official: true,
    since: { ja: "国章", en: "the coat of arms" },
    by: { ja: "コロンビア政府", en: "the Colombian government" },
    reason: {
      ja: "国章に描かれる国鳥で、南米の空を象徴します。大きな翼でアンデスの谷を滑空し、死んだ動物を食べて森と草原を清めます。翼を広げると3mを超え、世界でも長く生きる鳥の一つです。",
      en: "Colombia's national bird of the coat of arms stands for South American skies, gliding over Andean valleys and clearing the land by feeding on carrion."
    },
    facts: [
      { ja: "世界で最も長く生きる鳥の一つで、50年以上生きる。", en: "One of the longest-lived birds, often over 50 years." }
    ]
  },
  {
    id: "southafrica", code: "ZA", country: { ja: "南アフリカ", en: "South Africa" },
    bird: { ja: "ハゴロモヅル", en: "Blue crane" }, sci: "Grus paradisea",
    official: true,
    since: { ja: "国鳥", en: "national bird" },
    by: { ja: "南アフリカ政府", en: "the South African government" },
    reason: {
      ja: "南アフリカの国鳥。南アフリカだけにすむツルで、青灰色の羽と長い風切り羽が特徴です。飾り羽がかつて王や戦士の冠に使われた歴史をもち、いまは保護活動の象徴になっています。",
      en: "South Africa's national bird is a crane found only there, blue-grey with long wing feathers once used in the headdresses of chiefs and warriors; today it stands for its own conservation."
    },
    facts: [
      { ja: "ツルの中で最も小さいグループに入る。", en: "It is among the smallest cranes." }
    ]
  },
  {
    id: "nigeria", code: "NG", country: { ja: "ナイジェリア", en: "Nigeria" },
    bird: { ja: "カンムリヅル", en: "Black crowned crane" }, sci: "Balearica pavonina",
    official: true,
    since: { ja: "国鳥", en: "national bird" },
    by: { ja: "ナイジェリア政府", en: "the Nigerian government" },
    reason: {
      ja: "ナイジェリアの国鳥。金色の冠羽をもつツルで、湿地や草原にすみます。国の湿地を守ることの大切さを伝えるシンボルになっています。",
      en: "Nigeria's national bird is the golden-crowned crane of wetlands and grassland, a symbol of the need to protect them."
    },
    facts: [
      { ja: "冠羽は細かい羽毛が放射状に集まったもの。", en: "Its crown is a burst of stiff golden feathers." }
    ]
  },
  {
    id: "sweden", code: "SE", country: { ja: "スウェーデン", en: "Sweden" },
    bird: { ja: "クロウタドリ", en: "Common blackbird" }, sci: "Turdus merula",
    birdId: "blackbird_common", official: false,
    since: { ja: "1962年（読者投票）", en: "1962 (reader poll)" },
    by: { ja: "新聞の読者投票", en: "a newspaper reader poll" },
    reason: {
      ja: "1962年に新聞の読者投票で「国の鳥」に選ばれました。法律上の指定はありません。オスの黒い体に黄色いくちばし、夕暮れに美しく鳴く声が愛されています。",
      en: "A newspaper reader poll made it Sweden's national bird in 1962; no law names it. People love the male's black body, yellow bill and song at dusk."
    },
    facts: [
      { ja: "スウェーデン語では koltrast（炭のクロウタドリ）。", en: "Swedish calls it koltrast, 'charcoal blackbird'." }
    ]
  },
  {
    id: "denmark", code: "DK", country: { ja: "デンマーク", en: "Denmark" },
    bird: { ja: "コブハクチョウ", en: "Mute swan" }, sci: "Cygnus olor",
    birdId: "swan_mute", official: true,
    since: { ja: "1984年", en: "1984" },
    by: { ja: "デンマーク政府", en: "the Danish government" },
    reason: {
      ja: "1984年に国鳥に制定されました。それ以前はヒバリが親しまれていました。白い大きな体と、額の黒いコブが特徴で、湖や入り江でよく見られます。",
      en: "Named the national bird in 1984, after the skylark had long been the favourite. Its white bulk and black bill-knob are familiar on lakes and inlets."
    },
    facts: [
      { ja: "アンデルセンの「みにくいアヒルの子」は白鳥の話。", en: "Andersen's ugly duckling grows into a swan." }
    ]
  },
  {
    id: "finland", code: "FI", country: { ja: "フィンランド", en: "Finland" },
    bird: { ja: "オオハクチョウ", en: "Whooper swan" }, sci: "Cygnus cygnus",
    birdId: "swan_whooper", official: false,
    since: { ja: "1981年", en: "1981" },
    by: { ja: "国民投票", en: "a public vote" },
    reason: {
      ja: "1981年に国の鳥に選ばれました。湖と森の国フィンランドを象徴し、春に「ホー」と鳴きながら渡ってくる姿が、長い冬の終わりを告げます。",
      en: "Chosen as Finland's national bird in 1981, it stands for a land of lakes and forests; its whooping spring arrival announces the end of the long winter."
    },
    facts: [
      { ja: "フィンランドの50マルッカ硬貨に描かれた。", en: "It appeared on the Finnish 50-markka coin." }
    ]
  },
  {
    id: "poland", code: "PL", country: { ja: "ポーランド", en: "Poland" },
    bird: { ja: "オジロワシ", en: "White-tailed eagle" }, sci: "Haliaeetus albicilla",
    official: true,
    since: { ja: "国鳥", en: "national bird" },
    by: { ja: "ポーランド政府", en: "the Polish government" },
    reason: {
      ja: "ポーランドの国鳥。湿地や湖の近くにすむ大きなワシで、白い尾と大きな嘴が特徴です。もう一羽の愛される鳥シュバシコウ（コウノトリ）は「幸運を運ぶ鳥」として、今も家の屋根に巣を作ります。",
      en: "Poland's national bird is a big eagle of wetlands and lakes with a white tail and heavy bill. The white stork, the other beloved bird, still nests on roofs as a bringer of luck."
    },
    facts: [
      { ja: "ポーランドはヨーロッパでも有数のオジロワシの生息地。", en: "Poland holds one of Europe's largest white-tailed eagle populations." }
    ]
  },
  {
    id: "netherlands", code: "NL", country: { ja: "オランダ", en: "Netherlands" },
    bird: { ja: "オグロシギ", en: "Black-tailed godwit" }, sci: "Limosa limosa",
    official: true,
    since: { ja: "国民投票", en: "a public vote" },
    by: { ja: "国民投票", en: "a public vote" },
    reason: {
      ja: "国民投票で選ばれたオランダの国鳥。長い脚とまっすぐな嘴で干潟を歩き、泥の中の虫を探す渡り鳥です。干潟や牧草地を守ることのシンボルになっています。",
      en: "Chosen by a public vote, the Netherlands' national bird wades the mudflats on long legs and a straight bill, probing for worms — a symbol for protecting wetland and meadow."
    },
    facts: [
      { ja: "オランダ語では grutto と呼ばれる。", en: "In Dutch it is the grutto." }
    ]
  },
  {
    id: "iceland", code: "IS", country: { ja: "アイスランド", en: "Iceland" },
    bird: { ja: "シロハヤブサ", en: "Gyrfalcon" }, sci: "Falco rusticolus",
    official: true,
    since: { ja: "国鳥", en: "national bird" },
    by: { ja: "アイスランド政府", en: "the Icelandic government" },
    reason: {
      ja: "アイスランドの国鳥。北極圏にすむ世界最大のハヤブサで、白から灰色まで羽色が変わります。かつて王や貴族の鷹狩りで最も珍重された鳥です。",
      en: "Iceland's national bird is the largest falcon, an Arctic hunter ranging from white to grey, once the most prized bird of kings' falconries."
    },
    facts: [
      { ja: "アイスランドの国章にも鷹が描かれている。", en: "A falcon also appears on Iceland's coat of arms." }
    ]
  },
  {
    id: "israel", code: "IL", country: { ja: "イスラエル", en: "Israel" },
    bird: { ja: "ヤツガシラ", en: "Eurasian hoopoe" }, sci: "Upupa epops",
    official: true,
    since: { ja: "2008年", en: "2008" },
    by: { ja: "建国60年記念の国民投票", en: "a public vote for the 60th anniversary" },
    reason: {
      ja: "2008年、建国60年を記念した国民投票で国鳥に選ばれました。頭の扇のような冠羽と、しま模様の羽が特徴。地面の虫を長いくちばしで探します。",
      en: "Chosen in a 2008 public vote marking the 60th anniversary of the state, the hoopoe is recognised by its fan-like crest and barred wings, probing the ground for insects."
    },
    facts: [
      { ja: "ひなの巣を清潔に保つため、特別な分泌物を使う。", en: "Chicks use a special secretion to keep the nest clean." }
    ]
  },
  {
    id: "egypt", code: "EG", country: { ja: "エジプト", en: "Egypt" },
    bird: { ja: "ソウゲンワシ", en: "Steppe eagle" }, sci: "Aquila nipalensis",
    official: true,
    since: { ja: "国章", en: "the coat of arms" },
    by: { ja: "エジプト政府", en: "the Egyptian government" },
    reason: {
      ja: "エジプトの国章「サラディンの鷲」のモデルとされる国鳥。草原や砂漠の上を渡りながら、バッタや小動物を捕らえます。サラディンの鷲は、アラブ諸国の紋章にも広く使われています。",
      en: "Egypt's national bird is taken as the model for the Eagle of Saladin on its emblem. It migrates over steppe and desert hunting grasshoppers and small animals."
    },
    facts: [
      { ja: "サラディンの鷲はアラブ諸国の紋章にも使われている。", en: "The Eagle of Saladin appears in several Arab emblems." }
    ]
  },
  {
    id: "estonia", code: "EE", country: { ja: "エストニア", en: "Estonia" },
    bird: { ja: "ツバメ", en: "Barn swallow" }, sci: "Hirundo rustica",
    birdId: "swallow_barn", official: true,
    since: { ja: "国鳥", en: "national bird" },
    by: { ja: "エストニア政府", en: "the Estonian government" },
    reason: {
      ja: "エストニアの国鳥。夏の訪れを告げる渡り鳥で、短いエストニアの夏を象徴します。人家の軒先に泥の巣を作り、空を低く飛んで虫を捕まえます。",
      en: "Estonia's national bird announces summer in a country with a short one. It builds a mud nest under eaves and skims low for insects."
    },
    facts: [
      { ja: "エストニアの民話では、ツバメを傷つけると家が焼けると言われる。", en: "Estonian folklore says harming a swallow burns the house." }
    ]
  },
  {
    id: "latvia", code: "LV", country: { ja: "ラトビア", en: "Latvia" },
    bird: { ja: "ハクセキレイ", en: "White wagtail" }, sci: "Motacilla alba",
    birdId: "wagtail_white", official: true,
    since: { ja: "国鳥", en: "national bird" },
    by: { ja: "ラトビア政府", en: "the Latvian government" },
    reason: {
      ja: "ラトビアの国鳥。白黒の細い体で尾を上下に振りながら歩く姿が親しまれ、民謡にも多く歌われます。畑や水辺、町の道ばたでも見られます。",
      en: "Latvia's national bird is loved for its slim black-and-white body and wagging tail, and is sung of in many folk songs. It walks fields, shores and town pavements."
    },
    facts: [
      { ja: "ラトビア語名は cielava。", en: "Its Latvian name is cielava." }
    ]
  },
  {
    id: "lithuania", code: "LT", country: { ja: "リトアニア", en: "Lithuania" },
    bird: { ja: "シュバシコウ", en: "White stork" }, sci: "Ciconia ciconia",
    birdId: "stork_white", official: true,
    since: { ja: "国鳥", en: "national bird" },
    by: { ja: "リトアニア政府", en: "the Lithuanian government" },
    reason: {
      ja: "リトアニアの国鳥。家の屋根や電柱に大きな巣を作るコウノトリは、幸運と家族の和の象徴です。春に戻ってくる姿が、村の春の訪れを告げます。",
      en: "Lithuania's national bird builds great nests on roofs and poles as a sign of luck and family peace; its spring return announces the season in every village."
    },
    facts: [
      { ja: "リトアニアはコウノトリの密度がヨーロッパで最も高い国の一つ。", en: "Lithuania has one of Europe's densest stork populations." }
    ]
  },
  {
    id: "belgium", code: "BE", country: { ja: "ベルギー", en: "Belgium" },
    bird: { ja: "チョウゲンボウ", en: "Common kestrel" }, sci: "Falco tinnunculus",
    birdId: "kestrel_common", official: true,
    since: { ja: "国鳥", en: "national bird" },
    by: { ja: "ベルギー政府", en: "the Belgian government" },
    reason: {
      ja: "ベルギーの国鳥。小さなハヤブサの仲間で、空に静止するようにホバリングして、地面のネズミや昆虫を探します。町のビルや教会の塔にも巣を作ります。",
      en: "Belgium's national bird is a small falcon that hovers in mid-air scanning for mice and insects, and nests on town buildings and church towers."
    },
    facts: [
      { ja: "風に向かって羽ばたき、その場にとどまる。", en: "It beats into the wind to hold its place in the sky." }
    ]
  },
  {
    id: "hungary", code: "HU", country: { ja: "ハンガリー", en: "Hungary" },
    bird: { ja: "セーカーハヤブサ", en: "Saker falcon" }, sci: "Falco cherrug",
    official: true,
    since: { ja: "国鳥", en: "national bird" },
    by: { ja: "ハンガリー政府", en: "the Hungarian government" },
    reason: {
      ja: "ハンガリーの国鳥。「トゥルル」の愛称で親しまれ、草原の暮らしと鷹狩りの伝統を象徴します。ハンガリーの民謡や伝説にもたびたび登場します。",
      en: "Hungary's national bird, nicknamed turul, stands for the steppe and the falconry tradition and appears in folk songs and legends."
    },
    facts: [
      { ja: "伝説の鳥トゥルルは、ハンガリー民族の始祖と結びつけられる。", en: "The mythical turul is linked to the origin of the Hungarian people." }
    ]
  }
];

/* ===== 日本の国鳥クイズ（8問） ===== */
const NAT_JP_QUESTIONS = [
  {
    q: { ja: "日本の国鳥は、次のどれでしょう？", en: "Which bird is Japan's national bird?" },
    opts: [{ ja: "キジ", en: "Green pheasant" }, { ja: "トキ", en: "Crested ibis" }, { ja: "タンチョウ", en: "Red-crowned crane" }, { ja: "ウグイス", en: "Japanese bush warbler" }],
    a: 0,
    exp: {
      ja: "答えはキジ。1947年（昭和22年）3月22日、日本鳥学会の第81回例会で選ばれました。トキやタンチョウは国の保護を受ける貴重な鳥ですが、国鳥はキジです。",
      en: "The green pheasant. It was chosen on 22 March 1947 at the 81st regular meeting of the Ornithological Society of Japan. The crested ibis and red-crowned crane are protected rarities, but the national bird is the pheasant."
    }
  },
  {
    q: { ja: "国鳥を選んだのは、どこでしょう？", en: "Who chose Japan's national bird?" },
    opts: [{ ja: "日本鳥学会", en: "the Ornithological Society of Japan" }, { ja: "国会", en: "the National Diet" }, { ja: "環境省", en: "the Ministry of the Environment" }, { ja: "宮内庁", en: "the Imperial Household Agency" }],
    a: 0,
    exp: {
      ja: "答えは日本鳥学会。法律や政令で決まったのではなく、鳥の専門家が集まって話し合い、多数決でキジを選びました。だからこそ、選んだ理由がくわしく残っています。",
      en: "The Ornithological Society of Japan. No law or cabinet order named the bird: the country's bird specialists met, debated and voted. That is why the reasons behind the choice are so well recorded."
    }
  },
  {
    q: { ja: "キジが国鳥に選ばれたのは、いつでしょう？", en: "When was the pheasant chosen?" },
    opts: [{ ja: "1947年（昭和22年）", en: "1947" }, { ja: "1900年（明治33年）", en: "1900" }, { ja: "1964年（昭和39年）", en: "1964" }, { ja: "2001年（平成13年）", en: "2001" }],
    a: 0,
    exp: {
      ja: "答えは1947年。終戦から2年後の3月22日でした。同じ年の5月に日本国憲法が施行されており、新しい国づくりの時期に、日本の鳥をあらためて選び直したことになります。",
      en: "1947, two years after the war ended, on 22 March. The new constitution took effect that May, so the country chose its bird while rebuilding itself."
    }
  },
  {
    q: { ja: "キジが選ばれた理由として、正しいものはどれ？", en: "Which is a real reason the pheasant was chosen?" },
    opts: [
      { ja: "日本固有の鳥で、一年中人里近くで見られる", en: "It is native to Japan and lives near villages all year" },
      { ja: "世界でいちばん速く飛ぶ鳥だから", en: "It is the fastest bird in the world" },
      { ja: "春だけ日本に渡ってくる鳥だから", en: "It visits Japan only in spring" },
      { ja: "海にもぐって魚をとる鳥だから", en: "It dives for fish in the sea" }
    ],
    a: 0,
    exp: {
      ja: "キジは本州・四国・九州にすむ日本固有の留鳥で、人里近くでも姿を見られます。ほかに、オスの美しい羽色と力強い飛び立ち、メスの強い母性愛、昔話や文学への登場も理由に挙げられました。",
      en: "The pheasant is a resident of Honshu, Shikoku and Kyushu, found only in Japan and often near villages. The male's beauty and powerful take-off, the female's devotion, and the bird's place in old stories and literature were also given as reasons."
    }
  },
  {
    q: { ja: "キジのメスの深い母性愛を表す、日本のことわざは？", en: "Which Japanese proverb describes the mother pheasant's devotion?" },
    opts: [
      { ja: "焼け野の雉子、夜の鶴", en: "A pheasant in a burnt field, a crane at night" },
      { ja: "猿も木から落ちる", en: "Even monkeys fall from trees" },
      { ja: "鶴の一声", en: "A single call from the crane" },
      { ja: "立つ鳥跡を濁さず", en: "A departing bird leaves no mess" }
    ],
    a: 0,
    exp: {
      ja: "「焼け野の雉子、夜の鶴」は、親が子を思う気持ちの深さのたとえ。巣のまわりの野が焼けても、メスは卵やヒナを守って離れないと伝えられます。キジは飛ぶより走るのが得意で、危険が迫ると垂直に飛び上がります。",
      en: "'A pheasant in a burnt field, a crane at night' describes a parent's love: even when the field around the nest burns, the hen is said to stay with her eggs and chicks. Pheasants run better than they fly, bursting almost straight up when danger comes."
    }
  },
  {
    q: { ja: "キジが家来として登場する、日本の昔話は？", en: "In which Japanese folktale does the pheasant appear as a companion?" },
    opts: [{ ja: "桃太郎", en: "Momotaro" }, { ja: "金太郎", en: "Kintaro" }, { ja: "浦島太郎", en: "Urashima Taro" }, { ja: "かぐや姫", en: "The Tale of the Bamboo Cutter" }],
    a: 0,
    exp: {
      ja: "答えは桃太郎。イヌとサル、そしてキジが家来になり、鬼ヶ島へ船で渡ります。空を飛べるキジは、鬼の様子を見に行く偵察の役目を任されます。",
      en: "Momotaro. A dog, a monkey and a pheasant join him, and they sail to Ogre Island. The pheasant, the one that can fly, is sent ahead to scout the ogres."
    }
  },
  {
    q: { ja: "キジの名前が出てくる、古い日本の書物は？", en: "Which old Japanese books already mention the pheasant?" },
    opts: [
      { ja: "古事記・日本書紀・万葉集", en: "the Kojiki, Nihon Shoki and Manyoshu" },
      { ja: "源氏物語だけ", en: "only The Tale of Genji" },
      { ja: "平家物語だけ", en: "only The Tale of the Heike" },
      { ja: "枕草子だけ", en: "only The Pillow Book" }
    ],
    a: 0,
    exp: {
      ja: "キジは古事記や日本書紀に名が出て、万葉集では6首に詠まれています。古い日本語では「きぎす」と呼ばれ、松尾芭蕉の句や「雉も鳴かずば撃たれまい」のようなことわざにも残っています。",
      en: "The pheasant appears in the Kojiki and Nihon Shoki and is sung in six poems of the Manyoshu. Old Japanese called it kigisu, and it survives in verse by Matsuo Basho and in proverbs."
    }
  },
  {
    q: { ja: "キジは、どんな鳥でしょう？", en: "What kind of bird is the pheasant?" },
    opts: [
      { ja: "日本固有の留鳥で、主に地上でくらす", en: "A resident native to Japan that mostly lives on the ground" },
      { ja: "冬だけ日本に来る渡り鳥", en: "A migrant that comes only in winter" },
      { ja: "海の上を飛び続ける海鳥", en: "A seabird that stays over the ocean" },
      { ja: "夜だけ活動する洞窟の鳥", en: "A cave bird active only at night" }
    ],
    a: 0,
    exp: {
      ja: "キジは本州・四国・九州に一年中すむ日本固有の鳥で、歩いて暮らし、危険を感じると短く垂直に飛び立ちます。オスは緑と赤の美しい羽、メスは茶色で目立たない羽をもちます。国鳥でありながら狩猟の対象でもある、世界でも珍しい鳥です。",
      en: "The pheasant lives all year in Honshu, Shikoku and Kyushu, mostly walking, bursting upward when startled. The male is green and red, the female a quiet brown. A national bird that is also a game bird is a rarity in the world."
    }
  }
];

/* ===== 世界の国鳥クイズ（12問） ===== */
const NAT_WORLD_QUESTIONS = [
  {
    q: { ja: "アメリカの国鳥は、次のどれでしょう？", en: "Which is the national bird of the United States?" },
    opts: [{ ja: "ハクトウワシ", en: "Bald eagle" }, { ja: "イヌワシ", en: "Golden eagle" }, { ja: "シチメンチョウ", en: "Wild turkey" }, { ja: "ワタリガラス", en: "Common raven" }],
    a: 0,
    exp: {
      ja: "答えはハクトウワシ。1782年、国の紋章（グレートシール）に選ばれました。強さ・自由・長寿の象徴です。七面鳥を推したというフランクリンの話は、手紙には残っていますが公式な提案ではありません。",
      en: "The bald eagle, chosen for the Great Seal in 1782 as a symbol of strength, freedom and long life. Franklin's letter praising the turkey is real, but he never formally proposed it."
    }
  },
  {
    q: { ja: "インドの国鳥は、次のどれでしょう？", en: "Which is the national bird of India?" },
    opts: [{ ja: "インドクジャク", en: "Indian peafowl" }, { ja: "インドサイ", en: "Indian rhinoceros" }, { ja: "セイロンヤケイ", en: "Sri Lanka junglefowl" }, { ja: "ハナコシアカキジ", en: "Siamese fireback" }],
    a: 0,
    exp: {
      ja: "答えはインドクジャク。1963年に国鳥に制定されました。優雅さ・喜び・雨季の訪れを象徴し、ヒンドゥー教の神話にも深く結びついています。インドでは保護され、輸出も禁じられています。",
      en: "The Indian peafowl, declared the national bird in 1963. It stands for grace, joy and the monsoon, is woven into Hindu myth, and is protected in India."
    }
  },
  {
    q: { ja: "ニュージーランドの国鳥は、次のどれでしょう？", en: "Which is the national bird of New Zealand?" },
    opts: [{ ja: "キーウィ", en: "Kiwi" }, { ja: "フクロウオウム", en: "Kakapo" }, { ja: "エミュー", en: "Emu" }, { ja: "コガタペンギン", en: "Little penguin" }],
    a: 0,
    exp: {
      ja: "答えはキーウィ。法律で定めた国鳥ではありませんが、国の象徴で、ニュージーランド人の愛称にもなっています。飛べない固有種で、夜の森で長い嘴を土にさして餌を探します。",
      en: "The kiwi. No law names it, but it is the country's emblem and the nickname of New Zealanders — a flightless native that probes the night forest floor for food."
    }
  },
  {
    q: { ja: "オーストラリアの国章に、カンガルーと並んで描かれている鳥は？", en: "Which bird stands beside the kangaroo on Australia's coat of arms?" },
    opts: [{ ja: "エミュー", en: "Emu" }, { ja: "ダチョウ", en: "Ostrich" }, { ja: "キーウィ", en: "Kiwi" }, { ja: "ワタリアホウドリ", en: "Wandering albatross" }],
    a: 0,
    exp: {
      ja: "答えはエミュー。オーストラリアは公式の国鳥を定めていませんが、1912年から国章にカンガルーとエミューが描かれ、事実上の国の鳥とされています。前へしか進めない鳥として、国の歩みを象徴します。",
      en: "The emu. Australia has no official national bird, but since 1912 the coat of arms has shown the kangaroo and emu, accepted as national symbols — a bird that cannot walk backwards, standing for a nation moving forward."
    }
  },
  {
    q: { ja: "フランスの国の象徴「ガリアの雄鶏」は、どの鳥でしょう？", en: "The 'Gallic rooster' of France is which bird?" },
    opts: [{ ja: "ニワトリ", en: "Chicken" }, { ja: "ハト", en: "Pigeon" }, { ja: "ツバメ", en: "Swallow" }, { ja: "カラス", en: "Crow" }],
    a: 0,
    exp: {
      ja: "答えはニワトリ（雄鶏）。ラテン語の gallus が「雄鶏」と「ガリア人」の両方を意味したことから、中世に国の象徴になりました。法律上の国鳥ではなく、硬貨やスポーツのユニフォームに描かれています。",
      en: "The rooster. Latin gallus means both 'rooster' and 'Gaul', so the bird became a national emblem in the Middle Ages. It is not a national bird in law, but it appears on coins and sports shirts."
    }
  },
  {
    q: { ja: "南アフリカの国鳥は、次のどれでしょう？", en: "Which is the national bird of South Africa?" },
    opts: [{ ja: "ハゴロモヅル", en: "Blue crane" }, { ja: "カンムリヅル", en: "Black crowned crane" }, { ja: "タンチョウ", en: "Red-crowned crane" }, { ja: "オオフラミンゴ", en: "Greater flamingo" }],
    a: 0,
    exp: {
      ja: "答えはハゴロモヅル。南アフリカだけにすむツルで、青灰色の羽と長い風切り羽をもちます。この羽がかつて王や戦士の冠に使われた歴史があり、いまは保護活動の象徴になっています。",
      en: "The blue crane, found only in South Africa, blue-grey with long wing feathers once worn in chiefs' headdresses. Today it stands for its own conservation."
    }
  },
  {
    q: { ja: "韓国の国鳥とされる鳥は、次のどれでしょう？", en: "Which bird is treated as Korea's national bird?" },
    opts: [{ ja: "カササギ", en: "Korean magpie" }, { ja: "スズメ", en: "House sparrow" }, { ja: "ハシブトガラス", en: "Large-billed crow" }, { ja: "キジ", en: "Green pheasant" }],
    a: 0,
    exp: {
      ja: "答えはカササギ。法律で定めた国鳥ではありませんが、吉報を運ぶ鳥として古くから親しまれ、韓国の「国鳥」として広く紹介されています。北朝鮮も同じカササギを国鳥としています。",
      en: "The Korean magpie. There is no law, but it has long been loved as a bringer of good news and is widely called the national bird. North Korea names the same bird."
    }
  },
  {
    q: { ja: "中国で国鳥として提案されている鳥は、次のどれでしょう？", en: "Which bird has been proposed as China's national bird?" },
    opts: [{ ja: "タンチョウ", en: "Red-crowned crane" }, { ja: "トキ", en: "Crested ibis" }, { ja: "キジ", en: "Green pheasant" }, { ja: "オシドリ", en: "Mandarin duck" }],
    a: 0,
    exp: {
      ja: "答えはタンチョウ。2007年に国務院へ提案されましたが、まだ正式には決まっていません。長寿と吉祥の象徴として、絵画や磁器に古くから描かれてきました。中国では「丹頂鶴」と呼ばれます。",
      en: "The red-crowned crane, proposed to the State Council in 2007 but not yet formally adopted. A symbol of long life and good fortune, it has long been painted and glazed on porcelain, and is called danding he in China."
    }
  },
  {
    q: { ja: "イスラエルの国鳥は、次のどれでしょう？", en: "Which is the national bird of Israel?" },
    opts: [{ ja: "ヤツガシラ", en: "Eurasian hoopoe" }, { ja: "ワタリガラス", en: "Common raven" }, { ja: "シロハヤブサ", en: "Gyrfalcon" }, { ja: "カワセミ", en: "Common kingfisher" }],
    a: 0,
    exp: {
      ja: "答えはヤツガシラ。2008年、建国60年を記念した国民投票で選ばれました。頭の扇のような冠羽が特徴で、長いくちばしで地面の虫を探します。",
      en: "The hoopoe, chosen in a 2008 public vote for the state's 60th anniversary. Its fan-like crest and long bill for probing the ground make it unmistakable."
    }
  },
  {
    q: { ja: "フィンランドの国鳥は、次のどれでしょう？", en: "Which is the national bird of Finland?" },
    opts: [{ ja: "オオハクチョウ", en: "Whooper swan" }, { ja: "コブハクチョウ", en: "Mute swan" }, { ja: "アオサギ", en: "Grey heron" }, { ja: "タンチョウ", en: "Red-crowned crane" }],
    a: 0,
    exp: {
      ja: "答えはオオハクチョウ。1981年に国の鳥に選ばれました。湖と森の国フィンランドを象徴し、春に「ホー」と鳴きながら渡ってくる姿が、長い冬の終わりを告げます。",
      en: "The whooper swan, chosen in 1981. It stands for a land of lakes and forests, and its whooping spring arrival announces the end of the long winter."
    }
  },
  {
    q: { ja: "この鳥が国鳥の国は、どこでしょう？", en: "This bird is the national bird of which country?" },
    art: "condor_andean",
    opts: [{ ja: "チリ", en: "Chile" }, { ja: "カナダ", en: "Canada" }, { ja: "タイ", en: "Thailand" }, { ja: "エジプト", en: "Egypt" }],
    a: 0,
    exp: {
      ja: "答えはチリ。アンデスコンドルはチリの国章に描かれる国鳥で、翼を広げると3mを超える世界最大級の猛禽です。コロンビアやボリビア、エクアドルでも国鳥とされています。",
      en: "Chile. The Andean condor is on Chile's coat of arms and is one of the largest birds of prey, with a wingspan over 3 m. It is also a national bird in Colombia, Bolivia and Ecuador."
    }
  },
  {
    q: { ja: "この鳥が国鳥の国は、どこでしょう？", en: "This bird is the national bird of which country?" },
    art: "quetzal_resplendent",
    opts: [{ ja: "グアテマラ", en: "Guatemala" }, { ja: "ペルー", en: "Peru" }, { ja: "インド", en: "India" }, { ja: "オーストラリア", en: "Australia" }],
    a: 0,
    exp: {
      ja: "答えはグアテマラ。ケツァールは国鳥であり、通貨の名前にもなっています。マヤの神話では自由の象徴とされ、飼うと死ぬと信じられていました。オスの長い尾羽は1mに達します。",
      en: "Guatemala. The quetzal is its national bird and the name of its currency. In Maya myth it stood for freedom and was said to die in captivity; a male's tail streamers reach a metre."
    }
  }
];
