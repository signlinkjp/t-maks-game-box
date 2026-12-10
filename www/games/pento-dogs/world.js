'use strict';
const coatLabels={
  'solid-black':['黒','Solid black'],
  'sable-gray':['灰色','Gray'],
  'white-black':['白と黒','White and black'],
  chocolate:['チョコレート','Chocolate'],
  black:['黒褐色','Black and tan'],sesame:['胡麻','Sesame'],cream:['クリーム','Cream'],
  classic:['標準イラスト','Classic']
};
const classicCoats=[['赤','Red'],['赤','Red'],['フォーン','Fawn'],['茶','Brown'],['オレンジ','Orange'],['黒褐色','Black and tan'],['赤と白','Red and white'],['フォーン','Fawn'],['グレーと白','Gray and white'],['ゴールド','Golden'],['黒斑','Black spots'],['トライカラー','Tricolor'],['イエロー','Yellow'],['黒と白','Black and white'],['フォーン','Fawn'],['白','White'],['白と茶','White and brown'],['白','White'],['黒褐色','Black and tan']];
function coatName(stage){
  const label = stage.coat === 'classic' ? classicCoats[stage.dog] : coatLabels[stage.coat];
  return l(label || coatLabels.classic);
}
function pieceInk(stage,i,j){
  if(!stage.ink){
    const cells=new Map(stage.pixels.map(([x,y,pattern])=>[key(x,y),pattern]));
    stage.ink=stage.solution.map(([,points])=>[...points].sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(([x,y])=>cells.get(key(x,y))));
  }
  return stage.ink[i][j]||stage.ink[i][0];
}
function pieceCoat(stage,i){
  const ink=pieceInk(stage,i,0);
  const counts=new Map();
  for(const symbol of stage.ink[i].join('')) counts.set(symbol,(counts.get(symbol)||0)+1);
  return stage.palette[parseInt([...counts].sort((a,b)=>b[1]-a[1])[0]?.[0]||ink[0],16)];
}
function trayEntries(){
  const filter=game.tray;
  const found=game.pieces.map((p,i)=>[i,p]).filter(([i,p])=>
    (!filter.unused||!p.at)&&(!filter.shape||p.label===filter.shape)&&
    (!filter.color||(!game.stage.challenge&&pieceCoat(game.stage,i)===filter.color)));
  if(filter.sort==='size')found.sort((a,b)=>b[1].cells.length-a[1].cells.length||a[0]-b[0]);
  return found;
}
function makeTrayTools(parent,tray){
  const bar=document.createElement('div');bar.className='traybar';parent.append(bar);
  const swatch=document.createElement('canvas');swatch.id='selection-preview';swatch.width=144;swatch.height=88;
  swatch.setAttribute('role','img');swatch.setAttribute('aria-label',tr('選択中のピース','Selected piece'));
  const summary=document.createElement('strong');summary.id='pieces-left';
  const toggle=button(tr('一覧を広げる','Expand tray'),()=>{
    const expanded=game.tray.expanded=!game.tray.expanded;
    tray.classList.toggle('expanded',expanded);
    toggle.setAttribute('aria-expanded',expanded);
    toggle.textContent=expanded?tr('たたむ','Collapse tray'):tr('一覧を広げる','Expand tray');
    if(scroll)scroll.hidden=!expanded;
  },bar,'secondary');
  toggle.id='tray-expand';toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls','tray');
  // Explicit up/down controls guarantee the expanded tray scrolls even where a
  // finger lands on a piece (pieces keep touch-action:none so dragging stays exact).
  const scroll=document.createElement('div');scroll.className='trayscroll';scroll.hidden=true;
  const step=direction=>()=>tray.scrollBy({top:direction*tray.clientHeight*.8,behavior:'smooth'});
  const up=button('▲',step(-1),scroll,'flat'),down=button('▼',step(1),scroll,'flat');
  up.setAttribute('aria-label',tr('ピース一覧を上へスクロール','Scroll piece list up'));
  down.setAttribute('aria-label',tr('ピース一覧を下へスクロール','Scroll piece list down'));
  scroll.append(up,down);bar.append(scroll);
  bar.prepend(swatch,summary);
  const filters=document.createElement('details');filters.className='trayfilters';
  filters.innerHTML='<summary>'+tr('ピースを絞り込む','Sort and filter pieces')+'</summary>';
  const fields=document.createElement('div');filters.append(fields);parent.append(filters);
  const options=[
    ['sort',tr('並べ方','Sort'),[['original',tr('初期順','Original')],['size',tr('大きい順','Largest first')]]],
    ['shape',tr('形','Shape'),[['',tr('すべて','All')],...[...new Set(game.pieces.map(p=>p.label))].sort().map(label=>[label,label==='+'?tr('補助','Support'):label])]]
  ];
  if(!game.stage.challenge&&!neutralDifficulty(game.stage)){
    const pigments=[...new Set(game.pieces.map((_,i)=>pieceCoat(game.stage,i)))];
    options.push(['color',tr('毛色','Coat'),[['',tr('すべて','All')],...pigments.map((color,i)=>[color,tr('毛色 ','Coat ')+(i+1)])]]);
    const chips=document.createElement('div');chips.className='chips';
    pigments.forEach((color,i)=>{
      const chip=button(String(i+1),()=>{fields.querySelector('[data-filter=color]').value=color;game.tray.color=color;renderTray();},chips);
      chip.style.setProperty('--pigment',color);
      chip.setAttribute('aria-label',tr('毛色 ','Coat ')+(i+1));
    });
    filters.append(chips);
  }
  for(const [key,label,choices] of options){
    const row=document.createElement('label');row.textContent=label+' ';
    const select=document.createElement('select');select.dataset.filter=key;
    choices.forEach(([value,text])=>select.add(new Option(text,value)));
    select.onchange=()=>{game.tray[key]=select.value;renderTray();};row.append(select);fields.append(row);
  }
  const label=document.createElement('label'),toggleUnused=document.createElement('input');
  toggleUnused.type='checkbox';toggleUnused.checked=true;
  toggleUnused.onchange=()=>{game.tray.unused=toggleUnused.checked;renderTray();};
  label.append(toggleUnused,tr(' 未使用のみ',' Unused only'));fields.append(label);
}
function previewPiece(){
  const canvas=$('selection-preview'), label=$('pieces-left');
  if(!canvas||!label)return;
  label.textContent=tr('残り ','Remaining ')+game.pieces.filter(p=>!p.at).length;
  const ctx=canvas.getContext('2d');ctx.clearRect(0,0,canvas.width,canvas.height);
  const p=game.pieces[game.selected];
  if(!p){ctx.fillStyle='#736280';ctx.font='36px system-ui';ctx.fillText('◆',55,58);return;}
  const w=Math.max(...p.cells.map(c=>c[0]))+1,h=Math.max(...p.cells.map(c=>c[1]))+1;
  const unit=Math.min(120/w,78/h);drawPiece(ctx,p,unit,(144-w*unit)/2,(88-h*unit)/2);
}
function recordSolution(stage,pieces){
  const signature=canonicalSolution(pieces,stage.w,stage.h,stage.dogChallenge?new Set(stage.pixels.map(([x,y])=>key(x,y))):undefined);
  const album=save.solutions[stage.id] ||= [];
  const added=!album.includes(signature);
  if(added)album.push(signature);
  return added;
}
function renderChallenge(){
  header(tr('ペントミノ・チャレンジ','Pentomino Challenge'));
  const intro=document.createElement('p');intro.className='sheet';
  intro.textContent=tr('12種類を1つずつ使って長方形を埋めよう。鏡写しや180度回した同じ解答は1件になります。','Fill each rectangle with one of every piece. Reflections and 180° rotations count as one solution.');
  app.append(intro);
  const list=document.createElement('div');list.className='list';app.append(list);
  for(const [index,stage] of challenges.entries()){
    const count=save.solutions[stage.id]?.length||0;
    const title=stage.dogChallenge?tr('犬型ペントミノ','Dog pentomino')+' · '+name(stage.dog):stage.challenge;
    const actions=document.createElement('div');actions.className='row challenge-row';list.append(actions);
    button(stageTitle(stage)+title+'　'+tr('発見した解答 ','Solutions found ')+count+(stage.id==='pent-6x10'?' / 2339':''),()=>start(stage),actions,'secondary');
    button(tr('解答一覧','Solution album'),()=>show('pent-album',index),actions,'back');
  }
}
function finishAnimation(stage,first,newPose,saved){
  const current=game;
  if(save.settings.motion||matchMedia('(prefers-reduced-motion: reduce)').matches){
    game.completing=0;drawBoard();celebrate(stage,first,newPose,saved);return;
  }
  const board=$('board').parentElement;
  board.classList.add('board-glow');
  const skip=button(tr('演出をスキップ','Skip animation'),finish,board,'skip');
  const photo=portraitImage(stage,'full');
  if(photo){photo.classList.add('reward-reveal');photo.alt='';board.append(photo);}
  const startTime=performance.now();
  let frame=0;
  current.completing=.001;
  function finish(){
    if(game!==current||!current.completing)return;
    cancelAnimationFrame(frame);current.completing=0;board.classList.remove('board-glow');skip.remove();photo?.remove();drawBoard();celebrate(stage,first,newPose,saved);
  }
  function animate(now){
    if(game!==current)return;
    const progress=(now-startTime)/(photo?950:680);
    if(progress>=1){finish();return;}
    current.completing=Math.min(1,Math.max(.001,progress*(photo?1.55:1)));
    if(photo?.naturalWidth)photo.style.opacity=String(Math.max(0,(progress-.58)/.42));
    drawBoard();frame=requestAnimationFrame(animate);
  }
  frame=requestAnimationFrame(animate);
}
function celebrate(stage,first,newPose,saved){
  const dialog=$('celebrate');dialog.replaceChildren();
  dialog.classList.toggle('first-find',first&&!stage.challenge);
  const title=document.createElement('h2');
  title.textContent=stage.dogChallenge?tr('パズル完成！','Puzzle complete!'):stage.challenge?tr('長方形完成！','Rectangle complete!'):first?tr('新しい犬を発見！','New dog discovered!'):newPose?tr('コレクションに追加！','Added to your collection!'):tr('パズル完成！','Puzzle complete!');
  dialog.append(title);
  if((!stage.challenge||stage.dogChallenge)&&!portraitFeature(dialog,stage)){
    const visual=document.createElement('canvas');visual.setAttribute('aria-hidden','true');art(visual,stage);dialog.append(visual);
  }
  const info=document.createElement('p');
  info.textContent=stage.challenge?stage.challenge+' · '+tr('発見した解答 ','Solutions found ')+(save.solutions[stage.id]?.length||0):
    name(stage.dog)+' · '+breeds[stage.dog].flag+' '+l(breeds[stage.dog].country)+' · '+pose(stage.pose)+' · '+coatName(stage);
  if(!saved)info.append(tr('（保存できませんでした）',' (could not save)'));
  dialog.append(info);
  const buttons=document.createElement('div');buttons.className='row';dialog.append(buttons);
  button(tr('結果をシェア','Share result'),()=>shareResult(stage),buttons,'secondary share-result');
  if(!stage.challenge)button(tr('犬図鑑を見る','Open Dog Book'),()=>{dialog.close();show('book-dog',stage.dog);},buttons,'primary');
  button(tr('ステージ選択','Choose a stage'),()=>{dialog.close();show(stage.challenge?'pent':'play-dog',stage.dog??0);},buttons,stage.challenge?'primary':'secondary');
  dialog.showModal();
}
const PARK_ACTIVITIES=[[0,'おすわり','Sit'],[3,'おさんぽ','Walking'],[4,'走る','Run'],[2,'おひるね','Napping']];
const PARK_MAX=8;
function parkName(id){const value=save.park['name-'+id];return typeof value==='string'&&value.trim()?value.trim().slice(0,28):name(id);}
function parkZoneList(){return window.DogPark3D?DogPark3D.zones():[];}
/* The park draws each dog from a collected stage of that breed, so the mosaic in
   the run is the same art as the puzzle and the book. The chosen coat wins. */
function parkArtFor(breedId,poseId){
  const coat=save.park['coat-'+breedId];
  return (coat?stages.find(s=>s.dog===breedId&&s.pose===poseId&&s.coat===coat&&save.clears[s.id]):null)
    ||stageFor(breedId,poseId)||stageFor(breedId,0);
}
function renderPark(){
  const all=breeds.map((_,i)=>i).filter(unlocked);
  const zones=parkZoneList();
  const activity=new Map();
  const featuredPose=new Map();
  let favoritesOnly=false;
  let parkApi=null;

  const section=document.createElement('section');
  section.className='park';
  section.id='parkRoot';
  section.innerHTML=
    '<div class="park3d" id="parkStage"></div>'+
    '<div class="park-top"><button class="park-back" id="parkBack" type="button">‹</button>'+
      '<div class="park-title"><strong id="parkTitle"></strong><span id="parkCount"></span></div>'+
      '<div class="park-zoom"><button id="parkFit" type="button">⤢</button><button id="parkOut" type="button">−</button><button id="parkIn" type="button">＋</button></div></div>'+
    '<div class="park-bottom"><div class="park-status" id="parkStatus" aria-live="polite"></div>'+
      '<div class="park-chips" id="parkChips" role="group"></div>'+
      '<div class="park-tools"><button id="parkFav" type="button" aria-pressed="false"></button><button id="parkRun" type="button"></button><button id="parkPick" type="button"></button></div></div>'+
    '<div class="park-hint" id="parkHint"></div>'+
    (all.length?'':'<div class="park-empty-card"><strong></strong><span></span><button type="button" class="primary"></button></div>')+
    '<div class="park-sheet" id="parkSheet" hidden></div>';
  app.append(section);

  const status=$('parkStatus'), chips=$('parkChips'), hint=$('parkHint'), sheet=$('parkSheet');
  $('parkTitle').textContent=tr('わんこパーク','My Dog Park');
  $('parkBack').setAttribute('aria-label',tr('戻る','Back'));
  $('parkBack').onclick=()=>show('home');
  $('parkFit').setAttribute('aria-label',tr('全体を見る','See the whole park'));
  $('parkOut').setAttribute('aria-label',tr('縮小','Zoom out'));
  $('parkIn').setAttribute('aria-label',tr('拡大','Zoom in'));
  chips.setAttribute('aria-label',tr('エリアへ移動','Jump to an area'));
  hint.textContent=tr('1本指で回転 ・ 2本指で移動とズーム ・ 犬をタップ','One finger to orbit · two to pan and zoom · tap a dog');
  if(!save.settings.motion)setTimeout(()=>hint.classList.add('fade'),7000);
  status.textContent=all.length?tr('犬をタップすると名前と図鑑が出ます','Tap a dog for its name and book') : tr('EXPERT（12ピース）をクリアした犬がここに遊びに来ます。','A dog comes here once you clear its EXPERT (12-piece) board.');

  for(const zone of zones){
    const chip=button(tr(zone.ja,zone.en),()=>{
      hint.classList.add('fade');
      for(const other of chips.children)other.setAttribute('aria-pressed',String(other===chip));
      if(parkApi)parkApi.flyTo(zone.key);
    },chips);
    chip.dataset.zone=zone.key;
    chip.setAttribute('aria-pressed','false');
  }
  const favoriteFilter=$('parkFav');
  favoriteFilter.textContent='★ '+tr('お気に入りのみ','Favorites only');
  favoriteFilter.onclick=()=>{
    favoritesOnly=!favoritesOnly;
    favoriteFilter.setAttribute('aria-pressed',String(favoritesOnly));
    refresh();
  };
  const runTogether=$('parkRun');
  runTogether.textContent='▶ '+tr('一緒に走る','Run together');
  runTogether.onclick=()=>{
    for(const i of shownIds())activity.set(i,2);
    refresh();
    status.textContent=tr('みんなで走ろう！','Let’s run together!');
  };
  $('parkPick').textContent=tr('犬を選ぶ','Choose dogs')+' ▴';
  $('parkPick').onclick=()=>{
    const open=sheet.hidden;
    sheet.hidden=!open;
    $('parkPick').textContent=(open?tr('選ぶのをやめる','Done'):tr('犬を選ぶ','Choose dogs')+' ▴');
    if(open)sheet.scrollTop=0;
  };
  $('parkFit').onclick=()=>{
    for(const chip of chips.children)chip.setAttribute('aria-pressed','false');
    if(parkApi)parkApi.resetView();
  };
  $('parkOut').onclick=()=>{if(parkApi)parkApi.zoom(1.18);};
  $('parkIn').onclick=()=>{if(parkApi)parkApi.zoom(0.85);};

  function activityOf(i){return PARK_ACTIVITIES[activity.get(i)||0];}
  const activityLabel=a=>tr(a[1],a[2]);
  function shownIds(){
    return all.filter(i=>save.park[i]!==false&&(!favoritesOnly||save.park['fav-'+i]))
      .sort((a,b)=>Number(Boolean(save.park['fav-'+b]))-Number(Boolean(save.park['fav-'+a])))
      .slice(0,PARK_MAX);
  }
  function entryFor(i){
    const active=activityOf(i);
    const preview=featuredPose.get(i);
    const stage=parkArtFor(i,preview!==undefined?preview:active[0]);
    const breed=breeds[i];
    const asset=(portraitFor(stage)||portraitFor(stageFor(i,1))||null);
    return {
      id:i,
      name:parkName(i),
      breed:name(i)+' · '+l(breed.size),
      place:breed.flag+' '+l(breed.country),
      mood:activityLabel(active),
      hint:pose(stage.pose)+' · '+coatName(stage),
      size:breed.size[1],
      fav:Boolean(save.park['fav-'+i]),
      activity:preview!==undefined?active[0]:active[0],
      art:{image:stage.image,palette:stage.imagePalette},
      photo:asset?asset.thumb:''
    };
  }
  function head(){
    $('parkCount').textContent=shownIds().length+' / '+all.length+' '+tr('ひき','dogs');
    runTogether.disabled=shownIds().length<2;
  }
  function refresh(){
    head();
    if(parkApi){
      try{parkApi.setDogs(shownIds().map(entryFor));}catch(error){}
      try{parkApi.setDecor(decorMap());}catch(error){}
    }
  }
  function decorMap(){
    const map={};
    for(const [id] of decorationsList())map[id]=save.park['decor-'+id]||(id==='flower'?'right':'off');
    return map;
  }

  /* --- the dog-and-decoration sheet ---------------------------------- */
  function buildSheet(){
    const bar=document.createElement('div');bar.className='park-sheet-bar';
    const title=document.createElement('strong');title.textContent=tr('公園に出す犬を選ぶ','Choose dogs to show');
    const close=button(tr('閉じる','Close'),()=>{
      sheet.hidden=true;
      $('parkPick').textContent=tr('犬を選ぶ','Choose dogs')+' ▴';
    },bar,'secondary');
    close.classList.add('park-sheet-close');
    bar.prepend(title);
    sheet.append(bar);
    const body=document.createElement('div');body.className='park-sheet-body';sheet.append(body);
    const note=document.createElement('p');note.className='park-note';
    note.textContent=tr('パークに出せるのは8ひきまで。お気に入りが先に並びます。','Up to 8 dogs at a time. Favorites come first.');
    body.append(note);
    for(const i of all){
      const row=document.createElement('div');row.className='park-pet';
      const label=document.createElement('label');label.className='park-pet-name';
      const box=document.createElement('input');box.type='checkbox';box.checked=save.park[i]!==false;
      box.onchange=()=>{save.park[i]=box.checked;persist();refresh();};
      label.append(box,document.createTextNode(' '+name(i)));
      const nickname=document.createElement('input');nickname.type='text';nickname.maxLength=28;
      nickname.placeholder=tr('名前をつける','Name your dog');nickname.setAttribute('aria-label',name(i)+' · '+nickname.placeholder);
      nickname.value=typeof save.park['name-'+i]==='string'?save.park['name-'+i]:'';
      nickname.onchange=()=>{save.park['name-'+i]=nickname.value.trim();persist();refresh();};
      const favorite=document.createElement('button');
      favorite.type='button';favorite.className='secondary';
      favorite.onclick=()=>{
        save.park['fav-'+i]=!save.park['fav-'+i];
        persist();
        writeFavorite();
        refresh();
      };
      function writeFavorite(){
        const marked=Boolean(save.park['fav-'+i]);
        favorite.setAttribute('aria-pressed',String(marked));
        favorite.textContent=(marked?'★ ':'☆ ')+tr('お気に入り','Favorite');
      }
      writeFavorite();
      const posePicker=document.createElement('select');
      posePicker.setAttribute('aria-label',name(i)+' '+tr('獲得ポーズを鑑賞','View collected poses'));
      posePicker.add(new Option(tr('いつもの動き','Park activities'),''));
      const collected=[...new Set(stages.filter(s=>s.dog===i&&save.clears[s.id]).map(s=>s.pose))];
      for(const id of collected)posePicker.add(new Option(pose(id),String(id)));
      posePicker.onchange=()=>{
        if(posePicker.value==='')featuredPose.delete(i);else featuredPose.set(i,Number(posePicker.value));
        refresh();
      };
      const activitySelect=document.createElement('select');
      activitySelect.setAttribute('aria-label',name(i)+' '+tr('パークでの動き','Activity in the park'));
      PARK_ACTIVITIES.forEach((a,index)=>activitySelect.add(new Option(l(a.slice(1)),String(index))));
      activitySelect.value=String(activity.get(i)||0);
      activitySelect.onchange=()=>{
        activity.set(i,Number(activitySelect.value));
        refresh();
        status.textContent=parkName(i)+' · '+activityLabel(activityOf(i));
      };
      row.append(label,nickname);
      const tools=document.createElement('div');tools.className='park-pet-tools';
      tools.append(favorite,activitySelect,posePicker);
      const coats=[...new Map(stages.filter(s=>s.dog===i&&save.clears[s.id]).map(s=>[s.coat,coatName(s)]))];
      if(coats.length>1){
        const select=document.createElement('select');
        select.setAttribute('aria-label',name(i)+' '+tr('毛色','Coat'));
        coats.forEach(([value,title2])=>select.add(new Option(title2,value)));
        select.value=save.park['coat-'+i]||coats[0][0];
        select.onchange=()=>{save.park['coat-'+i]=select.value;persist();refresh();};
        tools.append(select);
      }
      row.append(tools);
      body.append(row);
    }
    const decorPanel=document.createElement('details');decorPanel.className='park-decor';
    const decorSummary=document.createElement('summary');decorSummary.textContent=tr('パークの装飾','Park decorations');
    decorPanel.append(decorSummary);
    for(const [id,icon,ja,en,earned] of decorationsList()){
      const row=document.createElement('label');row.className='park-decor-row';
      row.append(document.createTextNode(icon+' '+tr(ja,en)));
      const select=document.createElement('select');select.setAttribute('aria-label',tr(ja,en));
      const values=earned?[['off',tr('しまう','Store away')],['left',tr('左','Left')],['center',tr('中央','Center')],['right',tr('右','Right')]]:[['off',tr('未獲得','Locked')]];
      values.forEach(([value,label2])=>select.add(new Option(label2,value)));
      select.disabled=!earned;
      select.value=earned?(save.park['decor-'+id]||(id==='flower'?'right':'off')):'off';
      select.onchange=()=>{save.park['decor-'+id]=select.value;persist();refresh();};
      row.append(select);
      decorPanel.append(row);
    }
    body.append(decorPanel);
  }
  function decorationsList(){
    return [
      ['flower','✿','花壇','Flower bed',unlocked(0)],
      ['tree','🌳','木','Tree',all.length>=2],
      ['bench','▰','ベンチ','Bench',all.length>=4],
      ['pond','◉','池','Pond',Object.values(save.solutions).some(list=>Array.isArray(list)&&list.length)],
      ['house','⌂','ドッグハウス','Doghouse',all.length>=6],
      ['fence','▤','フェンス','Fence',all.length>=2],
      ['playset','⛛','遊具','Play equipment',all.length>=3]
    ];
  }
  buildSheet();
  head();

  if(!all.length){
    const card=section.querySelector('.park-empty-card');
    card.querySelector('strong').textContent=tr('まだ犬がいません','No dogs yet');
    card.querySelector('span').textContent=tr('EXPERT（12ピース）をクリアした犬がここに遊びに来ます。','A dog comes here once you clear its EXPERT (12-piece) board.');
    const play=card.querySelector('button');
    play.textContent=tr('柴犬であそぶ','Play Shiba Inu');
    play.onclick=()=>start(stageFor(0,0));
  }

  const host=$('parkStage');
  if(window.DogPark3D&&host){
    try{
      parkApi=DogPark3D.mount(host,{
        tr:tr,
        reduceMotion:Boolean(save.settings.motion),
        dogs:shownIds().map(entryFor),
        decor:decorMap(),
        onSelect:id=>{
          const i=Number(id);
          status.textContent=parkName(i)+' · '+activityLabel(activityOf(i));
        },
        onOpenBook:id=>show('book-dog',Number(id)),
        onOpenPoses:id=>show('collection-dog',Number(id))
      });
    }catch(error){
      parkApi=null;
      window.__parkError=String(error&&error.stack||error);
    }
    if(!parkApi)host.innerHTML='<div class="park-fallback">'+tr('この端末では3Dパークを表示できません。','This device cannot show the 3D park.')+'</div>';
  }else if(host){
    host.innerHTML='<div class="park-fallback">'+tr('この端末では3Dパークを表示できません。','This device cannot show the 3D park.')+'</div>';
  }
  head();
}

function renderTransfer(parent){
  const panel=document.createElement('details');panel.className='sheet';
  const summary=document.createElement('summary');summary.textContent=tr('セーブデータの移行','Move saved progress');panel.append(summary);
  const area=document.createElement('textarea');
  area.rows=4;area.setAttribute('aria-label',tr('セーブデータ（JSON）','Save data (JSON)'));panel.append(area);
  button(tr('データを書き出す','Export data'),()=>{area.value=JSON.stringify(save);area.select();},panel,'secondary');
  button(tr('データを読み込む','Import data'),()=>{
    try{
      const data=JSON.parse(area.value);
      if(!data||!data.clears||typeof data.clears!=='object'||!data.boards||typeof data.boards!=='object')throw Error();
      applyImportedSave(data);
      if(!persist())throw Error();
      settingsStyle();
      note.textContent=tr('進捗を取り込みました。','Progress imported.');
    } catch {note.textContent=tr('セーブデータを読み込めませんでした。','Could not import the save data.');}
  },panel,'secondary');
  if(window.DOG_NATIVE){
    button(tr('ファイルを共有','Share save file'),()=>nativeMessage('share',{json:JSON.stringify(save)}),panel,'secondary');
    button(tr('ファイルから読み込む','Import save file'),()=>nativeMessage('import'),panel,'secondary');
  }
  const note=document.createElement('p');note.setAttribute('role','status');panel.append(note);parent.append(panel);
}
function applyImportedSave(data){
  save.parkLegacy=undefined;
  if(data.park&&typeof data.park==='object'){
    for(let i=0;i<breeds.length;i++){
      for(const key of ['fav-'+i,String(i)])if(typeof data.park[key]==='boolean')save.park[key]=data.park[key];
      for(const key of ['name-'+i,'coat-'+i])if(typeof data.park[key]==='string')save.park[key]=data.park[key].slice(0,28);
    }
    for(const id of ['flower','tree','bench','pond','house','fence','playset']){
      const key='decor-'+id;
      if(['off','left','center','right'].includes(data.park[key]))save.park[key]=data.park[key];
    }
  }
  const settings=data.settings;
  if(settings&&typeof settings==='object'){
    if(Number.isInteger(settings.lang)&&settings.lang>=0&&settings.lang<languageCodes.length)save.settings.lang=settings.lang;
    if(Number.isInteger(settings.size)&&settings.size>=0&&settings.size<=2)save.settings.size=settings.size;
    fixHandlingSettings();
    for(const id of ['motion','sound','music','vibration','hints'])if(typeof settings[id]==='boolean')save.settings[id]=settings[id];
  }
  for(const stage of [...stages,...challenges]){
    if(data.clears[stage.id]===true)save.clears[stage.id]=true;
    const moves=data.records?.[stage.id];
    if(Number.isSafeInteger(moves)&&moves>0){
      save.records ||= {};
      save.records[stage.id]=Math.min(save.records[stage.id]??Infinity,moves);
    }
    if(!save.boards[stage.id]&&data.boards[stage.id]!==undefined){
      const mask=new Set(stage.pixels.map(([x,y])=>key(x,y)));
      const imported=restoreBoard(stage,mask,data.boards[stage.id]);
      if(imported.restored)save.boards[stage.id]=encodeBoard(imported.stage,imported.pieces);
    }
  }
  for(const stage of challenges){
    const matches=Array.isArray(data.solutions?.[stage.id])?data.solutions[stage.id]:[];
    const existing=save.solutions[stage.id]||[];
    save.solutions[stage.id]=[...new Set([...existing,...matches.filter(value=>isCanonicalBoard(value,stage))])];
  }
  for(let i=0;i<breeds.length;i++)if(typeof data.park?.[i]==='boolean')save.park[i]=data.park[i];
}
function isCanonicalBoard(text,stage){
  if(typeof text!=='string'||text.length!==stage.w*stage.h||!/^[.FILNPTUVWXYZ]+$/.test(text))return false;
  const mask=new Set(stage.pixels.map(([x,y])=>key(x,y)));
  if(Array.from(text).some((label,i)=>(label!=='.')!==mask.has(key(i%stage.w,Math.floor(i/stage.w)))))return false;
  const pieces=stage.solution.map(([label,base])=>{
    const points=Array.from(text.matchAll(new RegExp(label,'g')),m=>[m.index%stage.w,Math.floor(m.index/stage.w)]);
    if(points.length!==5)return null;
    const goal=JSON.stringify(normalize(points));
    const shape=normalize(base);
    for(let cells of [shape,flip(shape,false)]){
      for(let i=0;i<4;i++,cells=rotate(cells)){
        if(JSON.stringify(cells)===goal)return {label,cells,at:[Math.min(...points.map(p=>p[0])),Math.min(...points.map(p=>p[1]))]};
      }
    }
    return null;
  });
  return pieces.every(Boolean)&&canonicalSolution(pieces,stage.w,stage.h,stage.dogChallenge?mask:undefined)===text;
}

classicCoats.push(...[["黒褐色", "Black and tan"], ["白と茶", "White and brown"], ["灰色", "Gray"], ["白", "White"], ["白と茶", "White and brown"], ["黒と白", "Black and white"], ["白と茶", "White and brown"], ["白", "White"], ["黒", "Solid black"], ["ゴールド", "Golden"], ["クリーム", "Cream"], ["黒褐色", "Black and tan"], ["黒褐色", "Black and tan"], ["フォーン", "Fawn"], ["トライカラー", "Tricolor"], ["白と茶", "White and brown"], ["フォーン", "Fawn"], ["黒", "Solid black"], ["赤", "Red"], ["フォーン", "Fawn"], ["赤と白", "Red and white"]]);

classicCoats[29] = coatLabels['solid-black'];

// The breed table also supplies quiz distractors for the expanded catalog.
for (let dog = classicCoats.length; dog < window.BREEDS.length; dog++) {
  classicCoats.push(window.BREEDS[dog].coat);
}
