import { readFile, writeFile, readdir, mkdir, unlink, stat } from 'node:fs/promises';
import { join, dirname, relative, resolve, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { inflateSync, deflateSync } from 'node:zlib';
import { extractStressImages, shareFonts, extractAtlasClearArt, auditMedia } from './lossless-assets.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const signature = Buffer.from([137,80,78,71,13,10,26,10]);
const crcTable = Uint32Array.from({length:256}, (_, i) => {
  for (let j=0;j<8;j++) i = (i & 1) ? (0xedb88320 ^ (i >>> 1)) : (i >>> 1);
  return i >>> 0;
});
function crc32(data) {
  let crc = 0xffffffff;
  for (const b of data) crc = crcTable[(crc ^ b) & 255] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const out = Buffer.alloc(data.length + 12);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 'ascii');
  data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, -4)), out.length - 4);
  return out;
}

// Recompress ONLY the original filtered pixel bytes; all other chunks remain
// byte-for-byte intact. Animated PNGs, malformed files and non-smaller results
// are left alone. No rescaling, palette conversion or color changes.
export function optimizePng(input) {
  if (!input.subarray(0,8).equals(signature)) return input;
  try {
    const chunks = [];
    let p = 8;
    while (p + 12 <= input.length) {
      const n = input.readUInt32BE(p);
      if (n > input.length - p - 12) return input;
      const end = p + n + 12;
      const raw = input.subarray(p,end);
      const type = raw.toString('ascii',4,8);
      if (crc32(raw.subarray(4,-4)) !== raw.readUInt32BE(raw.length-4)) return input;
      if (['acTL','fcTL','fdAT'].includes(type)) return input;
      chunks.push({type,raw,data:raw.subarray(8,-4)});
      p = end;
      if (type === 'IEND') break;
    }
    if (p !== input.length || chunks[0]?.type !== 'IHDR' || chunks.at(-1)?.type !== 'IEND') return input;
    const first = chunks.findIndex(c => c.type === 'IDAT');
    const last = chunks.findLastIndex(c => c.type === 'IDAT');
    if (first < 0 || chunks.slice(first,last+1).some(c => c.type !== 'IDAT')) return input;
    const pixels = inflateSync(Buffer.concat(chunks.slice(first,last+1).map(c=>c.data)), {maxOutputLength:128*1024*1024});
    const compressed = deflateSync(pixels,{level:9});
    if (!inflateSync(compressed).equals(pixels)) return input;
    const result = Buffer.concat([signature,...chunks.slice(0,first).map(c=>c.raw),chunk('IDAT',compressed),...chunks.slice(last+1).map(c=>c.raw)]);
    return result.length < input.length ? result : input;
  } catch { return input; }
}
async function files(dir) {
  const out=[];
  for (const entry of await readdir(dir,{withFileTypes:true})) {
    const path=join(dir,entry.name);
    if (entry.isDirectory()) out.push(...await files(path));
    else if (entry.isFile()) out.push(path);
    else throw new Error('Unexpected nonregular bundle entry: '+path);
  }
  return out.sort();
}
const LIBS = {
  'pento-birds':'assets/vendor/three.min.js',
  'pento-cats':'assets/vendor/three.min.js',
  'pento-dinos':'assets/vendor/three.min.js',
  'pento-dogs':'three.min.js',
  'pento-vehicles':'assets/vendor/three.min.js'
};
const textExt = new Set(['.html','.htm','.js','.mjs','.css','.json','.svg','.txt','.md']);
const sharedRef = '../../shared/vendor/three-pento.min.js';
async function maybeRead(path) {
  try { return await readFile(path); }
  catch (e) { if(e.code==='ENOENT') return null; throw e; }
}
// Only these audited classic script tags may move. Keep everything if any
// additional literal references, changed library bytes or unsupported tags
// are discovered. No ES modules, fonts, dynamic asset paths or saves touched.
async function dedupClassic(www) {
  const edits=[];
  const shared = join(www,'shared/vendor/three-pento.min.js');
  let original = await maybeRead(shared);
  for (const [id,ref] of Object.entries(LIBS)) {
    const dir=join(www,'games',id);
    const old=join(dir,ref);
    const html=join(dir,'index.html');
    const data=await maybeRead(old);
    if (!data) continue;
    if (original && !original.equals(data)) return 0;
    original=data;
    const before=await readFile(html,'utf8');
    const tags=before.match(/<script\b[^>]*>/gi)||[];
    const matches=tags.filter(tag=>{
      const src=tag.match(/\bsrc\s*=\s*["']([^"']+)["']/i)?.[1];
      return src?.split(/[?#]/)[0]===ref && !/\btype\s*=\s*["']module["']/i.test(tag);
    });
    if(matches.length!==1) return 0;
    const tag=matches[0];
    const next=before.replace(tag,tag.replace(ref,sharedRef));
    if ((next.replace(sharedRef,'')).includes('three.min.js')) return 0;
    for(const f of await files(dir)){
      if(f===old||f===html||!textExt.has(extname(f).toLowerCase())) continue;
      if((await readFile(f,'utf8')).includes('three.min.js')) return 0;
    }
    edits.push({old,html,next});
  }
  if (!original || !edits.length || (edits.length===1 && !(await maybeRead(shared)))) return 0;
  const existed=Boolean(await maybeRead(shared));
  await mkdir(dirname(shared),{recursive:true});
  if(!existed) await writeFile(shared,original,{flag:'wx'});
  for(const edit of edits){
    await writeFile(edit.html,edit.next);
    await unlink(edit.old);
  }
  return original.length*(edits.length-(existed?0:1));
}

export async function optimizeBundle(www) {
  const manifestPath=join(www,'build-manifest.json');
  const manifest=JSON.parse(await readFile(manifestPath,'utf8'));
  const before=(await Promise.all((await files(www)).map(async p=>(await stat(p)).size))).reduce((a,b)=>a+b,0);
  const sharedSaved=await dedupClassic(www);
  const mediaBefore=await auditMedia(www,files);
  const extracted=await extractStressImages(www);
  const atlas=await extractAtlasClearArt(www);
  const fonts=await shareFonts(www,files);
  let pngSaved=0, pngCount=0;
  for(const id of Object.keys(manifest.games)){
    const dir=join(www,'games',id);
    const all=await files(dir);
    for(const path of all){
      if(extname(path).toLowerCase()!=='.png' || relative(dir,path).split(/[\\/]/).slice(0,2).join('/')==='assets/tgb-inline') continue;
      const input=await readFile(path);
      const output=optimizePng(input);
      if(output.length<input.length){
        await writeFile(path,output);
        pngSaved+=input.length-output.length;
        pngCount++;
      }
    }
    const hash=createHash('sha256');
    let bytes=0;
    for(const path of all){
      const data=await readFile(path);
      bytes+=data.length;
      hash.update(relative(dir,path));
      hash.update(data);
    }
    Object.assign(manifest.games[id],{bytes,files:all.length,sha256:hash.digest('hex').slice(0,16)});
  }
  manifest.totalBytes=Object.values(manifest.games).reduce((a,g)=>a+g.bytes,0);
  manifest.totalFiles=Object.values(manifest.games).reduce((a,g)=>a+g.files,0);
  await writeFile(manifestPath,JSON.stringify(manifest,null,2)+'\n');
  const after=(await Promise.all((await files(www)).map(async p=>(await stat(p)).size))).reduce((a,b)=>a+b,0);
  const mediaAfter=await auditMedia(www,files);
  console.log(JSON.stringify({before,after,netBytesSaved:before-after,sharedSaved,pngSaved,pngCount,extracted,atlas,fonts,mediaBefore,mediaAfter}));
}

if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  await optimizeBundle(join(ROOT,'www'));
}
