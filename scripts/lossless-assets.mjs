import { readFile, writeFile, mkdir, unlink } from 'node:fs/promises';
import { join, dirname, relative } from 'node:path';
import { createHash } from 'node:crypto';

const imageTypes = {'image/png':'png','image/jpeg':'jpg','image/webp':'webp'};
const imageKeys = ['atlas','sky','clouds','night','earth','handFallback','handPhoto'];
function hash(data){return createHash('sha256').update(data).digest('hex');}
async function optional(path){
  try{return await readFile(path);}
  catch(e){if(e.code==='ENOENT')return null;throw e;}
}
function validImage(data,ext){
  if(ext==='png')return data.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
  if(ext==='jpg')return data[0]===255&&data[1]===216&&data.at(-2)===255&&data.at(-1)===217;
  return data.toString('ascii',0,4)==='RIFF'&&data.toString('ascii',8,12)==='WEBP';
}
async function putExact(path,data){
  const existing=await optional(path);
  if(existing){
    if(!existing.equals(data))throw Error('Asset collision: '+path);
  }else{
    await mkdir(dirname(path),{recursive:true});
    await writeFile(path,data,{flag:'wx'});
  }
}

// This game's C_ASSETS is JSON, not arbitrary JS. Only audited image URL
// fields move; audio/mesh remain untouched and load through their old code.
export async function extractStressImages(www){
  const dir=join(www,'games/stress-blast');
  const file=join(dir,'index.html');
  const raw=await optional(file);
  if(!raw)return {count:0,saved:0};
  const html=raw.toString('utf8');
  const match=html.match(/^const C_ASSETS=(\{[^\r\n]*\});[ \t]*$/m);
  if(!match)return {count:0,saved:0};
  let assets;
  try{assets=JSON.parse(match[1]);}catch{return {count:0,saved:0};}
  const edits=[];
  for(const key of imageKeys){
    const old=assets[key];
    if(typeof old!=='string')continue;
    const m=old.match(/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/]+={0,2})$/);
    if(!m)continue;
    const data=Buffer.from(m[2],'base64');
    const ext=imageTypes[m[1]];
    if(data.toString('base64')!==m[2]||!validImage(data,ext))continue;
    const token=JSON.stringify(key)+':'+JSON.stringify(old);
    if(match[1].split(token).length!==2)continue;
    const ref='assets/tgb-inline/'+hash(data)+'.'+ext;
    // Do not externalize a tiny image when the new path costs more than it saves.
    if(old.length-data.length<=ref.length)continue;
    edits.push({token,replacement:JSON.stringify(key)+':'+JSON.stringify(ref),ref,data});
  }
  if(!edits.length)return {count:0,saved:0};
  let object=match[1];
  for(const edit of edits)object=object.replace(edit.token,edit.replacement);
  const parsed=JSON.parse(object);
  for(const [key,value] of Object.entries(assets)){
    if(!imageKeys.includes(key)&&JSON.stringify(value)!==JSON.stringify(parsed[key]))throw Error('Non-image asset changed');
  }
  const next=html.slice(0,match.index)+match[0].replace(match[1],object)+html.slice(match.index+match[0].length);
  let newBytes=0;
  for(const edit of edits){
    const dest=join(dir,edit.ref);
    if(!(await optional(dest)))newBytes+=edit.data.length;
    await putExact(dest,edit.data);
    if(!(await readFile(dest)).equals(edit.data))throw Error('Asset verification failed');
  }
  await writeFile(file,next);
  return {count:edits.length,saved:raw.length-Buffer.byteLength(next)-newBytes};
}

const fonts=[
  ...['500','800'].map(w=>({name:'mplus-rounded-'+w+'.woff2',ids:['pento-birds','pento-dinos'],css:'style.css'})),
  ...['400','600','800','900'].map(w=>({name:'outfit-'+w+'.woff2',ids:['janken','linezap'],css:'styles.css'}))
];
// Share byte-identical fonts only when their exact CSS references are present.
// No font subsetting or conversion; preserve the original font format.
export async function shareFonts(www,listFiles){
  let count=0,saved=0;
  for(const group of fonts){
    const ref='assets/fonts/'+group.name;
    const shared=join(www,'shared/fonts',group.name);
    let data=await optional(shared);
    const existed=Boolean(data);
    const edits=[];
    let safe=true;
    for(const id of group.ids){
      const dir=join(www,'games',id),old=join(dir,ref),css=join(dir,group.css);
      const input=await optional(old);
      if(!input)continue;
      if(data&&!data.equals(input)){safe=false;break;}
      data=input;
      const original=(await readFile(css)).toString('utf8');
      const target=relative(dirname(css),shared).replaceAll('\\','/');
      const exact=["url('"+ref+"')",'url("'+ref+'")','url('+ref+')'];
      let next=original;
      for(const token of exact)next=next.replaceAll(token,token.replace(ref,target));
      if(next===original||next.replaceAll(target,'').includes(group.name)){safe=false;break;}
      for(const f of await listFiles(dir)){
        if(f===old||f===css||!/\.(html?|css|m?js|json|svg|txt|md)$/i.test(f))continue;
        if((await readFile(f,'utf8')).includes(group.name)){safe=false;break;}
      }
      if(!safe)break;
      edits.push({old,css,original,next});
    }
    if(!safe||!data||edits.length<(existed?1:2))continue;
    await putExact(shared,data);
    for(const e of edits){
      await writeFile(e.css,e.next);
      await unlink(e.old);
      saved+=Buffer.byteLength(e.original)-Buffer.byteLength(e.next);
    }
    saved+=data.length*(edits.length-(existed?0:1));count+=edits.length;
  }
  return {count,saved};
}
