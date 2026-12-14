import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, rm, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { extractStressImages, shareFonts } from '../scripts/lossless-assets.mjs';

async function fixture(t){
  const root=await mkdtemp(join(tmpdir(),'tgb-assets-'));
  t.after(()=>rm(root,{recursive:true,force:true}));
  return root;
}
async function put(root,p,data){
  const path=join(root,p);await mkdir(dirname(path),{recursive:true});await writeFile(path,data);
}
async function list(dir){
  const out=[];
  for(const e of await readdir(dir,{withFileTypes:true})){
    const p=join(dir,e.name);if(e.isDirectory())out.push(...await list(p));else out.push(p);
  }
  return out;
}
test('audited images retain exact original bytes and audio/mesh/other code',async t=>{
  const www=await fixture(t);
  const png=Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),Buffer.alloc(1024,42)]); // opaque signature-valid fixture; bytes must survive exactly
  const assets={earth:'data:image/png;base64,'+png.toString('base64'),audio:{a:'AAAA'},handMesh:[{v:'AAAA',i:'AA==',count:1}],icons:{'180':'data:image/png;base64,'+png.toString('base64')}};
  const p='games/stress-blast/index.html';
  const suffix='\nconst earth=C_ASSETS.earth;\n';
  await put(www,p,'<script>\nconst C_ASSETS='+JSON.stringify(assets)+';'+suffix+'</script>');
  const result=await extractStressImages(www);
  assert.equal(result.count,1);
  const html=await readFile(join(www,p),'utf8');
  const after=JSON.parse(html.match(/^const C_ASSETS=(.*);$/m)[1]);
  assert.deepEqual(after.audio,assets.audio);
  assert.deepEqual(after.handMesh,assets.handMesh);
  assert.deepEqual(after.icons,assets.icons);
  assert.ok(html.endsWith(suffix+'</script>'));
  assert.deepEqual(await readFile(join(www,'games/stress-blast',after.earth)),png);
  assert.deepEqual(await extractStressImages(www),{count:0,saved:0});
});
test('noncanonical and unsupported assets remain embedded',async t=>{
  const www=await fixture(t);
  const p='games/stress-blast/index.html';
  const html='const C_ASSETS={"earth":"data:image/png;base64,AAAA","atlas":"data:image/gif;base64,AAAA"};';
  await put(www,p,html);assert.equal((await extractStressImages(www)).count,0);
  assert.equal(await readFile(join(www,p),'utf8'),html);
});
test('identical fonts shared; CSS reference and exact bytes preserved',async t=>{
  const www=await fixture(t);const name='mplus-rounded-500.woff2',bytes=Buffer.alloc(300,17);
  for(const id of ['pento-birds','pento-dinos']){
    await put(www,'games/'+id+'/assets/fonts/'+name,bytes);
    await put(www,'games/'+id+'/style.css',"@font-face{src:url('assets/fonts/"+name+"')}");
  }
  assert.equal((await shareFonts(www,list)).count,2);
  assert.deepEqual(await readFile(join(www,'shared/fonts',name)),bytes);
  for(const id of ['pento-birds','pento-dinos']){
    assert.match(await readFile(join(www,'games',id,'style.css'),'utf8'),/\.\.\/\.\.\/shared\/fonts\//);
    await assert.rejects(readFile(join(www,'games',id,'assets/fonts',name)),{code:'ENOENT'});
  }
  assert.equal((await shareFonts(www,list)).count,0);
});
test('font content mismatch or additional references prevent sharing',async t=>{
  const www=await fixture(t);const name='outfit-400.woff2';
  for(const id of ['janken','linezap']){
    await put(www,'games/'+id+'/assets/fonts/'+name,Buffer.from(id));
    await put(www,'games/'+id+'/styles.css',"@font-face{src:url('assets/fonts/"+name+"')}");
  }
  assert.equal((await shareFonts(www,list)).count,0);
  await put(www,'games/linezap/assets/fonts/'+name,Buffer.from('janken'));
  await put(www,'games/linezap/other.js',"const font='"+name+"'");
  assert.equal((await shareFonts(www,list)).count,0);
});
