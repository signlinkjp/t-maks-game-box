'use strict';
const trainingStage={
  id:'training',dog:0,pose:0,w:4,h:3,training:true,coat:'classic',
  palette:['#3d9176','#f5c861'],pixels:[[1,0],[1,1],[1,2],[2,2],[3,2]].map(([x,y],i)=>[x,y,(i%2?'1001100110011001':'0000000000000000')]),
  solution:[['V',[[1,0],[1,1],[1,2],[2,2],[3,2]]]]
};
const regions=[
  ['日本・東アジア','Japan and East Asia',[0,1,14]],
  ['ヨーロッパ','Europe',[3,4,5,6,7,9,10,11,12,13,16,17,18]],
  ['北アメリカ','North America',[2,8]],
  ['南アメリカ','South America',[]],
  ['アフリカ','Africa',[]],
  ['中央アジア・中東','Central Asia and Middle East',[]],
  ['オセアニア','Oceania',[]],
  ['その他の地域','Other regions',[15]]
];
function paintMap(canvas){
  canvas.width=600;canvas.height=275;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#dcefe9';ctx.fillRect(0,0,600,275);
  const shapes=[
    [[36,63],[103,31],[156,56],[195,55],[219,79],[153,131],[128,164],[97,153],[84,121],[46,107]],
    [[101,155],[156,163],[195,193],[171,237],[133,259],[120,237],[130,200]],
    [[246,80],[277,59],[322,61],[337,38],[404,24],[494,29],[555,42],[573,77],[531,105],[492,118],[464,151],[437,155],[414,127],[386,143],[332,110],[287,123],[257,115]],
    [[264,122],[331,124],[365,161],[343,177],[321,220],[292,208],[280,176],[250,157]],
    [[471,204],[510,183],[566,200],[585,234],[546,250],[487,239]],
  ];
  for(const path of shapes){ctx.beginPath();path.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle='#aed4a6';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#69a487';ctx.stroke();}
  [[499,72],[293,91],[133,96],[156,190],[302,155],[390,104],[526,218],[574,154]].forEach(([x,y],i)=>{
    ctx.beginPath();ctx.arc(x,y,12,0,Math.PI*2);ctx.fillStyle=i<3?'#24705a':'#6c8c82';ctx.fill();ctx.textAlign='center';ctx.font='bold 13px system-ui';ctx.fillStyle='white';ctx.fillText(i+1,x,y+5);
  });
}
function renderMap(region){
  if(region===null){
    header(tr('世界地図','World Map'));
    const map=document.createElement('canvas');map.className='map-art';map.setAttribute('aria-hidden','true');app.append(map);paintMap(map);
    stats(app,tr('発見した犬種','Breeds discovered'),breeds.filter((_,i)=>unlocked(i)).length,breeds.length);
    const flags=[...new Set(breeds.flatMap((b,i)=>unlocked(i)?b.countries:[]))];
    const flagShelf=document.createElement('div');flagShelf.className='sheet row';app.append(flagShelf);
    flagShelf.append(tr('集めた国旗','Collected flags'));
    for(const code of flags)button(countryFlag(code)+' '+countryName(code),()=>show('map-country',code),flagShelf,'secondary');
    const list=document.createElement('div');list.className='grid tiles';app.append(list);
    regions.forEach(([ja,en,dogs],i)=>{
      const discovered=dogs.filter(unlocked).length;
      button((i+1)+' · '+tr(ja,en)+'　'+discovered+'/'+dogs.length,()=>show('map-region',i),list,'tile');
    });
    return;
  }
  const [ja,en,dogs]=regions[region];
  header(tr(ja,en),'map');
  if(!dogs.length){
    const empty=document.createElement('p');empty.className='sheet';empty.textContent=tr('この地域の犬は準備中です。','Dogs from this region are coming later.');app.append(empty);return;
  }
  stats(app,tr('発見した犬種','Breeds discovered'),dogs.filter(unlocked).length,dogs.length);
  const flags=document.createElement('div');flags.className='row';app.append(flags);
  const codes=[...new Set(dogs.flatMap(i=>breeds[i].countries))];
  for(const code of codes){
    const count=dogs.filter(i=>breeds[i].countries.includes(code));
    button(countryFlag(code)+' '+countryName(code)+' '+count.filter(unlocked).length+'/'+count.length,()=>show('map-country',code),flags,'secondary');
  }
  const grid=document.createElement('div');grid.className='grid';app.append(grid);
  for(const i of dogs){
    const breed=breeds[i];
    const picture=stages.find(s=>s.dog===i&&save.clears[s.id])||stageFor(i,0);
    card(grid,picture,!unlocked(i),name(i),breed.flag+' '+l(breed.country),()=>show('play-dog',i));
  }
}
function bookSearch(grid){
  const bar=document.createElement('div');bar.className='sheet book-search';app.insertBefore(bar,grid);
  const input=document.createElement('input');input.type='search';input.placeholder=tr('犬種または原産国を検索','Search breed or origin');input.setAttribute('aria-label',input.placeholder);
  const size=document.createElement('select');size.setAttribute('aria-label',tr('大きさ','Size'));size.add(new Option(tr('すべて','All'),''));
  [...new Set(breeds.map(b=>l(b.size)))].forEach(val=>size.add(new Option(val,val)));
  const acquired=document.createElement('label'),check=document.createElement('input');check.type='checkbox';acquired.append(check,tr('獲得済みのみ','Discovered only'));
  bar.append(input,size,acquired);
  function filter(){
    const query=input.value.trim().toLocaleLowerCase();
    for(const tile of grid.children){
      const i=Number(tile.dataset.breed), b=breeds[i];
      const terms=[name(i),...b.name,...b.country].join(' ').toLocaleLowerCase();
      tile.hidden=!(terms.includes(query)&&(!size.value||l(b.size)===size.value)&&(!check.checked||unlocked(i)));
    }
  }
  input.addEventListener('input',filter);size.addEventListener('change',filter);check.addEventListener('change',filter);
}
function badgeProgress(){
  const dogs=breeds.map((_,i)=>i).filter(unlocked);
  return [
    ['✦',['はじめてのわんこ','First dog'],dogs.length,1],
    ['桜',['日本の犬マスター','Japan collector'],regions[0][2].filter(unlocked).length,regions[0][2].length],
    ['♜',['ヨーロッパの犬マスター','Europe collector'],regions[1][2].filter(unlocked).length,regions[1][2].length],
    ['10',['10犬種発見','Discover ten breeds'],dogs.length,10],
    ['⚑',['ノーヒントクリア','No-hint clear'],Object.keys(save.records||{}).length,1],
    ['◆',['MASTER初クリア','First MASTER clear'],stages.filter(s=>difficulty(s)===4&&save.clears[s.id]).length,1],
    ['⬡',['ペントミノ100解達成','100 pentomino solutions'],save.solutions['pent-6x10']?.length||0,100]
  ];
}
function renderBadges(){
  header(tr('実績','Achievements'));
  for(const [symbol,title,n,goal] of badgeProgress())stats(app,(n>=goal?'✓ ':'○ ')+symbol+' '+l(title),Math.min(n,goal),goal);
}
function renderNoHint(){
  header(tr('ノーヒントチャレンジ','No-hint challenge'));
  const help=document.createElement('p');help.className='sheet';help.textContent=tr('ヒントを使わず、少ない操作で完成させよう。','Complete the puzzle in as few moves as you can, without hints.');app.append(help);
  const list=document.createElement('div');list.className='list';app.append(list);
  for(const s of stages.filter(s=>s.coat==='classic'&&s.pose===0)){
    const best=save.records?.[s.id];
    button(stageTitle(s)+name(s.dog)+' · '+(best?tr('最少操作 ','Best moves ')+best:pose(s.pose)),()=>start(s,'nohint'),list);
  }
}
function solutionAlbum(stage){
  header((stage.dogChallenge?name(stage.dog):stage.challenge)+' · '+tr('解答一覧','Solution album'),'pent');
  const items=save.solutions[stage.id]||[];
  if(stage.id==='pent-6x10')stats(app,tr('発見した解答','Solutions found'),items.length,2339);
  const container=document.createElement('div');container.className='sheet solution-album';app.append(container);
  if(!items.length){container.textContent=tr('クリアした解答がここに並びます。','Your completed solutions will appear here.');return;}
  const preview=document.createElement('canvas');preview.width=600;preview.height=400;container.append(preview);
  preview.setAttribute('role','img');preview.setAttribute('aria-label',tr('保存したペントミノ解答','Saved pentomino solution'));
  const navigation=document.createElement('div');navigation.className='row';container.append(navigation);
  const position=document.createElement('span');let index=0;
  function draw(){
    const ctx=preview.getContext('2d');ctx.clearRect(0,0,600,400);
    const cell=Math.min(560/stage.w,365/stage.h);
    const x0=(600-stage.w*cell)/2,y0=(400-stage.h*cell)/2;
    const labels='FILNPTUVWXYZ';
    Array.from(items[index]).forEach((label,i)=>{
      if(label==='.')return;
      const x=x0+i%stage.w*cell,y=y0+Math.floor(i/stage.w)*cell;
      ctx.fillStyle=colors[labels.indexOf(label)];ctx.fillRect(x,y,cell,cell);
      ctx.strokeStyle='#fff';ctx.strokeRect(x,y,cell,cell);
      if(cell>=22){ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='bold '+Math.min(cell*.47,23)+'px system-ui';ctx.fillText(label,x+cell/2,y+cell*.66);}
    });
    position.textContent=(index+1)+' / '+items.length;back.disabled=index===0;next.disabled=index===items.length-1;
  }
  const back=button(tr('前へ','Previous'),()=>{index--;draw();},navigation,'secondary');
  navigation.append(position);
  const next=button(tr('次へ','Next'),()=>{index++;draw();},navigation,'secondary');draw();
}

// One opening per loaded game document; no sessionStorage dependency (native custom URL scheme).
let openingShown=false;
function opening(){
  if(openingShown)return;
  openingShown=true;
  const reduced=save.settings.motion||matchMedia('(prefers-reduced-motion: reduce)').matches;
  const splash=document.createElement('dialog');splash.className='opening opening-v8'+(reduced?' still':'');
  splash.setAttribute('aria-label','PENTO DOGS');
  const mark=document.createElement('strong');mark.className='opening-brand';mark.textContent='T-maks';
  const icon=document.createElement('img');icon.className='opening-icon';icon.src='icon.svg';icon.alt='';
  const pup=document.createElement('canvas');pup.setAttribute('aria-hidden','true');art(pup,stageFor(0,0));
  const mosaic=document.createElement('div');mosaic.className='opening-mosaic';mosaic.append(pup);
  const photo=portraitImage(stageFor(0,0),'thumb');
  if(photo){photo.loading='eager';photo.classList.add('opening-photo');photo.hidden=true;photo.addEventListener('load',()=>{photo.hidden=false;},{once:true});mosaic.append(photo);if(photo.complete&&photo.naturalWidth)photo.hidden=false;}
  const heading=document.createElement('h1');heading.className='opening-title';heading.textContent='PENTO DOGS';
  const loading=document.createElement('div');loading.className='opening-progress';loading.setAttribute('aria-hidden','true');
  splash.append(mark,icon,mosaic,heading,loading);
  let timer,frame;const close=()=>{clearTimeout(timer);if(frame)cancelAnimationFrame(frame);if(splash.open)splash.close();splash.remove();};
  button(tr('演出をスキップ','Skip animation'),close,splash,'secondary opening-skip');
  document.body.append(splash);
  splash.addEventListener('cancel',e=>{e.preventDefault();close();},{once:true});
  try{splash.showModal();}catch{close();return;}
  // Start the full display interval after the first painted frame.
  frame=requestAnimationFrame(()=>{frame=requestAnimationFrame(()=>{if(splash.open)timer=setTimeout(close,3800);});});
}
function countryFlag(code){return String.fromCodePoint(...Array.from(code,c=>c.charCodeAt(0)+127397));}
function countryName(code){return new Intl.DisplayNames([languageCodes[save.settings.lang]],{type:'region'}).of(code);}
function renderCountry(code){
  header(countryFlag(code)+' '+countryName(code),'map');
  const candidates=breeds.map((b,i)=>b.countries.includes(code)?i:-1).filter(i=>i>=0);
  stats(app,tr('発見した犬種','Breeds discovered'),candidates.filter(unlocked).length,candidates.length);
  const grid=document.createElement('div');grid.className='grid';app.append(grid);
  for(const i of candidates){
    const owned=stages.find(s=>s.dog===i&&save.clears[s.id]);
    card(grid,owned||stageFor(i,0),!owned,name(i),l(breeds[i].country),()=>show('play-dog',i));
  }
}
function collectionExtras(owned){
  const panel=document.createElement('div');panel.className='sheet collection-extra';app.append(panel);
  const heading=document.createElement('h2');heading.textContent=tr('お気に入り','Favorite');panel.append(heading);
  const favorites=breeds.map((_,i)=>i).filter(i=>unlocked(i)&&save.park['fav-'+i]);
  if(!favorites.length){
    const empty=document.createElement('p');empty.textContent=tr('わんこパークからお気に入りを登録できます。','Mark favorites in My Dog Park.');panel.append(empty);
  }
  const grid=document.createElement('div');grid.className='grid';panel.append(grid);
  for(const i of favorites){
    const dogStages=owned.filter(s=>s.dog===i);
    const preferredCoat=save.park['coat-'+i];
    const chosen=dogStages.find(s=>s.coat===preferredCoat&&portraitFor(s))||
      dogStages.find(s=>s.coat===preferredCoat)||dogStages.find(portraitFor)||dogStages[0];
    card(grid,chosen,false,parkName(i),coatName(chosen),()=>portraitFor(chosen)?showPortrait(chosen):show('book-dog',i));
  }
  const last=Array.isArray(save.park.recent)?owned.find(s=>s.id===save.park.recent[0]):null;
  if(last)button(tr('最近の獲得','Latest discovery')+' · '+name(last.dog)+' · '+pose(last.pose),()=>show('book-dog',last.dog),panel,'secondary');
  const next=catalogStages.find(s=>s.difficulty===0&&accessibleStage(s)&&!save.clears[s.id])||catalogStages.find(s=>accessibleStage(s)&&!save.clears[s.id]);
  if(next)button(tr('次のおすすめ','Try next')+' · '+name(next.dog),()=>start(next),panel,'secondary');
}

regions[0][2].push(...[20, 37]);
regions[1][2].push(...[19, 21, 22, 23, 26, 27, 28, 30, 31, 32, 33, 34, 35, 38]);
regions[2][2].push(...[24, 29, 36]);
regions[4][2].push(...[39]);
regions[6][2].push(...[25]);
// No.014追加のPro犬種を原産地域の図鑑フィルターへ登録する。
regions[0][2].push(...[52, 54, 55, 56, 57, 65]);
regions[1][2].push(...[41, 42, 43, 45, 47, 48, 49, 50, 60, 61, 62, 63, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 80, 81, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99]);
regions[2][2].push(...[40, 46, 64, 79, 82]);
regions[3][2].push(...[58]);
regions[4][2].push(...[51, 53, 59]);
regions[6][2].push(...[44]);
