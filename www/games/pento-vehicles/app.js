const $=s=>document.querySelector(s), main=$('main'), store='pento-vehicles-prototype-v1';let save={lang:'ja',size:'normal',hints:true,sound:true,bgm:true,vibration:true,reduceMotion:false,clears:{},boards:{},favorites:{},quizCorrect:0,quizPlayed:0,last:null,pro:false};try{let d=JSON.parse(localStorage.getItem(store));if(d&&typeof d==='object')save={...save,...d,clears:d.clears||{},boards:d.boards||{},favorites:d.favorites||{}};}catch{}if(typeof LANGUAGE_KEYS!=='undefined'&&!LANGUAGE_KEYS.includes(save.lang))save.lang='en';let page='home',trail=[],game=null,filter='all',listPage=0,quiz=null,zoom=1,expanded=false,drag=null,ctx;const tr=(a,b)=>save.lang==='ja'?a:((typeof LOCALES!=='undefined'&&LOCALES[save.lang]&&LOCALES[save.lang][b])||b), name=v=>tr(v.ja,v.en), levels=['EASY','NORMAL','HARD','EXPERT','MASTER'], cats={陸:'Road',鉄道:'Rail',空:'Air',海:'Sea',宇宙:'Space'}, cat=c=>c==='純ペントミノ'?tr(c,'Pure pentomino'):tr(c,cats[c]);function persist(){try{localStorage.setItem(store,JSON.stringify(save));}catch{}}
const cache=new Map();function stage(v,l){let id=v.id+'-'+l;if(!cache.has(id))cache.set(id,v.pure?makePureStage(v):makeStage(v,l));return cache.get(id);}
function art(v){if(v.photoFinalIndex>=0){let x=v.photoFinalIndex%10%5,y=Math.floor(v.photoFinalIndex%10/5),sheet=Math.floor(v.photoFinalIndex/10)+1;return `<span class="vehicle-photo sheet-photo sheet-final sheet-final-${sheet}" role="img" aria-label="${name(v)}" style="background-position:${x*25}% ${y*100}%"></span>`;}if(v.photoNineIndex>=0){let x=v.photoNineIndex%3,y=Math.floor(v.photoNineIndex/3);return `<span class="vehicle-photo sheet-photo sheet-nine" role="img" aria-label="${name(v)}" style="background-position:${x*50}% ${y*50}%"></span>`;}if(v.photoSheetIndex>=0){let x=v.photoSheetIndex%4,y=Math.floor(v.photoSheetIndex/4);return `<span class="vehicle-photo sheet-photo" role="img" aria-label="${name(v)}" style="background-position:${x*100/3}% ${y*25}%"></span>`;}return `<img class="vehicle-photo" src="${window.PHOTO_DATA?.[v.id]||'assets/photos/'+v.id+'.webp'}" alt="${name(v)}" loading="lazy">`;}
// Use the exact generated puzzle mask, including connecting cells, for all puzzle previews.
const HARD_INDEX=2;
/* Free/PRO boundary — the rules live in progression.js so node test.cjs can
   check them without a browser. Levels: 0-1 Beginner, 2-3 Intermediate, 4 Advanced. */
function proOn(){return save.pro===true||PentoPro.state.owned===true;}
function tierName(t){return [tr('初級','Beginner'),tr('中級','Intermediate'),tr('上級','Advanced')][t]||'';}
function beginnerCount(v){return (save.clears[v.id+'-0']?1:0)+(save.clears[v.id+'-1']?1:0);}
function beginnerOpen(v){return typeof beginnerCleared==='function'?beginnerCleared(save.clears,v.id):beginnerCount(v)===2;}
function levelOpen(v,l){return typeof levelUnlocked==='function'?levelUnlocked(save.clears,v.id,l,proOn()):l<2;}
function collected(v){return proOn()||save.clears[v.id+'-'+HARD_INDEX]===true;}
function collectedTotal(){return VEHICLES.filter(collected).length;}
function puzzleArt(v,l=0,locked=false){let s=stage(v,l);return `<svg class="puzzle-art ${locked?'locked-art':''}" viewBox="-.25 -.25 ${s.w+.5} ${s.h+.5}" role="img" aria-label="${locked?tr('未獲得','Locked'):name(v)+' '+tr('パズル完成図','Puzzle preview')}" xmlns="http://www.w3.org/2000/svg">${[...s.mask].map(([k,ink])=>{let [x,y]=xy(k);return `<rect x="${x}" y="${y}" width="1" height="1" fill="${locked?'#263b48':COLORS[ink]}" ${locked?'':'stroke="#ffffff55" stroke-width=".045"'}/>`;}).join('')}</svg>`;}
function guideColor(ink){let c=COLORS[ink];let a=[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*.28+255*.72));return '#'+a.map(n=>n.toString(16).padStart(2,'0')).join('');}
function isReferencePlacement(s,p,i){let q=p[i],ref=s.parts[i];if(!q?.at)return false;let actual=q.cells.map(([x,y])=>K(x+q.at[0],y+q.at[1])).sort();let target=ref.cells.map(([x,y])=>K(x+ref.at[0],y+ref.at[1])).sort();return actual.length===target.length&&actual.every((k,n)=>k===target[n]);}
function zoomPhoto(){let v=chosen;if(!v)return;let overlay=document.createElement('div');overlay.className='photo-overlay';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-label',name(v));overlay.innerHTML=`<button aria-label="${tr('閉じる','Close')}">×</button>${art(v)}<strong>${name(v)}</strong>`;overlay.onclick=()=>overlay.remove();document.body.append(overlay);}
function favorite(){save.favorites[chosen.id]=!save.favorites[chosen.id];persist();render();}
const HOME_WORK=new Set('deliveryvan garbage scooter cargobike bicycle bike ambulance schoolbus camper wheelchair sweeper'.split(' '));
const CONSTRUCTION_WORK=new Set('excavator bulldozer dumptruck mixer crane forklift roller snowplow tow paver pumptruck tractor combine farmtruck baggagecart'.split(' '));
function townZone(v){if(v.category==='鉄道')return 'rail';if(v.category==='空')return 'airport';if(v.category==='海')return 'harbor';if(v.category==='宇宙')return 'space';return CONSTRUCTION_WORK.has(v.id)?'works':HOME_WORK.has(v.id)?'homes':'city';}
function townMode(v){if(['fire','ambulance','police','ladderfire'].includes(v.id))return 'emergency';if(['bus','schoolbus','articulatedbus','doubledecker','trolleybus'].includes(v.id))return 'bus';if(v.id==='rocket'||v.id==='booster'||v.id==='marsascent')return 'launch';if(v.id==='heli'||v.id==='rescueheli'||v.id==='cargoheli')return 'hover';if(v.category==='空')return 'fly';if(v.category==='鉄道')return 'rail';if(v.category==='海')return 'sail';if(townZone(v)==='works')return 'build';return 'drive';}
function townJob(v){const specific={fire:['消防署から出動','Responds from the fire station'],ambulance:['病院へ急行','Heads to the hospital'],police:['交差点を巡回','Patrols the crossing'],bus:['停留所で乗客を運ぶ','Stops to carry passengers'],schoolbus:['学校へ送迎','Takes pupils to school'],deliveryvan:['街に荷物を配達','Delivers parcels'],garbage:['住宅街を清掃','Collects neighborhood waste'],excavator:['地面を掘る','Digs the worksite'],bulldozer:['道路を整地','Levels the road'],crane:['建材を持ち上げる','Lifts building materials'],rocket:['発射台から離陸','Launches from the pad'],plane:['滑走路から離陸','Takes off from the runway'],heli:['空中から街を見守る','Surveys the city from above'],train:['駅から発車','Departs the station'],ship:['港へ貨物を運ぶ','Brings cargo to port']};return tr(...(specific[v.id]||({drive:['街の道路を走る','Drives through town'],bus:['停留所に停車','Stops at the bus stop'],emergency:['緊急出動','Responds to an emergency'],build:['街をつくる','Builds the town'],rail:['駅と街をつなぐ','Links towns by rail'],sail:['港を出入り','Visits the harbor'],fly:['空港を離着陸','Takes off and lands'],hover:['空中を移動','Hovers over the city'],launch:['宇宙へ出発','Launches into space']}[townMode(v)])));}
function pieceArt(c){let w=Math.max(...c.map(x=>x[0]))+1,h=Math.max(...c.map(x=>x[1]))+1;return `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${c.map(([x,y])=>`<rect x="${x+.025}" y="${y+.025}" width=".95" height=".95" rx=".08" fill="#879eae" stroke="#526f81" stroke-width=".035"/>`).join('')}</svg>`;}
function tone(win=false){if(!save.sound)return;try{ctx??=new (window.AudioContext||window.webkitAudioContext)();ctx.resume();for(let [i,f] of (win?[523,659,784,1047]:[520]).entries()){let o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.09;o.frequency.value=f;g.gain.setValueAtTime(.065,t);g.gain.exponentialRampToValueAtTime(.001,t+.14);o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+.15);}}catch{}}
let bgmAudio=null,audioUnlocked=false;
function syncBgm(){if(!bgmAudio){bgmAudio=new Audio('assets/audio/town-theme.wav');bgmAudio.loop=true;bgmAudio.volume=.16;}if(save.bgm&&audioUnlocked&&!document.hidden)bgmAudio.play().catch(()=>{});else bgmAudio.pause();}
function unlockAudio(){audioUnlocked=true;syncBgm();}
document.addEventListener('pointerdown',unlockAudio,{once:true});document.addEventListener('visibilitychange',syncBgm);
function vehicleSound(id){if(!save.sound)return;try{ctx??=new (window.AudioContext||window.webkitAudioContext)();ctx.resume();let f=id==='rocket'?85:id==='plane'||id==='heli'?175:id==='train'||id==='fasttrain'||id==='steam'?250:id==='ship'||id==='sail'?135:115;let t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();o.type=id==='fire'||id==='ambulance'?'sine':'sawtooth';o.frequency.setValueAtTime(f,t);o.frequency.linearRampToValueAtTime(f*(id==='rocket'?3:1.5),t+.65);g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.045,t+.08);g.gain.exponentialRampToValueAtTime(.001,t+.7);o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+.72);}catch{}}
function vibrate(ms=20){if(save.vibration&&navigator.vibrate)navigator.vibrate(ms);}
async function shareGame(){let data={title:'PENTO VEHICLES',text:tr('乗り物パズルを遊ぼう！','Play the vehicle puzzle!'),url:location.protocol.startsWith('http')?location.origin+location.pathname:''};try{if(navigator.share&&data.url)await navigator.share(data);else if(navigator.clipboard&&data.url){await navigator.clipboard.writeText(data.url);alert(tr('URLをコピーしました。','URL copied.'));}else alert(tr('Safari検証版のURLを共有してください。','Share the Safari preview URL.'));}catch{}}
function go(p){if(p!==page){if(p==='home')trail=[];else trail.push(page);page=p;}render();}function back(){page=trail.pop()||'home';render();}
function button(t,call,cls=''){return `<button class="${cls}" onclick="${call}">${t}</button>`;}
function count(v){return levels.filter((_,i)=>save.clears[v.id+'-'+i]).length;}function total(){return VEHICLES.reduce((n,v)=>n+count(v),0)+PURE_VEHICLES.filter(v=>save.clears[v.id+'-0']).length;}
function vehicle(id){return VEHICLES.find(v=>v.id===id)||PURE_VEHICLES.find(v=>v.id===id);}
function cards(mode){let list=VEHICLES.filter(v=>filter==='all'||v.category===filter),pages=Math.ceil(list.length/20);listPage=Math.min(listPage,Math.max(0,pages-1));let shown=list.slice(listPage*20,(listPage+1)*20);let heading=mode==='collection'?`<p class="collection-note"><strong>${collectedTotal()} / ${VEHICLES.length}</strong> ${tr('獲得済み · HARDクリアで写真を獲得','collected · Complete HARD to unlock a photo')}</p>`:'';return heading+`<div class="grid">${shown.map(v=>{let locked=mode==='collection'&&!collected(v);let visual=mode==='play'?puzzleArt(v):locked?puzzleArt(v,HARD_INDEX,true):art(v);let content=`${visual}<strong>${name(v)}</strong><small>${locked?tr('🔒 HARDクリアで獲得','🔒 Complete HARD to unlock'):mode==='collection'?tr('✓ 写真獲得済み','✓ Photo collected'):cat(v.category)+' · '+count(v)+'/5'}</small>`;return locked?`<div class="tile collection-locked" aria-label="${name(v)} ${tr('未獲得','Locked')}">${content}</div>`:`<button class="tile" onclick="${mode==='play'?`choose('${v.id}')`:`detail('${v.id}')`}">${content}${mode!=='collection'?`<div class="progress"><span style="width:${count(v)*20}%"></span></div>`:''}</button>`;}).join('')}</div><div class="pagination"><button onclick="setListPage(${listPage-1})" ${listPage===0?'disabled':''}>‹ ${tr('前へ','Previous')}</button><span>${listPage+1} / ${pages}</span><button onclick="setListPage(${listPage+1})" ${listPage>=pages-1?'disabled':''}>${tr('次へ','Next')} ›</button></div>`;}
function filters(){return `<div class="filter">${['all',...Object.keys(cats)].map(c=>button(c==='all'?tr('すべて','All'):cat(c),`setFilter('${c}')`,filter===c?'active':'')).join('')}</div>`;}
function setFilter(c){filter=c;listPage=0;render();}function setListPage(n){listPage=n;render();window.scrollTo({top:0,behavior:'instant'});}let chosen=null;function choose(id){chosen=vehicle(id);go('choose');}function detail(id){chosen=vehicle(id);go('detail');}
/* ===== のりものパーク v0.3.5 — 画面いっぱいの街をドラッグ／ピンチで歩き、乗り物は切り抜きで街の縮尺に合わせて配置 ===== */
const PARK_ZONES=[
  {key:'space',  ja:'宇宙基地', en:'Spaceport', x:27, px:26, py:6,  slots:[[44,14,'r'],[46,8,'r'],[27,15,'r'],[49,15,'l']]},
  {key:'airport',ja:'空港',     en:'Airport',   x:84, px:78, py:12, slots:[[79,26,'r'],[87,30,'l'],[73,31,'r'],[92,21,'r']]},
  {key:'homes',  ja:'くらしの街',en:'Homes',    x:16, px:16, py:33, slots:[[14,50,'r'],[18,43,'r'],[12,56,'l'],[21,47,'r']]},
  {key:'works',  ja:'建設現場', en:'Works',     x:22, px:22, py:53, slots:[[19,64,'r'],[23,72,'l'],[27,68,'r'],[17,76,'r']]},
  {key:'rail',   ja:'駅と鉄道', en:'Station',   x:60, px:57, py:42, slots:[[56,58,'r'],[64,52,'l'],[70,62,'r'],[54,66,'r']]},
  {key:'harbor', ja:'港',       en:'Harbor',    x:84, px:80, py:50, slots:[[80,66,'r'],[86,60,'l'],[90,74,'l'],[76,70,'r']]},
  {key:'city',   ja:'まちなか', en:'Downtown',  x:10, px:8,  py:66, slots:[[5,83,'r'],[12,73,'r'],[18,84,'r'],[23,74,'l']]}
];
let parkOffset=0;
const PARK_W={'陸':76,'鉄道':120,'空':108,'海':118,'宇宙':76};
// 地図の奥行きに合わせた縮尺（画面上部ほど小さい）
const parkPersp=y=>.66+.34*Math.min(1,Math.max(0,y/100));
const PARK_SMALL={bike:.6,motorcycle:.64,scooter:.6,wheelchair:.5,quad:.68,snowmobile:.68,baggagecart:.6,car:.86,taxi:.86,sports:.84,police:.86,ambulance:.9,deliveryvan:.9,minivan:.9,cargobike:.62,ferry:.95,tugboat:.9,fishing:.95,icebreaker:.95,catamaran:.9,riverboat:.9,researchship:.95,balloon:.62,capsule:.7,lander:.75,servicer:.7,orbitaltug:.7,asteroidcraft:.7,booster:.62,marsascent:.62,rocket:.62,spaceplane:.95,glider:.95};
// 縦長の乗り物（ロケット等）は高さ基準で拡大し、細く見えすぎないようにする
const PARK_TALL={rocket:2.9,marsascent:1.75,booster:1.55};
function parkWidth(v){return (PARK_W[v.category]||96)*(PARK_SMALL[v.id]||1);}
function parkActor(v,x,y,dir){
  const w=Math.round(parkWidth(v)*parkPersp(y)),hr=PARK_TALL[v.id]||1.25;
  return `<button class="park-veh pk-${townMode(v)}" style="left:${x}%;top:${y}%;--w:${w}px;--hr:${hr};--flip:${dir==='l'?-1:1};--delay:${((x*3)%9)*.31}s;z-index:${100+Math.round(y)}" data-veh="${v.id}" onclick="parkTap(event,'${v.id}')" aria-label="${name(v)}：${townJob(v)}"><i class="park-shadow"></i><img src="${(window.CUTOUT_DATA&&window.CUTOUT_DATA[v.id])||'assets/cutouts/'+v.id+'.webp'}" alt="" draggable="false" loading="lazy"><span class="park-bubble"><b>${name(v)}</b><em>${townJob(v)}</em></span></button>`;
}
function parkActors(owned){
  const by={};
  owned.forEach(v=>{(by[townZone(v)]=by[townZone(v)]||[]).push(v);});
  const out=[];
  PARK_ZONES.forEach(z=>{
    const group=by[z.key]||[];
    const n=Math.min(z.slots.length,group.length);
    for(let i=0;i<n;i++){
      const v=group[(parkOffset*n+i)%group.length];
      const [x,y,dir]=z.slots[i];
      out.push(parkActor(v,x,y,dir));
    }
  });
  return out.join('');
}
function renderPark(){
  const owned=VEHICLES.filter(v=>count(v));
  const grown=owned.length>=30?4:owned.length>=15?3:owned.length>=5?2:owned.length?1:0;
  const zones=[...PARK_ZONES].sort((a,b)=>a.x-b.x);
  main.innerHTML=`<section class="park" id="parkRoot">
  <div class="park-view" id="parkView" aria-label="${tr('ドラッグで歩ける乗り物パーク','Drag to explore the vehicle park')}">
    <div class="park-world" id="parkWorld">
      <img class="park-map" src="assets/photos/connected-city.webp" alt="" draggable="false">
      ${PARK_ZONES.map(z=>`<span class="park-pin pin-${z.key} ${owned.some(v=>townZone(v)===z.key)?'on':''}" style="left:${z.px}%;top:${z.py}%" onclick="parkPin(event,${z.x})">${tr(z.ja,z.en)}</span>`).join('')}
      ${parkActors(owned)}
    </div>
  </div>
  <div class="park-top">
    <button class="park-back" onclick="back()" aria-label="${tr('戻る','Back')}">←</button>
    <div class="park-title"><strong>${tr('のりものパーク','Vehicle park')}</strong><span>${owned.length}/100 ${tr('台','vehicles')} ・ ${tr('街の成長','Growth')} ${grown}/4</span></div>
    <div class="park-zoom"><button onclick="parkZoom(-1)" aria-label="${tr('縮小','Zoom out')}">−</button><button onclick="parkZoom(1)" aria-label="${tr('拡大','Zoom in')}">＋</button></div>
  </div>
  <div class="park-bottom">
    <div class="park-status" id="parkStatus">${owned.length?tr('乗り物をタップすると仕事をします','Tap a vehicle to see it at work'):tr('パズルをクリアして街に乗り物を呼ぼう','Clear puzzles to bring vehicles into town')}</div>
    <div class="park-chips" aria-label="${tr('エリアへ移動','Jump to an area')}">${zones.map(z=>`<button class="${owned.some(v=>townZone(v)===z.key)?'has':''}" onclick="parkPin(event,${z.x})">${tr(z.ja,z.en)}</button>`).join('')}${owned.length>20?`<button onclick="parkCycle(event)">↻ ${tr('入替','Shuffle')}</button>`:''}</div>
    <div class="park-mini" id="parkMini" onclick="parkMiniJump(event)" aria-label="${tr('街の全体図','City overview')}"><img src="assets/photos/connected-city.webp" alt=""><i id="parkMiniWin"></i></div>
  </div>
  ${owned.length?'':'<div class="park-empty-card"><strong>'+tr('まだ乗り物がいません','No vehicles yet')+'</strong><span>'+tr('1台でもパズルをクリアすると、この街に登場します。','Clear one puzzle and it appears in this town.')+'</span><button onclick="go(\'play\')">'+tr('パズルを遊ぶ','Play a puzzle')+'</button></div>'}
  ${owned.length?`<div class="park-hint" id="parkHint">${tr('ドラッグで街を歩く ・ ピンチ／ダブルタップで拡大','Drag to walk the town · pinch or double-tap to zoom')}</div>`:''}
  </section>`;
  parkInit();
}
const PK={s:1,x:0,y:0,min:.18,max:2.6,vw:0,vh:0,ww:0,wh:0,moved:false,ptrs:new Map(),pinch:null,raf:0,vx:0,vy:0,lt:0,downX:0,downY:0,lastTap:0,tapX:0,tapY:0};
function parkMeasure(){
  const view=$('#parkView'),world=$('#parkWorld');
  if(!view||!world)return false;
  PK.vw=view.clientWidth;PK.vh=view.clientHeight;
  PK.wh=Math.max(PK.vh,560);PK.ww=PK.wh*1983/793;
  world.style.width=PK.ww+'px';world.style.height=PK.wh+'px';
  PK.min=Math.min(.9,PK.vw/PK.ww*1.35);
  PK.s=Math.min(1.35,Math.max(1,PK.min));
  PK.x=(PK.vw-PK.ww*PK.s)/2;PK.y=(PK.vh-PK.wh*PK.s)/2;
  return true;
}
function parkClamp(){
  const w=PK.ww*PK.s,h=PK.wh*PK.s;
  PK.x=w<=PK.vw?(PK.vw-w)/2:Math.min(0,Math.max(PK.vw-w,PK.x));
  PK.y=h<=PK.vh?(PK.vh-h)/2:Math.min(0,Math.max(PK.vh-h,PK.y));
}
function parkApply(anim){
  const world=$('#parkWorld');if(!world)return;
  world.style.transition=anim?'transform .38s cubic-bezier(.22,.72,.24,1)':'none';
  world.style.transform=`translate3d(${PK.x}px,${PK.y}px,0) scale(${PK.s})`;
  PK.curX=((PK.vw/2-PK.x)/PK.s)/PK.ww*100;
  const win=$('#parkMiniWin');
  if(win){const l=(-PK.x/PK.s)/PK.ww*100,w=PK.vw/PK.s/PK.ww*100;win.style.left=Math.max(0,Math.min(100-w,l))+'%';win.style.width=Math.min(100,w)+'%';}
}
function parkZoomAt(f,cx,cy,anim){
  const ns=Math.max(PK.min,Math.min(PK.max,PK.s*f));
  if(ns===PK.s)return;
  const wx=(cx-PK.x)/PK.s,wy=(cy-PK.y)/PK.s;
  PK.s=ns;PK.x=cx-wx*ns;PK.y=cy-wy*ns;parkClamp();parkApply(anim);
}
function parkZoom(dir){
  const view=$('#parkView');if(!view)return;
  parkZoomAt(dir>0?1.35:1/1.35,PK.vw/2,PK.vh/2,true);
}
function parkJumpX(pct,anim=true){
  PK.x=PK.vw/2-pct/100*PK.ww*PK.s;parkClamp();parkApply(anim);
}
function parkPin(e,pct){e.stopPropagation();parkJumpX(pct);}
function parkMiniJump(e){
  e.stopPropagation();
  const r=e.currentTarget.getBoundingClientRect();
  parkJumpX((e.clientX-r.left)/r.width*100);
}
function parkGlide(){
  cancelAnimationFrame(PK.raf);
  const step=()=>{
    PK.x+=PK.vx;PK.y+=PK.vy;PK.vx*=.94;PK.vy*=.94;parkClamp();parkApply();
    if(Math.abs(PK.vx)>.4||Math.abs(PK.vy)>.4)PK.raf=requestAnimationFrame(step);
  };
  PK.raf=requestAnimationFrame(step);
}
function parkInit(){
  if(!parkMeasure())return;
  const view=$('#parkView');
  if(!view)return;
  if(!PK.keep){
    const first=VEHICLES.filter(v=>count(v))[0];
    if(first){const z=PARK_ZONES.find(z=>z.key===townZone(first));if(z)parkJumpX(z.x,false);}
  }
  PK.keep=false;
  parkApply();
  const rect=()=>view.getBoundingClientRect();
  view.addEventListener('pointerdown',e=>{
    if(e.pointerType==='mouse'&&e.button!==0)return;
    cancelAnimationFrame(PK.raf);
    view.setPointerCapture?.(e.pointerId);
    PK.ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
    PK.moved=false;PK.vx=0;PK.vy=0;PK.lt=performance.now();PK.downX=e.clientX;PK.downY=e.clientY;
    if(PK.ptrs.size===2){
      const [a,b]=[...PK.ptrs.values()],r=rect();
      PK.pinch={d:Math.hypot(a.x-b.x,a.y-b.y),cx:(a.x+b.x)/2-r.left,cy:(a.y+b.y)/2-r.top};
    }
  });
  view.addEventListener('pointermove',e=>{
    const p=PK.ptrs.get(e.pointerId);if(!p)return;
    const px=p.x,py=p.y;p.x=e.clientX;p.y=e.clientY;
    if(PK.ptrs.size>=2&&PK.pinch){
      const [a,b]=[...PK.ptrs.values()],r=rect(),d=Math.hypot(a.x-b.x,a.y-b.y);
      if(PK.pinch.d>0)parkZoomAt(d/PK.pinch.d,PK.pinch.cx,PK.pinch.cy,false);
      PK.pinch.d=d;PK.pinch.cx=(a.x+b.x)/2-r.left;PK.pinch.cy=(a.y+b.y)/2-r.top;
      PK.moved=true;return;
    }
    const dx=e.clientX-px,dy=e.clientY-py;
    if(!PK.moved&&Math.hypot(e.clientX-PK.downX,e.clientY-PK.downY)>7)PK.moved=true;
    if(PK.moved){
      PK.x+=dx;PK.y+=dy;
      const dt=Math.max(8,performance.now()-PK.lt);
      PK.vx=dx*16/dt;PK.vy=dy*16/dt;PK.lt=performance.now();
      parkClamp();parkApply();
    }
  });
  const end=e=>{
    PK.ptrs.delete(e.pointerId);
    if(PK.ptrs.size<2)PK.pinch=null;
    if(PK.ptrs.size===0&&PK.moved&&Math.hypot(PK.vx,PK.vy)>1.2)parkGlide();
  };
  view.addEventListener('pointerup',end);
  view.addEventListener('pointercancel',end);
  view.addEventListener('click',e=>{
    if(PK.moved)return;
    const now=Date.now();
    if(now-PK.lastTap<330&&Math.hypot(e.clientX-PK.tapX,e.clientY-PK.tapY)<44){
      const r=rect();parkZoomAt(PK.s>1.45?.5:1.9,e.clientX-r.left,e.clientY-r.top,true);PK.lastTap=0;
    }else{PK.lastTap=now;PK.tapX=e.clientX;PK.tapY=e.clientY;}
  });
  view.addEventListener('wheel',e=>{e.preventDefault();const r=rect();parkZoomAt(e.deltaY<0?1.12:.9,e.clientX-r.left,e.clientY-r.top,false);},{passive:false});
  const hint=$('#parkHint');
  if(hint)setTimeout(()=>{hint.style.opacity='0';},3800);
  if(!window.__parkResize){window.__parkResize=()=>{if(!$('#parkView'))return;parkMeasure();parkClamp();parkApply();};window.addEventListener('resize',window.__parkResize);}
}
function parkTap(ev,id){
  ev?.stopPropagation?.();
  if(PK.moved){ev?.preventDefault?.();return;}
  const v=vehicle(id);if(!v)return;
  document.querySelectorAll('.park-veh.talk').forEach(n=>n.classList.remove('talk'));
  const el=document.querySelector(`.park-veh[data-veh="${id}"]`);
  if(el){
    el.classList.remove('doing');void el.offsetWidth;el.classList.add('doing','talk');
    setTimeout(()=>{el.classList.remove('doing');const b=document.querySelector('.park-veh.talk');},2500);
  }
  const st=$('#parkStatus');
  if(st)st.textContent=name(v)+'：'+townJob(v);
  vehicleSound(id);vibrate(12);
}
function parkCycle(ev){
  ev?.stopPropagation?.();
  const keep=PK.curX;parkOffset++;renderPark();PK.keep=true;parkJumpX(keep??50,false);
}

/* ===== PRO — StoreKit 2 on iOS, a local preview in the browser ===== */
let proNote='';
function proOwned(){return proOn();}
function proPriceText(){const p=PentoPro.state;return p.priceSource==='store'&&p.price?p.price:PentoPro.priceFor(save.lang);}
function proStatusLabel(){
  const p=PentoPro.state;
  if(proOwned())return tr('PRO購入済み','PRO unlocked');
  switch(p.status){
    case 'checking':return tr('ストアを確認中…','Checking the store…');
    case 'pending':return tr('購入の承認待ち','Purchase pending');
    case 'cancelled':return tr('購入をキャンセルしました','Purchase cancelled');
    case 'error':return tr('購入を確認できませんでした','The purchase could not be verified.');
    case 'unavailable':return tr('このビルドでは購入できません','Purchases are unavailable in this build.');
    case 'preview':return tr('Webプレビュー（課金なし）','Web preview (no charge)');
    default:return tr('未購入','Not purchased');
  }
}
function proFacts(){
  return `<div class="pro-facts"><div><small>${tr('状態','Status')}</small><strong>${proStatusLabel()}</strong></div><div><small>${tr('価格','Price')}</small><strong>${proPriceText()}</strong></div></div>`;
}
function proPlanPanel(){
  const owned=proOwned();
  return `<section class="panel pro-plan ${owned?'pro-on':''}"><div class="pro-plan-head"><strong>${owned?'PRO':'FREE'}</strong><span>${owned?tr('上級100面とコレクションを解放','All 100 Advanced stages and the collection are open'):tr('初級は無料・中級は初級クリアで解放','Beginner is free · Intermediate opens when Beginner is cleared')}</span></div>${button(tr('PROを見る','View PRO')+(owned?'':' · '+proPriceText()),"go('pro')",owned?'':'primary')}</section>`;
}
function renderPro(){
  const owned=proOwned(),p=PentoPro.state;
  main.innerHTML=`<section class="panel pro-hero"><small>PENTO SERIES</small><h1>PENTO VEHICLES PRO</h1><p>${tr('買い切りのPROで、上級ステージ100面と中級をすぐに解放。','One purchase opens all 100 Advanced stages and Intermediate right away.')}</p><p class="pro-price">${proPriceText()}<small> ${tr('買い切り','One-time purchase')}</small></p></section>
  <section class="panel"><h2>${tr('PROの特典','PRO benefits')}</h2><ul class="pro-list"><li>${tr('上級（MASTER）ステージ100面','All 100 Advanced (MASTER) stages')}</li><li>${tr('ハード／上級クリアでコレクション解放＆パークが賑やかに！','HARD and Advanced clears unlock the collection and liven up the park!')}</li><li>${tr('中級ステージもPROですぐに解放','Intermediate stages open with PRO too')}</li><li>${tr('広告なし・追加課金なし','No ads and no further charges')}</li></ul><p class="note">${tr('初級と中級はこれまでどおり無料です。','All Beginner and Intermediate stages stay free')}</p></section>
  <section class="panel">${proFacts()}${owned?`<p class="pro-owned">✓ ${tr('この端末でPROが有効です。','PRO is active on this device.')}</p>`:''}${proNote?`<p class="pro-note">${proNote}</p>`:''}
    <div class="pro-actions">${owned?button(tr('購入を復元','Restore purchases'),'restorePro()'):button(tr('PROを購入','Buy PRO')+(p.busy?'…':'')+' · '+proPriceText(),'buyPro()','primary')} ${button(tr('購入を復元','Restore purchases'),'restorePro()')} ${button(tr('ストアを更新','Refresh purchase information'),'refreshPro(true)')}</div>
    <p class="note">${p.mode==='preview'?tr('Webプレビューでは端末内だけの解放です。実際の課金はiOSアプリで行われます。','This preview unlocks PRO on this device without any charge.'):tr('購入と復元はAppleのStoreKitで処理されます。開発者が支払い情報を見ることはありません。','Purchases and restoration use Apple StoreKit. The developer never sees your payment details.')}</p>${p.message&&p.mode==='store'?`<p class="note">${p.message}</p>`:''}</section>`;
}
async function buyPro(){
  if(PentoPro.state.busy)return;
  proNote='';
  const r=await PentoPro.purchase(save.lang);
  if(r&&r.entitled){save.pro=true;persist();proNote=tr('PROを購入しました。上級ステージとコレクションが解放されました。','PRO unlocked. Advanced stages and the collection are open.');}
  else if(r&&r.status==='cancelled')proNote=tr('購入をキャンセルしました。','Purchase cancelled.');
  else if(r&&r.status==='pending')proNote=tr('購入の承認待ちです。承認後に自動で解放されます。','Purchase pending. It will unlock after approval.');
  else proNote=tr('購入を確認できませんでした。もう一度お試しください。','The purchase could not be verified. Please try again.');
  render();
}
async function restorePro(){
  if(PentoPro.state.busy)return;
  const r=await PentoPro.restore(save.lang);
  if(r&&r.entitled){save.pro=true;persist();proNote=tr('購入を復元しました。','Purchases restored');}
  else proNote=tr('復元できる購入が見つかりませんでした。','Nothing to restore');
  render();
}
async function refreshPro(force){
  const wasOwned=proOwned();
  const st=await PentoPro.refresh(save.lang);
  if(st.owned&&!save.pro){save.pro=true;persist();}
  if(page==='pro'){render();return;}
  if(page==='home'&&(force||wasOwned!==proOwned()))render();
}
function openLocked(v,l){
  proNote=tierOfLevel(l)===2?tr('上級ステージはPROで解放されます。','Advanced stages are part of PRO.'):tr('初級を2つクリアすると中級が解放されます。','Clear both Beginner stages to unlock Intermediate');
  go('pro');
}

function render(){document.documentElement.lang=(typeof LANGUAGE_TAGS!=='undefined'&&LANGUAGE_TAGS[LANGUAGE_KEYS.indexOf(save.lang)])||save.lang;document.body.className=(save.size==='normal'?'':save.size)+(page==='game'?' playing':'')+(save.reduceMotion?' reduce-motion':'')+(page==='town'?' park-mode':'');$('#back').disabled=page==='home';$('#back').style.visibility=page==='home'?'hidden':'';$('#back').textContent=tr('← 戻る','← Back');$('#settings').textContent=tr('設定','Settings');$('#settings').disabled=page==='settings';document.querySelectorAll('.nav button').forEach((b,i)=>{let p=['home','play','book','collection','town'][i];b.textContent=[tr('ホーム','Home'),tr('遊ぶ','Play'),tr('図鑑','Book'),tr('コレクション','Collection'),tr('パーク','Park')][i];b.classList.toggle('active',page===p);});
if(page==='home'){let last=save.last&&vehicle(save.last.id);let v=last||VEHICLES[0];main.innerHTML=`<section class="panel hero"><small> T-MAKS · PENTO SERIES · ${tr('100種の乗り物・515盤面','100 vehicles · 515 boards')}</small><h1>PENTO VEHICLES</h1><p>${tr('世界の乗り物を、組み立てよう。','Build vehicles from around the world.')}</p>${v.pure?puzzleArt(v):art(v)}${last&&save.boards[v.id+'-'+save.last.l]?button(tr('続きから始める','Continue')+` · ${name(v)}`,`start('${v.id}',${save.last.l})`,'primary'):button(tr('パズルを始める','Start puzzle'),`go('play')`,'primary')}</section>${proPlanPanel()}<section class="panel"><h2>${tr('発見の記録','Your discoveries')}</h2><strong>${VEHICLES.filter(count).length} / ${VEHICLES.length} ${tr('種類','vehicles')}</strong><p>${total()} / ${VEHICLES.length*5+PURE_VEHICLES.length} ${tr('盤面クリア','stages cleared')}</p><div class="progress"><span style="width:${total()/(VEHICLES.length*5+PURE_VEHICLES.length)*100}%"></span></div></section><div class="grid">${[['🚘',tr('パズル','Puzzle'),'play'],['⬟',tr('純ペントミノ15面','15 pure pentomino puzzles'),'pure'],['📖',tr('乗り物図鑑','Vehicle book'),'book'],['🏆',tr('コレクション','Collection'),'collection'],['🚦',tr('のりものパーク','Vehicle park'),'town'],['❓',tr('乗り物クイズ','Vehicle quiz'),'quiz'],['📅',tr('日替わり','Daily'),'daily'],['🏅',tr('実績','Achievements'),'achievements'],['↗',tr('シェア','Share'),'share'],['💎','PRO','pro'],['⚙️',tr('設定','Settings'),'settings']].map(([i,t,p])=>button(i+' '+t,p==='daily'?'daily()':p==='quiz'?'newQuiz()':p==='share'?'shareGame()':`go('${p}')`,p==='town'?'home-park-link':'')).join('')}</div>`;}
else if(page==='town'){renderPark();}
else if(page==='achievements'){let badges=[[tr('最初の一台','First vehicle'),total()>=1],[tr('5面クリア','Five stages'),total()>=5],[tr('写真を獲得','Photo collector'),collectedTotal()>=1],[tr('5種類を集める','Five vehicles'),VEHICLES.filter(v=>count(v)).length>=5],[tr('クイズで5問正解','Quiz expert'),save.quizCorrect>=5]];main.innerHTML=`<section class="panel"><h1>${tr('実績・バッジ','Achievements and badges')}</h1><div class="badge-list">${badges.map(([label,won])=>`<div class="badge-card ${won?'won':''}"><b>${won?'★':'☆'}</b><span>${label}</span><small>${won?tr('達成','Unlocked'):tr('未達成','Locked')}</small></div>`).join('')}</div></section>`;}
else if(['play','book','collection'].includes(page)){main.innerHTML=`<section class="panel"><h1>${page==='play'?tr('乗り物を選ぶ','Choose a vehicle'):page==='book'?tr('乗り物図鑑','Vehicle encyclopedia'):tr('コレクション','Collection')}</h1>${filters()}${cards(page)}${page==='play'?button(tr('純ペントミノ15面へ','15 pure pentomino puzzles'),'go("pure")','primary'):''}</section>`;}
else if(page==='pure'){main.innerHTML=`<section class="panel"><h1>${tr('純ペントミノ・15面','Pure pentomino · 15 puzzles')}</h1><p>${tr('F・I・L・P・N・T・U・V・W・X・Y・Zの12種類を各1個使用。別解も正解です。','Use F, I, L, P, N, T, U, V, W, X, Y and Z once each. Alternative tilings count.')}</p><div class="grid">${PURE_VEHICLES.map(v=>`<button class="tile" onclick="start('${v.id}',0)">${puzzleArt(v)}<strong>${name(v)} ${save.clears[v.id+'-0']?'✓':''}</strong><small>60 ${tr('マス','cells')} · 12 ${tr('ピース','pieces')}</small></button>`).join('')}</div></section>`;}
else if(page==='choose'){const bp=beginnerCount(chosen);main.innerHTML=`<section class="panel detail"><h1>${name(chosen)}</h1>${puzzleArt(chosen)}<p>${tr('難易度を選んでください。','Choose your difficulty.')}</p><p class="note">${tr('初級は無料。両方クリアで中級が無料解放。上級はPROです。','Beginner stages are free. Clear both Beginner stages of a vehicle to open its Intermediate stages for free.')}</p><div class="difficulty-list">${levels.map((l,i)=>{const tier=tierOfLevel(i),open=levelOpen(chosen,i),done=save.clears[chosen.id+'-'+i]===true;return `<button class="difficulty-card tier-${tier} ${open?'':'locked'}" onclick="start('${chosen.id}',${i})"><span class="tier-dot t${tier}"></span>${puzzleArt(chosen,i,!open)}<span><strong>${l}${done?' ✓':''}</strong><small class="tier-name">${tierName(tier)}</small>${open?(i===HARD_INDEX?`<small>${tr('写真獲得条件','Photo unlock')}</small>`:''):`<small class="lock-text">🔒 ${tier===1?tr('初級クリアで解放','Unlocked by clearing Beginner'):tr('PROのみ','PRO only')}</small>`}</span></button>`;}).join('')}</div><p class="note">${tr('初級の進捗','Beginner progress')}: ${bp}/2 · ${bp===2?tr('中級解放','Intermediate unlocked'):tr('ふたつクリアで中級解放。','Clear both Beginner stages.')}</p></section>`;}
else if(page==='detail'){main.innerHTML=`<section class="panel detail"><span class="badge">${cat(chosen.category)}</span><h1>${name(chosen)}</h1><button class="photo-button" onclick="zoomPhoto()" aria-label="${tr('写真を拡大','Enlarge image')}">${art(chosen)}</button><p>${tr(chosen.descJa,chosen.descEn)}</p><p>${tr('パズル達成','Puzzles completed')} ${count(chosen)}/5</p><p class="note">${tr('AI生成のオリジナル参考画像。特定の実在機種・仕様を示す写真ではありません。','Original AI-generated reference image, not a photograph or specification of a particular model.')}</p>${button(save.favorites[chosen.id]?'★ '+tr('お気に入り','Favorite'):'☆ '+tr('お気に入りに追加','Add favorite'),'favorite()')} ${button(tr('この乗り物で遊ぶ','Play this vehicle'),`choose('${chosen.id}')`,'primary')}</section>`;}
else if(page==='pro'){renderPro();}
else if(page==='settings'){main.innerHTML=`<section class="panel"><h1>${tr('設定','Settings')}</h1><p class="setting-row"><span>${tr('言語','Language')}</span> <select onchange="option('lang',this.value)">${LANGUAGE_KEYS.map((c,i)=>`<option value="${c}" ${save.lang===c?'selected':''}>${LANGUAGE_NAMES[i]}</option>`).join('')}</select></p><p class="setting-row"><span>${tr('文字サイズ','Text size')}</span> <select onchange="option('size',this.value)">${['normal','large','xlarge'].map((s,i)=>`<option value="${s}" ${save.size===s?'selected':''}>${tr(['標準','大','特大'][i],['Normal','Large','Extra large'][i])}</option>`).join('')}</select></p><p><label><input type="checkbox" ${save.hints?'checked':''} onchange="option('hints',this.checked)"> ${tr('ヒントを使う（正解位置のみ・無制限）','Hints (position only, unlimited)')}</label></p><p><label><input type="checkbox" ${save.sound?'checked':''} onchange="option('sound',this.checked)"> ${tr('効果音','Sound effects')}</label></p><p><label><input type="checkbox" ${save.bgm?'checked':''} onchange="option('bgm',this.checked)"> ${tr('BGM（画面を操作すると再生）','BGM (starts after a tap)')}</label></p><p><label><input type="checkbox" ${save.vibration?'checked':''} onchange="option('vibration',this.checked)"> ${tr('振動（対応端末のみ）','Vibration (supported devices)')}</label></p><p><label><input type="checkbox" ${save.reduceMotion?'checked':''} onchange="option('reduceMotion',this.checked)"> ${tr('アニメーションを軽減','Reduce animation')}</label></p></section><section class="panel settings-pro"><h2>${tr('プラン','Your plan')}</h2>${proFacts()}${proOwned()?`<p class="pro-owned">✓ ${tr('この端末でPROが有効です。','PRO is active on this device.')}</p>`:''}${proNote?`<p class="pro-note">${proNote}</p>`:''}<div class="pro-actions">${proOwned()?'':button(tr('PROを購入','Buy PRO')+' · '+proPriceText(),"go('pro')",'primary')} ${button(tr('購入を復元','Restore purchases'),'restorePro()')}</div><p class="note">${tr('設定と進行状況は無料です。','Settings and progress stay free.')}</p></section><section class="panel settings-about"><h2>${tr('このアプリについて','About')}</h2><p>${tr('バージョン 1.0.0','Version 1.0.0')} · ${tr('100種の乗り物・515盤面','100 vehicles · 515 boards')}</p><p>${tr('オフラインで遊べます。進行状況はこの端末に保存されます。','Offline play. Your progress is saved on this device.')}</p><p>${tr('購入と復元はAppleのStoreKitで処理されます。開発者が支払い情報を見ることはありません。','Purchases and restoration use Apple StoreKit. The developer never sees your payment details.')}</p><p><a href="privacy.html" target="_blank" rel="noopener">${tr('プライバシーポリシー','Privacy policy')}</a></p></section>`;}
else if(page==='game')renderGame();else if(page==='win'){let v=game.s.v;if(v.pure){main.innerHTML=`<section class="panel hero detail"><h1>🎉 ${tr('完成！','Completed!')}</h1>${puzzleArt(v)}<h2>${name(v)}</h2><p>${tr('12種類を各1個ずつ使用した60マスの盤面です。','A 60-cell board using each of the 12 pieces once.')}</p>${button(tr('純ペントミノ一覧','Pure pentomino list'),"go('pure')")} ${button(tr('次の問題','Next puzzle'),PURE_VEHICLES.indexOf(v)<14?`start('${PURE_VEHICLES[PURE_VEHICLES.indexOf(v)+1].id}',0)`:`go('pure')`,'primary')}</section>`;}else main.innerHTML=`<section class="panel hero detail"><h1>🎉 ${tr('完成！','Completed!')}</h1>${collected(v)?art(v):puzzleArt(v,game.s.l)}<h2>${name(v)} · ${levels[game.s.l]}</h2>${game.newPhoto?`<p class="reward">🎉 ${tr('写真ゲット！コレクションに追加しました。','Photo unlocked! Added to your collection.')}</p>${button(tr('コレクションを見る','View collection'),"go('collection')")}`:!collected(v)?`<p>${tr('HARDをクリアすると写真を獲得できます。','Complete HARD to unlock the photo.')}</p>`:''}${game.unlockedIntermediate?`<p class="reward">🔓 ${tr('初級クリア！中級が解放されました。','Beginner cleared — Intermediate unlocked!')}</p>`:''}<p>${tr(v.descJa,v.descEn)}</p>${button(tr('図鑑で見る','View in book'),`detail('${v.id}')`)} ${button(tr('次の難易度','Next difficulty'),game.s.l<4?`start('${v.id}',${game.s.l+1})`:`go('play')`,'primary')}</section>`;}
else if(page==='quiz'){if(!quiz){newQuiz();return;}let q=quiz;main.innerHTML=`<section class="panel detail"><h1>${tr('乗り物クイズ','Vehicle quiz')}</h1><p>${tr('正解','Correct')} ${save.quizCorrect} / ${save.quizPlayed}</p>${art(q.v)}<p>${tr('この乗り物の名前は？','What is this vehicle?')}</p><div class="grid">${q.opts.map(v=>`<button ${q.answer?'disabled':''} onclick="answer('${v.id}')">${name(v)}</button>`).join('')}</div>${q.answer?`<h2>${q.answer===q.v.id?tr('正解！','Correct!'):tr('正解：','Answer: ')+name(q.v)}</h2><p>${tr(q.v.descJa,q.v.descEn)}</p>${button(tr('次の問題','Next question'),'newQuiz()','primary')}`:''}</section>`;}
if(page!=='home'&&page!=='game')main.insertAdjacentHTML('beforeend',button(tr('← 戻る','← Back'),'back()'));}
function option(k,v){save[k]=v;if(k==='hints'&&game)game.hint=null;if(k==='lang'&&typeof LANGUAGE_TAGS!=='undefined')document.documentElement.lang=LANGUAGE_TAGS[LANGUAGE_KEYS.indexOf(save.lang)]||save.lang;persist();if(k==='bgm')syncBgm();render();}
function daily(){let day=Math.floor(Date.now()/86400000);start(VEHICLES[day%VEHICLES.length].id,day%2);}
function newQuiz(){let arr=[...VEHICLES];for(let i=arr.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]];}let opts=arr.slice(0,4);quiz={v:opts[Math.floor(Math.random()*4)],opts,answer:null};go('quiz');}function answer(id){if(quiz.answer)return;quiz.answer=id;save.quizPlayed++;if(id===quiz.v.id)save.quizCorrect++;persist();tone(id===quiz.v.id);vibrate(id===quiz.v.id?12:40);render();}
function clone(v){return JSON.parse(JSON.stringify(v));}
function restore(s,raw){if(!Array.isArray(raw)||raw.length!==s.parts.length)return null;let p=startPieces(s);for(let i=0;i<p.length;i++){let q=raw[i];if(!q||!Array.isArray(q.cells))return null;let c=s.parts[i].cells,forms=[];for(let f=0;f<2;f++){for(let r=0;r<4;r++){forms.push(JSON.stringify(c));c=rotate(c);}c=flip(c);}if(!forms.includes(JSON.stringify(q.cells)))return null;p[i].cells=q.cells;if(q.at){if(!Array.isArray(q.at)||q.at.length!==2||!q.at.every(Number.isInteger)||!valid(s,p,i,q.at))return null;p[i].at=q.at;}}return p;}
function start(id,l){let v=vehicle(id);if(v&&!v.pure&&typeof levelUnlocked==='function'&&!levelUnlocked(save.clears,v.id,l,proOn())){openLocked(v,l);return;}let s=stage(v,l),p=restore(s,save.boards[s.id])||startPieces(s);game={s,p,sel:p.findIndex(p=>!p.at),hint:null,history:[]};zoom=1;expanded=false;save.last={id,l};saveGame();if(solved(s,p)){finish();return;}go('game');}
function saveGame(){if(!game)return;save.boards[game.s.id]=clone(game.p);persist();}
function checkpoint(){game.history.push(clone(game.p));if(game.history.length>80)game.history.shift();game.hint=null;}
function pick(i){game.sel=i;game.hint=null;renderGame();}
function transformPiece(kind){if(game.sel<0)return;checkpoint();let p=game.p[game.sel];p.at=null;p.cells=kind==='r'?rotate(p.cells):kind==='v'?rotate(rotate(flip(p.cells))):flip(p.cells);saveGame();renderGame();}
function removePiece(){if(game.sel<0||!game.p[game.sel].at)return;checkpoint();game.p[game.sel].at=null;saveGame();renderGame();}
function undo(){if(!game.history.length)return;game.p=game.history.pop();game.hint=null;saveGame();renderGame();}
function hint(){if(!save.hints||game.sel<0)return;let p=game.s.parts[game.sel];game.hint=new Set(p.cells.map(([x,y])=>K(x+p.at[0],y+p.at[1])));renderGame();}
function place(i,x,y,snap=true){if(i<0)return false;let a=[[x,y]];if(snap)a.push(...dirs.map(([u,v])=>[x+u,y+v]));let target=a.find(t=>valid(game.s,game.p,i,t));if(!target)return false;checkpoint();game.p[i].at=target;vibrate(12);game.sel=game.p.findIndex(p=>!p.at);tone();if(solved(game.s,game.p)){finish();return true;}saveGame();renderGame();return true;}
function finish(){let v=game.s.v,before=v.pure?true:beginnerOpen(v);game.newPhoto=!v.pure&&game.s.l===HARD_INDEX&&!collected(v);save.clears[game.s.id]=true;delete save.boards[game.s.id];game.unlockedIntermediate=!v.pure&&!before&&beginnerOpen(v);persist();tone(true);go('win');}
function reset(){if(!confirm(tr('この盤面を最初からやり直しますか？','Restart this puzzle?')))return;delete save.boards[game.s.id];start(game.s.v.id,game.s.l);}
function setZoom(d){zoom=Math.min(2.5,Math.max(1,zoom+d));renderGame();}
function renderGame(){let {s,p,sel}=game,occ=new Map();document.body.className=(save.size==='normal'?'':save.size)+' playing'+(save.reduceMotion?' reduce-motion':'');let correct=p.map((_,i)=>isReferencePlacement(s,p,i));p.forEach((q,i)=>{if(q.at)q.cells.forEach(([x,y])=>occ.set(K(x+q.at[0],y+q.at[1]),i));});let remaining=p.filter(q=>!q.at).length;main.innerHTML=`<section class="panel game-panel"><div class="game-heading"><div><small>${cat(s.v.category)} · ${s.v.pure?'PURE':levels[s.l]}</small><h1>${name(s.v)}</h1></div><div class="game-preview">${puzzleArt(s.v,s.l)}<small>${tr('完成図','Preview')}</small></div></div><div class="board-toolbar"><strong>${tr('残り','Remaining')} ${remaining}/${p.length}</strong><div class="zoom-buttons" aria-label="${tr('盤面の拡大','Board zoom')}">${button('−','setZoom(-.25)')}${button('＋','setZoom(.25)')}</div></div><div class="boardwrap"><div id="board" class="board" style="grid-template-columns:repeat(${s.w},1fr);width:${zoom*100}%">${Array.from({length:s.w*s.h},(_,i)=>{let x=i%s.w,y=Math.floor(i/s.w),k=K(x,y),ink=s.mask.get(k),idx=occ.get(k);return `<div class="cell ${!ink?'void':''} ${idx!==undefined?'placed':''} ${idx===sel?'sel':''} ${game.hint?.has(k)?'hint':''}" data-x="${x}" data-y="${y}" data-i="${idx??-1}" ${ink?`style="background:${idx!==undefined?(correct[idx]?COLORS[ink]:'#879eae'):guideColor(ink)}"`:''}></div>`;}).join('')}</div></div><p class="status" id="status" aria-live="polite">${tr('正しい形と位置だけ色が付きます。ピースを選んで配置。','Only a correct shape and position reveals color. Select and place a piece.')}</p><div class="tray-heading"><strong>${tr('ピース一覧','Pieces')}</strong><span>${sel>=0?tr('選択中','Selected')+' '+(sel+1):''}</span>${button(expanded?tr('たたむ','Collapse'):tr('広げる','Expand'),'expanded=!expanded;renderGame()')}</div><div id="tray" class="tray ${expanded?'open':''}">${p.map((q,i)=>!q.at?`<button data-i="${i}" class="piece ${i===sel?'selected':''}" aria-label="${tr('ピース','Piece')} ${i+1}">${pieceArt(q.cells)}<span class="mini">${i+1}</span></button>`:'').join('')}</div><div class="game-actions">${button('↻ '+tr('回転','Rotate'),"transformPiece('r')")}${button('⇄ '+tr('左右反転','Flip H'),"transformPiece('f')")}${button('⇅ '+tr('上下反転','Flip V'),"transformPiece('v')")}${button(tr('取り外す','Remove'),'removePiece()')}</div><div class="game-secondary">${save.hints?button('✦ '+tr('ヒント','Hint'),'hint()'):''}${button(tr('やり直し','Restart'),'reset()')}<label><input type="checkbox" ${save.hints?'checked':''} onchange="option('hints',this.checked)">${tr('ヒントON','Hints on')}</label></div><small class="game-help">${tr(expanded?'縦スクロールしてピースを選べます。':'ピース一覧は横にスワイプできます。',expanded?'Scroll vertically to choose pieces.':'Swipe the piece tray sideways.')}</small></section>`;
$('#tray').addEventListener('pointerdown',beginDrag);$('#board').addEventListener('pointerdown',beginDrag);}
function beginDrag(e){if(e.button!==0)return;let el=e.target.closest('[data-i]');if(!el)return;let i=Number(el.dataset.i),board=el.classList.contains('cell');if(i<0&&!board)return;drag={id:e.pointerId,i,board,x:e.clientX,y:e.clientY,el,active:false,scroll:false};if(board)e.preventDefault();}
window.addEventListener('pointermove',e=>{let d=drag;if(!d||e.pointerId!==d.id||d.scroll||d.i<0)return;let dx=e.clientX-d.x,dy=e.clientY-d.y;if(!d.active){if(Math.hypot(dx,dy)<8)return;if(!d.board&&e.pointerType==='touch'&&(expanded?Math.abs(dy)>Math.abs(dx)*1.2:Math.abs(dx)>Math.abs(dy)*1.2)){d.scroll=true;return;}d.active=true;let g=document.createElement('div');g.className='ghost';g.innerHTML=pieceArt(game.p[d.i].cells);let cell=$('#board').getBoundingClientRect().width/game.s.w;g.style.width=cell*(Math.max(...game.p[d.i].cells.map(c=>c[0]))+1)+'px';g.style.height=cell*(Math.max(...game.p[d.i].cells.map(c=>c[1]))+1)+'px';document.body.append(g);d.ghost=g;}if(d.ghost){d.ghost.style.left=e.clientX+'px';d.ghost.style.top=(e.clientY-10)+'px';}if(e.cancelable)e.preventDefault();},{passive:false});
function tapPlace(x,y){if(game.sel<0)return false;let p=game.p[game.sel],first=p.cells[0];return place(game.sel,x-first[0],y-first[1],false)||place(game.sel,x,y,false)||place(game.sel,x,y,true);}
function endDrag(e,cancel=false){let d=drag;if(!d||e.pointerId!==d.id)return;drag=null;let rect=d.ghost?.getBoundingClientRect();d.ghost?.remove();if(cancel||d.scroll)return;if(d.active){let tray=$('#tray').getBoundingClientRect();if(d.board&&e.clientY>=tray.top&&e.clientY<=tray.bottom){game.sel=d.i;removePiece();return;}let b=$('#board').getBoundingClientRect(),cell=b.width/game.s.w, x=Math.round((rect.left-b.left)/cell),y=Math.round((rect.top-b.top)/cell);game.sel=d.i;if(!place(d.i,x,y)&&!place(d.i,Math.floor((e.clientX-b.left)/cell),Math.floor((e.clientY-b.top)/(b.height/game.s.h)))){renderGame();$('#status').textContent=tr('そこには置けません。','Cannot place here.');}}else if(d.board){if(d.i>=0)pick(d.i);else if(!tapPlace(Number(d.el.dataset.x),Number(d.el.dataset.y))){$('#status').textContent=tr('そこには置けません。','Cannot place here.');}}else pick(d.i);}
window.addEventListener('pointerup',e=>endDrag(e));window.addEventListener('pointercancel',e=>endDrag(e,true));
render();refreshPro();document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshPro();});if(!save.reduceMotion&&!matchMedia('(prefers-reduced-motion: reduce)').matches){let openingIds=['car','schoolbus','deliveryvan','ladderfire','taxi','dumptruck','forklift','motorcycle','metro'],choices=openingIds.filter(id=>id!==save.lastIntro),id=choices[Math.floor(Math.random()*choices.length)],vehicle=VEHICLES.find(v=>v.id===id),frame=openingIds.indexOf(id),x=frame%3,y=Math.floor(frame/3);save.lastIntro=id;persist();let intro=document.createElement('div');intro.className='intro vehicle-intro';intro.innerHTML=`<div class="intro-stage"><small>T-MAKS</small><strong>PENTO VEHICLES</strong><p>${tr('今日の乗り物：','Today’s vehicle: ')}${name(vehicle)}</p><div class="intro-track"><div class="intro-cutout" role="img" aria-label="${name(vehicle)}" style="background-position:${x*50}% ${y*50}%"></div></div><div class="intro-buttons"><button class="primary intro-start">${tr('出発！','Start!')}</button><button class="intro-skip">${tr('スキップ','Skip')}</button></div></div>`;document.body.append(intro);intro.querySelector('.intro-start').onclick=()=>{unlockAudio();vehicleSound(vehicle.id);intro.classList.add('driving');setTimeout(()=>intro.remove(),3100);};intro.querySelector('.intro-skip').onclick=()=>intro.remove();}
