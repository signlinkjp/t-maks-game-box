'use strict';
// 犬のピクセル画は dist/art.js にRLEで圧縮してある。必要なときにだけ解いて
// stage.image として返す（見た目はそのまま、読み込みと容量だけ軽い）。
function decodeArt(code){
  const cut=code.indexOf('|'), width=Number(code.slice(0,cut));
  return code.slice(cut+1).split('/').map(row=>{
    let line='', i=0;
    while(i<row.length){
      if(row[i]==='*'){
        let j=i+1, n=0;
        while(j<row.length&&row[j]>='A'&&row[j]<='Z'){n=n*26+(row.charCodeAt(j)-64);j++;}
        line+=row[j].repeat(n);
        i=j+1;
      } else line+=row[i++];
    }
    return line.length<width?line+'.'.repeat(width-line.length):line;
  });
}
const artPool=window.STAGE_ART||[];
for(const stage of window.STAGES||[]){
  if(!Number.isInteger(stage.art)||stage.image!==undefined)continue;
  let rows=null;
  Object.defineProperty(stage,'image',{enumerable:true,configurable:true,get(){rows??=decodeArt(artPool[stage.art]);return rows;}});
}
const $ = id => document.getElementById(id);
const app = $('app');
const stages = window.STAGES.filter(s=>!s.challenge);
const challenges=window.STAGES.filter(s=>s.challenge);
// Keep historical data for existing saves; only five poses per breed are offered in the active catalog.
const catalogStages=stages.filter(s=>s.pose>=0&&s.pose<5);
const freeBreedIds=new Set(Array.from({length:19},(_,i)=>i));
const archivedStage=s=>!s.training&&!s.challenge&&!catalogStages.some(a=>a.id===s.id);
const accessibleStage=s=>!!s&&(!requiresPro(s)||proState.entitled===true)&&(!archivedStage(s)||!!save.boards[s.id]);
const stageTitle=s=> (requiresPro(s)?(intermediateStage(s)?tr('中級','Intermediate'):'PRO')+' · ':'')+(archivedStage(s)?tr('旧ステージ','Legacy stage')+' · ':'');
function colorMatches(stage,p,x,y,mask){
  if(stage.challenge||stage.training||neutralDifficulty(stage))return true;
  return p.cells.every(([a,b],j)=>{
    const ink=p.inks[j],target=mask.get(key(x+a,y+b));
    return typeof ink==='string'&&typeof target==='string'&&ink.length===16&&target.length===16&&[...ink].every((v,k)=>stage.palette[parseInt(v,16)]===stage.palette[parseInt(target[k],16)]);
  });
}
function validPlacement(stage,p,x,y,mask,reserved){return valid(p.cells,x,y,mask,reserved)&&colorMatches(stage,p,x,y,mask);}
function completePlacement(stage,pieces,mask){return solved(pieces,mask)&&pieces.every(p=>colorMatches(stage,p,...p.at,mask));}
const breeds = window.BREEDS;
const poseNames = [['おすわり','Sit'],['立つ','Stand'],['伏せる','Lie down'],['歩く','Walk'],['走る','Run'],['寝る','Sleep'],['ジャンプ','Jump'],['遊ぼうのポーズ','Play bow'],['振り返る','Look back'],['伸びる','Stretch']];
const levels = ['EASY','NORMAL','HARD','EXPERT','MASTER'];
const difficulty=s=>s.difficulty??s.pose;
// PENTO tiers (v1.0.1): Beginner is the 19 free breeds at EASY / NORMAL. Clearing every
// Beginner board opens Intermediate — the next 19 breeds (19–37) at EASY / NORMAL.
// HARD and above, the rest of the book and the dog pentominoes stay PRO.
const intermediateBreedIds=new Set(Array.from({length:19},(_,i)=>i+19));
const beginnerStages=catalogStages.filter(s=>freeBreedIds.has(s.dog)&&difficulty(s)<=1);
const intermediateStages=catalogStages.filter(s=>intermediateBreedIds.has(s.dog)&&difficulty(s)<=1);
const beginnerCleared=()=>beginnerStages.every(s=>Boolean(save.clears[s.id]));
const intermediateOpen=()=>beginnerCleared();
const intermediateStage=s=>!!s&&!s.training&&!s.challenge&&intermediateBreedIds.has(s.dog)&&difficulty(s)<=1;
const requiresPro=s=>{if(s.training)return false;if(s.challenge)return Boolean(s.dogChallenge);if(freeBreedIds.has(s.dog))return difficulty(s)>=2;if(intermediateStage(s))return !intermediateOpen();return true;};
const breedTag=i=>freeBreedIds.has(i)?'':intermediateBreedIds.has(i)?(intermediateOpen()?'':tr('中級','Intermediate')+' · '):'PRO · ';
// EASY and NORMAL dog puzzles use uniform neutral blocks; pure pentomino challenges are unchanged.
const neutralDifficulty=stage=>!stage.challenge&&difficulty(stage)<=1;
const neutralPieceColor='#d9d9d5';
const FIXED_LIFT=31, FIXED_SNAP_RADIUS=1.10, FIXED_SNAP_BIAS=.48;
const defaults = { lift:2,snap:2,lang:navigator.language.startsWith('ja') ? 0 : 1, size:0, motion:false, sound:false, music:false, vibration:false, hints:true};
let save = {clears:{}, boards:{}, settings:{...defaults}};
try {
  const stored = window.DOG_NATIVE?.saveBase64 ? decodeNativeSave(window.DOG_NATIVE.saveBase64) : JSON.parse(localStorage.getItem('dog-puzzle-world-v1'));
  if(stored) save = {clears:stored.clears||{},boards:stored.boards||{},solutions:stored.solutions||{},park:stored.park||{},lastStage:stored.lastStage,trained:stored.trained,records:stored.records||{},settings:{...defaults,...stored.settings}};
} catch {}
function fixHandlingSettings(){save.settings.lift=2;save.settings.snap=2;}
fixHandlingSettings();
function persist(){
  fixHandlingSettings();
  const json=JSON.stringify(save);
  if(window.DOG_NATIVE){nativeMessage('save',{json});return true;}
  try {localStorage.setItem('dog-puzzle-world-v1',json); return true;}
  catch {return false;}
}
const tr = (ja,en) => translate(save.settings.lang,ja,en);
const l = pair => tr(pair[0],pair[1]);
const name = dog => l(breeds[dog].name);
function hintToggle(parent){
  const row=document.createElement('label');row.className='hint-toggle';row.textContent=tr('ヒントを使う','Enable hints');
  const input=document.createElement('input');input.type='checkbox';input.checked=save.settings.hints!==false;
  input.onchange=()=>{save.settings.hints=input.checked;if(game){game.hint=null;drawBoard();status();}if(!persist())alert(tr('設定を端末に保存できませんでした。','Could not save settings on this device.'));};
  row.append(input);parent.append(row);return input;
}
const pose = index => l(poseNames[index]);
const stageFor = (dog,poseId) => catalogStages.find(s=>s.dog===dog && s.pose===poseId);
// 1.0.2: パークに来る犬は EXPERT（12ピース）のクリアで解放。1.0.1 以前に
// 獲得済みの犬は save.parkLegacy に一度だけ記録して、そのまま残す（互換維持）。
const parkTier=3;
const legacyPark=()=>{
  if(!Array.isArray(save.parkLegacy))save.parkLegacy=[...new Set(stages.filter(s=>save.clears[s.id]).map(s=>s.dog))];
  return save.parkLegacy;
};
const parkStage=s=>!s.challenge&&!s.training&&difficulty(s)>=parkTier;
const unlocked = dog => legacyPark().includes(dog) || stages.some(s=>s.dog===dog && save.clears[s.id] && parkStage(s));
// 図鑑の「発見済み」・クイズの出題は、どの段階でも1面クリアすれば発見済み（従来どおり）。
const discovered = dog => stages.some(s=>s.dog===dog && save.clears[s.id]);
const percent = (n,total) => total?Math.floor(100*n/total):0;
save.solutions ||= {};
save.park ||= {};
const sections = [
  ['play','◆','あそぶ','Play','犬とポーズを選ぼう','Choose a dog and pose'],
  ['map','◎','世界地図','World Map','地域から犬を探す','Find dogs by region'],
  ['book','▤','犬図鑑','Dog Book','犬たちのことを知ろう','Get to know the breeds'],
  ['collection','★','コレクション','Collection','集めたポーズを見よう','See your collected poses'],
  ['park','✿','わんこパーク','My Dog Park','集めた犬と遊ぼう','Visit your collected dogs'],
  ['pent','⬡','ペントミノ','Pentomino','12ピースで長方形を埋めよう','Fill a rectangle with 12 pieces'],
  ['challenge','⚑','チャレンジ','Challenge','ノーヒントで記録に挑戦','Set a record without hints'],
  ['badges','✦','実績','Achievements','獲得したバッジを見る','See your badges'],
  ['daily','☼','日替わり','Daily','今日のパズルに挑戦','Try today’s puzzle'],
  ['quiz','?','クイズ','Quiz','犬のことをどれだけ知ってる？','What do you know about dogs?'],
  ['pro','★','Pro','Pro','すべてのステージ','All stages'],
  ['settings','⚙','設定','Settings','言語・文字・サウンド','Language, text and sound']
];
let page='home', pageDog=0, game=null, observer=null, quizIndex=0;
let audio, musicTimer;
function note(freq, delay=0, volume=.045) {
  if(!audio || audio.state!=='running') return;
  const osc=audio.createOscillator(), gain=audio.createGain(), start=audio.currentTime+delay;
  osc.type='sine'; osc.frequency.value=freq;
  gain.gain.setValueAtTime(volume,start);
  gain.gain.exponentialRampToValueAtTime(.001,start+.24);
  osc.connect(gain).connect(audio.destination); osc.start(start); osc.stop(start+.25);
}
function audioSettings() {
  clearInterval(musicTimer);
  if(!save.settings.music && !save.settings.sound) return;
  const Audio = window.AudioContext || window.webkitAudioContext;
  if(!Audio) return;
  audio ||= new Audio();
  audio.resume().catch(()=>{});
  if(save.settings.music) {
    const melody=[392,523,659,523,440,587,659,587];
    let index=0;
    musicTimer=setInterval(()=>{if(!document.hidden)note(melody[index++%melody.length],0,.023);},480);
  }
}
document.addEventListener('pointerdown',()=>{if(!audio && (save.settings.sound||save.settings.music)) audioSettings();});
function feedback(complete=false) {
  if(save.settings.sound) (complete?[523,659,784,1047]:[520]).forEach((n,i)=>note(n,i*.12));
  if(save.settings.vibration){if(window.DOG_NATIVE)nativeMessage('haptic',{type:complete?'complete':'place'});else navigator.vibrate?.(complete?[32,35,45]:14);}
}
function settingsStyle() {
  document.documentElement.lang=languageCodes[save.settings.lang]||'en';
  document.documentElement.style.fontSize=[16,18,21][save.settings.size]+'px';
  document.body.classList.toggle('reduce',save.settings.motion);
  $('top-settings').setAttribute('aria-label',tr('設定','Settings'));
}
function button(label,handler,parent,cls='') {
  const el=document.createElement('button'); el.type='button'; el.textContent=label; el.className=cls;
  el.addEventListener('click',handler); parent.append(el); return el;
}
function setNav() {
  const nav=$('nav');
  nav.setAttribute('aria-label',tr('メニュー','Menu'));
  nav.replaceChildren();
  for (const [id,icon,ja,en] of sections.filter(s=>['play','book','collection','park'].includes(s[0]))) {
    const item=button('',()=>show(id),nav);
    item.innerHTML='<span aria-hidden="true">'+icon+'</span>'+tr(ja,en);
    if(page===id || page.startsWith(id+'-')) item.setAttribute('aria-current','page');
  }
}
const iconCache=new WeakMap();
function breedIcon(stage,locked){
  const palette=stage.imagePalette;
  let cached=iconCache.get(palette);
  if(!cached){cached=[];iconCache.set(palette,cached);}
  const slot=Number(locked);
  if(cached[slot])return cached[slot];
  const sprite=document.createElement('canvas');
  const rows=stage.image;
  sprite.width=rows[0].length;
  sprite.height=rows.length;
  const context=sprite.getContext('2d');
  const pixels=context.createImageData(sprite.width,sprite.height);
  const colors=palette.map(hex=>parseInt(hex.slice(1),16));
  rows.forEach((row,y)=>{
    for(let x=0;x<row.length;x++){
      if(row[x]==='.')continue;
      const rgb=locked?0xb8abd1:colors[parseInt(row[x],36)];
      const at=(y*sprite.width+x)*4;
      pixels.data.set([rgb>>16,(rgb>>8)&255,rgb&255,255],at);
    }
  });
  context.putImageData(pixels,0,0);
  cached[slot]=sprite;
  return sprite;
}
function art(canvas,stage,locked=false) {
  canvas.width=240; canvas.height=190;
  const ctx=canvas.getContext('2d');
  const rows=stage.image, w=rows[0].length, h=rows.length;
  const cell=Math.min(210/w,151/h);
  ctx.translate(Math.round((240-cell*w)/2),Math.round((174-cell*h)/2+4));
  ctx.fillStyle='#29204d25';
  ctx.beginPath();ctx.ellipse(cell*w*.52,cell*h+5,cell*w*.39,5,0,0,Math.PI*2);ctx.fill();
  if(stage.dog>=19){
    ctx.drawImage(breedIcon(stage,locked),0,0,w*cell,h*cell);
    return;
  }
  rows.forEach((row,y)=>Array.from(row).forEach((symbol,x)=>{
    if(symbol==='.')return;
    const left=Math.round(x*cell),top=Math.round(y*cell);
    ctx.fillStyle=locked?'#b8abd1':stage.imagePalette[parseInt(symbol,36)];
    ctx.fillRect(left,top,Math.round((x+1)*cell)-left,Math.round((y+1)*cell)-top);
  }));
}
function drawCoat(ctx,x,y,cell,pattern,palette) {
  for(let i=0;i<16;i++){
    const xx=i%4, yy=i>>2;
    const left=Math.round(x+xx*cell/4), top=Math.round(y+yy*cell/4);
    ctx.fillStyle=palette[parseInt(pattern[i],16)];
    ctx.fillRect(left,top,Math.round(x+(xx+1)*cell/4)-left,Math.round(y+(yy+1)*cell/4)-top);
  }
}
function header(title,back='home') {
  button(tr('‹ 戻る','‹ Back'),()=>show(back),app,'back');
  const heading=document.createElement('h1');heading.textContent=title;app.append(heading);
}
function stats(parent,label,n,total) {
  const el=document.createElement('div');el.className='stat';
  el.innerHTML='<strong>'+label+'　'+n+' / '+total+' · '+percent(n,total)+'%</strong><progress max="'+total+'" value="'+n+'" aria-label="'+label+'"></progress>';
  parent.append(el);
}
function breedFilters(host,onChange){
  const input=document.createElement('input');input.type='search';input.placeholder=tr('犬種または原産国を検索','Search breed or origin');input.setAttribute('aria-label',input.placeholder);input.dataset.filter='query';
  const size=document.createElement('select');size.setAttribute('aria-label',tr('大きさ','Size'));size.dataset.filter='size';size.add(new Option(tr('すべて','All'),''));
  [...new Set(breeds.map(b=>l(b.size)))].forEach(val=>size.add(new Option(val,val)));
  const acquired=document.createElement('label'),check=document.createElement('input');check.type='checkbox';check.dataset.filter='acquired';acquired.append(check,tr('獲得済みのみ','Discovered only'));
  host.append(input,size,acquired);
  function predicate(i){
    const b=breeds[i],query=input.value.trim().toLocaleLowerCase();
    const terms=[name(i),...b.name,...b.country].join(' ').toLocaleLowerCase();
    return terms.includes(query)&&(!size.value||l(b.size)===size.value)&&(!check.checked||discovered(i));
  }
  function update(){onChange(predicate);}
  input.addEventListener('input',update);size.addEventListener('change',update);check.addEventListener('change',update);
  onChange(predicate);
}
function bookRepresentative(dog){
  return catalogStages.find(s=>s.dog===dog&&s.pose===1&&s.coat==='classic'&&portraitFor(s))||catalogStages.find(s=>s.dog===dog&&portraitFor(s));
}
function card(parent,stage,locked,title,sub,callback,bookPreview=false,illustration=false){
  const el=button('',callback,parent,'card');
  el.dataset.stageId=stage.id;
  el.innerHTML='<canvas aria-hidden="true"></canvas><span></span><small></small>';
  el.querySelector('span').textContent=title;
  el.querySelector('small').textContent=sub;
  const canvas=el.querySelector('canvas');
  art(canvas,stage,locked);
  if(!illustration&&(bookPreview||(!locked&&save.clears[stage.id]&&['book','collection','collection-dog','book-dog'].includes(page)))){
    const photo=portraitImage(stage,'thumb',()=>{canvas.hidden=false;});
    if(photo){
      if(bookPreview){canvas.hidden=true;canvas.after(photo);}
      else{photo.loading='eager';photo.hidden=true;photo.addEventListener('load',()=>{canvas.hidden=true;photo.hidden=false;},{once:true});canvas.after(photo);}
    }
  }
}
function show(next,dog=pageDog) {
  if(window.DogPark3D)DogPark3D.unmount();
  if(observer) observer.disconnect();
  if(game?.drag){if(game.drag.frame)cancelAnimationFrame(game.drag.frame);game.drag.ghost?.remove();}
  const enteringPro=next==='pro'&&page!=='pro';
  game=null; page=next; pageDog=dog;
  document.body.classList.toggle('playing',next==='game');
  document.body.classList.toggle('park-mode',next==='park');
  app.replaceChildren();setNav();settingsStyle();window.scrollTo(0,0);
  if(next==='pro'){renderPro();if(enteringPro&&window.DOG_NATIVE&&!proState.busy&&!proState.entitled&&!proState.price)nativeMessage('proStatus');} else if(next==='intermediate'){renderIntermediate();} else if(next==='map-country'){renderCountry(dog);} else if(next==='pent-album'){solutionAlbum(challenges[dog]);} else if(next==='map'||next==='map-region'){renderMap(next==='map-region'?dog:null);} else if(next==='badges'){renderBadges();} else if(next==='challenge'){renderNoHint();} else if(next==='park'){ renderPark(); } else if(next==='pent'){renderChallenge();} else if(next==='home') {
    app.innerHTML='<section class="hero"><div><h1>'+tr('パズルで<br>犬に会おう！','Piece by piece,<br>meet the dogs!')+'</h1><p>'+(tr('犬種','Dogs')+' '+breeds.length+' · '+tr('犬パズル','Dog puzzles')+' '+catalogStages.length)+'</p></div><div class="hero-art"><canvas aria-hidden="true"></canvas></div></section><div class="grid tiles section"></div>';
    const latestPhotoStage=stages.find(s=>s.id===save.lastStage&&save.clears[s.id]);
    const heroStage=latestPhotoStage&&accessibleStage(latestPhotoStage)
      ? catalogStages.find(s=>s.dog===latestPhotoStage.dog&&s.pose===1&&portraitFor(s))||stageFor(0,0)
      : stageFor(0,0);
    const heroCanvas=app.querySelector('.hero-art canvas');
    art(heroCanvas,heroStage);
    const heroPhoto=portraitImage(heroStage,'thumb',()=>{heroCanvas.hidden=false;});
    if(heroPhoto){heroPhoto.classList.add('hero-photo');heroPhoto.loading='eager';heroPhoto.hidden=true;heroPhoto.addEventListener('load',()=>{heroCanvas.hidden=true;heroPhoto.hidden=false;},{once:true});heroCanvas.after(heroPhoto);if(heroPhoto.complete&&heroPhoto.naturalWidth){heroCanvas.hidden=true;heroPhoto.hidden=false;}}
    const actions=app.querySelector('.hero > div');
    const last=window.STAGES.find(s=>s.id===save.lastStage&&accessibleStage(s));
    button(last?tr('前回のステージ','Resume last stage'):tr('柴犬であそぶ','Play Shiba Inu'),()=>last||save.trained?start(last||stageFor(0,0)):start(trainingStage,'onboarding'),actions,'primary');
    button(tr('操作を練習','Practice controls'),()=>start(trainingStage),actions,'secondary practice');
    for(const [id,icon,ja,en,sja,sen] of sections){
      const tile=button('',()=>show(id),app.querySelector('.tiles'),'tile');
      tile.innerHTML='<span class="symbol" aria-hidden="true">'+icon+'</span><strong>'+tr(ja,en)+'</strong><small>'+tr(sja,sen)+'</small>';
    }
    const shareTile=button('',shareGame,app.querySelector('.tiles'),'tile share-tile');
    shareTile.innerHTML='<span class="symbol" aria-hidden="true">↗</span><strong></strong><small></small>';
    shareTile.querySelector('strong').textContent=tr('シェア','Share');
    shareTile.querySelector('small').textContent=tr('友だちに紹介しよう','Tell a friend');
  } else if(['play','book','collection'].includes(next)) {
    const [, ,ja,en]=sections.find(s=>s[0]===next);
    header(tr(ja,en));
    if(next==='book')stats(app,tr('発見した犬種','Breeds discovered'),breeds.filter((_,i)=>discovered(i)).length,breeds.length);
    if(next==='play'){const tier=document.createElement('p');tier.className='guide';tier.dataset.tier='free-intermediate';tier.textContent=intermediateOpen()?tr('中級解放','Intermediate unlocked')+' · '+tr('19〜37番の犬種のEASY / NORMALが遊べます。','EASY / NORMAL for breeds 19–37 is open.'):tr('初級クリアで中級解放','Clear every Beginner board to unlock Intermediate')+' · '+beginnerStages.filter(s=>save.clears[s.id]).length+' / '+beginnerStages.length;app.append(tier);}
    if(next==='collection'){
      const owned=stages.filter(s=>save.clears[s.id]);
      const currentOwned=owned.filter(s=>!archivedStage(s));
      const count=(list,property)=>new Set(list.map(s=>s.dog+'-'+s[property])).size;
      stats(app,tr('獲得したポーズ','Poses collected'),count(currentOwned,'pose'),count(catalogStages,'pose'));
      stats(app,tr('獲得した毛色','Coats collected'),count(currentOwned,'coat'),count(catalogStages,'coat'));
      stats(app,tr('犬ステージのクリア率','Dog stage completion'),currentOwned.length,catalogStages.length);
      if(owned.length>currentOwned.length){const legacy=document.createElement('p');legacy.className='guide';legacy.textContent=tr('過去に獲得した写真','Previously earned photos')+' · '+(owned.length-currentOwned.length);app.append(legacy);}
      collectionExtras(owned);
      const block=document.createElement('div');block.className='sheet';app.append(block);
      levels.forEach((level,i)=>{const list=catalogStages.filter(s=>difficulty(s)===i);const p=document.createElement('p');p.textContent=level+'　'+list.filter(s=>save.clears[s.id]).length+' / '+list.length;block.append(p);});
    }
    /* One page of breeds at a time (24 cards), like PENTO CATS and PENTO VEHICLES,
       instead of one long scroll. Search and the size filter still look at all 100. */
    const grid=document.createElement('div');grid.className='grid';app.append(grid);
    const pager=document.createElement('div');pager.className='row pager';app.append(pager);
    const bookPreview=next==='book';
    let page=typeof matchMedia==='function'&&matchMedia('(max-width:480px)').matches?12:24;
    let current=0, matches=()=>true;
    function drawBreeds(){
      const all=breeds.map((_,i)=>i).filter(matches);
      const pages=Math.max(1,Math.ceil(all.length/page));
      current=Math.max(0,Math.min(current,pages-1));
      grid.replaceChildren();
      for(const i of all.slice(current*page,current*page+page)){
        const b=breeds[i];
        const owned=stages.filter(s=>s.dog===i && save.clears[s.id]);
        const locked=next!=='play'&&!owned.length;
        const picture=bookPreview?bookRepresentative(i)||stageFor(i,0):(next==='play'?null:owned.find(portraitFor))||owned[0]||stageFor(i,0);
        card(grid,picture,locked,breedTag(i)+name(i),next==='play'?b.flag+' '+l(b.country):owned.filter(s=>!archivedStage(s)).length+' / '+catalogStages.filter(s=>s.dog===i).length,()=>show(next+'-dog',i),bookPreview);
        grid.lastElementChild.dataset.breed=i;
      }
      pager.replaceChildren();
      if(pages>1){
        const prev=button('‹ '+tr('前へ','Previous'),()=>{current-=1;drawBreeds();window.scrollTo(0,0);},pager,'secondary');
        prev.dataset.pager='prev';prev.disabled=current===0;
        const label=document.createElement('strong');label.textContent=(current+1)+' / '+pages;label.dataset.pager='label';pager.append(label);
        const nextButton=button(tr('次へ','Next')+' ›',()=>{current+=1;drawBreeds();window.scrollTo(0,0);},pager,'secondary');
        nextButton.dataset.pager='next';nextButton.disabled=current===pages-1;
        const range=document.createElement('small');range.className='pager-count';range.textContent=all.length+' '+tr('犬種','Dogs');pager.append(range);
      }
      return all.length;
    }
    if(next==='book'){const bar=document.createElement('div');bar.className='sheet book-search';app.insertBefore(bar,grid);breedFilters(bar,(predicate)=>{matches=predicate;current=0;drawBreeds();});}
    drawBreeds();
  } else if(next==='play-dog'||next==='collection-dog') {
    const collecting=next==='collection-dog';
    header(name(dog),collecting?'collection':'play');
    if(!collecting){const panel=document.createElement('section');panel.className='sheet';app.append(panel);hintToggle(panel);}
    const grid=document.createElement('div');grid.className=collecting?'grid':'list';app.append(grid);
    stages.filter(s=>s.dog===dog&&(!archivedStage(s)||(collecting?save.clears[s.id]:save.boards[s.id]))).forEach(s=>{
      const owned=Boolean(save.clears[s.id]);
      const sub=(s.coat==='classic'?'':coatName(s)+' · ')+levels[difficulty(s)]+' · '+s.solution.length+tr(' ピース',' pieces')+(parkStage(s)?' · ★ '+tr('パーク解放','Park unlock'):'')+(owned?' ✓':'');
      if(collecting)card(grid,s,!owned,stageTitle(s)+pose(s.pose),sub,()=>owned?showPortrait(s):start(s));
      else button(stageTitle(s)+pose(s.pose)+'　'+sub,()=>start(s),grid);
    });
  } else if(next==='book-dog') {
    header(name(dog),'book');const b=breeds[dog], owned=stages.filter(s=>s.dog===dog&&save.clears[s.id]);
    const sheet=document.createElement('section');sheet.className='sheet detail';app.append(sheet);
    const photographed=[...new Map(owned.filter(portraitFor).map(s=>[s.pose,s])).values()];
    // The encyclopedia representative is public; collected poses still require clears.
    const featured=bookRepresentative(dog);
    if(!featured||!portraitFeature(sheet,featured,true)){
      sheet.innerHTML='<canvas aria-hidden="true"></canvas>';
      art(sheet.firstElementChild,owned[0]||stageFor(dog,0),!owned.length);
    }
    if(photographed.some(s=>s!==featured)){
      const gallery=document.createElement('div');gallery.className='grid portrait-gallery';sheet.append(gallery);
      // One real photo per breed: the pose gallery shows the collected poses as icons
      // so the representative photograph is not repeated for every pose.
      for(const s of photographed)if(s!==featured)card(gallery,s,false,pose(s.pose),coatName(s),()=>showPortrait(s),false,true);
    }
    if(owned.length){
      const rows=[['犬種の英語名','English name',b.name[1]],['原産国・地域','Origin',b.flag+' '+l(b.country)],['大きさ','Size',l(b.size)],['毛色','Coat',l(b.coat)],['特徴','Features',l(b.trait)],['歴史','History',l(b.history)],['豆知識','Did you know?',l(b.fact)],['獲得ポーズ','Collected poses',[...new Set(owned.map(s=>pose(s.pose)))].join(save.settings.lang===0?'、':', ')],['獲得した毛色','Collected coats',[...new Set(owned.map(coatName))].join(save.settings.lang===0?'、':', ')],['犬の仕事','Traditional work',l(b.work)],['犬種グループ','Breed group','FCI '+breedGroups[dog]],['毛並み','Coat texture',l(b.hair)],['耳','Ears',l(b.ears)],['しっぽ','Tail',l(b.tail)]];
      for(const [ja,en,value] of rows){const p=document.createElement('p');const strong=document.createElement('strong');strong.textContent=tr(ja,en)+'　';p.append(strong,value);sheet.append(p);}
      if(b.metrics){for(const [ja,en,val] of [['体高','Height',b.metrics[0]],['体重','Weight',b.metrics[1]]]){if(!val)continue;const p=document.createElement('p');p.textContent=tr(ja,en)+'　'+val;sheet.append(p);}const reference=document.createElement('a');reference.href=b.metrics[2];reference.target='_blank';reference.rel='noopener';reference.textContent=b.metricSource==='FCI'?tr('寸法の出典（FCI）','Measurements (FCI)'):tr('寸法の出典（AKC）','Measurements (AKC)');sheet.append(reference,document.createElement('br'));}
      const anchor=document.createElement('a');anchor.href=b.source;anchor.target='_blank';anchor.rel='noopener';anchor.textContent=tr('出典：FCI 犬種標準','Source: FCI breed standard');sheet.append(anchor);
      if(b.checked){const stamp=document.createElement('p');stamp.className='guide muted';stamp.textContent=tr('出典確認日','Source checked')+' · '+b.checked;sheet.append(stamp);}
      if(dog===0){const colors=document.createElement('p');colors.textContent=tr('クリームは実在する毛色です。FCI犬種標準の公認毛色とは区別しています。','Cream occurs in the breed and is shown separately from FCI standard colors.');sheet.append(colors);}
      stats(sheet,tr('ステージクリア率','Stage completion'),owned.filter(s=>!archivedStage(s)).length,catalogStages.filter(s=>s.dog===dog).length);
    } else {
      const p=document.createElement('p');p.textContent=tr('パズルをクリアすると犬種の詳しい情報が開きます。','Complete a puzzle to unlock breed details.');sheet.append(p);
    }
    button(tr('この犬であそぶ','Play this breed'),()=>show('play-dog',dog),sheet,'secondary');
  } else if(next==='daily') {
    header(tr('日替わりパズル','Daily puzzle'));
    const today=new Date(), day=Math.floor(Date.UTC(today.getFullYear(),today.getMonth(),today.getDate())/86400000);
    const eligible=catalogStages.filter(s=>s.coat==='classic'&&s.pose<2&&accessibleStage(s));
    const s=eligible[((day%eligible.length)+eligible.length)%eligible.length]||stageFor(0,0);
    const panel=document.createElement('section');panel.className='sheet detail';app.append(panel);
    panel.innerHTML='<p>'+today.toLocaleDateString(languageCodes[save.settings.lang])+'</p><canvas aria-hidden="true"></canvas><h2>'+name(s.dog)+' · '+pose(s.pose)+'</h2><p>'+levels[difficulty(s)]+'</p>';
    art(panel.querySelector('canvas'),s);button(tr('今日のパズルを遊ぶ','Play today’s puzzle'),()=>start(s),panel,'primary');
  } else if(next==='quiz') {
    header(tr('犬クイズ','Dog quiz')); renderQuiz();
  } else if(next==='settings') {
    header(tr('設定','Settings'));
    const sheet=document.createElement('section');sheet.className='sheet';app.append(sheet);
    hintToggle(sheet);
    const fields=[
      ['lang',tr('言語','Language'),languageNames],
      ['size',tr('文字サイズ','Text size'),[tr('標準','Standard'),tr('大','Large'),tr('特大','Extra large')]],
      ['vibration',tr('振動（対応端末）','Vibration (supported devices)')],
      ['music','BGM'],['sound',tr('効果音','Sound effects')],['motion',tr('アニメーションを軽減','Reduce motion')]
    ];
    for(const [id,label,options] of fields){
      const row=document.createElement('label');row.textContent=label;
      const input=document.createElement(options?'select':'input');
      if(options){ options.forEach((s,i)=>input.add(new Option(s,i)));input.value=save.settings[id];}
      else {input.type='checkbox';input.checked=save.settings[id];}
      input.onchange=()=>{
        save.settings[id]=options?Number(input.value):input.checked;
        if(!persist()) alert(tr('設定を端末に保存できませんでした。','Could not save settings on this device.'));
        if(id==='music'||id==='sound') audioSettings();
        if(id==='lang'){show('settings');app.querySelector('select')?.focus();}
        else settingsStyle();
      };
      row.append(input);sheet.append(row);
    }
    renderTransfer(sheet);
    renderReleaseInfo(sheet);
    const privacy=document.createElement('p');privacy.className='guide';privacy.textContent=tr('進捗は端末に保存されます。ゲームは広告、トラッキング、アカウント登録を利用しません。','Progress stays on your device. The game uses no ads, tracking or account registration.');sheet.append(privacy);
  }
}
let quizTier='beginner';
function renderQuiz(){
  const owned=breeds.map((_,i)=>i).filter(discovered);
  const panel=document.createElement('section');panel.className='sheet detail';app.append(panel);
  if(!owned.length){
    const p=document.createElement('p');p.textContent=tr('最初のパズルをクリアするとクイズが開きます。','Complete your first puzzle to unlock quizzes.');panel.append(p);
    button(tr('柴犬であそぶ','Play Shiba Inu'),()=>start(stageFor(0,0)),panel,'primary');return;
  }
  const tierBar=document.createElement('div');tierBar.className='row quiz-tiers';panel.append(tierBar);
  const tiers=[['beginner',tr('入門','Beginner'),[0,1,3,5]],['advanced',tr('上級','Advanced'),[2,6,7,8,9,10]]];
  for(const [id,title] of tiers){
    const choice=button(title,()=>{quizTier=id;quizIndex=0;show('quiz');},tierBar,'secondary');
    choice.setAttribute('aria-pressed',String(id===quizTier));
  }
  const types=tiers.find(t=>t[0]===quizTier)[2];
  const dog=owned[Math.floor(quizIndex/types.length)%owned.length], variant=types[quizIndex%types.length];
  const b=breeds[dog], acquired=stages.find(s=>s.dog===dog&&save.clears[s.id]);
  const values=[i=>name(i),i=>l(breeds[i].country),i=>l(breeds[i].trait),i=>breeds[i].flag,i=>name(i),
    i=>l(classicCoats[i]),i=>l(breeds[i].work),i=>l(breeds[i].ears),i=>l(breeds[i].tail),i=>l(breeds[i].history),i=>l(breeds[i].size)];
  const correct=values[variant](dog);
  const others=breeds.map((_,i)=>values[variant](i));
  const distractors=[...new Set(others.filter(value=>value!==correct))];
  const offset=(quizIndex+dog)%distractors.length;
  const options=[correct,...distractors.slice(offset).concat(distractors.slice(0,offset)).slice(0,3)];
  for(let i=0;i<(quizIndex+dog+2)%4;i++)options.push(options.shift());
  const heading=document.createElement('h2');
  heading.textContent=[tr('この犬の名前は？','What is the name of this breed?'),tr('この犬の原産国・地域は？','Where did this breed originate?'),tr('この犬の体の特徴は？','Which feature describes this dog?'),tr('この犬の国旗は？','Which flag belongs to this dog?'),tr('写真の犬の名前は？','Which breed is in the photo?'),tr('この写真の毛色は？','What coat is shown in the photo?'),tr('この犬がしてきた仕事は？','What work did this dog do?'),tr('耳の特徴は？','What shape are the ears?'),tr('しっぽの特徴は？','What shape is the tail?'),tr('この犬種の歴史は？','Which statement describes this breed’s history?'),tr('図鑑での体格区分は？','What is this breed’s size category?')][variant];
  // Every question shows the breed's real representative photo; the icon art is only
  // a fallback when the photo cannot be decoded.
  const photo=portraitImage(acquired,'full',()=>{
    const fallback=document.createElement('canvas');fallback.setAttribute('aria-hidden','true');art(fallback,acquired);
    photo?.replaceWith(fallback);
  },tr('犬の写真','Photo of the dog'));
  if(photo){photo.classList.add('quiz-photo');panel.append(heading,photo);}
  else{const fallback=document.createElement('canvas');fallback.setAttribute('aria-hidden','true');art(fallback,acquired);panel.append(heading,fallback);}
  if(variant!==0){const p=document.createElement('p');p.textContent=name(dog);panel.append(p);}
  const list=document.createElement('div');list.className='quiz-options';panel.append(list);
  for(const option of options)button(option,()=>{
    for(const candidate of list.children){candidate.disabled=true;if(candidate.textContent===correct){candidate.classList.add('correct');candidate.textContent='✓ '+correct;}}
    const result=document.createElement('div');result.className='answer';result.setAttribute('role','status');
    const p=document.createElement('p');
    p.textContent=(option===correct?tr('正解！ ','Correct! '):tr('正解は「','The answer is “')+correct+tr('」。 ','.” '))+l(b.fact);
    button(tr('図鑑で見る','View in Dog Book'),()=>show('book-dog',dog),result,'secondary');
    result.append(p);panel.append(result);
    button(tr('次の問題','Next question'),()=>{quizIndex++;show('quiz');},result,'secondary').focus();
  },list);
}

const colors=['#7955dd','#d47e29','#378774','#c75882','#4267b8','#8a4ba2','#91692d','#376d8b','#be6647','#6675bf','#526547','#af495f'];
function applyOrientation(stage,piece,i,orientation){
  const points=normalize(stage.solution[i][1]);
  const source=points.map((_,j)=>pieceInk(stage,i,j));
  const tiles=orientTiles(points,source,orientation);
  piece.orientation=orientation;piece.cells=tiles.map(p=>p.slice(0,2));piece.inks=tiles.map(p=>p[2]);
  return piece;
}
function initialPieces(stage){
  return stage.solution.map(([label],i)=>applyOrientation(stage,{label,at:null,color:colors[i%colors.length]},i,stage.initialOrientations?.[i]??((i%2===0&&stage.pose>0?4:0)|((i+1)%4))));
}
function readBoardPieces(stage,mask,stored){
  const resumed=initialPieces(stage);
  if(!Array.isArray(stored)||stored.length!==resumed.length)return null;
  for(let i=0;i<resumed.length;i++){
    const saved=stored[i];
    if(!saved)return null;
    const canonical=normalize(stage.solution[i][1]);
    const expected=JSON.stringify(saved.cells);
    const ink=canonical.map(()=>'0'.repeat(16));
    const fit=o=>Number.isInteger(o)&&o>=0&&o<=7&&JSON.stringify(orientTiles(canonical,ink,o).map(p=>p.slice(0,2)))===expected;
    const orientation=fit(saved.orientation)?saved.orientation:[0,1,2,3,4,5,6,7].find(fit);
    if(orientation===undefined)return null;
    const at=saved.at;
    if(at!==null&&(!Array.isArray(at)||at.length!==2||!at.every(Number.isInteger)||!valid(saved.cells,...at,mask,occupancy(resumed))))return null;
    applyOrientation(stage,resumed[i],i,orientation);
    resumed[i].at=at;
  }
  return resumed;
}
function restoreBoard(stage,mask,stored){
  if(stored!==undefined){
    const revision=Array.isArray(stored)?0:stored?.revision;
    let source=stage;
    if(revision===0&&stage.legacySolution){
      source={...stage,solution:stage.legacySolution,revision:0,initialOrientations:undefined,ink:undefined};
    }
    if(revision===1&&stage.previousPartition){
      source={...stage,...stage.previousPartition,revision:1,ink:undefined};
    }
    if(Number.isInteger(revision)&&stage.archivedPartitions?.[revision]){
      source={...stage,...stage.archivedPartitions[revision],revision,ink:undefined};
    }
    if(revision===(source.revision??0)){
      const pieces=readBoardPieces(source,mask,Array.isArray(stored)?stored:stored?.pieces);
      if(pieces)return {stage:source,pieces,restored:true};
    }
  }
  return {stage,pieces:initialPieces(stage),restored:false};
}
function encodeBoard(stage,pieces){
  const placements=pieces.map(({cells,at,orientation})=>({cells,at,orientation}));
  return stage.revision===undefined?placements:{revision:stage.revision,pieces:placements};
}
function renderIntermediate(){
  header(tr('中級','Intermediate'),'play');
  const panel=document.createElement('section');panel.className='sheet';app.append(panel);
  const line=text=>{const p=document.createElement('p');p.textContent=text;panel.append(p);};
  stats(panel,tr('初級クリア','Beginner cleared'),beginnerStages.filter(s=>save.clears[s.id]).length,beginnerStages.length);
  line(tr('初級をすべてクリアすると、19〜37番の犬種のEASY / NORMALが無料で遊べます。','Clear every Beginner board to play EASY / NORMAL for breeds 19–37 for free.'));
  line(tr('HARD以上と図鑑全解放はProで遊べます。','HARD and above, and the whole book, open with Pro.'));
  line(tr('EXPERT（12ピース）をクリアすると、その犬がわんこパークに遊びに来ます。','Clear EXPERT (12 pieces) to bring that dog into My Dog Park.'));
  button(tr('初級を遊ぶ','Play Beginner'),()=>show('play'),panel,'primary');
  button('Pro',()=>show('pro'),panel,'secondary');
}
function start(stage, mode='normal') {
  if(!stage)return;
  if(requiresPro(stage)&&!proState.entitled){show(intermediateStage(stage)?'intermediate':'pro');return;}
  if(archivedStage(stage)&&!save.boards[stage.id]){show('play-dog',stage.dog);return;}
  show('game',stage.dog??0);
  const mask=new Map(stage.pixels.map(([x,y,data])=>[key(x,y),data]));
  const resumable=mode!=='nohint'&&!stage.training;
  const stored=resumable?save.boards[stage.id]:undefined;
  const board=restoreBoard(stage,mask,stored);
  if(stored!==undefined&&!board.restored)delete save.boards[stage.id];
  stage=board.stage;
  if(!stage.training){save.lastStage=stage.id;persist();}
  game={stage,mask,mode,moves:0,pieces:board.pieces,selected:-1,history:[], tray:{unused:true,sort:'original',shape:'',color:'',expanded:false}, zoom:1, pan:[0,0], pointers:new Map(),hint:null,hover:null};
  const wrapper=document.createElement('div');wrapper.className='game';app.append(wrapper);
  const head=document.createElement('div');head.className='row stage-head';wrapper.append(head);
  button(tr('‹ ステージ','‹ Stages'),()=>stage.challenge?show('pent'):show('play-dog',stage.dog),head,'back');
  const title=document.createElement('h1');
  title.textContent=(stage.dogChallenge?tr('犬型ペントミノ','Dog pentomino'):stage.challenge)||name(stage.dog)+' · '+pose(stage.pose)+(stage.coat==='classic'?'':' · '+coatName(stage));head.append(title);
  const tag=document.createElement('span');tag.className='badge';tag.textContent=stage.challenge?'PENTOMINO':levels[difficulty(stage)];head.append(tag);
  const wrap=document.createElement('div');wrap.className='board-wrap';
  const canvas=document.createElement('canvas');canvas.id='board';canvas.tabIndex=0;
  canvas.setAttribute('aria-label',tr('犬のパズル盤面。矢印で移動し、Enterで配置。','Dog puzzle board. Use arrow keys and Enter to place.'));
  const zoom=document.createElement('div');zoom.className='zoom';
  for (const [label,f,aria] of [['−',()=>setZoom(game.zoom/1.35),tr('縮小','Zoom out')],['+',()=>setZoom(game.zoom*1.35),tr('拡大','Zoom in')],['⤢',()=>{game.pan=[0,0];setZoom(1);},tr('表示をリセット','Reset view')]])button(label,f,zoom).setAttribute('aria-label',aria);
  wrap.append(canvas,zoom);wrapper.append(wrap);
  const progress=document.createElement('progress');progress.id='board-progress';progress.className='board-progress';progress.max=game.pieces.length;progress.value=0;progress.setAttribute('aria-label',tr('ステージクリア率','Stage completion'));wrapper.append(progress);
  const guide=document.createElement('p');guide.className='guide';guide.id='guide';guide.setAttribute('role','status');wrapper.append(guide);
  const tray=document.createElement('div');tray.className='tray';tray.id='tray';tray.setAttribute('aria-label',tr('ピース置き場','Piece tray'));makeTrayTools(wrapper,tray);wrapper.append(tray);
  const controls=document.createElement('div');controls.className='controls';wrapper.append(controls);
  const actions=[
    ['rotate','⟳',tr('回転','Rotate'),()=>transform('rotate')],
    ['flip-x','⇆',tr('左右反転','Flip L/R'),()=>transform('flip-x')],
    ['flip-y','⇅',tr('上下反転','Flip U/D'),()=>transform('flip-y')],
    ['undo','↶',tr('取り消し','Undo'),undo],
    ['remove','⊖',tr('取り外す','Remove'),remove],
    ['hint','✦',tr('ヒント','Hint'),hint],
    ['reset','⟲',tr('やり直し','Restart'),restart]
  ];
  for(const [id,icon,label,fn] of actions){const control=button('',fn,controls);control.id=id;control.innerHTML='<strong aria-hidden="true">'+icon+'</strong>'+label;}
  wrapper.append(document.createElement('p'));
  wrapper.lastChild.className='guide muted';
  wrapper.lastChild.textContent=tr('ピンチで拡大。拡大中は空白をドラッグして移動。','Pinch to zoom. Drag empty space to pan when zoomed.');
  if(stage.training){
    const tutorial=button(tr('練習をスキップ','Skip practice'),()=>{save.trained=true;persist();if(mode==='onboarding')start(stageFor(0,0));else show('home');},head,'secondary');tutorial.className='secondary practice';
  }
  bindBoard(canvas);
  observer=new ResizeObserver(drawBoard);observer.observe(canvas);
  renderTray();drawBoard();status();
  // Old saves may contain geometrically valid but incorrectly colored placements.
  if(game.pieces.some(p=>p.at&&!colorMatches(stage,p,...p.at,mask)))status(tr('毛色・模様を合わせて置こう。','Match the coat pattern.'));
}
function status(message=''){
  const locked=Boolean(game.completing||game.completed);
  const placed=game.pieces.filter(p=>p.at).length;
  $('board-progress').value=placed;
  $('guide').textContent=placed+'/'+game.pieces.length+' · '+(message||(game.stage.training?tr('ピースを動かして置いてみよう。','Move a piece onto the shape.'):null)||tr('ピースをドラッグ、または選んで盤面をタップ。','Drag a piece, or select one and tap the board.'));
  const selected=game.selected>=0?game.pieces[game.selected]:null;
  for(const id of ['rotate','flip-x','flip-y'])$(id).disabled=locked||!selected||Boolean(selected.at);
  $('remove').disabled=locked||!selected?.at;
  $('undo').disabled=locked||!game.history.length;
  $('hint').hidden=game.mode==='nohint'||save.settings.hints===false;
  $('hint').disabled=locked||$('hint').hidden;
  $('reset').disabled=locked;
  for(const tile of $('tray').children)tile.disabled=locked;
}
function saveBoard(){
  if(game.stage.training||game.mode==='nohint')return;
  save.boards[game.stage.id]=encodeBoard(game.stage,game.pieces);
  if(!persist())status(tr('この端末では進捗を保存できません。','Progress could not be saved on this device.'));
}
function checkpoint(){
  game.history.push({pieces:game.pieces.map(p=>({...p})),selected:game.selected});
  if(game.history.length>100)game.history.shift();
  game.hint=null;
}
function refresh(message){renderTray();drawBoard();status(message);}
function selectPiece(i){
  if(!game||game.completing||game.completed)return;
  if(game.selected!==i) game.hint=null;
  game.selected=i;game.hover=null;
  for(const tile of $('tray').children)tile.setAttribute('aria-pressed',String(i===Number(tile.dataset.piece)));
  previewPiece();
  drawBoard();status();
}
function transform(operation){
  if(!game||game.completing||game.completed)return;
  const p=game.pieces[game.selected];if(!p||p.at)return;
  const targetHint=neutralDifficulty(game.stage)?game.hint:null;
  checkpoint();applyOrientation(game.stage,p,game.selected,nextOrientation(p.orientation,operation));game.hint=targetHint;game.moves++;saveBoard();refresh();
  $('tray').querySelector('[data-piece="'+game.selected+'"]')?.scrollIntoView({block:'nearest',inline:'nearest'});
}
function undo(){
  if(!game||game.completing||game.completed)return;
  const operation=game.history.pop();if(!operation)return;
  Object.assign(game,operation,{hint:null,hover:null});saveBoard();refresh();
}
function returnPiece(i){
  if(!game||game.completing||game.completed)return false;
  const p=game.pieces[i];if(!p?.at)return false;
  checkpoint();p.at=null;game.selected=i;game.hover=null;
  // A returned piece must be visible even if the previous filter excluded it.
  if(game.tray.shape&&game.tray.shape!==p.label){game.tray.shape='';const field=document.querySelector('[data-filter=shape]');if(field)field.value='';}
  if(game.tray.color&&(game.stage.challenge||pieceCoat(game.stage,i)!==game.tray.color)){game.tray.color='';const field=document.querySelector('[data-filter=color]');if(field)field.value='';}
  saveBoard();refresh();
  $('tray').querySelector('[data-piece="'+i+'"]')?.scrollIntoView({block:'nearest',inline:'nearest'});
  return true;
}
function remove(){return returnPiece(game?.selected);}
function restart(){
  if(!game||game.completing||game.completed)return;
  if(!confirm(tr('この盤面を最初からやり直しますか？','Restart this board?')))return;
  checkpoint();game.pieces=initialPieces(game.stage);game.selected=-1;game.hover=null;saveBoard();refresh();
}
function hint(){
  if(!game||game.completing||game.completed)return;
  if(game.mode==='nohint'||save.settings.hints===false)return;
  const taken=occupancy(game.pieces);
  const preferred=[game.selected,...game.pieces.map((_,i)=>i)].filter(i=>i>=0&&!game.pieces[i].at);
  const match=preferred.find(i=>{const points=game.stage.solution[i][1];return points.every(([x,y])=>!taken.has(key(x,y)));});
  if(match===undefined){
    status(tr('ヒントの場所が埋まっています。ピースをいくつか取り外してみましょう。','Hint spots are occupied. Try removing some placed pieces.'));
    return;
  }
  const points=game.stage.solution[match][1];
  if(!neutralDifficulty(game.stage)){checkpoint();applyOrientation(game.stage,game.pieces[match],match,0);saveBoard();}
  game.selected=match;game.hint=points;
  // EASY and NORMAL only reveal the target outline; the player rotates and places the piece.
  refresh(tr('点線の場所に、選んだピースを置こう。','Place the selected piece on the dashed outline.'));
  $('tray').querySelector('[data-piece="'+match+'"]')?.scrollIntoView({block:'nearest',inline:'nearest'});
}
function place(i,target){
  if(!game||game.completing||game.completed||i<0||!target)return false;
  const p=game.pieces[i];
  if(!valid(p.cells,...target,game.mask,occupancy(game.pieces,i))){
    status(tr('ここには置けません。枠の内側を探そう。','This piece cannot go here. Find a spot inside the outline.'));
    $('board').parentElement.classList.add('invalid-drop');
    setTimeout(()=>$('board')?.parentElement.classList.remove('invalid-drop'),520);
    if(save.settings.vibration){if(window.DOG_NATIVE)nativeMessage('haptic',{type:'invalid'});else navigator.vibrate?.(18);}
    return false;
  }
  if(!colorMatches(game.stage,p,...target,game.mask)){status(tr('毛色・模様を合わせて置こう。','Match the coat pattern.'));return false;}
  if(p.at&&p.at[0]===target[0]&&p.at[1]===target[1])return true;
  checkpoint();game.moves++;p.at=target;game.selected=i;game.hover=null;
  if(completePlacement(game.stage,game.pieces,game.mask)){
    const s=game.stage;
    if(s.training){game.completed=true;save.trained=true;persist();refresh(tr('練習完了！','Practice complete!'));button(tr('次へ','Next'),()=>game.mode==='onboarding'?start(stageFor(0,0)):show('home'),$('guide').parentElement,'primary');return true;}
    if(game.mode==='nohint'){
      save.records ||= {};
      save.records[s.id]=Math.min(save.records[s.id]||Infinity,game.moves);
    }
    const first=s.challenge?!save.clears[s.id]:!unlocked(s.dog);
    const newPose=!save.clears[s.id];
    if(s.challenge)recordSolution(s,game.pieces);
    save.clears[s.id]=true;if(!s.challenge&&!s.training){save.park.recent=[s.id,...(Array.isArray(save.park.recent)?save.park.recent.filter(id=>id!==s.id):[])].slice(0,5);}if(game.mode!=='nohint')delete save.boards[s.id];
    const saved=persist();
    game.completed=true;game.completing=.001;refresh(tr('パズル完成！','Puzzle complete!'));feedback(true); finishAnimation(s,first,newPose,saved);
  } else {saveBoard();refresh();feedback();}
  return true;
}
function renderTray(){
  const tray=$('tray'),scroll=tray.scrollLeft,scrollTop=tray.scrollTop;tray.replaceChildren();
  for(const [i,p] of trayEntries()){
    let suppressTouchClick=false;
    const tile=button('',e=>{if(suppressTouchClick&&e.detail!==0){suppressTouchClick=false;return;}selectPiece(i);},tray,'piece'+(p.at?' used':''));
    tile.dataset.piece=i;
    tile.setAttribute('aria-pressed',String(i===game.selected));
    tile.setAttribute('aria-label',tr('ピース ','Piece ')+(i+1)+(p.at?tr('、配置済み',', placed'):'')+' '+p.label);
    tile.innerHTML='<canvas width="100" height="78" aria-hidden="true"></canvas><small>'+(p.at?'✓':p.label)+'</small>';
    const c=tile.firstElementChild,ctx=c.getContext('2d');
    const w=1+Math.max(...p.cells.map(([x])=>x)),h=1+Math.max(...p.cells.map(([,y])=>y));
    const cell=Math.min(80/w,60/h);
    drawPiece(ctx,p,cell,(100-w*cell)/2,(78-h*cell)/2);
    tile.onpointerdown=e=>{
      if(!game||game.drag||game.completing||game.completed||!e.isPrimary||e.button!==0)return;
      e.preventDefault();
      suppressTouchClick=false;
      // Build 10: a sideways touch swipe started on a tile of the collapsed strip
      // scrolls the tray instead of selecting or dragging the piece.
      const swipeCandidate=e.pointerType==='touch'&&!game.tray.expanded&&tray.scrollWidth>tray.clientWidth;
      if(!swipeCandidate)selectPiece(i);
      tile.setPointerCapture(e.pointerId);
      game.drag={id:e.pointerId,i,start:[e.clientX,e.clientY],fromTray:true,tile,swipeCandidate,scrollStart:tray.scrollLeft};
      if(!swipeCandidate)tile.classList.add('held');
    };
    tile.onpointermove=e=>{
      const d=game?.drag;
      if(!d||d.id!==e.pointerId)return;
      if(d.swipeCandidate&&!d.active&&!d.scrolling){
        const dx=e.clientX-d.start[0],dy=e.clientY-d.start[1];
        if(Math.hypot(dx,dy)<7)return;
        if(Math.abs(dx)>Math.abs(dy)*1.2){d.scrolling=true;suppressTouchClick=true;}
        else{d.swipeCandidate=false;selectPiece(i);tile.classList.add('held');}
      }
      if(d.scrolling){tray.scrollLeft=d.scrollStart-(e.clientX-d.start[0]);return;}
      dragMove(e);
    };
    tile.onpointerup=e=>{
      const d=game?.drag;
      if(!d||d.id!==e.pointerId)return;
      if(d.scrolling){suppressTouchClick=true;cancelDrag();return;}
      if(d.swipeCandidate&&!d.active){selectPiece(i);cancelDrag();return;}
      dragEnd(e);
    };
    tile.onpointercancel=tile.onlostpointercapture=e=>{if(game?.drag?.id===e.pointerId)cancelDrag();};
  }
  tray.scrollLeft=scroll;tray.scrollTop=scrollTop;
  previewPiece();
}
function drawPiece(ctx,p,cell,ox,oy){
  ctx.fillStyle=neutralDifficulty(game.stage)?neutralPieceColor:p.color;ctx.strokeStyle='#2c1b537c';ctx.lineWidth=Math.min(2,cell/5);
  for(const [x,y] of p.cells){
    const i=game?.pieces.indexOf(p);
    if(i>=0&&!game.stage.challenge&&!neutralDifficulty(game.stage)){drawCoat(ctx,ox+x*cell,oy+y*cell,cell,p.inks[p.cells.findIndex(([a,b])=>a===x&&b===y)],game.stage.palette);}
    else ctx.fillRect(ox+x*cell,oy+y*cell,cell,cell);
    ctx.strokeRect(ox+x*cell+.5,oy+y*cell+.5,Math.max(0,cell-1),Math.max(0,cell-1));
  }
}
function drawBoard(){
  if(!game)return;
  const c=$('board'),ctx=c.getContext('2d'),{width,height}=c.getBoundingClientRect(),ratio=Math.min(devicePixelRatio||1,3);
  const w=Math.round(width*ratio),h=Math.round(height*ratio);
  if(c.width!==w||c.height!==h){c.width=w;c.height=h;}
  ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,width,height);
  const {stage,zoom,pan}=game;
  const base=Math.min((width-22)/stage.w,(height-60)/stage.h,41);
  const cell=base*zoom,x0=(width-stage.w*cell)/2+pan[0],y0=(height-stage.h*cell)/2+pan[1]+9;
  game.geom={cell,x0,y0,width,height};
  const taken=occupancy(game.pieces,game.drag?.active&&!game.drag.fromTray&&game.drag.outsideBoard?game.drag.i:-1), finished=completePlacement(game.stage,game.pieces,game.mask);
  for(let y=9;y<height;y+=15)for(let x=9;x<width;x+=15){ctx.fillStyle='#cbd8cc';ctx.fillRect(x,y,1.2,1.2);}
  for(const [x,y,pattern] of stage.pixels){
    const left=x0+x*cell,top=y0+y*cell;
    if(taken.has(key(x,y))){
      const i=taken.get(key(x,y)), piece=game.pieces[i];
      if(stage.challenge){ctx.fillStyle=piece.color;ctx.fillRect(left,top,cell,cell);}
      else {
        const index=piece.cells.findIndex(([dx,dy])=>piece.at[0]+dx===x&&piece.at[1]+dy===y);
        // Neutral pieces reveal the destination mosaic immediately on placement, not the source ink.
        const ink=neutralDifficulty(stage)?pattern:((!finished||game.completing)?piece.inks[index]:pattern);
        drawCoat(ctx,left,top,cell,ink,stage.palette);
        if(finished&&game.completing){ctx.globalAlpha=game.completing;drawCoat(ctx,left,top,cell,pattern,stage.palette);ctx.globalAlpha=1;}
      }
    }
    else {
      if(!stage.challenge&&game.mode!=='nohint'&&save.settings.hints!==false){
        // The exact solved mosaic is the guide, not a separate photo or an answer partition.
        ctx.save();
        ctx.fillStyle='#faf7ef';ctx.fillRect(left,top,cell+.5,cell+.5);
        ctx.globalAlpha=.38;drawCoat(ctx,left,top,cell,pattern,stage.palette);
        ctx.restore();
        ctx.strokeStyle='#8d806a';ctx.lineWidth=.85;
      }else{
        ctx.fillStyle=(x+y)%2?'#d8caef':'#d3c4eb';ctx.fillRect(left,top,cell+.5,cell+.5);
        ctx.strokeStyle='#b4a1d7';ctx.lineWidth=.55;
      }
      ctx.strokeRect(left+.4,top+.4,cell-.8,cell-.8);
    }
    if((!finished||stage.challenge||game.completing)&&taken.has(key(x,y))){
      const i=taken.get(key(x,y));ctx.strokeStyle=i===game.selected?'#5535a8':'#40284699';ctx.lineWidth=i===game.selected?2:1; if(finished&&game.completing)ctx.globalAlpha=Math.max(0,1-game.completing);
      ctx.beginPath();
      for(const [dx,dy,a,b,u,v] of [[-1,0,0,0,0,1],[1,0,1,0,1,1],[0,-1,0,0,1,0],[0,1,0,1,1,1]])
        if(taken.get(key(x+dx,y+dy))!==i){ctx.moveTo(left+a*cell,top+b*cell);ctx.lineTo(left+u*cell,top+v*cell);}
      ctx.stroke();ctx.globalAlpha=1;
    }
  }
  if(game.hint)overlay(ctx,game.hint,true,true);
  if(game.hover&&game.selected>=0){
    const [x,y]=game.hover;
    const p=game.pieces[game.selected];
    overlay(ctx,p.cells.map(([a,b])=>[x+a,y+b]),validPlacement(game.stage,p,x,y,game.mask,occupancy(game.pieces,game.selected)),false);
  }
}
function overlay(ctx,cells,ok,dashed){
  const {cell,x0,y0}=game.geom;
  ctx.save();ctx.setLineDash(dashed?[4,3]:[]);ctx.lineWidth=2.3;
  const neutralPreview=!dashed&&ok&&game.drag?.active&&neutralDifficulty(game.stage);
  ctx.fillStyle=neutralPreview?neutralPieceColor:(ok?'#b6f1d7a0':'#ef947d88');ctx.strokeStyle=ok?'#17634e':'#7d2531';
  for(const [x,y] of cells){
    const l=x0+x*cell,t=y0+y*cell;ctx.fillRect(l,t,cell,cell);ctx.strokeRect(l+1,t+1,cell-2,cell-2);
    if(!ok){ctx.beginPath();ctx.moveTo(l+3,t+3);ctx.lineTo(l+cell-3,t+cell-3);ctx.moveTo(l+cell-3,t+3);ctx.lineTo(l+3,t+cell-3);ctx.stroke();}
  }
  ctx.restore();
}
function local(clientX,clientY){
  const r=$('board').getBoundingClientRect();return [clientX-r.x,clientY-r.y];
}
function coord(clientX,clientY){
  const [x,y]=local(clientX,clientY),{x0,y0,cell}=game.geom;
  return [Math.floor((x-x0)/cell),Math.floor((y-y0)/cell)];
}
function setZoom(value,anchor){
  const g=game.geom, next=Math.max(1,Math.min(4.5,value)), factor=next/game.zoom;
  if(anchor&&g){
    const origin=[g.width/2,g.height/2+9];
    game.pan=game.pan.map((p,i)=>(p+origin[i]-anchor[i])*factor+anchor[i]-origin[i]);
  }
  game.zoom=next;limitPan();drawBoard();
}
function limitPan(){
  const {width,height}=game.geom;
  game.pan=game.zoom===1?[0,0]:game.pan.map((p,i)=>{
    const max=(i?height:width)*game.zoom*.55;
    return Math.min(max,Math.max(-max,p));
  });
}
function snap(i,x,y){
  const p=game.pieces[i],x1=Math.round(x),y1=Math.round(y),taken=occupancy(game.pieces,i);
  let best=Math.min(FIXED_SNAP_RADIUS,Math.hypot(x1-x,y1-y)+FIXED_SNAP_BIAS),result=[x1,y1];
  for(let a=x1-1;a<=x1+1;a++)for(let b=y1-1;b<=y1+1;b++){
    const distance=Math.hypot(a-x,b-y);
    if(distance<best&&validPlacement(game.stage,p,a,b,game.mask,taken)){result=[a,b];best=distance;}
  }
  return result;
}
// Use the finger, not the lifted ghost or snapped grid, to identify a return.
// Include the selected-piece row and the whole tray, including the filter gap.
function returnDropZone(clientX,clientY){
  const tray=$('tray'),bar=document.querySelector('.traybar');
  if(!tray||!bar)return false;
  const a=bar.getBoundingClientRect(),b=tray.getBoundingClientRect(),board=$('board').getBoundingClientRect();
  return clientX>=Math.min(a.left,b.left)-10&&clientX<=Math.max(a.right,b.right)+10&&
    clientY>=Math.max(board.bottom+1,a.top-10)&&clientY<=b.bottom+12;
}
function markReturnZone(active){
  $('tray')?.classList.toggle('return-ready',active);
  document.querySelector('.traybar')?.classList.toggle('return-ready',active);
}
function dragMove(e){
  const drag=game?.drag;
  if(!drag||e.pointerId!==drag.id||!game.geom)return;
  if(!drag.active && Math.hypot(e.clientX-drag.start[0],e.clientY-drag.start[1])<3)return;
  drag.active=true;
  const p=game.pieces[drag.i], {x0,y0,cell}=game.geom;
  const width=1+Math.max(...p.cells.map(c=>c[0])),height=1+Math.max(...p.cells.map(c=>c[1]));
  const ox=drag.fromTray?width*cell/2:(drag.grab?.[0]+.5)*cell;
  const oy=drag.fromTray?height*cell+(e.pointerType==='touch'?FIXED_LIFT:10):(drag.grab?.[1]+.5)*cell+(e.pointerType==='touch'?FIXED_LIFT:0);
  const [x,y]=local(e.clientX,e.clientY);
  const placed=Boolean(p.at), returning=placed&&returnDropZone(e.clientX,e.clientY);
  const outsideBoard=x<0||y<0||x>game.geom.width||y>game.geom.height;
  const zoneChanged=drag.returning!==returning||drag.outsideBoard!==outsideBoard;
  drag.returning=returning;drag.outsideBoard=outsideBoard;
  if(zoneChanged)markReturnZone(returning);
  if(drag.fromTray||placed){
    const ghost=drag.ghost||document.createElement('canvas');
    if(!drag.ghost){ghost.className='ghost';ghost.setAttribute('aria-hidden','true');document.body.append(ghost);drag.ghost=ghost;}
    const gw=Math.ceil(width*cell),gh=Math.ceil(height*cell);
    if(drag.ghostCell!==cell||drag.ghostOrientation!==p.orientation){
      const scale=Math.min(devicePixelRatio||1,3);
      ghost.width=Math.ceil(gw*scale);ghost.height=Math.ceil(gh*scale);
      ghost.style.width=gw+'px';ghost.style.height=gh+'px';
      const gctx=ghost.getContext('2d');gctx.setTransform(scale,0,0,scale,0,0);
      drawPiece(gctx,p,cell,0,0);drag.ghostCell=cell;drag.ghostOrientation=p.orientation;
    }
    ghost.style.transform=`translate3d(${e.clientX-ox}px,${e.clientY-oy}px,0)`;
    ghost.hidden=!returning&&!outsideBoard;
  }
  // Board-origin drags never snap outside the board; return targets win over snap.
  // Keep the original generous placement tolerance for unused tray pieces.
  const next=returning||(!drag.fromTray&&outsideBoard)?null:snap(drag.i,(x-ox-x0)/cell,(y-oy-y0)/cell);
  const changed=zoneChanged||Boolean(next)!==Boolean(game.hover)||(next&&game.hover&&(next[0]!==game.hover[0]||next[1]!==game.hover[1]));
  game.hover=next;
  if(changed||!drag.previewDrawn){drag.previewDrawn=true;if(!drag.frame)drag.frame=requestAnimationFrame(()=>{drag.frame=0;if(game?.drag===drag)drawBoard();});}
}
function cancelDrag(){
  if(!game)return;
  const drag=game.drag;
  if(drag?.frame)cancelAnimationFrame(drag.frame);
  drag?.tile?.classList.remove('held');drag?.ghost?.remove();markReturnZone(false);game.drag=null;game.hover=null;drawBoard();
}
function dragEnd(e){
  const drag=game?.drag;
  if(!drag||e.pointerId!==drag.id)return;
  if(drag.active)dragMove(e);
  const target=game.hover;
  const returning=drag.active&&Boolean(game.pieces[drag.i]?.at)&&returnDropZone(e.clientX,e.clientY);
  cancelDrag();
  if(returning){returnPiece(drag.i);return;}
  if(drag.active&&target){
    const [x,y]=local(e.clientX,e.clientY), {width,height,cell}=game.geom;
    if(x>=0&&x<=width&&y>=0&&y<=height+(drag.fromTray?cell*5+12:0))place(drag.i,target);
  }
}
function pinchInfo(){
  const [[a,b],[x,y]]=[...game.pointers.values()];
  return {center:[(a+x)/2,(b+y)/2],distance:Math.max(1,Math.hypot(a-x,b-y))};
}
function bindBoard(canvas){
  canvas.onpointerdown=e=>{
    if(!game||game.completing||game.completed||e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);
    game.pointers.set(e.pointerId,local(e.clientX,e.clientY));
    if(game.pointers.size===2){cancelDrag();game.panDrag=null;game.pinch=pinchInfo();return;}
    if(game.pointers.size!==1)return;
    const pos=coord(e.clientX,e.clientY), i=occupancy(game.pieces).get(key(...pos));
    if(i!==undefined){
      selectPiece(i);const at=game.pieces[i].at;
      game.drag={id:e.pointerId,i,start:[e.clientX,e.clientY],grab:[pos[0]-at[0],pos[1]-at[1]]};
    } else game.panDrag={start:local(e.clientX,e.clientY),pan:[...game.pan]};
  };
  canvas.onpointermove=e=>{
    if(!game.pointers.has(e.pointerId))return;
    game.pointers.set(e.pointerId,local(e.clientX,e.clientY));
    if(game.pointers.size===2&&game.pinch){
      const next=pinchInfo(), previous=game.pinch;game.pinch=next;
      setZoom(game.zoom*next.distance/previous.distance,previous.center);
      game.pan=game.pan.map((p,i)=>p+next.center[i]-previous.center[i]);limitPan();drawBoard();
    } else if(game.drag)dragMove(e);
    else if(game.panDrag){
      const delta=local(e.clientX,e.clientY).map((p,i)=>p-game.panDrag.start[i]);
      if(Math.hypot(...delta)>5)game.panDrag.moved=true;
      if(game.zoom>1&&game.panDrag.moved){game.pan=game.panDrag.pan.map((p,i)=>p+delta[i]);limitPan();drawBoard();}
    }
  };
  canvas.onpointerup=e=>{
    game.pointers.delete(e.pointerId);
    if(game.pinch){if(!game.pointers.size)game.pinch=null;return;}
    if(game.drag){dragEnd(e);return;}
    if(game.panDrag&&!game.panDrag.moved&&game.selected>=0){
      const [x,y]=coord(e.clientX,e.clientY);place(game.selected,[x,y]);
    }
    game.panDrag=null;
  };
  canvas.onpointercancel=e=>{
    game.pointers.delete(e.pointerId);if(!game.pointers.size)game.pinch=null;
    game.panDrag=null;cancelDrag();
  };
  canvas.onlostpointercapture=e=>{
    if(game?.drag?.id===e.pointerId){game.pointers.delete(e.pointerId);cancelDrag();}
  };
  canvas.onkeydown=e=>{
    const moves={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
    if(!game||game.completing||game.completed||game.selected<0||(!moves[e.key]&&e.key!=='Enter'))return;
    e.preventDefault();
    const pos=game.hover||game.pieces[game.selected].at||[0,0];
    if(e.key==='Enter'){place(game.selected,pos);return;}
    game.hover=pos.map((p,i)=>p+moves[e.key][i]);drawBoard();
  };
}
$('brand').onclick=()=>show('home');
$('top-settings').onclick=()=>show('settings');
show('home');
try {opening();} catch {}
if(window.DOG_NATIVE)nativeMessage('proEntitlement');
if('serviceWorker' in navigator && ['https:','http:'].includes(location.protocol))Promise.resolve('./sw.js').catch(()=>{});
