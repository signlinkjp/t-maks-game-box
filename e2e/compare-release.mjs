// No.002-C: same runner, browser and viewport; baseline vs optimized build.
// Usage: node e2e/compare-release.mjs /path/to/baseline/www artifacts/release-comparison.json
import { chromium } from 'playwright';
import { readFile, writeFile, mkdir, readdir, stat } from 'node:fs/promises';
import { resolve, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';
import { serve } from './harness.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
if (!process.argv[2] || !process.argv[3]) throw Error('baseline www and report path required');
const dirs = { baseline: resolve(process.argv[2]), candidate: join(root, 'www') };
const output = resolve(process.argv[3]);
const report = { at: new Date().toISOString(), baselineCommit: '07ba111ed542406d7d52687948e45ad9c5ec908f', samplesPerGame: 3, metric: 'navigation to TGamesBox bridge ready; Chromium JS heap at ready + 3500 ms; not iOS native RAM', builds: {}, failures: [] };
const median = a => [...a].sort((x,y)=>x-y)[Math.floor(a.length/2)];
async function size(dir) {
  let bytes=0, files=0;
  for (const item of await readdir(dir,{withFileTypes:true})) {
    const p=join(dir,item.name);
    if(item.isDirectory()){const sub=await size(p);bytes+=sub.bytes;files+=sub.files;}
    else if(item.isFile()){bytes+=(await stat(p)).size;files++;}
  }
  return {bytes,files};
}
const ids = {};
for (const [label,dir] of Object.entries(dirs)) {
  const catalog=JSON.parse(await readFile(join(dir,'catalog.json'),'utf8'));
  ids[label]=catalog.games.filter(g=>g.status==='playable').map(g=>g.id).sort();
  report.builds[label]={packed:await size(dir),games:{},atlas:null};
}
if(ids.baseline.length!==20 || JSON.stringify(ids.baseline)!==JSON.stringify(ids.candidate)) throw Error('Expected same 20 playable games');
let browser;
const servers={};
try {
  browser=await chromium.launch();
  for(const [label,dir] of Object.entries(dirs)) servers[label]=await serve(dir);
  for(const id of ids.candidate){
    for(const label of ['baseline','candidate']) report.builds[label].games[id]={samples:[]};
    for(let n=0;n<3;n++){
      // Alternate order to reduce systematic runner warmup bias.
      for(const label of n%2 ? ['candidate','baseline'] : ['baseline','candidate']){
        const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,locale:'ja-JP'});
        try{
          const page=await context.newPage();
          await page.addInitScript(()=>localStorage.setItem('tgb.settings.v1',JSON.stringify({language:'ja',sound:true,bgm:true,vibration:true,textSize:'standard'})));
          const errors=[];
          page.on('pageerror',e=>errors.push(e.message));
          const cdp=await context.newCDPSession(page);
          await cdp.send('Performance.enable');
          const start=performance.now();
          await page.goto('http://127.0.0.1:'+servers[label].address().port+'/games/'+id+'/index.html?access=pro',{waitUntil:'domcontentloaded',timeout:90000});
          await page.waitForFunction(expected=>window.TGamesBox?.gameId===expected,id,{timeout:90000});
          const readyMs=performance.now()-start;
          await page.waitForTimeout(3500);
          const metrics=(await cdp.send('Performance.getMetrics')).metrics;
          const heap=metrics.find(m=>m.name==='JSHeapUsedSize')?.value;
          if(!Number.isFinite(heap)) throw Error('missing JSHeapUsedSize');
          const sample={readyMs,heapBytes:heap,pageErrors:errors};
          report.builds[label].games[id].samples.push(sample);
          if(errors.length) report.failures.push({label,id,errors});
          await cdp.detach();
          if(id==='pento-atlas' && n===0){
            // Render every source into a canvas and hash the rendered RGBA bytes.
            // This is a browser pixel test, not an iPhone gameplay screenshot.
            const art=await page.evaluate(async()=>{
              const result={images:[],failures:[]};
              for(const [code,[w,h,src]] of Object.entries(CLEAR_ART)){
                const img=new Image(), canvas=document.createElement('canvas');
                try{
                  img.src=src;await img.decode();
                  if(img.naturalWidth!==w||img.naturalHeight!==h)throw Error('dimensions');
                  canvas.width=w;canvas.height=h;
                  const ctx=canvas.getContext('2d',{willReadFrequently:true});
                  ctx.drawImage(img,0,0);
                  const rgba=ctx.getImageData(0,0,w,h).data;
                  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',rgba)),x=>x.toString(16).padStart(2,'0')).join('');
                  result.images.push({code,w,h,hash,external:!src.startsWith('data:')});
                }catch(e){result.failures.push({code,error:String(e)});}
                finally{canvas.width=0;canvas.height=0;img.removeAttribute('src');}
              }
              return result;
            });
            report.builds[label].atlas=art;
            if(art.images.length!==201||art.failures.length)report.failures.push({label,atlas:art.failures,count:art.images.length});
          }
        }catch(e){report.failures.push({label,id,sample:n,error:String(e)});}
        finally{await context.close();}
      }
    }
  }
  report.comparison=ids.candidate.map(id=>{
    const a=report.builds.baseline.games[id].samples,b=report.builds.candidate.games[id].samples;
    if(a.length!==3||b.length!==3){report.failures.push({id,error:'incomplete samples'});return {id,incomplete:true};}
    const row={id,baselineReadyMs:median(a.map(s=>s.readyMs)),candidateReadyMs:median(b.map(s=>s.readyMs)),baselineHeapBytes:median(a.map(s=>s.heapBytes)),candidateHeapBytes:median(b.map(s=>s.heapBytes))};
    return {...row,readyChangeMs:row.candidateReadyMs-row.baselineReadyMs,heapChangeBytes:row.candidateHeapBytes-row.baselineHeapBytes};
  });
  const a=report.builds.baseline.atlas,b=report.builds.candidate.atlas;
  if(a&&b){
    const byCode=new Map(a.images.map(x=>[x.code,x]));
    report.atlasMismatch=b.images.filter(x=>{const y=byCode.get(x.code);return !y||!x.external||y.hash!==x.hash||y.w!==x.w||y.h!==x.h;}).map(x=>x.code);
    if(report.atlasMismatch.length||new Set(b.images.map(x=>x.code)).size!==201||new Set(a.images.map(x=>x.code)).size!==201)report.failures.push({atlasMismatch:report.atlasMismatch});
  }else report.failures.push({error:'missing atlas results'});
  report.packedBytesSaved=report.builds.baseline.packed.bytes-report.builds.candidate.packed.bytes;
  if(report.packedBytesSaved<=0)report.failures.push({error:'packed bundle did not shrink'});
} catch(e){report.failures.push({error:String(e)});}
finally{
  if(browser) await browser.close();
  for(const server of Object.values(servers))server.close();
  await mkdir(dirname(output),{recursive:true});
  await writeFile(output,JSON.stringify(report,null,2)+'\n');
}
console.log(JSON.stringify({packedBytesSaved:report.packedBytesSaved,comparison:report.comparison,atlasMismatch:report.atlasMismatch,failures:report.failures},null,2));
process.exitCode=report.failures.length?1:0;
