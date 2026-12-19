'use strict';
const key = (x,y) => x+','+y;
function normalize(cells){
  const x=Math.min(...cells.map(p=>p[0])),y=Math.min(...cells.map(p=>p[1]));
  return cells.map(([a,b])=>[a-x,b-y]).sort((p,q)=>p[0]-q[0]||p[1]-q[1]);
}
const rotate = cells => normalize(cells.map(([x,y])=>[-y,x]));
const flip = (cells,vertical) => normalize(cells.map(([x,y])=>vertical?[x,-y]:[-x,y]));
function valid(cells,x,y,mask,reserved){
  return cells.every(([a,b])=>mask.has(key(x+a,y+b))&&!reserved.has(key(x+a,y+b)));
}
function occupancy(pieces,skip=-1){
  const cells=new Map();
  pieces.forEach((p,i)=>{if(p.at&&i!==skip)p.cells.forEach(([a,b])=>cells.set(key(p.at[0]+a,p.at[1]+b),i));});
  return cells;
}
function solved(pieces,mask){
  const covered=occupancy(pieces);
  return pieces.every(p=>p.at)&&covered.size===mask.size&&[...covered.keys()].every(k=>mask.has(k))&&
    pieces.reduce((sum,p)=>sum+p.cells.length,0)===covered.size;
}

// Rectangular boards preserve dimensions under the four axial symmetries.
function canonicalSolution(pieces, width, height, mask) {
  const serializations=[];
  for(const flipX of [false,true])for(const flipY of [false,true]){
    if(mask&&[...mask.keys()].some(cell=>{const [x,y]=cell.split(',').map(Number);return !mask.has(key(flipX?width-1-x:x,flipY?height-1-y:y));}))continue;
    const board=Array(width*height).fill('.');
    for(const piece of pieces)for(const [dx,dy] of piece.cells){
      let x=piece.at[0]+dx,y=piece.at[1]+dy;
      if(flipX)x=width-1-x;
      if(flipY)y=height-1-y;
      board[y*width+x]=piece.label;
    }
    serializations.push(board.join(''));
  }
  return serializations.sort()[0];
}

function orientPoint(x,y,orientation){
  if(orientation&4)x=-x;
  switch(orientation&3){
    case 1:return [-y,x];
    case 2:return [-x,-y];
    case 3:return [y,-x];
    default:return [x,y];
  }
}
function orientTiles(points,inks,orientation){
  const transforms=points.map(([x,y],i)=>[...orientPoint(x,y,orientation),inks[i]]);
  const minX=Math.min(...transforms.map(p=>p[0])),minY=Math.min(...transforms.map(p=>p[1]));
  const pixels=[...Array(16)].map((_,i)=>orientPoint(i%4,i>>2,orientation));
  const pixelX=Math.min(...pixels.map(p=>p[0])),pixelY=Math.min(...pixels.map(p=>p[1]));
  return transforms.map(([x,y,ink])=>{
    const texture=Array(16);
    pixels.forEach(([px,py],i)=>{texture[(py-pixelY)*4+px-pixelX]=ink[i];});
    return [x-minX,y-minY,texture.join('')];
  }).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
}
function nextOrientation(orientation,operation){
  const reflection=orientation&4, turns=orientation&3;
  if(operation==='rotate')return reflection|((turns+1)&3);
  const inverted=reflection^4;
  return inverted|(((operation==='flip-y'?6:4)-turns)&3);
}
