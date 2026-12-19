const $=s=>document.querySelector(s), main=$('main'), store=PENTO_CONFIG.storeKey;
let save={lang:'ja',size:'normal',hints:true,sound:true,bgm:true,bgmVol:'low',vibration:true,reduceMotion:false,clears:{},boards:{},favorites:{},last:null,lastIntro:null};
try{let d=JSON.parse(localStorage.getItem(store));if(d&&typeof d==='object')save={...save,...d,clears:d.clears||{},boards:d.boards||{},favorites:d.favorites||{}};}catch{}if(typeof LANGUAGE_KEYS!=='undefined'&&!LANGUAGE_KEYS.includes(save.lang))save.lang='en';
let page='home',trail=[],game=null,filter='all',listPage=0,zoom=1,expanded=false,drag=null,ctx,trayScroll={x:0,y:0};
const tr=(a,b)=>save.lang==='ja'?a:((typeof LOCALES!=='undefined'&&LOCALES[save.lang]&&LOCALES[save.lang][b])||b), name=v=>tr(v.ja,v.en), levels=LEVELS, cats={'森':'Forest','草原':'Plains','水辺':'Waterside','砂漠':'Desert','火山':'Volcano','海':'Sea','夜':'Night'}, cat=c=>c==='純ペントミノ'?tr(c,'Pure pentomino'):tr(c,cats[c]||c);
function persist(){try{localStorage.setItem(store,JSON.stringify(save));}catch{}}
const cache=new Map();function stage(v,l){let id=v.id+'-'+l;if(!cache.has(id))cache.set(id,v.pure?makePureStage(v):makeStage(v,l));return cache.get(id);}
function art(v){return `<img class="dino-art" src="${(window.DINO_ART&&window.DINO_ART[v.id])||'assets/dinos/'+v.id+'.webp'}" alt="${name(v)}" loading="lazy" draggable="false">`;}
/* The encyclopedia shows the real photograph; the collection, the opening and
   the win screen keep the app's own 2D drawing, and the park stands those same
   cut-outs up in 3D. */
function photo(v){let c=credit(v);return `<img class="dino-photo" src="${(window.PHOTO_DATA&&window.PHOTO_DATA[v.id])||(c&&c.file)||'assets/photos/'+v.id+'.webp'}" alt="${name(v)}" loading="lazy" draggable="false">`;}
function cut(v,cls=''){return `<img class="dino-cut ${cls}" src="${(window.CUTOUT_DATA&&window.CUTOUT_DATA[v.id])||'assets/cutouts/'+v.id+'.webp'}" alt="${name(v)}" loading="lazy" draggable="false">`;}
function credit(v){return (window.PHOTO_CREDITS||{})[v.id]||null;}
function creditLine(v){let c=credit(v);
if(!c)return '';
return `<p class="credit-line">${tr('写真','Photo')}：${c.author} · <a href="${c.source}" target="_blank" rel="noopener">${c.license}</a> · Wikimedia Commons</p>`;}
// Use the exact generated puzzle mask, including connecting cells, for all puzzle previews.
const HARD_INDEX=PENTO_CONFIG.cardUnlockLevel;

/* Progression — the app is completely free: every board is open. A collection
   card and the animal's place in the park follow a real clear of HARD; the
   rules live in progression.js for node test.cjs. */
function tierName(t){return [tr('初級','Beginner'),tr('中級','Intermediate'),tr('上級','Advanced')][t]||'';}
function tierOf(i){return i<1?0:i<2?1:2;}
function beginnerCount(v){return (save.clears[v.id+'-0']?1:0)+(save.clears[v.id+'-1']?1:0);}
function levelOpen(){return levelUnlocked();}
function collected(v){return cardUnlocked(save.clears,v.id);}
function collectedTotal(){return DINOS.filter(collected).length;}
function puzzleArt(v,l=0,locked=false){let s=stage(v,l);
return `<svg class="puzzle-art ${locked?'locked-art':''}" viewBox="-.25 -.25 ${s.w+.5} ${s.h+.5}" role="img" aria-label="${locked?tr('未獲得','Locked'):name(v)+' '+tr('パズル完成図','Puzzle preview')}" xmlns="http://www.w3.org/2000/svg">${[...s.mask].map(([k,ink])=>{let [x,y]=xy(k);
return `<rect x="${x}" y="${y}" width="1" height="1" fill="${locked?'#263b48':COLORS[ink]}" ${locked?'':'stroke="#ffffff55" stroke-width=".045"'}/>`;
}).join('')}</svg>`;
}
function guideColor(ink){let c=COLORS[ink];
let a=[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*.58+255*.42));
return '#'+a.map(n=>n.toString(16).padStart(2,'0')).join('');
}
function isReferencePlacement(s,p,i){let q=p[i],ref=s.parts[i];
if(!q?.at)return false;
let actual=q.cells.map(([x,y])=>K(x+q.at[0],y+q.at[1])).sort();
let target=ref.cells.map(([x,y])=>K(x+ref.at[0],y+ref.at[1])).sort();
return actual.length===target.length&&actual.every((k,n)=>k===target[n]);
}
function zoomArt(){let v=chosen;
if(!v)return;
let overlay=document.createElement('div');
overlay.className='photo-overlay';
overlay.setAttribute('role','dialog');
overlay.setAttribute('aria-label',name(v));
overlay.innerHTML=`<button aria-label="${tr('閉じる','Close')}">×</button>${photo(v)}<strong>${name(v)}</strong>${credit(v)?`<small class="overlay-credit">${credit(v).author} · ${credit(v).license} · Wikimedia Commons</small>`:''}`;
overlay.onclick=()=>overlay.remove();
document.body.append(overlay);
}
function favorite(){save.favorites[chosen.id]=!save.favorites[chosen.id];
persist();
render();
}
function parkZone(v){return ({'海':'sea','水辺':'wetland','森':'forest','草原':'plains','火山':'volcano'})[v.category]||(v.category==='砂漠'?'desert':'night');
}
function parkJob(v){const specific={trex:['足音をとどろかせて歩く','Walks with thundering steps'],triceratops:['角をかまえて草を食む','Grazes with horns ready'],stegosaurus:['背中の板を立てる','Raises its back plates'],brachiosaurus:['高い木の葉を食べる','Browses the treetops'],pteranodon:['海の上を滑空する','Glides over the sea'],mosasaurus:['海をゆったり泳ぐ','Cruises the open sea'],velociraptor:['群れで獲物を探す','Hunts with its pack'],spinosaurus:['水辺で魚を待つ','Waits for fish by the water'],ankylosaurus:['尾のハンマーを振る','Swings its tail club'],parasaurolophus:['とさかで鳴く','Calls through its crest'],protoceratops:['砂の巣を掘る','Digs a nest in the sand'],nothosaurus:['岸辺から海へ入る','Slips from shore to sea']};
const byZone={sea:['海を泳ぎ回る','Swims the open water'],wetland:['浅瀬を歩く','Wades the shallows'],forest:['森の木陰を歩く','Walks in the shade'],plains:['草原を歩く','Crosses the plain'],desert:['砂の上を歩く','Walks the dunes'],volcano:['岩山を見おろす','Looks out from the rocks'],night:['夜の闇にまぎれる','Moves through the night']};
return tr(...(specific[v.id]||byZone[parkZone(v)]));
}
function pieceArt(c){let w=Math.max(...c.map(x=>x[0]))+1,h=Math.max(...c.map(x=>x[1]))+1;
return `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${c.map(([x,y])=>`<rect x="${x+.025}" y="${y+.025}" width=".95" height=".95" rx=".08" fill="#879eae" stroke="#526f81" stroke-width=".035"/>`).join('')}</svg>`;
}
function count(v){return levels.filter((_,i)=>save.clears[v.id+'-'+i]).length;}
function total(){return DINOS.reduce((n,v)=>n+count(v),0)+PURE_STAGES.filter(v=>save.clears[v.id+'-0']).length;}
const BOARD_TOTAL=DINOS.length*levels.length+PURE_STAGES.length;
function animal(id){return DINOS.find(v=>v.id===id)||PURE_STAGES.find(v=>v.id===id);}
function cards(mode){let list=DINOS.filter(v=>filter==='all'||v.category===filter),pages=Math.ceil(list.length/16);
listPage=Math.min(listPage,Math.max(0,pages-1));
let shown=list.slice(listPage*16,(listPage+1)*16);
let heading=mode==='collection'?`<p class="collection-note"><strong>${collectedTotal()} / ${DINOS.length}</strong> ${tr('獲得済み · HARDクリアでカードを獲得','collected · Complete HARD to unlock a card')}</p>`:'';
return heading+`<div class="grid">${shown.map(v=>{let locked=mode==='collection'&&!collected(v);
let visual=mode==='play'?puzzleArt(v):mode==='collection'?cut(v,locked?'locked-cut':''):photo(v);
let content=`${visual}<strong>${name(v)}</strong><small>${locked?tr('🔒 HARDクリアで獲得','🔒 Complete HARD to unlock'):mode==='collection'?tr('✓ カード獲得済み','✓ Card collected'):cat(v.category)+' · '+count(v)+'/3'}</small>`;
return locked?`<div class="tile collection-locked" aria-label="${name(v)} ${tr('未獲得','Locked')}">${content}</div>`:`<button class="tile" onclick="${mode==='play'?`choose('${v.id}')`:`detail('${v.id}')`}">${content}${mode!=='collection'?`<div class="progress"><span style="width:${count(v)/3*100}%"></span></div>`:''}</button>`;
}).join('')}</div><div class="pagination"><button onclick="setListPage(${listPage-1})" ${listPage===0?'disabled':''}>‹ ${tr('前へ','Previous')}</button><span>${listPage+1} / ${pages}</span><button onclick="setListPage(${listPage+1})" ${listPage>=pages-1?'disabled':''}>${tr('次へ','Next')} ›</button></div>`;
}
function filters(){return `<div class="filter">${['all',...Object.keys(cats)].map(c=>button(c==='all'?tr('すべて','All'):cat(c),`setFilter('${c}')`,filter===c?'active':'')).join('')}</div>`;
}
function setFilter(c){filter=c;
listPage=0;
render();
}function setListPage(n){listPage=n;
render();
window.scrollTo({top:0,behavior:'instant'});
}let chosen=null;
function choose(id){chosen=animal(id);
go('choose');
}function detail(id){chosen=animal(id);
go('detail');
}
/* ===== ダイナソーパーク — 7つの環境をひとつの絵地図に。ドラッグ・ピンチ・タップ ===== */
let parkApi=null;
function parkZoneList(){return window.DinoPark?DinoPark.zones():[];}
function renderPark(){
  const owned=DINOS.filter(collected);
  const zones=parkZoneList();
  const countIn=k=>owned.filter(v=>parkZone(v)===k).length;
  main.innerHTML=`<section class="park" id="parkRoot">
  <div class="park3d" id="parkStage"></div>
  <div class="park-vignette" aria-hidden="true"></div>
  <div class="park-top">
    <button class="park-back" onclick="back()" aria-label="${tr('戻る','Back')}">←</button>
    <div class="park-title"><strong>${tr('ダイナソーパーク','Dinosaur park')}</strong><span>${owned.length}/${DINOS.length} ${tr('種','species')} · ${new Set(owned.map(parkZone)).size}/7 ${tr('環境','zones')}</span></div>
    <div class="park-zoom"><button onclick="parkReset(event)" aria-label="${tr('全体を見る','See the whole map')}">⤢</button><button onclick="parkZoom(-1)" aria-label="${tr('縮小','Zoom out')}">−</button><button onclick="parkZoom(1)" aria-label="${tr('拡大','Zoom in')}">＋</button></div>
  </div>
  <div class="park-bottom">
    <div class="park-status" id="parkStatus">${owned.length?tr('恐竜をタップするとくらしが見えます','Tap a dinosaur to see it at home'):tr('HARDをクリアして恐竜をパークに呼ぼう','Clear HARD to bring dinosaurs into the park')}</div>
    <div class="park-chips" aria-label="${tr('エリアへ移動','Jump to an area')}">${zones.map(z=>`<button class="${countIn(z.key)?'has':''}" data-zone="${z.key}" onclick="parkFly('${z.key}',event)">${tr(z.ja,z.en)}${countIn(z.key)?`<i>${countIn(z.key)}</i>`:''}</button>`).join('')}</div>
  </div>
  ${owned.length?'':'<div class="park-empty-card"><strong>'+tr('まだ恐竜がいません','No dinosaurs yet')+'</strong><span>'+tr('コレクションと同じで、その恐竜のHARDをクリアすると、このパークに登場します。','As in the collection, a dinosaur moves in once you clear its HARD board.')+'</span><button onclick="go(\'play\')">'+tr('パズルを遊ぶ','Play a puzzle')+'</button></div>'}
  <div class="park-hint" id="parkHint">${tr('1本指でスクロール ・ 2本指でズーム ・ 恐竜をタップ','One finger to pan · pinch to zoom · tap a dinosaur')}</div>
  </section>`;
  const host=$('#parkStage');
  const hint=$('#parkHint');
  if(hint)setTimeout(()=>hint.classList.add('fade'),6500);
  if(window.DinoPark&&host){
    try{parkApi=DinoPark.mount(host,{
      tr,
      animals:owned.map(v=>({id:v.id,key:parkZone(v),name:name(v),job:parkJob(v),bodyLength:v.length,habitat:cat(v.category)+' · '+tr('体長','Length')+' '+v.length+'m'})),
      onSelect:b=>{const st=$('#parkStatus');if(st)st.textContent=b.name+'：'+b.job;},
      onOpenBook:id=>{detail(id);}
    });
    }catch(err){parkApi=null;if(host)host.innerHTML='<div class="park-fallback">'+tr('この端末ではパークを表示できません。','This device cannot show the park.')+'</div>';}
  }
}
function parkFly(key,e){e?.stopPropagation?.();$('#parkHint')?.classList.add('fade');
document.querySelectorAll('.park-chips button').forEach(b=>b.classList.toggle('active',b.dataset.zone===key));
if(parkApi)parkApi.flyTo(key);
}
function parkReset(e){e?.stopPropagation?.();document.querySelectorAll('.park-chips button').forEach(b=>b.classList.remove('active'));
if(parkApi)parkApi.resetView();
}
function parkZoom(dir){if(parkApi)parkApi.zoom(dir>0?.82:1.22);}

function tone(win=false){if(!save.sound)return;try{ctx??=new (window.AudioContext||window.webkitAudioContext)();ctx.resume();for(let [i,f] of (win?[523,659,784,1047]:[520]).entries()){let o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.09;o.frequency.value=f;g.gain.setValueAtTime(.065,t);g.gain.exponentialRampToValueAtTime(.001,t+.14);o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+.15);}}catch{}}
/* ---- BGM ----------------------------------------------------------------
   One <audio> element, kept in the document (WKWebView controls a detached
   Audio object poorly) and driven by a single wanted/not-wanted rule:
   the music may sound only while the BGM setting is on, audio has been
   unlocked by a tap, and the app is in the foreground. Stopping pauses it,
   rewinds it and leaves it muted, so a late or refused play() promise can
   never leave sound running after the switch is turned off.                 */
let bgmAudio=null,audioUnlocked=false,bgmFade=0;
/* The track is mastered loud (about -13 dBFS RMS, peaks at 0 dBFS), so the old
   16 % start level drowned the effects on a phone speaker. The default is now
   the "small" step and the music eases in over 1.2 s instead of starting at
   full level on the first tap. */
const BGM_VOL={low:.055,mid:.10,high:.17};
function bgmLevel(){return BGM_VOL[save.bgmVol]??BGM_VOL.low;}
function bgmWanted(){return !!save.bgm&&audioUnlocked&&!document.hidden;}
function bgmEl(){if(!bgmAudio){bgmAudio=new Audio('assets/audio/park-theme.mp3');bgmAudio.loop=true;bgmAudio.volume=0;bgmAudio.preload='auto';bgmAudio.setAttribute('playsinline','');bgmAudio.setAttribute('aria-hidden','true');try{document.body.appendChild(bgmAudio);}catch{}}return bgmAudio;}
function stopBgm(){clearInterval(bgmFade);if(!bgmAudio)return;try{bgmAudio.pause();bgmAudio.currentTime=0;bgmAudio.volume=0;}catch{}bgmAudio.muted=true;}
function fadeBgm(to,ms){clearInterval(bgmFade);if(!bgmAudio)return;let a=bgmAudio,from=a.volume||0,t0=performance.now();
bgmFade=setInterval(()=>{let k=Math.min(1,(performance.now()-t0)/ms);a.volume=from+(to-from)*k;if(k>=1)clearInterval(bgmFade);},40);}
function startBgm(){let a=bgmEl();a.muted=false;let p=a.play();if(p&&p.then)p.then(()=>{if(!bgmWanted())stopBgm();else fadeBgm(bgmLevel(),1200);}).catch(()=>{});}
function syncBgm(){if(bgmWanted())startBgm();else stopBgm();}
function unlockAudio(){audioUnlocked=true;syncBgm();}
/* the first tap unlocks audio; every later tap (re)starts the music, because iOS
   may refuse a play() that was not made inside a gesture (after returning from
   the background, for example). */
document.addEventListener('pointerdown',()=>{if(!audioUnlocked)unlockAudio();else if(bgmWanted()&&bgmAudio&&bgmAudio.paused)startBgm();},{passive:true});
document.addEventListener('visibilitychange',syncBgm);
window.addEventListener('pagehide',stopBgm);window.addEventListener('pageshow',syncBgm);
function vibrate(ms=20){if(save.vibration&&navigator.vibrate)navigator.vibrate(ms);}
async function shareGame(){let data={title:'PENTO DINOS',text:tr('恐竜のパズルを遊ぼう！','Play the dinosaur puzzle!'),url:location.protocol.startsWith('http')?location.origin+location.pathname:''};try{if(navigator.share&&data.url)await navigator.share(data);else if(navigator.clipboard&&data.url){await navigator.clipboard.writeText(data.url);alert(tr('URLをコピーしました。','URL copied.'));}else alert(tr('Safari検証版のURLを共有してください。','Share the Safari preview URL.'));}catch{}}
function clone(v){return JSON.parse(JSON.stringify(v));}
function restore(s,raw){if(!Array.isArray(raw)||raw.length!==s.parts.length)return null;let p=startPieces(s);for(let i=0;i<p.length;i++){let q=raw[i];if(!q||!Array.isArray(q.cells))return null;let c=s.parts[i].cells,forms=[];for(let f=0;f<2;f++){for(let r=0;r<4;r++){forms.push(JSON.stringify(c));c=rotate(c);}c=flip(c);}if(!forms.includes(JSON.stringify(q.cells)))return null;p[i].cells=q.cells;if(q.at){if(!Array.isArray(q.at)||q.at.length!==2||!q.at.every(Number.isInteger)||!valid(s,p,i,q.at))return null;p[i].at=q.at;}}return p;}
function start(id,l){let v=animal(id);let s=stage(v,l),p=restore(s,save.boards[s.id])||startPieces(s);game={s,p,sel:p.findIndex(p=>!p.at),hint:null,hintRot:false,history:[]};zoom=1;expanded=false;trayScroll={x:0,y:0};save.last={id,l};saveGame();if(solved(s,p)){finish();return;}go('game');}
function saveGame(){if(!game)return;save.boards[game.s.id]=clone(game.p);persist();}
function checkpoint(){game.history.push(clone(game.p));if(game.history.length>80)game.history.shift();game.hint=null;}
function pick(i){game.sel=i;game.hint=null;game.hintRot=false;renderGame();}
function transformPiece(kind){if(game.sel<0)return;checkpoint();let p=game.p[game.sel];p.at=null;p.cells=kind==='r'?rotate(p.cells):kind==='v'?rotate(rotate(flip(p.cells))):flip(p.cells);game.hint=null;game.hintRot=false;saveGame();renderGame();}
function removePiece(){if(game.sel<0||!game.p[game.sel].at)return;checkpoint();game.p[game.sel].at=null;game.hint=null;game.hintRot=false;saveGame();renderGame();}
function undo(){if(!game.history.length)return;game.p=game.history.pop();game.hint=null;game.hintRot=false;game.sel=game.p.findIndex(p=>!p.at);saveGame();renderGame();}
function hint(){if(!save.hints||game.sel<0)return;let p=game.s.parts[game.sel];game.hint=new Set(p.cells.map(([x,y])=>K(x+p.at[0],y+p.at[1])));game.hintRot=JSON.stringify(game.p[game.sel].cells)!==JSON.stringify(p.cells);renderGame();}
function place(i,x,y,snap=true){if(i<0)return false;let a=[[x,y]];if(snap)a.push(...dirs.map(([u,v])=>[x+u,y+v]));let target=a.find(t=>valid(game.s,game.p,i,t));if(!target)return false;checkpoint();game.p[i].at=target;vibrate(12);game.sel=game.p.findIndex(p=>!p.at);tone();if(solved(game.s,game.p)){finish();return true;}saveGame();renderGame();return true;}
function finish(){let v=game.s.v;game.newCard=!v.pure&&game.s.l>=HARD_INDEX&&!collected(v);save.clears[game.s.id]=true;delete save.boards[game.s.id];save.last={id:v.id,l:game.s.l};persist();tone(true);vibrate(30);go('win');}
function reset(){if(!confirm(tr('この盤面を最初からやり直しますか？','Restart this puzzle?')))return;delete save.boards[game.s.id];start(game.s.v.id,game.s.l);}
function setZoom(d){zoom=Math.min(2.5,Math.max(1,zoom+d));renderGame();}
function renderGame(){let {s,p,sel}=game,occ=new Map();document.body.className=(save.size==='normal'?'':save.size)+' playing'+(save.reduceMotion?' reduce-motion':'');let correct=p.map((_,i)=>isReferencePlacement(s,p,i));p.forEach((q,i)=>{if(q.at)q.cells.forEach(([x,y])=>occ.set(K(x+q.at[0],y+q.at[1]),i));});let remaining=p.filter(q=>!q.at).length;main.innerHTML=`<section class="panel game-panel"><div class="game-heading"><div><small>${cat(s.v.category)} · ${s.v.pure?'PURE':levels[s.l]}</small><h1>${name(s.v)}</h1></div><div class="game-preview">${puzzleArt(s.v,s.l)}<small>${tr('完成図','Preview')}</small></div></div><div class="board-toolbar"><strong>${tr('残り','Remaining')} ${remaining}/${p.length}</strong><div class="zoom-buttons" aria-label="${tr('盤面の拡大','Board zoom')}">${button('−','setZoom(-.25)')}${button('＋','setZoom(.25)')}</div></div><div class="boardwrap"><div id="board" class="board" style="grid-template-columns:repeat(${s.w},1fr);width:calc(min(100%,calc((var(--wrapH,min(43vh,340px)) - 8px)*${(s.w/s.h).toFixed(4)}))*${zoom})">${Array.from({length:s.w*s.h},(_,i)=>{let x=i%s.w,y=Math.floor(i/s.w),k=K(x,y),ink=s.mask.get(k),idx=occ.get(k);return `<div class="cell ${!ink?'void':''} ${idx!==undefined?'placed':''} ${idx===sel?'sel':''} ${game.hint?.has(k)?'hint':''}" data-x="${x}" data-y="${y}" data-i="${idx??-1}" ${ink?`style="background:${idx!==undefined?(correct[idx]?COLORS[ink]:'#879eae'):guideColor(ink)}"`:''}></div>`;}).join('')}</div></div><p class="status" id="status" aria-live="polite">${game.hintRot?tr('この向きでは置けません。回転して形を合わせよう。','Not in this orientation. Rotate the piece to fit.'):tr('正しい形と位置だけ色が付きます。ピースを選んで配置。','Only a correct shape and position reveals color. Select and place a piece.')}</p><div class="tray-heading"><strong>${tr('ピース一覧','Pieces')}</strong><span>${sel>=0?tr('選択中','Selected')+' '+(sel+1):''}</span>${button(expanded?tr('たたむ','Collapse'):tr('広げる','Expand'),'expanded=!expanded;renderGame()')}</div><div id="tray" class="tray ${expanded?'open':''}">${p.map((q,i)=>!q.at?`<button data-i="${i}" class="piece ${i===sel?'selected':''}" aria-label="${tr('ピース','Piece')} ${i+1}">${pieceArt(q.cells)}<span class="mini">${i+1}</span></button>`:'').join('')}</div><div class="game-actions">${button('↻ '+tr('回転','Rotate'),"transformPiece('r')")}${button('⇄ '+tr('左右反転','Flip H'),"transformPiece('f')")}${button('⇅ '+tr('上下反転','Flip V'),"transformPiece('v')")}${button('↶ '+tr('戻す','Undo'),'undo()')}${button(tr('取り外す','Remove'),'removePiece()')}</div><div class="game-secondary">${save.hints?button('✦ '+tr('ヒント','Hint'),'hint()'):''}${button(tr('やり直し','Restart'),'reset()')}<label><input type="checkbox" ${save.hints?'checked':''} onchange="option('hints',this.checked)">${tr('ヒントON','Hints on')}</label><label class="bgm-label"><input type="checkbox" ${save.bgm?'checked':''} onchange="option('bgm',this.checked)">BGM</label></div><small class="game-help">${expanded?tr('ピースをドラッグして盤面へ。タップで選んで置くこともできます。','Drag a piece onto the board, or tap a piece and then a cell.'):tr('ピース一覧は横にスワイプできます。','Swipe the piece tray sideways.')}</small></section>`;
$('#tray').addEventListener('pointerdown',beginDrag);$('#board').addEventListener('pointerdown',beginDrag);let tray=$('#tray');if(tray){tray.scrollLeft=trayScroll.x;tray.scrollTop=trayScroll.y;tray.addEventListener('scroll',()=>{trayScroll={x:tray.scrollLeft,y:tray.scrollTop};},{passive:true});}}
/* ---- dragging ------------------------------------------------------------
   A piece can always be dragged, in both tray layouts: the tray and the board
   are touch-action:none, so iOS never turns the gesture into a scroll and never
   cancels the pointer. Scrolling is done here instead — sideways on the compact
   tray row, and anywhere on a zoomed board — and only when the gesture is
   clearly along that axis, so an upward drag toward the board is never lost. */
function beginDrag(e){if(e.button!==0||(drag&&drag.id!==e.pointerId))return;let el=e.target.closest('[data-i]');if(!el)return;let i=Number(el.dataset.i),board=el.classList.contains('cell');if(i<0&&!board)return;drag={id:e.pointerId,i,board,x:e.clientX,y:e.clientY,el,active:false,scroll:false,pan:null};if(board&&e.cancelable)e.preventDefault();}
function ghostFor(i){let g=document.createElement('div');g.className='ghost';g.innerHTML=pieceArt(game.p[i].cells);let cell=$('#board').getBoundingClientRect().width/game.s.w;g.style.width=cell*(Math.max(...game.p[i].cells.map(c=>c[0]))+1)+'px';g.style.height=cell*(Math.max(...game.p[i].cells.map(c=>c[1]))+1)+'px';document.body.append(g);return g;}
function canScroll(el,axis){return el?(axis==='x'?el.scrollWidth>el.clientWidth+1:el.scrollHeight>el.clientHeight+1):false;}
window.addEventListener('pointermove',e=>{let d=drag;if(!d||e.pointerId!==d.id)return;let dx=e.clientX-d.x,dy=e.clientY-d.y;
  if(d.scroll){let tray=$('#tray');if(tray)tray.scrollLeft=d.scrollLeft-(e.clientX-d.scrollX);if(e.cancelable)e.preventDefault();return;}
  if(d.pan){let wrap=document.querySelector('.boardwrap');if(wrap){wrap.scrollLeft=d.pan.left-(e.clientX-d.pan.x);wrap.scrollTop=d.pan.top-(e.clientY-d.pan.y);}if(e.cancelable)e.preventDefault();return;}
  if(d.ghost){d.ghost.style.left=e.clientX+'px';d.ghost.style.top=(e.clientY-10)+'px';if(e.cancelable)e.preventDefault();return;}
  if(d.active)return;
  if(Math.hypot(dx,dy)<12)return;
  if(d.board&&d.i<0){let wrap=document.querySelector('.boardwrap');if(!canScroll(wrap,'x')&&!canScroll(wrap,'y'))return;d.active=true;d.pan={left:wrap.scrollLeft,top:wrap.scrollTop,x:d.x,y:d.y};if(e.cancelable)e.preventDefault();return;}
  if(!d.board&&Math.abs(dx)>=12&&Math.abs(dx)>Math.abs(dy)*1.4&&canScroll($('#tray'),'x')){d.scroll=true;d.scrollX=d.x;d.scrollLeft=$('#tray').scrollLeft;if(e.cancelable)e.preventDefault();return;}
  d.active=true;d.ghost=ghostFor(d.i);d.ghost.style.left=e.clientX+'px';d.ghost.style.top=(e.clientY-10)+'px';if(e.cancelable)e.preventDefault();},{passive:false});
function tapPlace(x,y){if(game.sel<0)return false;let p=game.p[game.sel],first=p.cells[0];return place(game.sel,x-first[0],y-first[1],false)||place(game.sel,x,y,false)||place(game.sel,x,y,true);}
function endDrag(e,cancel=false){let d=drag;if(!d||e.pointerId!==d.id)return;drag=null;let rect=d.ghost?d.ghost.getBoundingClientRect():null;if(d.ghost)d.ghost.remove();if(cancel||d.scroll||d.pan)return;
  if(d.active&&d.i>=0){let tray=$('#tray').getBoundingClientRect();if(d.board&&e.clientY>=tray.top-6&&e.clientY<=tray.bottom+10){game.sel=d.i;removePiece();return;}if(!rect)return;
    let b=$('#board').getBoundingClientRect(),cell=b.width/game.s.w,x=Math.round((rect.left-b.left)/cell),y=Math.round((rect.top-b.top)/cell);game.sel=d.i;
    if(!place(d.i,x,y)&&!place(d.i,Math.floor((e.clientX-b.left)/cell),Math.floor((e.clientY-b.top)/(b.height/game.s.h)))){renderGame();let st=$('#status');if(st)st.textContent=tr('そこには置けません。','Cannot place here.');}
    return;}
  if(d.board){if(d.i>=0)pick(d.i);else if(!tapPlace(Number(d.el.dataset.x),Number(d.el.dataset.y))){let st=$('#status');if(st)st.textContent=tr('そこには置けません。','Cannot place here.');}return;}
  if(d.i>=0)pick(d.i);}
window.addEventListener('pointerup',e=>endDrag(e));
function render(){if(window.DinoPark)DinoPark.unmount();
parkApi=null;
document.documentElement.lang=(typeof LANGUAGE_TAGS!=='undefined'&&LANGUAGE_TAGS[LANGUAGE_KEYS.indexOf(save.lang)])||save.lang;
document.body.className=(save.size==='normal'?'':save.size)+(page==='game'?' playing':'')+(save.reduceMotion?' reduce-motion':'')+(page==='town'?' park-mode':'');
$('#back').disabled=page==='home';
$('#back').style.visibility=page==='home'?'hidden':'';
$('#back').textContent=tr('← 戻る','← Back');
$('#settings').textContent=tr('設定','Settings');
$('#settings').disabled=page==='settings';
document.querySelectorAll('.nav button').forEach((b,i)=>{let p=['home','play','book','collection','town'][i];
b.textContent=[tr('ホーム','Home'),tr('遊ぶ','Play'),tr('図鑑','Book'),tr('コレクション','Collection'),tr('パーク','Park')][i];
b.classList.toggle('active',page===p);
});
if(page==='home'){let last=save.last&&animal(save.last.id);
let v=last||DINOS[0];
main.innerHTML=`<section class="panel hero"><small>T-MAKS · PENTO SERIES · ${tr('150種の恐竜・465盤面','150 species · 465 boards')}</small><h1>PENTO DINOS</h1><p>${tr('世界の恐竜と古生物を、組み立てよう。','Build the prehistoric world, piece by piece.')}</p>${v.pure?puzzleArt(v):photo(v)}${last&&save.boards[v.id+'-'+save.last.l]?button(tr('続きから始める','Continue')+` · ${name(v)}`,`start('${v.id}',${save.last.l})`,'primary'):button(tr('パズルを始める','Start puzzle'),`go('play')`,'primary')}</section><section class="panel"><h2>${tr('発見の記録','Your discoveries')}</h2><strong>${DINOS.filter(count).length} / ${DINOS.length} ${tr('種類','species')}</strong><p>${total()} / ${BOARD_TOTAL} ${tr('盤面クリア','stages cleared')}</p><div class="progress"><span style="width:${total()/BOARD_TOTAL*100}%"></span></div></section><div class="grid">${[['🦴',tr('パズル','Puzzle'),'play'],['⬟',tr('純ペントミノ15面','15 pure pentomino puzzles'),'pure'],['📖',tr('恐竜図鑑','Dinosaur book'),'book'],['🏆',tr('コレクション','Collection'),'collection'],['🌋',tr('ダイナソーパーク','Dinosaur park'),'town'],['📅',tr('日替わり','Daily'),'daily'],['🏅',tr('実績','Achievements'),'achievements'],['↗',tr('シェア','Share'),'share'],['⚙️',tr('設定','Settings'),'settings']].map(([i,t,p])=>button(i+' '+t,p==='daily'?'daily()':p==='share'?'shareGame()':`go('${p}')`,p==='town'?'home-park-link':'')).join('')}</div>`;
}
else if(page==='town'){renderPark();
}
else if(page==='achievements'){let badges=[[tr('最初の一歩','First puzzle'),total()>=1],[tr('5面クリア','Five stages'),total()>=5],[tr('図鑑カードを獲得','Card collector'),collectedTotal()>=1],[tr('10種をクリア','Ten species'),DINOS.filter(v=>count(v)).length>=10],[tr('1つの環境を制覇','One whole environment'),Object.keys(cats).some(c=>DINOS.filter(v=>v.category===c).every(v=>count(v)===3))],[tr('30面クリア','Thirty stages'),total()>=30]];
main.innerHTML=`<section class="panel"><h1>${tr('実績・バッジ','Achievements and badges')}</h1><div class="badge-list">${badges.map(([label,won])=>`<div class="badge-card ${won?'won':''}"><b>${won?'★':'☆'}</b><span>${label}</span><small>${won?tr('達成','Unlocked'):tr('未達成','Locked')}</small></div>`).join('')}</div></section>`;
}
else if(['play','book','collection'].includes(page)){main.innerHTML=`<section class="panel"><h1>${page==='play'?tr('恐竜を選ぶ','Choose a dinosaur'):page==='book'?tr('恐竜図鑑','Dinosaur encyclopedia'):tr('コレクション','Collection')}</h1>${filters()}${cards(page)}${page==='play'?button(tr('純ペントミノ15面へ','15 pure pentomino puzzles'),'go("pure")','primary'):''}${page==='book'?button(tr('写真クレジット','Photo credits'),"go('photos')")+button(tr('遊びかた','How to play'),"go('howto')"):''}</section>`;
}
else if(page==='photos'){let rows=DINOS.map(v=>{let c=credit(v);
return `<li><a href="${c?c.source:'#'}" target="_blank" rel="noopener"><strong>${name(v)}</strong><span>${c?c.author+' · '+c.license:'—'}</span></a></li>`;}).join('');
main.innerHTML=`<section class="panel"><h1>${tr('写真クレジット','Photo credits')}</h1><p class="note">${tr('図鑑の150種は、Wikimedia Commonsの実写写真（骨格標本・化石・博物館の復元展示）です。撮影者とライセンスは下のとおりで、CC0・パブリックドメイン・CC BY（一部CC BY-SA）のみを使っています。','All 150 book entries are real photographs of skeletons, fossils and museum mounts from Wikimedia Commons. Photographers and licences are listed below; only CC0, public domain, CC BY and a few CC BY-SA files are used.')}</p><ul class="credit-list">${rows}</ul></section>`;
}
else if(page==='howto'){main.innerHTML=`<section class="panel"><h1>${tr('遊びかた','How to play')}</h1><p>${tr('恐竜のシルエットを、ピースで埋めていきます。1面のピースは最大15個。EASY 3〜5、NORMAL 6〜10、HARD 11〜15個です。','Fill the dinosaur silhouette with pieces. A board uses at most fifteen: EASY 3-5, NORMAL 6-10, HARD 11-15.')}</p><ul class="nat-facts"><li>${tr('ピースはドラッグでも、タップして置くのでもかまいません。','Drag a piece, or tap a piece and then a cell.')}</li><li>${tr('回転・左右反転・上下反転ができます。','Pieces can be rotated and flipped.')}</li><li>${tr('正しい形と位置に置くと、盤面に色がつきます。','A piece reveals colour only when both shape and position are right.')}</li><li>${tr('HARDをクリアすると、図鑑カードとパークへの登場が解放されます。','Clear HARD to unlock the card and the park home.')}</li></ul><p class="note">${tr('すべて無料で、最初から遊べます。','Everything is free from the start.')}</p></section>`;
}
else if(page==='pure'){main.innerHTML=`<section class="panel"><h1>${tr('純ペントミノ・15面','Pure pentomino · 15 puzzles')}</h1><p>${tr('F・I・L・P・N・T・U・V・W・X・Y・Zの12種類を各1個使用。別解も正解です。','Use F, I, L, P, N, T, U, V, W, X, Y and Z once each. Alternative tilings count.')}</p><div class="grid">${PURE_STAGES.map(v=>`<button class="tile" onclick="start('${v.id}',0)">${puzzleArt(v)}<strong>${name(v)} ${save.clears[v.id+'-0']?'✓':''}</strong><small>60 ${tr('マス','cells')} · 12 ${tr('ピース','pieces')}</small></button>`).join('')}</div></section>`;
}
else if(page==='choose'){main.innerHTML=`<section class="panel detail"><h1>${name(chosen)}</h1>${puzzleArt(chosen)}<p>${tr('難易度を選んでください。','Choose your difficulty.')}</p><p class="note">${tr('すべての面を無料で遊べます。難易度はピースの数で決まります。','Every board is free. Difficulty is simply how many pieces it uses.')}</p><div class="difficulty-list">${levels.map((l,i)=>{const tier=tierOf(i),done=save.clears[chosen.id+'-'+i]===true;
return `<button class="difficulty-card tier-${tier}" onclick="start('${chosen.id}',${i})"><span class="tier-dot t${tier}"></span>${puzzleArt(chosen,i)}<span><strong>${l}${done?' ✓':''}</strong><small class="tier-name">${tierName(tier)} · ${stage(chosen,i).parts.length} ${tr('ピース','pieces')}</small>${i===HARD_INDEX?`<small>★ ${tr('カード獲得条件','Card unlock')}</small>`:''}</span></button>`;
}).join('')}</div><p class="note">${tr('HARDをクリアすると、その恐竜のカードがコレクションに加わり、パークに登場します。','Clear HARD to add that dinosaur’s card to the collection and bring it into the park.')}</p></section>`;
}
else if(page==='detail'){let v=chosen;
main.innerHTML=`<section class="panel detail"><span class="badge">${cat(v.category)}</span><h1>${name(v)}</h1><button class="photo-button" onclick="zoomArt()" aria-label="${tr('写真を拡大','Enlarge the photo')}">${photo(v)}</button><p>${tr(v.descJa,v.descEn)}</p><div class="dino-facts"><div><small>${tr('体長','Length')}</small><strong>${v.length} m</strong></div><div><small>${tr('体重','Weight')}</small><strong>${v.weight>=1000?(v.weight/1000).toFixed(1)+' t':v.weight+' kg'}</strong></div><div><small>${tr('時代','Period')}</small><strong>${tr(v.periodJa,v.periodEn)}</strong></div><div><small>${tr('食性','Diet')}</small><strong>${tr(v.dietJa,v.dietEn)}</strong></div><div class="wide"><small>${tr('生息地','Habitat')}</small><strong>${tr(v.habitatJa,v.habitatEn)}</strong></div></div><p>${tr('パズル達成','Puzzles completed')} ${count(v)}/3</p>${creditLine(v)}<p class="note">${tr('写真の出典・撮影者・ライセンスは「写真クレジット」に一覧しています。','Photo sources, photographers and licences are listed under Photo credits.')}</p>${button(save.favorites[v.id]?'★ '+tr('お気に入り','Favorite'):'☆ '+tr('お気に入りに追加','Add favorite'),'favorite()')} ${button(tr('この恐竜で遊ぶ','Play this dinosaur'),`choose('${v.id}')`,'primary')}</section>`;
}
else if(page==='settings'){main.innerHTML=`<section class="panel"><h1>${tr('設定','Settings')}</h1><p class="setting-row"><span>${tr('言語','Language')}</span> <select onchange="option('lang',this.value)">${LANGUAGE_KEYS.map((c,i)=>`<option value="${c}" ${save.lang===c?'selected':''}>${LANGUAGE_NAMES[i]}</option>`).join('')}</select></p><p class="setting-row"><span>${tr('文字サイズ','Text size')}</span> <select onchange="option('size',this.value)">${['normal','large','xlarge'].map((s,i)=>`<option value="${s}" ${save.size===s?'selected':''}>${tr(['標準','大','特大'][i],['Normal','Large','Extra large'][i])}</option>`).join('')}</select></p><p><label><input type="checkbox" ${save.hints?'checked':''} onchange="option('hints',this.checked)"> ${tr('ヒントを使う（正解位置のみ・無制限）','Hints (position only, unlimited)')}</label></p><p><label><input type="checkbox" ${save.sound?'checked':''} onchange="option('sound',this.checked)"> ${tr('効果音','Sound effects')}</label></p><p><label><input type="checkbox" ${save.bgm?'checked':''} onchange="option('bgm',this.checked)"> ${tr('BGM（画面を操作すると再生）','BGM (starts after a tap)')}</label></p><p class="setting-row"><span>${tr('BGMの音量','BGM volume')}</span> <select onchange="option('bgmVol',this.value)">${[['low',tr('小','Low')],['mid',tr('中','Medium')],['high',tr('大','High')]].map(([v,t])=>`<option value="${v}" ${save.bgmVol===v?'selected':''}>${t}</option>`).join('')}</select></p><p><label><input type="checkbox" ${save.vibration?'checked':''} onchange="option('vibration',this.checked)"> ${tr('振動（対応端末のみ）','Vibration (supported devices)')}</label></p><p><label><input type="checkbox" ${save.reduceMotion?'checked':''} onchange="option('reduceMotion',this.checked)"> ${tr('アニメーションを軽減','Reduce animation')}</label></p></section><section class="panel"><h2>${tr('プラン','Your plan')}</h2><p class="pro-owned">✓ ${tr('完全無料・全465盤面が遊べます。','Completely free — all 465 boards are open.')}</p><p class="note">${tr('アプリ内課金はありません。進行状況はこの端末に保存されます。','No in-app purchases. Your progress is saved on this device.')}</p></section><section class="panel settings-about"><h2>${tr('このアプリについて','About')}</h2><p>${tr('バージョン '+PENTO_CONFIG.version,'Version '+PENTO_CONFIG.version)} · ${tr('150種の恐竜・465盤面','150 species · 465 boards')}</p><p>${tr('オフラインで遊べます。進行状況はこの端末に保存されます。','Offline play. Your progress is saved on this device.')}</p><p>${tr('料金はかかりません。図鑑の写真は「写真クレジット」に、キャラクターの絵はオリジナルと記載しています。','No charge. Photographs are credited under Photo credits; the character art is original.')}</p><p><a href="privacy.html" target="_blank" rel="noopener">${tr('プライバシーポリシー','Privacy policy')}</a></p></section>`;
}
else if(page==='game')renderGame();
else if(page==='win'){let v=game.s.v;
if(v.pure){main.innerHTML=`<section class="panel hero detail"><h1>🎉 ${tr('完成！','Completed!')}</h1>${puzzleArt(v)}<h2>${name(v)}</h2><p>${tr('12種類を各1個ずつ使用した60マスの盤面です。','A 60-cell board using each of the 12 pieces once.')}</p>${button(tr('純ペントミノ一覧','Pure pentomino list'),"go('pure')")} ${button(tr('次の問題','Next puzzle'),PURE_STAGES.indexOf(v)<14?`start('${PURE_STAGES[PURE_STAGES.indexOf(v)+1].id}',0)`:`go('pure')`,'primary')}</section>`;
}else main.innerHTML=`<section class="panel hero detail"><h1>🎉 ${tr('完成！','Completed!')}</h1>${collected(v)?cut(v):puzzleArt(v,game.s.l)}<h2>${name(v)} · ${levels[game.s.l]}</h2>${game.newCard?`<p class="reward">🎉 ${tr('図鑑カード ゲット！コレクションに追加しました。','Dinosaur card unlocked! Added to your collection.')}</p>${button(tr('コレクションを見る','View collection'),"go('collection')")}`:!collected(v)?`<p>${tr('HARDをクリアすると図鑑カードを獲得できます。','Complete HARD to unlock the dinosaur card.')}</p>`:''}<p>${tr(v.descJa,v.descEn)}</p>${button(tr('図鑑で見る','View in book'),`detail('${v.id}')`)} ${button(tr('次の難易度','Next difficulty'),game.s.l<levels.length-1?`start('${v.id}',${game.s.l+1})`:`go('play')`,'primary')}</section>`;
}
if(page!=='home'&&page!=='game')main.insertAdjacentHTML('beforeend',button(tr('← 戻る','← Back'),'back()'));
}
function option(k,v){save[k]=v;
if(k==='hints'){if(game){game.hint=null;game.hintRot=false;}}if(k==='lang'&&typeof LANGUAGE_TAGS!=='undefined')document.documentElement.lang=LANGUAGE_TAGS[LANGUAGE_KEYS.indexOf(save.lang)]||save.lang;
persist();
if(k==='bgm')syncBgm();
if(k==='bgmVol'){if(bgmWanted())fadeBgm(bgmLevel(),400);}
if(k==='lang'||k==='size'||k==='hints'||k==='reduceMotion')render();
}
function daily(){let day=Math.floor(Date.now()/86400000);
start(DINOS[day%DINOS.length].id,day%levels.length);
}


function go(p){if(p!==page){if(p==='home')trail=[];else{trail.push(page);if(trail.length>24)trail.shift();}page=p;}render();}
function back(){page=trail.pop()||'home';render();}
function button(t,call,cls=''){return `<button class="${cls}" onclick="${call}">${t}</button>`;}
/* A short, low call for each animal: bigger animals sound lower. */
function animalSound(id){if(!save.sound)return;
try{ctx??=new (window.AudioContext||window.webkitAudioContext)();ctx.resume();
const v=DINOS.find(x=>x.id===id)||PURE_STAGES[0];
let f=v.length>=8?120:v.length>=4?170:v.length>=2?230:300,t=ctx.currentTime;
for(let i=0;i<2;i++){let o=ctx.createOscillator(),g=ctx.createGain();
o.type='sawtooth';
o.frequency.setValueAtTime(f*(1+i*.18),t+i*.10);
o.frequency.exponentialRampToValueAtTime(f*.72,t+i*.10+.22);
g.gain.setValueAtTime(.001,t+i*.10);
g.gain.linearRampToValueAtTime(.05,t+i*.10+.03);
g.gain.exponentialRampToValueAtTime(.001,t+i*.10+.30);
o.connect(g);g.connect(ctx.destination);o.start(t+i*.10);o.stop(t+i*.10+.32);}}catch{}}

render();
if(!save.reduceMotion&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  let openingIds=['trex','triceratops','stegosaurus','pteranodon','brachiosaurus','spinosaurus','ankylosaurus','parasaurolophus'],choices=openingIds.filter(id=>id!==save.lastIntro),id=choices[Math.floor(Math.random()*choices.length)],v=DINOS.find(x=>x.id===id)||DINOS[0];
  save.lastIntro=id;persist();
  let intro=document.createElement('div');
  intro.className='intro dino-intro';
  intro.innerHTML=`<div class="dino-intro-card">
    <small>T-MAKS · PENTO SERIES</small>
    <strong>PENTO DINOS</strong>
    <p>${tr('今日の恐竜：','Today’s dinosaur: ')}${name(v)}</p>
    <div class="dino-intro-stage"><span class="dino-intro-shadow"></span>
      <img class="dino-intro-art" src="assets/cutouts/${v.id}.webp" alt="${name(v)}" draggable="false"></div>
    <div class="intro-buttons"><button class="primary intro-start">${tr('はじめる','Start!')}</button><button class="intro-skip">${tr('スキップ','Skip')}</button></div>
  </div>`;
  document.body.append(intro);
  intro.querySelector('.intro-start').onclick=()=>{unlockAudio();animalSound(v.id);intro.classList.add('leaving');setTimeout(()=>intro.remove(),560);};
  intro.querySelector('.intro-skip').onclick=()=>intro.remove();
}
