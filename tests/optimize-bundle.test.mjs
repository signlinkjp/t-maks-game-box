import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { optimizeBundle, optimizePng } from '../scripts/optimize-bundle.mjs';

const paths = {
  'pento-birds':'assets/vendor/three.min.js',
  'pento-cats':'assets/vendor/three.min.js',
  'pento-dinos':'assets/vendor/three.min.js',
  'pento-dogs':'three.min.js',
  'pento-vehicles':'assets/vendor/three.min.js'
};
async function fixture(t, mismatch=false) {
  const www=await mkdtemp(join(tmpdir(),'tgb-opt-'));
  t.after(()=>rm(www,{recursive:true,force:true}));
  const games={};
  for(const [id,ref] of Object.entries(paths)){
    const dir=join(www,'games',id);
    await mkdir(dirname(join(dir,ref)),{recursive:true});
    await writeFile(join(dir,ref),mismatch&&id==='pento-dogs'?'different':'same library');
    await writeFile(join(dir,'index.html'),'<script defer src="'+ref+'?v=1"></script>');
    games[id]={};
  }
  await writeFile(join(www,'build-manifest.json'),JSON.stringify({games}));
  return www;
}
test('identical classic scripts share bytes and preserve script attributes and query',async t=>{
  const www=await fixture(t);
  await optimizeBundle(www);
  assert.equal(await readFile(join(www,'shared/vendor/three-pento.min.js'),'utf8'),'same library');
  for(const [id,ref] of Object.entries(paths)){
    assert.equal(await readFile(join(www,'games',id,'index.html'),'utf8'),'<script defer src="../../shared/vendor/three-pento.min.js?v=1"></script>');
    await assert.rejects(readFile(join(www,'games',id,ref)),{code:'ENOENT'});
  }
  const first=await readFile(join(www,'build-manifest.json'),'utf8');
  await optimizeBundle(www);
  assert.equal(await readFile(join(www,'build-manifest.json'),'utf8'),first);
});
test('changed library bytes leave every original intact',async t=>{
  const www=await fixture(t,true);
  await optimizeBundle(www);
  for(const [id,ref] of Object.entries(paths)){
    assert.match(await readFile(join(www,'games',id,'index.html'),'utf8'),/three\.min\.js/);
    assert.ok((await readFile(join(www,'games',id,ref))).length);
  }
});
test('non-PNG and truncated PNG are unchanged',()=>{
  for(const data of [Buffer.from('not PNG'),Buffer.from([137,80,78,71,13,10,26,10])]){
    assert.deepEqual(optimizePng(data),data);
  }
});
