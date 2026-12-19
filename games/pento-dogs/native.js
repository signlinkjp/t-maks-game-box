'use strict';
function nativeMessage(action,details={}){
  window.webkit?.messageHandlers?.dogPuzzle?.postMessage({action,...details});
}
function decodeNativeSave(encoded){
  const bytes=Uint8Array.from(atob(encoded),character=>character.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}
window.dogNativeLifecycle=active=>{
  if(!active){
    persist();
    if(audio?.state==='running')audio.suspend().catch(()=>{});
  } else if(audio&&(save.settings.music||save.settings.sound))audio.resume().catch(()=>{});
};
window.dogNativeImport=encoded=>{
  try{
    const value=decodeNativeSave(encoded);
    if(!value?.clears||typeof value.clears!=='object'||!value?.boards||typeof value.boards!=='object')throw Error();
    applyImportedSave(value);
    persist();
    if(page==='settings')show('settings');
    alert(tr('進捗を取り込みました。','Progress imported.'));
  }catch{window.dogNativeTransferError();}
};
window.dogNativeTransferError=()=>alert(tr('セーブデータを読み書きできませんでした。','Could not read or write the save data.'));

const appName='PENTO DOGS';
const appShareURL='https://apps.apple.com/app/id6840310314';
function shareDialog(titleText,text){
  const dialog=document.createElement('dialog');dialog.className='share-dialog sheet';
  const title=document.createElement('h2');title.textContent=titleText;
  const field=document.createElement('textarea');field.readOnly=true;field.rows=4;field.value=text+'\n'+appShareURL;field.setAttribute('aria-label',tr('共有テキスト','Share text'));
  const row=document.createElement('div');row.className='row';const close=()=>{dialog.close();dialog.remove();};
  button(tr('コピー','Copy'),async()=>{field.select();try{await navigator.clipboard.writeText(field.value);close();}catch{field.focus();field.select();}},row,'primary');
  button(tr('閉じる','Close'),close,row,'secondary');dialog.append(title,field,row);document.body.append(dialog);
  dialog.addEventListener('cancel',e=>{e.preventDefault();close();},{once:true});dialog.showModal();
}
// One sharing path for the home screen and the clear result: the native share sheet
// in the app, Web Share in a browser, and a copy dialog where neither is available.
function shareText(text){
  const message=String(text).slice(0,1000);
  if(window.DOG_NATIVE){nativeMessage('shareApp',{text:message});return;}
  if(navigator.share){navigator.share({title:appName,text:message,url:appShareURL}).catch(error=>{if(error?.name!=='AbortError')shareDialog(tr('シェア','Share'),message);});return;}
  shareDialog(tr('シェア','Share'),message);
}
function shareGame(){
  shareText(appName+'\n'+tr('パズルで犬に会おう！','Meet dogs through puzzles!'));
}
function shareResult(stage){
  const label=stage.challenge?(stage.dogChallenge?tr('犬型ペントミノ','Dog pentomino')+' · '+name(stage.dog):stage.challenge):name(stage.dog)+' · '+pose(stage.pose)+' · '+levels[difficulty(stage)];
  shareText(appName+'\n'+tr('パズル完成！','Puzzle complete!')+' '+label+'\n'+tr('パズルで犬に会おう！','Meet dogs through puzzles!'));
}


const proState={entitled:!!(window.TGamesBox&&window.TGamesBox.access==='pro'),price:null,busy:false,result:'',version:null,build:null};
window.dogProState=state=>{
  if(!window.DOG_NATIVE||!state||typeof state!=='object')return;
  const wasEntitled=proState.entitled;
  proState.entitled=state.entitled===true;
  proState.price=typeof state.price==='string'?state.price:null;
  proState.busy=state.busy===true;
  proState.result=typeof state.result==='string'?state.result:'';
  proState.version=typeof state.version==='string'?state.version:null;
  proState.build=typeof state.build==='string'?state.build:null;
  if(typeof page!=='undefined'&&(page==='pro'||page==='settings'))show(page);
  else if(wasEntitled&&!proState.entitled&&typeof game!=='undefined'&&game&&!game.completed&&requiresPro(game.stage)){saveBoard();show('pro');}
};
function renderPro(){
  header('Pro');
  const panel=document.createElement('section');panel.className='sheet';app.append(panel);
  const total=catalogStages.length+challenges.length;
  const line=(text)=>{const p=document.createElement('p');p.textContent=text;panel.append(p);};
  line(tr('初級','Beginner')+' · '+tr('犬種','Dogs')+' '+freeBreedIds.size+' · '+(beginnerStages.length+challenges.filter(s=>!requiresPro(s)).length)+' / '+total+' · EASY / NORMAL');
  line(tr('中級','Intermediate')+' · '+tr('犬種','Dogs')+' '+intermediateBreedIds.size+' · '+intermediateStages.length+' '+tr('盤面','boards')+' · '+(intermediateOpen()?tr('解放済み','unlocked'):tr('初級クリアで解放','unlocked by clearing every Beginner board')));
  line('Pro · '+tr('犬種','Dogs')+' '+breeds.length+' · '+total+' / '+total+' · EASY / NORMAL / HARD / EXPERT / MASTER');
  line(tr('買い切り。今後追加される犬種も対象。','One-time purchase. Future breeds included.'));
  line(tr('ヒント・図鑑・基本操作は無料。購入と復元には通信が必要です。','Hints, Dog Book and basic controls are free. Purchases and restores require a connection.'));
  if(proState.entitled){line(tr('購入済み','Purchased'));}
  else if(proState.price){const purchase=button(tr('Proを購入','Buy Pro')+' · '+proState.price,()=>nativeMessage('proPurchase'),panel,'primary');purchase.disabled=proState.busy;}
  else {line(tr('箱のパスで全ステージがPROで遊べます。','The box pass opens every stage in PRO.'));button(tr('パスを見る','See the pass'),()=>{location.assign('../../index.html#unlock');},panel,'primary');}
  if(window.DOG_NATIVE){const reload=button(tr('購入情報を更新','Refresh purchase information'),()=>nativeMessage('proStatus'),panel,'secondary');reload.disabled=proState.busy;const restore=button(tr('購入を復元','Restore purchases'),()=>nativeMessage('proRestore'),panel,'secondary');restore.disabled=proState.busy;}
  const messages={pending:()=>tr('購入の承認待ちです。','Purchase pending.'),cancelled:()=>tr('購入をキャンセルしました。','Purchase cancelled.'),error:()=>tr('購入を確認できませんでした。','Could not verify purchase.'),none:()=>tr('復元できる購入がありません。','No purchase to restore.'),success:()=>tr('購入済み','Purchased')};
  if(messages[proState.result])line(messages[proState.result]());
}
function renderReleaseInfo(parent){
  const panel=document.createElement('section');panel.className='sheet';parent.append(panel);
  const line=text=>{const p=document.createElement('p');p.textContent=text;panel.append(p);};
  button('Pro',()=>show('pro'),panel,'secondary');
  const guide=document.createElement('details'), summary=document.createElement('summary');summary.textContent=tr('遊び方・操作方法','How to play');guide.append(summary);
  for(const text of [tr('ピースをドラッグ、または選んで盤面をタップ。','Drag a piece, or select one and tap the board.'),tr('ヒントは回数無制限で、ピースの正解位置を示します。配置は自分で行います。','Hints are unlimited and show where a piece belongs. You place it yourself.'),tr('設定またはステージ開始前にヒントをオン・オフできます。オンでは薄い完成予想図とヒントボタンを表示します。','Turn hints on or off in Settings or before starting a stage. When on, a faint preview and the Hint button appear.'),tr('EASY・NORMALは形を合わせ、HARD以上は毛色・模様も合わせます。','Match shapes in EASY and NORMAL; match coat patterns in HARD and above.'),tr('ノーヒントチャレンジではヒントを使えません。','Hints are disabled in no-hint challenges.'),tr('盤面からピース欄にドラッグすると取り外せます。','Drag a placed piece back to the tray to remove it.')]){const p=document.createElement('p');p.textContent=text;guide.append(p);}panel.append(guide);
  const policy=document.createElement('details'), heading=document.createElement('summary');heading.textContent=tr('プライバシーポリシー','Privacy policy');policy.append(heading);
  for(const text of [tr('ゲームの進捗と設定は端末内に保存されます。広告・トラッキング・独自サーバーは利用しません。','Game progress and settings stay on your device. No ads, tracking or private servers.'),tr('購入と復元はAppleが処理します。共有・外部リンクは利用者の操作で開きます。','Apple processes purchases and restores. Sharing and external links open only when requested.')]){const p=document.createElement('p');p.textContent=text;policy.append(p);}panel.append(policy);
  line(tr('開発元','Developer')+': T-maks');
  line('Version '+(proState.version||'1.0.2')+' / Build '+(proState.build||'14'));
  const contact=document.createElement('p');const link=document.createElement('a');link.href='mailto:t.maks.ts@gmail.com';link.textContent='t.maks.ts@gmail.com';contact.append(tr('お問い合わせ','Contact')+': ',link);panel.append(contact);
}
