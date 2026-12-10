// Geometry follows the reviewed PENTO CATS separation of geometry and state.
// Independent implementation; no dependencies.
const K=(x,y)=>`${x},${y}`, xy=k=>k.split(',').map(Number), dirs=[[1,0],[-1,0],[0,1],[0,-1]];
function norm(c){let x=Math.min(...c.map(v=>v[0])),y=Math.min(...c.map(v=>v[1]));return c.map(([a,b])=>[a-x,b-y]).sort((a,b)=>a[1]-b[1]||a[0]-b[0]);}
function rotate(c){return norm(c.map(([x,y])=>[-y,x]));}function flip(c){return norm(c.map(([x,y])=>[-x,y]));}
function connected(s){if(!s.size)return true;let seen=new Set(),q=[[...s][0]];while(q.length){let k=q.pop();if(seen.has(k))continue;seen.add(k);let [x,y]=xy(k);for(let [a,b] of dirs){let n=K(x+a,y+b);if(s.has(n)&&!seen.has(n))q.push(n);}}return seen.size===s.size;}
function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
function makeStage(v,l){let rows=v.shape.split('/'),scale=[1,1.25,1.5,1.75,2][l],w=Math.ceil(Math.max(...rows.map(x=>x.length))*scale),h=Math.ceil(rows.length*scale),mask=new Map();for(let y=0;y<h;y++)for(let x=0;x<w;x++){let ink=rows[Math.floor(y/scale)]?.[Math.floor(x/scale)];if(COLORS[ink])mask.set(K(x,y),ink);}
// Fill any disconnected component's gap via shortest Manhattan route. This preserves a single puzzle silhouette.
let seen=new Set();const flood=()=>{seen.clear();let q=[[...mask.keys()][0]];while(q.length){let k=q.pop();if(seen.has(k))continue;seen.add(k);let [x,y]=xy(k);for(let [a,b] of dirs){let n=K(x+a,y+b);if(mask.has(n)&&!seen.has(n))q.push(n);}}};flood();while(seen.size<mask.size){let best=null;for(let a of seen)for(let b of mask.keys())if(!seen.has(b)){let [x,y]=xy(a),[u,t]=xy(b),d=Math.abs(x-u)+Math.abs(y-t);if(!best||d<best.d)best={x,y,u,t,d};}let {x,y,u,t}=best;while(x!==u){x+=Math.sign(u-x);if(!mask.has(K(x,y)))mask.set(K(x,y),'o');}while(y!==t){y+=Math.sign(t-y);if(!mask.has(K(x,y)))mask.set(K(x,y),'o');}flood();}
let rand=rng(v.id.split('').reduce((s,c)=>s*31+c.charCodeAt(0),l+11)>>>0);
return {id:v.id+'-'+l,v,l,w,h,mask,parts:splitBoard(mask,pieceTarget(mask.size,l),rand)};}

/* ---- Piece design ------------------------------------------------------------
   A single app tops out at 15 pieces; harder boards (16 pieces and up) are held
   back for T-maks Game Box. Each level owns a piece-count band, and a board takes
   the band value nearest to one piece per CELLS_PER_PIECE cells, so a larger
   silhouette earns more pieces without ever passing the band's top. The board
   size still grows with the level, which keeps the pieces big enough to grab
   while the count climbs from EASY to MASTER.                                   */
const PENTO_MAX=15,PIECE_BANDS=[[3,5],[6,8],[9,11],[12,14],[15,15]],CELLS_PER_PIECE=16;
function pieceTarget(cells,l){let [lo,hi]=PIECE_BANDS[l]||PIECE_BANDS[PIECE_BANDS.length-1];return Math.max(lo,Math.min(hi,PENTO_MAX,Math.round(cells/CELLS_PER_PIECE)));}
// Cuts the silhouette into `n` connected pieces of near-equal area. Each piece is
// peeled from the sharpest free point of what is left, so the rest of the bird
// never splits; when a gap can only be left by pinching off a lobe (a thin neck or
// leg), the piece takes that lobe instead of cutting it loose.
function splitBoard(mask,n,rand){
  const adj=new Map();for(let k of mask.keys()){let [x,y]=xy(k);adj.set(k,dirs.map(([a,b])=>K(x+a,y+b)).filter(nb=>mask.has(nb)));}
  const reach=(set,from)=>{let seen=new Set([from]),q=[from];while(q.length){let k=q.pop();for(let nb of adj.get(k))if(set.has(nb)&&!seen.has(nb)){seen.add(nb);q.push(nb);}}return seen;};
  const whole=set=>!set.size||reach(set,set.values().next().value).size===set.size;
  const lobes=set=>{let out=[],seen=new Set();for(let c of set){if(seen.has(c))continue;let comp=reach(set,c);for(let k of comp)seen.add(k);out.push(comp);}return out;};
  const partOf=set=>{let abs=[...set].map(xy),at=[Math.min(...abs.map(x=>x[0])),Math.min(...abs.map(x=>x[1]))];return {at,cells:norm(abs)};};
  const degree=set=>{let d=new Map();for(let k of set){let c=0;for(let nb of adj.get(k))if(set.has(nb))c++;d.set(k,c);}return d;};
  // Absorbing every lobe but the largest is the only way out of a cell that
  // pinches the rest in two; returns the cells the piece has to take with it.
  const lobesTaken=k=>{rest.delete(k);let pieces=lobes(rest),keep=pieces.reduce((a,b)=>a.size>b.size?a:b),take=new Set();for(let c of pieces)if(c!==keep)for(let x of c)take.add(x);rest.add(k);return {k,take};};
  let rest=new Set(mask.keys()),parts=[];
  for(let left=n;left>1&&rest.size;left--){
    let target=Math.max(2,Math.round(rest.size/left));
    // Start where the silhouette is sharpest, as long as that keeps the rest whole.
    let deg=degree(rest),group=null;
    let order=[...rest].sort((a,b)=>deg.get(a)-deg.get(b)||(rand()<.5?-1:1));
    for(let k of order.slice(0,48)){
      rest.delete(k);
      if(whole(rest)){group=new Set([k]);break;}
      rest.add(k);
    }
    if(!group){
      let pick=null;
      for(let k of order.slice(0,24)){let p=lobesTaken(k);if(!pick||p.take.size<pick.take.size)pick=p;}
      group=new Set([pick.k]);rest.delete(pick.k);
      for(let k of pick.take){group.add(k);rest.delete(k);}
    }
    while(group.size<target){
      let fringe=[...new Set([...group].flatMap(k=>adj.get(k)))].filter(k=>rest.has(k));
      if(!fringe.length)break;
      let scored=fringe.map(k=>{let same=0,out=0;for(let nb of adj.get(k)){if(group.has(nb))same++;else if(rest.has(nb))out++;}return {k,same,out,r:rand()};}).sort((a,b)=>b.same-a.same||a.out-b.out||a.r-b.r);
      let added=false;
      for(let {k} of scored){
        let deg=0;for(let nb of adj.get(k))if(rest.has(nb))deg++;rest.delete(k);
        if(deg<=1||whole(rest)){group.add(k);added=true;break;}
        rest.add(k);
      }
      if(added)continue;
      // Absorb every lobe but the largest, so what is left stays in one piece.
      let pick=null;
      for(let {k} of scored){let p=lobesTaken(k);if(!pick||p.take.size<pick.take.size)pick=p;}
      if(!pick)break;
      group.add(pick.k);rest.delete(pick.k);
      for(let k of pick.take){group.add(k);rest.delete(k);}
    }
    parts.push(partOf(group));
  }
  if(rest.size)parts.push(partOf(rest));
  return parts;
}
function occupied(pieces,skip=-1){let s=new Set();pieces.forEach((p,i)=>{if(i!==skip&&p.at)p.cells.forEach(([x,y])=>s.add(K(x+p.at[0],y+p.at[1])));});return s;}
function valid(stage,pieces,i,at){let used=occupied(pieces,i);return pieces[i].cells.every(([x,y])=>{let k=K(x+at[0],y+at[1]);return stage.mask.has(k)&&!used.has(k);});}
function solved(stage,pieces){return pieces.every(p=>p.at)&&pieces.reduce((s,p)=>s+p.cells.length,0)===stage.mask.size&&occupied(pieces).size===stage.mask.size&&[...occupied(pieces)].every(k=>stage.mask.has(k));}
function startPieces(stage){return stage.parts.map((p,i)=>{let c=p.cells;if(stage.l>0){if(i%2)c=flip(c);for(let n=0;n<(i+1)%4;n++)c=rotate(c);}return {cells:c,at:null};});}
