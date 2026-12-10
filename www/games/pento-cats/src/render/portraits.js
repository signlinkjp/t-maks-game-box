import { portraitFor } from '../../data/portraits.js';
import { drawSprite } from './art.js';

const root = new URL('../../assets/portraits/', import.meta.url);
export const portraitURL = (p, thumbnail = false) => new URL(thumbnail ? p.thumb : p.image, root).href;
const TEXT = [
 ['全画面で鑑賞','AI生成画像','閉じる','獲得した写真','拡大'],
 ['View full screen','AI-generated image','Close','Collected portraits','Zoom'],
 ['全屏欣赏','AI生成图像','关闭','已收集的照片','放大'],
 ['全螢幕欣賞','AI生成圖像','關閉','已收集的照片','放大'],
 ['전체 화면 감상','AI 생성 이미지','닫기','획득한 사진','확대'],
 ['Ver a pantalla completa','Imagen generada por IA','Cerrar','Retratos obtenidos','Ampliar'],
 ['Ver em tela cheia','Imagem gerada por IA','Fechar','Retratos coletados','Ampliar'],
 ['Voir en plein écran','Image générée par IA','Fermer','Portraits collectés','Agrandir'],
 ['Vollbild ansehen','KI-generiertes Bild','Schließen','Gesammelte Porträts','Vergrößern'],
 ['Visualizza a schermo intero','Immagine generata dall’IA','Chiudi','Ritratti raccolti','Ingrandisci'],
 ['ดูเต็มหน้าจอ','ภาพสร้างด้วย AI','ปิด','ภาพที่สะสม','ขยาย'],
 ['Lihat layar penuh','Gambar buatan AI','Tutup','Potret terkumpul','Perbesar'],
];
export const portraitText = lang => TEXT[lang] || TEXT[1];

// The encyclopedia shows every cat as its photo, whether or not the cat has
// been found yet, so the identity picture can be looked up by species alone.
export const speciesPortrait = (species) => portraitFor({ id: `${species}-0`, species, pose: 0 });
export const speciesPhotoURL = (species, thumbnail = false) => {
  const p = speciesPortrait(species);
  return p ? portraitURL(p, thumbnail) : null;
};

function mountPhoto(canvas, photo, { thumbnail = false, label = '', onError = null } = {}) {
  const frame = document.createElement('div');
  frame.className = 'portrait-frame';
  canvas.replaceWith(frame);
  frame.append(canvas);
  const img = document.createElement('img');
  img.alt = label;
  img.className = 'portrait-image';
  img.decoding = 'async';
  if (thumbnail) img.loading = 'lazy';
  img.addEventListener('load', () => { frame.classList.add('ready'); canvas.setAttribute('aria-hidden', 'true'); }, { once: true });
  img.addEventListener('error', () => { img.remove(); frame.classList.remove('ready'); if (onError) onError(); }, { once: true });
  frame.append(img);
  img.src = portraitURL(photo, thumbnail);
  return true;
}

export function attachPortrait(canvas, stage, { thumbnail = false, label = '', padding = 4 } = {}) {
  const p = portraitFor(stage);
  requestAnimationFrame(() => { if (canvas.isConnected) drawSprite(canvas, stage, { padding }); });
  if (!p) return false;
  return mountPhoto(canvas, p, { thumbnail, label });
}

// Every cat card and book entry uses the real photo; the vector art is only
// drawn after the photo fails to load, through onError.
export function attachSpeciesPhoto(canvas, species, { thumbnail = true, label = '', onError = null } = {}) {
  const p = speciesPortrait(species);
  if (!p) return false;
  return mountPhoto(canvas, p, { thumbnail, label, onError });
}

export function openPortrait(stage, lang, label) {
  const p = portraitFor(stage);
  if (!p) return;
  const [, attribution, closeText, , zoomText] = portraitText(lang);
  const viewer = document.createElement('dialog');
  viewer.className = 'portrait-viewer';
  viewer.setAttribute('aria-label', label);
  const heading = document.createElement('h2'); heading.textContent = label;
  const scroll = document.createElement('div'); scroll.className = 'portrait-scroll';
  const canvas = document.createElement('canvas'); scroll.append(canvas);
  const note = document.createElement('p'); note.textContent = attribution;
  const controls = document.createElement('div'); controls.className = 'row';
  const zoom = document.createElement('button'); zoom.type = 'button'; zoom.className = 'btn soft'; zoom.textContent = `${zoomText} ×2`; zoom.setAttribute('aria-pressed','false');
  zoom.addEventListener('click', () => { const on = scroll.classList.toggle('zoomed'); zoom.textContent = `${zoomText} ×${on ? 1 : 2}`; zoom.setAttribute('aria-pressed', String(on)); if (!on) { scroll.scrollTop = 0; scroll.scrollLeft = 0; } });
  const close = document.createElement('button'); close.type = 'button'; close.className = 'btn primary'; close.textContent = closeText; close.addEventListener('click', () => viewer.close());
  controls.append(zoom, close); viewer.append(heading, scroll, note, controls); document.body.append(viewer);
  viewer.addEventListener('close', () => viewer.remove(), { once: true });
  viewer.showModal();
  attachPortrait(canvas, stage, { label });
}
