'use strict';
const portraitWords = {
  credit:['AI生成の写真風画像','AI-generated portrait','AI 生成的写实图像','AI 生成的寫實圖像','AI 생성 사진풍 이미지','Portrait généré par IA','KI-generiertes Porträt','Retrato generado con IA','Ritratto generato con IA','Retrato gerado com IA','ภาพเหมือนที่สร้างด้วย AI','Potret buatan AI'],
  close:['閉じる','Close','关闭','關閉','닫기','Fermer','Schließen','Cerrar','Chiudi','Fechar','ปิด','Tutup'],
  view:['全画面で鑑賞','View full screen','全屏查看','全螢幕查看','전체 화면 보기','Plein écran','Vollbild','Pantalla completa','Schermo intero','Tela cheia','ดูเต็มจอ','Layar penuh'],
  zoom:['拡大','Zoom in','放大','放大','확대','Agrandir','Vergrößern','Ampliar','Ingrandisci','Ampliar','ขยาย','Perbesar'],
  unavailable:['写真風画像を読み込めません。イラストを表示しています。','Portrait unavailable. Showing the illustration.','无法加载写实图像，正在显示插图。','無法載入寫實圖像，正在顯示插圖。','사진풍 이미지를 불러올 수 없어 일러스트를 표시합니다.','Portrait indisponible. Illustration affichée.','Porträt nicht verfügbar. Illustration wird angezeigt.','Retrato no disponible. Se muestra la ilustración.','Ritratto non disponibile. Viene mostrata l’illustrazione.','Retrato indisponível. Exibindo a ilustração.','ไม่สามารถโหลดภาพเหมือน แสดงภาพวาดแทน','Potret tidak tersedia. Menampilkan ilustrasi.'],
  reset:['縮小','Zoom out','缩小','縮小','축소','Réduire','Verkleinern','Reducir','Riduci','Reduzir','ย่อ','Perkecil']
};
const portraitWord=key=>portraitWords[key][save.settings.lang]??portraitWords[key][1];
// One real representative photo per breed. Every stage of a breed shares that photo,
// so the encyclopedia, clear reward and quiz always show the same verified picture.
let portraitByDog=null;
function dogPortrait(dog){
  const all=globalThis.DOG_PORTRAITS;
  if(!all)return null;
  if(!portraitByDog){portraitByDog=new Map();for(const asset of Object.values(all))portraitByDog.set(asset.dog,asset);}
  return portraitByDog.get(dog)??null;
}
function portraitFor(stage){
  if(!stage||stage.challenge)return null;
  const asset=globalThis.DOG_PORTRAITS?.[stage.id]||dogPortrait(stage.dog);
  if(!asset||asset.dog!==stage.dog)return null;
  return asset;
}
function portraitCaption(stage){
  const asset=portraitFor(stage), breed=breeds[stage.dog];
  return [name(stage.dog),coatName(asset||{dog:stage.dog,coat:stage.coat}),pose(asset?.pose??stage.pose),breed.flag+' '+l(breed.country)].join(' · ');
}
function portraitImage(stage,size,fallback,alt){
  const asset=portraitFor(stage);
  if(!asset)return null;
  const image=document.createElement('img');
  image.className='dog-portrait';
  image.width=image.height=size==='thumb'?320:1024;
  image.alt=alt??portraitCaption(stage);
  image.decoding='async';
  if(size==='thumb')image.loading='lazy';
  image.addEventListener('error',()=>{image.remove();fallback?.();},{once:true});
  image.src=asset[size];
  return image;
}
function showPortrait(stage,bookPreview=false){
  const publicBookPhoto=bookPreview&&page==='book-dog'&&stage===bookRepresentative(pageDog);
  if((!save.clears[stage.id]&&!publicBookPhoto)||!portraitFor(stage))return;
  const dialog=document.createElement('dialog');
  dialog.className='portrait-viewer';
  dialog.setAttribute('aria-label',portraitCaption(stage));
  const bar=document.createElement('div'), viewport=document.createElement('div');
  bar.className='row';viewport.className='portrait-viewport';
  const title=document.createElement('h2');title.textContent=portraitCaption(stage);
  const note=document.createElement('small');note.textContent=portraitWord('credit');
  const image=portraitImage(stage,'full',pixelFallback);
  function pixelFallback(){
    const canvas=document.createElement('canvas');art(canvas,stage);viewport.append(canvas);
    note.textContent=portraitWord('unavailable');viewport.classList.remove('zoomed');zoom.disabled=true;
  }
  viewport.append(image);
  button(portraitWord('close'),()=>dialog.close(),bar,'secondary');
  const zoom=button(portraitWord('zoom'),()=>{
    const expanded=viewport.classList.toggle('zoomed');
    zoom.textContent=portraitWord(expanded?'reset':'zoom');
    zoom.setAttribute('aria-pressed',String(expanded));
    if(!expanded)viewport.scrollTo(0,0);
  },bar,'secondary');
  zoom.setAttribute('aria-pressed','false');
  dialog.append(title,note,viewport,bar);
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  document.body.append(dialog);dialog.showModal();
}
function portraitFeature(parent,stage,bookPreview=false){
  if(!portraitFor(stage))return false;
  const figure=document.createElement('figure');figure.className='portrait-feature';
  const media=document.createElement('div');media.className='portrait-media';
  const caption=document.createElement('figcaption');
  const title=document.createElement('strong');title.textContent=portraitCaption(stage);
  const credit=document.createElement('small');credit.textContent=portraitWord('credit');
  caption.append(title,credit);
  const canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');art(canvas,stage);
  const image=portraitImage(stage,'full',()=>{
    canvas.hidden=false;credit.textContent=portraitWord('unavailable');view.disabled=true;
  });
  image.hidden=true;
  const view=button(portraitWord('view'),()=>showPortrait(stage,bookPreview),figure,'secondary portrait-open');view.disabled=true;
  image.addEventListener('load',()=>{canvas.hidden=true;image.hidden=false;view.disabled=false;},{once:true});
  media.append(canvas,image);figure.prepend(media,caption);
  parent.append(figure);
  return true;
}
