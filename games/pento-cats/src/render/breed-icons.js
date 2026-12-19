/** Lightweight vector identification art; independent of puzzle masks and photo rewards. */
import { LOOKS, SPECIES } from '../../data/species.js';
import { drawSprite } from './art.js';
const byId = new Map(SPECIES.map(sp => [sp.id, sp]));
const sets = (s) => new Set(s.split(' '));
const round = sets('persian exotic_shorthair british_shorthair british_longhair scottish_fold highland_fold foldex chartreux manul cymric manx minuet selkirk_rex ragamuffin');
const wedge = sets('shamu siamese colorpoint_shorthair oriental_shorthair balinese javanese peterbald cornish_rex abyssinian singapura chausie savannah serval');
const longhair = sets('persian maine_coon norwegian_forest ragdoll ragamuffin siberian turkish_angora turkish_van balinese birman himalayan highland_fold british_longhair nebelung cymric somali neva_masquerade javanese chantilly_tiffany york_chocolate minuet skookum snow_leopard manul canada_lynx iberian_lynx karelian_bobtail kurilian_bobtail');
const shortlegs = sets('munchkin minuet kinkalow lambkin skookum bambino dwelf minskin');
const oversized = sets('oriental_shorthair sphynx peterbald donskoy cornish_rex devon_rex serval savannah ukrainian_levkoy');
const bob = sets('american_bobtail japanese_bobtail kurilian_bobtail karelian_bobtail mekong_bobtail pixie_bob highlander');
const noTail = sets('manx cymric');
const tuft = sets('maine_coon norwegian_forest caracal canada_lynx iberian_lynx');
const lynx = sets('canada_lynx iberian_lynx');
const curl = sets('american_curl kinkalow highlander dwelf');
const folded = sets('scottish_fold highland_fold foldex ukrainian_levkoy');
const blueEyes = sets('shamu siamese colorpoint_shorthair balinese javanese birman ragdoll himalayan neva_masquerade snowshoe mekong_bobtail ojos_azules thai');
const greenEyes = sets('russian_blue korat nebelung burmilla egyptian_mau havana_brown');
const copperEyes = sets('bombay british_shorthair british_longhair chartreux persian exotic_shorthair');
const custom = {
  mike:{pal:['#fff8ed','#fffdf7','#332b32','#e28c42']},
  shiromike:{pal:['#fffdf6','#fffdf7','#332b32','#e28c42']},
  kuro:{pal:['#34343d','#555563','#22212b','#df9eaa']},
  bombay:{pal:['#272630','#41414b','#15141b','#b68590']},
  hachiware:{pattern:'tuxedo'}, kuroshiro:{pattern:'bicolor',pal:['#34313b','#fffdf7','#24212a','#f4aab8']},
  kijishiro:{pal:['#aa8257','#fffdf7','#62452f','#f4b5a2'],pattern:'tabbywhite'},
  gurewhite:{pal:['#91a0b2','#fffdf7','#53637b','#f4b5a2'],pattern:'bicolor'},
  british_shorthair:{pal:['#8c9aae','#b9c4d1','#59647a','#e6b3b7']},
  havana_brown:{pal:['#83533e','#b98970','#4b2c25','#dca199'],pattern:'solid'},
  burmese:{pal:['#95705b','#ba9380','#664337','#e6a6a1'],pattern:'solid'},
};
Object.assign(custom, {
  korat:{pal:['#8998ac','#b7c4d5','#53677d','#e7adb9']},
  chartreux:{pal:['#75879c','#a8b7c7','#536478','#e7adb9']},
  shamu:{pal:['#f4e2c6','#fff5e5','#584036','#e5aaa6']},
  oriental_shorthair:{pattern:'solid',pal:['#80786e','#b7a89c','#504942','#e5aaa6']},
  singapura:{pattern:'ticked',pal:['#d6b99a','#f4dfc3','#795b44','#e5aaa6']},
  abyssinian:{pattern:'ticked',pal:['#c18149','#eac39a','#69442a','#e5aaa6']},
  somali:{pattern:'ticked',pal:['#b5753f','#ebc091','#684029','#e5aaa6']},
  snowshoe:{pattern:'point',whiteFeet:true,blaze:true}, birman:{whiteFeet:true}, ragdoll:{whiteFeet:true,blaze:true},
  himalayan:{head:'round',ear:'round'}, thai:{head:'round'}, tonkinese:{pal:['#c1a38c','#f2ddc5','#785d50','#e5aaa6']},
  khao_manee:{oddEyes:true}, turkish_van:{pattern:'van'}, turkish_angora:{oddEyes:true},
  japanese_bobtail:{pattern:'calico',pal:['#fff8ed','#fffdf7','#332b32','#e28c42']},
  mekong_bobtail:{pattern:'point',pal:['#f4e2c6','#fff5e5','#584036','#e5aaa6']},
  american_wirehair:{ear:'upright'}, german_rex:{ear:'upright'}, laperm:{ear:'upright'}, selkirk_rex:{ear:'round'}, lambkin:{ear:'upright'},
  tiger:{whiteCheeks:true}, toyger:{ear:'upright',whiteCheeks:true}, lion:{mane:true},
  leopard:{pal:['#d9ad64','#f8e0b2','#483124','#e6b7a6'],pattern:'rosette'},
  amur_leopard:{pal:['#d8b992','#fff0d4','#514238','#e6b7a6'],pattern:'rosette',ear:'round'},
  clouded_leopard:{pattern:'cloud'}, fishing_cat:{pattern:'spotted',pal:['#9c9a83','#d4cbbb','#4e4e42','#d6ac9f']},
  margay:{eye:'large'}, oncilla:{eye:'large'}, jaguarundi:{head:'wedge',ear:'round',pal:['#77726a','#a7a092','#494741','#d6ac9f']},
  iberian_lynx:{pattern:'spotted'}, canada_lynx:{pattern:'solid',pal:['#b2a997','#e4daca','#666059','#d6ac9f']},
  bornean_bay_cat:{pal:['#ae6244','#dca58a','#733c2a','#d6ac9f'],pattern:'solid'},
  european_wildcat:{ear:'upright',tail:'thick'}, african_wildcat:{ear:'upright',tail:'long'},
  gray_cat:{ear:'upright',pattern:'tabby'}, manul:{ear:'low',head:'round'},
  caracal:{pattern:'solid'},
});
export function iconProfile(id) {
  const sp = byId.get(id); if (!sp) return null;
  const base = LOOKS[sp.look]; const c = custom[id] || {};
  const pattern = c.pattern || (sp.trait === 'solid' && ['tabby','ticked','classic','point'].includes(base.pattern) ? 'solid' : base.pattern);
  return { id, pal:c.pal || base.pal, pattern,
    head:c.head || (round.has(id) ? 'round' : wedge.has(id) ? 'wedge' : 'normal'),
    ear:c.ear || (folded.has(id) ? 'fold' : curl.has(id) ? 'curl' : tuft.has(id) ? 'tuft' : oversized.has(id) ? 'big' : sp.trait === 'curly' ? 'upright' : base.ear),
    tail:c.tail || (noTail.has(id) ? 'none' : bob.has(id) || lynx.has(id) ? 'bob' : longhair.has(id) ? 'bushy' : base.tail),
    fluffy:id!=='exotic_shorthair' && (longhair.has(id) || sp.trait === 'fluffy'), curly:sp.trait === 'curly', hairless:sp.trait === 'hairless' && id !== 'lykoi',
    short:shortlegs.has(id), big:sp.big, mane:base.mane || c.mane || false, tear:base.tear || false,
    eye:blueEyes.has(id) ? '#4999c7' : greenEyes.has(id) ? '#7aab68' : copperEyes.has(id) ? '#d99446' : '#cba34b',
    oddEyes:c.oddEyes || false, largeEye:c.eye === 'large' || oversized.has(id), whiteFeet:c.whiteFeet || false, blaze:c.blaze || false, whiteCheeks:c.whiteCheeks || false,
    flat:['persian','exotic_shorthair','himalayan','minuet'].includes(id) };
}
const path=(d,f,s='',w=2)=>`<path d="${d}" fill="${f}"${s?` stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`:''}/>`;
const ellipse=(x,y,rx,ry,f,s='',w=2)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"${s?` stroke="${s}" stroke-width="${w}"`:''}/>`;
const line=(d,s,w=2)=>path(d,'none',s,w);
/** SVG generated from catalogue data. No network or new bitmap dependency. */
export function iconSVG(id, locked=false, pose=0) {
  const p=iconProfile(id); if(!p)return null;
  const [base,light,dark,accent]=locked?['#c5b9d1','#c5b9d1','#c5b9d1','#c5b9d1']:p.pal;
  const outline=locked?'#afa2bf':'#59444c';
  const wide=p.head==='round'||p.fluffy||p.mane, narrow=p.head==='wedge';
  const rx=wide?46:narrow?35:42, ry=wide?38:narrow?39:36;
  const cx=96,cy=65, left=cx-rx+5,right=cx+rx-5;
  const bodyW=p.short?43:p.big||p.fluffy?46:narrow?32:38;
  const bodyY=p.short?141:132;
  const face= p.fluffy ? `M${cx-rx} 48 Q${cx-rx-4} 34 80 31 Q96 22 112 31 Q${cx+rx+4} 34 ${cx+rx} 49 L${cx+rx+4} 66 L${cx+rx-1} 70 L${cx+rx+5} 84 L${cx+rx-7} 82 L${cx+rx-5} 93 Q96 112 ${cx-rx+5} 93 L${cx-rx+7} 82 L${cx-rx-5} 84 L${cx-rx+1} 70 L${cx-rx-4} 66 Z`
    :narrow?`M${left-6} 46 Q96 16 ${right+6} 46 Q${right+9} 70 116 91 Q96 110 76 91 Q${left-9} 70 ${left-6} 46 Z`
    :`M${cx-rx} 52 Q${cx-rx+1} 29 96 ${cy-ry} Q${cx+rx-1} 29 ${cx+rx} 52 Q${cx+rx+6} 92 96 ${cy+ry} Q${cx-rx-6} 92 ${cx-rx} 52 Z`;
  const body=`M${cx-bodyW} ${bodyY} Q${cx-bodyW+1} ${p.short?116:102} 76 ${p.short?105:94} Q96 ${p.short?98:85} 116 ${p.short?105:94} Q${cx+bodyW-1} ${p.short?116:102} ${cx+bodyW} ${bodyY} Q${cx+bodyW+4} 166 111 170 L81 170 Q${cx-bodyW-4} 166 ${cx-bodyW} ${bodyY}Z`;
  let a=`<svg xmlns="http://www.w3.org/2000/svg" width="192" height="184" viewBox="0 0 192 184"><defs><clipPath id="face"><path d="${face}"/></clipPath><clipPath id="body"><path d="${body}"/></clipPath></defs>`;
  a+=ellipse(96,172,65,6,locked?'#eee7f1':'#e9d9c6');
  // Tail silhouette: bushy, long, short, absent or lion tuft.
  if(p.tail!=='none'){
    const d=p.tail==='bob'?'M128 147 Q151 135 150 124':'M128 151 Q163 169 169 141 Q178 115 155 111';
    const tw=p.tail==='bushy'?21:p.tail==='thick'?15:p.tail==='thin'?6:p.tail==='bob'?13:11;
    a+=line(d,outline,tw+3)+line(d,base,tw);
    if(p.tail==='tuft')a+=ellipse(155,111,8,12,dark,outline,1.5);
    if(!locked&&p.tail!=='bob'&&['tabby','tiger','classic','rosette'].includes(p.pattern)) a+=line('M154 156l6 -6 M166 137l5 -1',dark,3);
    if(!locked&&['point','van'].includes(p.pattern))a+=ellipse(p.tail==='bob'?150:155,p.tail==='bob'?124:111,tw/2,tw/2,dark);
  }
  a+=path(body,base,outline,2.8);
  if(!locked){
    a+='<g clip-path="url(#body)">';
    if(p.pattern==='calico'||p.pattern==='tortie')a+=p.id==='shiromike'?path('M49 111 Q66 98 74 117L65 132 50 132Z',dark)+path('M128 137 Q151 139 145 156L128 159Z',accent):path('M47 103 Q80 92 84 117T57 154L40 160Z',dark)+path('M111 101 Q147 107 150 139T112 150Q102 132 111 101Z',accent);
    if(['tabby','tiger','classic','tabbywhite'].includes(p.pattern))a+=line('M56 113q13 3 17 12 M51 137q15 0 21 10 M136 113q-13 3 -17 12 M141 137q-15 0 -21 10',dark,p.pattern==='tiger'?7:4);
    if(['spotted','rosette','cloud'].includes(p.pattern))for(const [x,y] of [[65,113],[59,137],[75,151],[127,113],[135,137],[117,151]])a+=ellipse(x,y,p.pattern==='cloud'?9:5,6,p.pattern==='spotted'?dark:base,dark,p.pattern==='spotted'?0:3);
    if(p.pattern==='ticked')a+=line('M62 116l4 1m-9 13l4 1m70 -14l4 1m-3 13l4 1',dark,2);
    a+=ellipse(96,137,p.fluffy?26:20,34,light);
    if(p.pattern==='point'&&!p.whiteFeet)a+=ellipse(96,168,34,12,dark);
    a+='</g>';
    if(p.fluffy)a+=path('M69 100 L60 115 72 113 67 127 83 121 96 139 108 121 125 127 120 113 132 115 123 100Z',light);
    if(p.curly)for(const [x,y] of [[66,118],[126,118],[59,143],[135,143]])a+=line(`M${x-4} ${y}q4 -6 8 0q-3 5 -5 1`,dark,1.6);
    if(p.hairless)a+=line('M77 117q19 8 38 0 M82 125q14 6 28 0',dark,1.5);
  }
  const pawY=p.short?160:159;
  a+=ellipse(79,pawY,15,p.short?10:12,p.whiteFeet?light:p.pattern==='point'?dark:base,outline,2)+ellipse(113,pawY,15,p.short?10:12,p.whiteFeet?light:p.pattern==='point'?dark:base,outline,2);
  if(!locked)a+=line(`M75 ${pawY+4}v3m8 -3v3m26 -3v3m8 -3v3`,outline,1.2);
  const headStart=a.length;
  if(p.mane)a+=path('M96 12 Q123 11 143 28 L151 48 161 67 151 83 153 103 133 108 122 126 103 115 96 132 81 115 61 125 54 106 37 104 41 83 30 68 41 49 42 30Q66 12 96 12Z',dark,outline,2.5);
  // Ears rendered outside the face, in breed-specific silhouettes.
  function ear(x,flip){
    const sign=flip?-1:1; let d,inner;
    if(p.ear==='round'||p.ear==='low'){const yy=p.ear==='low'?53:34;d=`M0 20 Q-23 -8 -18 ${yy-55} Q-7 ${yy-57} 8 14Z`; inner='M-10 11Q-17 0 -9 -1Q-2 0 2 12Z';}
    else if(p.ear==='fold'){d='M-12 13Q-23 -4 -8 -5Q6 -6 14 10L5 17Z';inner='M-13 5Q0 1 7 9L1 12Z';}
    else if(p.ear==='curl'){d='M-13 20Q-24 -11 -11 -18Q-17 -1 7 8L14 19Z';inner='M-10 11Q-14 0 -9 0L5 11Z';}
    else {const tall=p.ear==='big'?39:p.ear==='tuft'?30:23; d=`M-16 22 Q-21 1 -16 -${tall} Q-11 -${tall+4} 17 15Z`;inner=`M-11 13L-13 -${tall-8}Q-7 -${tall-9} 8 13Z`;}
    let e=path(d,p.pattern==='point'?dark:base,outline,2.5); if(!locked)e+=path(inner,p.big?light:'#e5a8a9');
    if(p.ear==='tuft')e+=path('M-15 -25L-20 -42L-9 -27Z',locked?base:dark,outline,1);
    return `<g transform="translate(${x} ${p.ear==='low'?55:42}) scale(${sign} 1)">${e}</g>`;
  }
  a+=ear(left, false)+ear(right,true)+path(face,base,outline,2.8);
  if(!locked){
    a+='<g clip-path="url(#face)">';
    const pat=p.pattern;
    if(pat==='calico'||pat==='tortie')a+=p.id==='shiromike'?path('M43 25H78L81 49 52 55Z',accent)+path('M127 28H154V62L135 55Z',dark):path('M43 25H87Q105 39 89 61Q82 70 66 78L40 71Z',accent)+path('M108 24H154V79Q135 84 119 67Q105 53 108 24Z',dark);
    if(pat==='tuxedo'||pat==='bicolor'||pat==='tabbywhite'||p.blaze)a+=path('M96 39Q90 63 73 78Q63 93 96 105Q129 93 119 78Q102 63 96 39Z',light);
    if(pat==='van')a+=path('M41 29H88L76 57 52 65Z M107 29H150L138 65 114 56Z',dark);
    if(pat==='point')a+=ellipse(96,73,32,28,dark);
    if(['tabby','tiger','classic','tabbywhite'].includes(pat))a+=line('M77 34l6 14 13 -10 13 10 6 -14 M49 57l13 5 M48 71l13 3 M143 57l-13 5 M144 71l-13 3',dark,pat==='tiger'?5:3.5);
    if(['rosette','spotted','cloud'].includes(pat))for(const [x,y] of [[74,39],[96,35],[118,39],[60,53],[132,53],[56,80],[136,80]])a+=ellipse(x,y,pat==='cloud'?6:3.2,4,pat==='spotted'?dark:base,dark,pat==='spotted'?0:2.3);
    if(pat==='wolf')a+=path('M75 49 Q96 38 117 49 L121 76 Q96 96 71 76Z',light)+line('M68 43l6 7 M124 43l-6 7',dark,2);
    if(pat==='ticked')a+=line('M75 38l4 4m15 -6l3 5m16 -3l-3 4',dark,2.2);
    if(p.hairless)a+=line('M77 41q19 -8 38 0 M80 47q16 -6 32 0 M62 55l7 3 M130 55l-7 3',dark,1.4);
    if(p.curly)a+=line('M74 40q5 -6 10 0m7 -4q5 -6 10 0m7 4q5 -6 10 0',dark,1.8);
    if(p.whiteCheeks||p.big)a+=ellipse(74,83,15,12,light)+ellipse(118,83,15,12,light);
    a+='</g>';
    // Eyes and muzzle: high contrast, not a generic pixel face.
    const ex=narrow?15:18, ey=p.flat?64:62, ew=p.largeEye?10:8.8, eh=p.largeEye?11:9.7;
    for(const [i,x] of [[0,96-ex],[1,96+ex]]){
      a+=ellipse(x,ey,ew,eh,'#fffaf1',outline,1.4)+ellipse(x,ey,ew-2,eh-1.6,p.oddEyes&&i===1?'#cea04f':p.oddEyes?'#4999c7':p.eye)+ellipse(x,ey,3.5,6.1,'#27232c')+ellipse(x-2.2,ey-3.6,2,2.2,'#fff');
    }
    if(p.tear)a+=line(`M${96-ex+3} 70l5 15 M${96+ex-3} 70l-5 15`,dark,3.8);
    const my=p.flat?77:82;
    const muzzle=p.pattern==='point'&&!p.blaze?base:light;
    a+=ellipse(88,my,12,9,muzzle)+ellipse(104,my,12,9,muzzle);
    a+=path(`M90 ${my-5}Q96 ${my-8} 102 ${my-5}L96 ${my+1}Z`,p.big||p.pattern==='point'||p.pattern==='tuxedo'?'#58404a':'#bc7884',outline,0.8);
    a+=line(`M96 ${my+1}v4q-5 5 -10 0 M96 ${my+5}q5 5 10 0`,outline,1.5);
    if(!p.flat) a+=line('M77 82l-15 -4 M77 87l-16 2 M115 82l15 -4 M115 87l16 2',outline,1.1);
  }
  if (pose !== 0 && Number.isInteger(pose) && pose >= 1 && pose <= 9) {
    // All poses share the exact same breed face and coat profile. Construct
    // a new body for each pose instead of stretching the old pixel sprite.
    const head=a.slice(headStart);
    const defs=a.slice(0,a.indexOf('</defs>')+7);
    const standing=[1,3,4,6,7].includes(pose), resting=[2,5].includes(pose);
    const thick=p.fluffy||p.big, belly=thick?27:22;
    const paw=p.whiteFeet?light:p.pattern==='point'?dark:base;
    const layout={1:[62,76,.88,.88],2:[64,107,.86,.86],3:[62,70,.88,.88],4:[57,104,.85,.85],5:[62,119,.85,.85],6:[62,54,.82,.82],7:[57,102,.85,.85],8:[87,62,1,1],9:[87,76,.96,.96]}[pose];
    const [hx,hy,sx,sy]=layout;
    const tail=pose===5?'M139 142Q167 155 148 163Q120 173 100 159':pose===2?'M140 135Q172 151 158 160Q137 169 112 154':pose===6?'M139 103Q170 87 173 59':pose===4?'M136 102Q163 76 158 45':'M139 105Q169 114 172 86Q173 64 157 61';
    const tw=p.tail==='bushy'?18:p.tail==='thick'?13:p.tail==='thin'?6:11;
    let b=defs+ellipse(96,169,68,6,locked?'#eee7f1':'#e9d9c6');
    if(pose!==8&&pose!==9&&p.tail!=='none'){
      const d=p.tail==='bob'?'M141 112q15 -8 12 -20':tail;
      b+=line(d,outline,tw+3)+line(d,base,tw);
      if(p.pattern==='point'||p.tail==='tuft')b+=ellipse(p.tail==='bob'?153:pose===5?100:pose===2?112:pose===6?173:pose===4?158:157,p.tail==='bob'?92:pose===6?59:pose===4?45:pose===5?159:pose===2?154:61,tw/2,tw/2,dark);
    }
    if(standing){
      const y=pose===6?96:pose===4?123:pose===7?127:110;
      const rear=pose===6?123:pose===4?103:pose===7?116:112;
      const footY=pose===6?143:163;
      const legs=pose===3?[[65,y,47,footY],[87,y,100,footY],[125,rear,107,footY],[142,rear,153,footY]]:pose===6?[[67,y,35,119],[83,y,63,144],[125,rear,151,153],[140,rear,170,137]]:pose===4?[[56,y,19,162],[75,y,43,163],[124,rear,120,163],[140,rear,147,163]]:[[65,y,62,footY],[83,y,84,footY],[122,rear,124,footY],[140,rear,143,footY]];
      for(const [x,y1,fx,fy] of legs){const yy=p.short?fy-19:y1;b+=line(`M${x} ${yy}Q${x} ${fy-14} ${fx} ${fy}`,outline,23)+line(`M${x} ${yy}Q${x} ${fy-14} ${fx} ${fy}`,paw,19)+ellipse(fx,fy,12,6,paw,outline,1.5);}
      b+=ellipse(108,pose===4?117:pose===7?119:pose===6?98:108,48,belly,base,outline,2.8);
      b+=ellipse(99,pose===4?128:pose===7?130:pose===6?109:119,29,9,light);
    }else if(resting){
      b+=ellipse(108,pose===5?139:135,57,pose===5?24:31,base,outline,2.8)+ellipse(92,151,33,10,light);
      if(pose===2)b+=ellipse(64,158,14,7,paw,outline,2)+ellipse(87,158,14,7,paw,outline,2);
    }else{
      if(p.tail!=='none')b+=line('M120 149Q160 166 161 139Q166 119 147 115',outline,tw+3)+line('M120 149Q160 166 161 139Q166 119 147 115',base,tw);
      b+=path(body,base,outline,2.8)+ellipse(96,136,22,32,light);
      b+=ellipse(79,159,15,11,paw,outline,2)+ellipse(113,159,15,11,paw,outline,2);
    }
    // Coat markings follow the body, not just the face.
    const clipId='posecoat'; const cy2=standing?(pose===4?117:pose===7?119:pose===6?98:108):resting?(pose===5?139:135):132;
    const coat=standing?`<ellipse cx="108" cy="${cy2}" rx="48" ry="${belly}"/>`:resting?`<ellipse cx="108" cy="${cy2}" rx="57" ry="${pose===5?24:31}"/>`:`<path d="${body}"/>`;
    b+=`<defs><clipPath id="${clipId}">${coat}</clipPath></defs><g clip-path="url(#${clipId})">`;
    if(!locked){
      if(['calico','tortie','bicolor','tuxedo','tabbywhite','van'].includes(p.pattern))b+=path(`M55 ${cy2-30}Q91 ${cy2-33} 91 ${cy2-4}T71 ${cy2+13}L48 ${cy2+5}Z`,dark)+path(`M122 ${cy2-29}Q157 ${cy2-20} 150 ${cy2+4}T116 ${cy2+14}Z`,p.pattern==='calico'||p.pattern==='tortie'?accent:dark);
      if(['tabby','tiger','classic','tabbywhite','ticked'].includes(p.pattern))for(const x of [78,100,122,142])b+=line(`M${x} ${cy2-29}q-8 12 0 21`,dark,p.pattern==='tiger'?6:3.5);
      if(['spotted','rosette','cloud'].includes(p.pattern))for(const [x,y] of [[85,-12],[108,-18],[130,-9],[148,-16],[98,3],[120,8],[142,8]])b+=ellipse(x,cy2+y,5,4,p.pattern==='spotted'?dark:base,dark,2.5);
    }b+='</g>';
    b+=`<g transform="translate(${hx} ${hy}) scale(${sx} ${sy}) translate(-96 -65)">${head}</g>`;
    if(pose===8||pose===9){const d=pose===8?'M123 139Q148 112 143 69':'M121 138Q131 112 105 97';b+=line(d,outline,22)+line(d,paw,17);b+=ellipse(pose===8?143:105,pose===8?67:96,10,9,paw,outline,1.7);}
    if(pose===5&&!locked){ // Closed eyes on the sleeping face, aligned to the original eye positions.
      b+=`<g transform="translate(${hx} ${hy}) scale(${sx} ${sy}) translate(-96 -65)">`;
      for(const x of [78,114])b+=ellipse(x,62,11,12,p.pattern==='point'?dark:base)+line(`M${x-7} 63q7 6 14 0`,outline,2);b+='</g>';
    }
    return b+'</svg>';
  }
  return a+'</svg>';
}
// Bound decoded-image cache to the visible batches; never create 130 canvases at startup.
const cache=new Map();
const pendingDraw=new WeakMap();
export function drawBreedIcon(canvas,id,{locked=false,padding=4,fallback=null,pose=0}={}){
  const sp=byId.get(id); if(!sp){if(fallback)drawSprite(canvas,fallback,{locked,padding});return;}
  const token={}; pendingDraw.set(canvas,token);
  const key=`${id}:${locked}:${pose}`;
  let item=cache.get(key);
  if(item){cache.delete(key);cache.set(key,item);}else{
    const image=new Image();
    item={image,ready:new Promise((resolve,reject)=>{image.onload=()=>resolve(image);image.onerror=reject;})};
    cache.set(key,item);image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(iconSVG(id,locked,pose));
    if(cache.size>48)cache.delete(cache.keys().next().value);
  }
  item.ready.then(image=>{
    if(!canvas.isConnected||pendingDraw.get(canvas)!==token)return;
    const rect=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,3);
    const w=Math.max(20,rect.width||canvas.width),h=Math.max(20,rect.height||canvas.height);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    const ctx=canvas.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
    const scale=Math.max(1,Math.min(w-padding*2,(h-padding*2)*192/184));
    ctx.drawImage(image,(w-scale)/2,(h-scale*184/192)/2,scale,scale*184/192);
  }).catch(()=>{if(cache.get(key)===item)cache.delete(key);if(canvas.isConnected&&pendingDraw.get(canvas)===token)drawSprite(canvas,{image:sp.sprite,imagePalette:sp.spritePalette},{locked,padding});});
}
