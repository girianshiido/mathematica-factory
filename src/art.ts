import {stationSymbol} from './input-symbols';
import {dualModes,constantModes,constantDefault,pipelineModes} from './processors';
import { SpatialIndex } from './spatial';
import { type Cell, type Node, Factory, beltInlet, catalog, dx, dy } from './game';
import { type V, str } from './math';
import { controlIds, comparisons } from './control';
type C = CanvasRenderingContext2D;
const ink = '#233139',
  white = '#fffcf0';
let c: C;
function rect(x: number, y: number, w: number, h: number, r: number, color: string, l = 0, stroke = ink) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = color;
  c.fill();
  if (l) {
    c.lineWidth = l;
    c.strokeStyle = stroke;
    c.stroke();
  }
}
function path(p: number[], color: string, l = 0) {
  c.beginPath();
  c.moveTo(p[0], p[1]);
  for (let j = 2; j < p.length; j += 2) c.lineTo(p[j], p[j + 1]);
  if (l) {
    c.lineWidth = l;
    c.strokeStyle = color;
    c.stroke();
  } else {
    c.closePath();
    c.fillStyle = color;
    c.fill();
  }
}
function label(t: string, x: number, y: number, s: number, color: string, w = 100, font = 'Space') {
  c.font = '700 ' + s + 'px ' + font + ', sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = color;
  c.fillText(t, x, y, w);
}
function bolt(x: number, y: number) {
  rect(x - 3.1, y - 3.1, 6.2, 6.2, 3, '#59666a', 1.3);
  rect(x - 1.6, y - 2, 3.2, 3, 1.5, '#c6d1c9');
}
function stripes(y: number, w: number) {
  rect(-w / 2, y, w, 8, 2, ink);
  for (let i = -w / 2; i < w / 2 - 9; i += 12) path([i, y + 8, i + 5, y, i + 11, y, i + 6, y + 8], '#ffca47');
}
function crate(x: number, y: number, s: number, col: string) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  path([-18, -10, 0, -20, 18, -10, 18, 10, 0, 20, -18, 10, -18, -10, 0, 0, 18, -10], col, 3.5);
  path([0, 0, 0, 20], col, 3.5);
  path([-9, -15, 9, -5, 9, 2], col, 3.5);
  c.restore();
}
const colors = [
  ['#ff9748', '#ce5d2f', '#ffca73'],
  ['#8dbbf7', '#537eae', '#c6e7ff'],
  ['#b59bf6', '#7661a4', '#dccaff'],
  ['#efa1b4', '#b05978', '#ffcdde'],
  ['#73d3ba', '#358b83', '#b0f3db'],
  ['#92cfef', '#467699', '#cfedff'],
  ['#ffb37a', '#a45636', '#ffebaa'],
];
// Active exits are in the simulator's strict round-robin order. Draw the
// ordinal next to the corresponding physical direction, with upright digits.
function distributorGlyph(dir:number,exits?:readonly number[]){
  const cx=0,cy=-7,scaleX=19,scaleY=14.5;
  const rear=(dir+2)%4;
  const sides=[dir,(dir+1)%4,(dir+3)%4];
  const point=(d:number)=>[cx+dx[d]*scaleX,cy+dy[d]*scaleY];
  const [rx,ry]=point(rear);
  path([rx,ry,cx,cy],ink,3.8);
  for(const d of sides){
    const [x,y]=point(d);
    const active=exits===undefined||exits.includes(d);
    path([cx,cy,x,y],active?ink:'#d3dbdf',active?3.8:2);
  }
  if(exits)exits.forEach((d,i)=>{
    const [x,y]=point(d);
    rect(x-8.5,y-8.5,17,17,5,'#e3eaff',1.8,'#405b9f');
    label(String(i+1),x,y+0.5,14,'#405b9f',14,'Mono');
  });
}
// Keep the P upright at every rotation. A bold badge + directional arrow
// distinguishes priority arbitration from the symmetric round-robin merger
// even in monochrome and on a distant floor, without relying on casing colour.
function priorityMergerGlyph(dir:number){
  c.save();
  c.translate(0,-7);
  c.rotate(dir*Math.PI/2);
  path([2,0,20,0],ink,4.5);
  path([13,-7,21,0,13,7],ink,4.5);
  c.restore();
  const x=-dx[dir]*7,y=-7-dy[dir]*7;
  rect(x-13,y-13,26,26,5,'#405b9f',2,ink);
  label('P',x,y+0.5,24,white,22,'Mono');
}
function block(n: Cell & {activeExits?:readonly number[]}, hot = false, error = false, displayResource = n.res) {
  const { id, dir } = n;
  if (id === 'cross') {
    c.save();
    c.rotate((dir * Math.PI) / 2);
    for (let i = 0; i < 2; i++) {
      rect(-50, -24, 100, 48, 3, ink);
      rect(-50, -20, 100, 40, 2, i ? '#387277' : '#45565f');
      for (const sign of [-1, 1]) {
        rect(-45, sign * 17 - 2, 90, 4, 0, i ? '#7ce4d9' : '#ffce77');
        const x = sign * 35;
        path([x - 5, -8, x + 3, 0, x - 5, 8], white, 4);
      }
      c.rotate(Math.PI / 2);
    }
    c.restore();
    return;
  }
  const hub = id === 'hub',
    src = id === 'src' || id === 'feed',
    logic = ['filter', 'sum', 'split', 'test', ...controlIds].includes(id);
  const [base, dark, hi] = hub
    ? ['#ffc63d', '#d28228', '#ffea84']
    : id === 'feed'
      ? ['#5cc3ff', '#306694', '#bbeaff']
      : src
        ? ['#59c9ad', '#26857c', '#aeefd4']
        : id==='constant'||id==='dual'||id==='multiplexer'||id==='pipeline'?['#bf9ce2','#72509e','#f2dcff']
        : ['distributor','priorityMerger','overflow','tunnelIn','tunnelOut'].includes(id)
          ? ['#a8b8dc','#556c9d','#e3eaff']
        : logic
          ? ['#90acbc', '#607383', '#dce9ea']
          : colors[catalog[id][3]];
  c.save();
  if (hub) c.scale(1.13, 1.13);
  rect(-42, -33, 90, 84, 12, '#23303436');
  rect(-44, -36, 88, 82, 10, '#505d63', 4);
  rect(-43, -40, 86, 79, 9, dark, 3.5);
  rect(-43, -45, 86, 77, 9, base, 3.5);
  rect(-39, -41, 78, 9, 5, hi);
  rect(-39, -34, 78, 5, 0, base);
  for (let i of [-1, 1]) {
    rect(i * 30 - 7, 35, 14, 7, 1, ink);
    bolt(i * 35, -36);
    bolt(i * 35, 24);
  }
  if (hub) {
    stripes(-40, 58);
    stripes(20, 58);
    const wide = n.lane !== undefined && n.lane >= 9;
    const width = wide ? 76 : 62;
    rect(-width / 2, -28, width, 45, 6, '#293b43', 3);
    if (n.lane !== undefined) label('D' + (n.lane + 1), 0, -5, 34, white, width - 10, 'Mono');
    else crate(0, -6, 0.88, '#fff6d5');
  } else {
    rect(-26, -40, 52, 7, 3, dark);
    for (let i = -19; i <= 19; i += 7) rect(i, -39, 4, 5, 1.5, ink);
    rect(-30, -28, 60, 46, 6, dark, 2.4);
    rect(-29, -30, 58, 45, 6, src ? '#213f41' : white, 3);
    if (src) {
      rect(-25, -26, 50, 5, 2, '#172e34');
      label(
        displayResource?.replace('E11', 'E₁₁').replace('E12', 'E₁₂').replace('E21', 'E₂₁').replace('E22', 'E₂₂') || '2',
        0,
        -5,
        36,
        '#efffec',
        49,
        'Mono',
      );
    } else {
      const t = id === 'sum' && n.mode ? 'Π' : id === 'compare' ? comparisons[n.mode??0] : catalog[id][1];
      if(id==='distributor') distributorGlyph(dir,n.activeExits);
      else if(id==='priorityMerger') priorityMergerGlyph(dir);
      else if (['split','merger','switch','overflow'].includes(id)) {
        c.save();
        c.translate(0, -7);
        c.rotate((dir * Math.PI) / 2);
        if(id==='merger')c.rotate(Math.PI);
        path([-16, 0, 16, 0], ink, 4);
        if(id!=='switch'&&id!=='overflow')path([-6, 0, 5, -11, 14, -11], ink, 4);
        path([-6, 0, 5, 11, 14, 11], ink, 4);
        if(id==='switch')path([-6, -13, -6, -5], '#208675', 4);
        if(id==='overflow')path([-10,0,13,0],'#4168a1',5);

        c.restore();
      } else if(id==='multiplexer'){
        c.save();c.translate(0,-7);c.rotate(dir*Math.PI/2);
        // Two data paths and a differently coloured command port, rotating with the machine.
        path([-18,0,1,0,16,0],ink,3);
        path([0,-19,0,-8,8,0],ink,3);
        path([0,18,0,9],'#72509e',3);
        label('A',9,-13,13,'#72509e',15);
        label('B',-13,-9,13,'#72509e',15);
        label('C',-10,13,13,'#72509e',15);
        c.restore();
      } else if(id==='dual'){
        const marks=dualModes[n.mode??0]?.marks??dualModes[0].marks;
        c.save();c.translate(0,-7);c.rotate(dir*Math.PI/2);
        // Keep the result labels next to the corresponding ports.
        path([-17,-7,4,-7,15,-7],ink,3);path([4,-7,4,13],ink,3);
        label(marks[0],14,-16,16,'#72509e',19);label(marks[1],-7,12,16,'#72509e',19);
        c.restore();
      } else if(id==='pipeline'){
        const mark=pipelineModes[n.mode??0]?.mark??'²';
        rect(-24,-22,22,32,4,'#e4d7f4',2);rect(2,-22,22,32,4,'#e4d7f4',2);
        label(mark,-13,-6,19,ink,20);label(mark,13,-6,19,ink,20);
      } else if(id==='constant'){
        const mark=constantModes[n.mode??0]?.mark??'+',value=(n.res??constantDefault).replace(/^E([12])([12])$/,(_,a,b)=>'E'+(a==='1'?'₁':'₂')+(b==='1'?'₁':'₂'));
        label(n.flip?value+mark+'x':'x'+mark+value,0,-6,26,ink,49,'Mono');
      } else if (['add', 'mul', 'sub'].includes(id)) {
        c.save();
        c.translate(0, -7);
        if (id === 'mul') c.rotate(Math.PI / 4);
        rect(-15, -3.6, 30, 7.2, 2, ink);
        if (id !== 'sub') rect(-3.6, -15, 7.2, 30, 2, ink);
        c.restore();
      } else label(t, 0, -6, t.length > 1 ? 26 : 34, ink, 49);
    }
    rect(-24, 20, 48, 8, 3, ink);
    for (let j = 0; j < 4; j++)
      rect(-21 + j * 11, 22, 9, 4, 1, error ? '#ff5443' : hot || j < 3 ? '#a1f789' : '#657a74');
  }
  if (!hub) {
    c.rotate((dir * Math.PI) / 2);
    rect(37, -16, 13, 32, 3, '#697980', 2.8);
    path([40, -9, 48, 0, 40, 9], white);
    if(id==='switch'||id==='overflow'||id==='dual'){
      c.rotate(Math.PI/2);
      rect(37,-16,13,32,3,'#697980',2.8);
      path([40,-9,48,0,40,9],white);
    }
  }
  c.restore();
}
function belt(n: Cell, ports: number[], phase: number) {
  const inlet=beltInlet(n);
  const sides=[n.dir,...(inlet!==undefined?[inlet]:ports.length?ports:[(n.dir+2)%4])];
  c.save();
  rect(-33, -29, 66, 68, 14, '#27353e33');
  for (const [w, col] of [
    [66, ink],
    [59, '#a4b0ae'],
    [49, ink],
    [43, '#505b60'],
  ] as const) {
    rect(-w / 2, -w / 2, w, w, 14, col);
    for (const d of sides) {
      c.save();
      c.rotate((d * Math.PI) / 2);
      rect(0, -w / 2, 50.4, w, 0, col);
      c.restore();
    }
  }
  for (const d of sides) {
    c.save();
    c.rotate((d * Math.PI) / 2);
    for (let i = 14 + (d === n.dir ? phase : 1 - phase) * 16; i < 51; i += 16) {
      rect(i - 2, -20, 4, 40, 1, '#344249');
      rect(i + 2, -20, 1.5, 40, 1, '#718084');
    }
    for (const s of [-1, 1]) {
      rect(24, 27 * s - 2.6, 19, 5.2, 1.5, ink);
      rect(25, 27 * s - 1.8, 16, 3.6, 1, '#f8bc47');
    }
    c.restore();
  }
  c.rotate((n.dir * Math.PI) / 2);
  path([-5, -12, 6, 0, -5, 12], '#2d383d', 9);
  path([-5, -12, 6, 0, -5, 12], inlet===undefined?'#c4ceca':'#79f5d2', 5);
  c.restore();
}
// A detached canvas still consumes native backing-store memory. Release it
// explicitly rather than waiting for GC (notably on iOS Safari).
export function releaseCanvas(canvas:HTMLCanvasElement){
  try{canvas.width=0;canvas.height=0;}catch{/* A lost canvas is already unavailable. */}
}
export function icon(id: string, res = '2', dir = 0) {
  const prev=c;
  let canvas:HTMLCanvasElement|undefined;
  try{
    canvas=document.createElement('canvas');
    canvas.width=canvas.height=120;
    const context=canvas.getContext('2d');
    if(!context||context.isContextLost?.())throw Error('Icon canvas unavailable');
    c=context;
    c.translate(60,60);c.lineJoin='round';c.lineCap='round';
    const n={id,x:0,y:0,dir,res};
    if(id==='belt')belt(n,[],0);else block(n);
    return canvas.toDataURL();
  }catch{
    // Do not block opening the floor or committing an edit for a missing icon.
    useVectorArt();return '';
  }finally{c=prev;if(canvas)releaseCanvas(canvas);}
}
// Draw small values directly on the moving pallet. If there are too
// many digits, use a 2×2 motif until the player inspects the belt.
function arrayAppearance(v: V,zoom:number) {
  const rows = v.k === 'm' ? 2 : 1;
  const fraction = v.v.some(([, d]) => d !== 1n);
  const cells = v.v.map(([n, d]) => [String(n).replace('-', '−'), String(d)]);
  const digits = Math.max(...cells.flat().map((n) => n.length));
  const size = Math.min(fraction ? 13 : 19, 34 / digits);
  const full = size * zoom >= 8 && size >= 10;
  const rowHeight = full ? (fraction ? 29 : 21) : 14;
  const column = full ? Math.max(20, Math.ceil(digits * size * 0.62) + 5) : 14;
  return {rows,cells,size,full,rowHeight,column};
}
function arrayChip(layout:ReturnType<typeof arrayAppearance>, x: number, y: number) {
  const {rows,cells,size,full,rowHeight,column}=layout;
  const w = 2 * column + 25,
    h = rows * rowHeight + 10;
  c.save();
  c.translate(x, y - 4);
  rect(-w / 2, -h / 2 + 6, w, h, 7, '#16222665');
  rect(-w / 2, -h / 2 + 3, w, h, 7, '#77ad9d', 2.4);
  rect(-w / 2, -h / 2, w, h, 7, '#e1fff1', 2.4);
  for (const sign of [-1, 1]) {
    c.beginPath();
    c.moveTo(sign * (column + 2), -h / 2 + 5);
    c.bezierCurveTo(sign * (column + 9), -h / 4, sign * (column + 9), h / 4, sign * (column + 2), h / 2 - 5);
    c.strokeStyle = '#205950';
    c.lineWidth = 2.2;
    c.stroke();
  }
  cells.forEach(([a, b], i) => {
    const px = ((i % 2) - 0.5) * column,
      py = (Math.floor(i / 2) - (rows - 1) / 2) * rowHeight;
    if (!full) rect(px - 3.8, py - 3.8, 7.6, 7.6, 1.3, ink);
    else if (b === '1') label(a, px, py + 0.5, size, ink, column - 2, 'Mono');
    else {
      const width = Math.max(a.length, b.length) * size * 0.32 + 1;
      path([px - width, py, px + width, py], ink, 1.3);
      label(a, px, py - 6.7, size, ink, column - 2, 'Mono');
      label(b, px, py + 7, size, ink, column - 2, 'Mono');
    }
  });
  c.restore();
}
type CargoLabel =
  | {kind:'line'|'badge';text:string;width:number;size:number}
  | {kind:'fraction';numerator:string;denominator:string;width:number;size:number};
/** Pallets stay narrower than a grid tile. Choose an exact, readable line or
 * fraction based on the actual zoom instead of an arbitrary character limit.
 * Mono's advance is ~0.6 em; fillText's maxWidth is a final guard. */
export function cargoLabel(v:V,zoom:number):CargoLabel {
  const text=str(v),length=text.length;
  const ideal=length<4?24:19;
  const width=length<=1?38:length===2?47:Math.min(86,Math.max(66,Math.ceil(length*ideal*.62+8)));
  const size=Math.min(ideal,(width-8)/(Math.max(1,length)*.62));
  if(length<=6 || (size>=7&&size*zoom>=8))return {kind:'line',text,width,size};
  if(v.k==='n'&&v.v[0][1]!==1n){
    const numerator=String(v.v[0][0]),denominator=String(v.v[0][1]);
    const digits=Math.max(numerator.length,denominator.length);
    const fractionSize=Math.min(17,76/(digits*.62));
    if(fractionSize>=7&&fractionSize*zoom>=8){
      return {kind:'fraction',numerator,denominator,width:Math.min(86,Math.max(47,Math.ceil(digits*fractionSize*.62+10))),size:fractionSize};
    }
  }
  return {kind:'badge',text:{f:'ƒ',m:'M',p:'P',c:'z',n:'Q',row:'Row',angle:'θ',rad:'z',sqrt:'√'}[v.k],width:47,size:19};
}
function scalarChip(layout:CargoLabel,x:number,y:number) {
  const w=layout.width,h=layout.kind==='fraction'?48:34;
  const top=y-5-h/2;
  rect(x-w/2,top+8,w,h+2,7,'#16222680');
  rect(x-w/2,top+2,w,h+3,7,'#c2bb9d',2.5);
  rect(x-w/2,top,w,h,6,'#fff7de',2.5);
  if(layout.kind==='fraction'){
    const {size,numerator,denominator}=layout;
    const line=Math.min(w-8,Math.max(numerator.length,denominator.length)*size*.62+2);
    label(numerator,x,y-5-10,size,ink,w-8,'Mono');
    path([x-line/2,y-5,x+line/2,y-5],ink,1.8);
    label(denominator,x,y-5+10,size,ink,w-8,'Mono');
  }else label(layout.text,x,y-4,layout.size,ink,w-5,'Mono');
}
// Cargo has its own bounded cache, so diverse Input Lab values cannot eject
// frequently used machine sprites. Render one-off values as vectors; allocate
// a canvas only when a visual label repeats. Keys encode the actual layout,
// including zoom-dependent fraction/matrix detail (never quantize zoom).
const cargoSprites=new Map<string,HTMLCanvasElement>();
const seenCargo=new Set<string>();
const cargoLimit=96;
// Fall back for the rest of the session if an auxiliary Canvas cannot be
// allocated or drawn. This is a rendering preference only, never a game rule.
let vectorFallback=false;
const spriteContexts=new WeakMap<HTMLCanvasElement,CanvasRenderingContext2D>();
export const vectorArtActive=()=>vectorFallback;
function evictSprite(cache:Map<string,HTMLCanvasElement>){
  const first=cache.keys().next().value;
  if(first!==undefined){const image=cache.get(first)!;cache.delete(first);releaseCanvas(image);}
}
function releaseSprites(cache:Map<string,HTMLCanvasElement>){
  for(const image of cache.values())releaseCanvas(image);
  cache.clear();
}
/** Paint into an optional cache and blit it. Always restore the global
 * drawing target, even when getContext returns null or drawImage throws. */
function rasterSprite(cache:Map<string,HTMLCanvasElement>,key:string,size:number,limit:number,
    x:number,y:number,draw:()=>void):boolean{
  if(vectorFallback)return false;
  const prev=c;
  let image=cache.get(key);
  let fresh=false;
  try{
    if(image){
      const ctx=spriteContexts.get(image);
      if(!ctx||ctx.isContextLost?.())throw Error('Cached canvas unavailable');
      cache.delete(key);cache.set(key,image);
    }else{
      // Release the eldest backing store before allocating its replacement.
      if(cache.size>=limit)evictSprite(cache);
      image=document.createElement('canvas');fresh=true;
      image.width=image.height=size;
      const ctx=image.getContext('2d');
      if(!ctx||ctx.isContextLost?.())throw Error('Sprite canvas unavailable');
      spriteContexts.set(image,ctx);c=ctx;
      try{c.scale(size/120,size/120);c.translate(60,60);c.lineJoin='round';c.lineCap='round';draw();}
      finally{c=prev;}
      cache.set(key,image);fresh=false;
    }
    prev.drawImage(image,x-60,y-60,120,120);
    return true;
  }catch{
    c=prev;
    if(fresh&&image)releaseCanvas(image);
    useVectorArt();
    return false;
  }finally{c=prev;}
}
function chip(v:V,x:number,y:number,zoom:number,raster:boolean){
  const array=v.k==='m'||v.k==='row';
  const matrix=array?arrayAppearance(v,zoom):undefined;
  const scalar=array?undefined:cargoLabel(v,zoom);
  const draw=(x:number,y:number)=>matrix?arrayChip(matrix,x,y):scalarChip(scalar!,x,y);
  if(!raster||vectorFallback){draw(x,y);return;}
  const key=matrix?JSON.stringify(matrix.full?['array',matrix.rows,matrix.cells,matrix.size,matrix.rowHeight,matrix.column]:['array-motif',matrix.rows]):JSON.stringify(scalar);
  if(cargoSprites.has(key)||seenCargo.has(key)){
    if(rasterSprite(cargoSprites,key,240,cargoLimit,x,y,()=>draw(0,0)))return;
  }else{
    seenCargo.add(key);
    if(seenCargo.size>cargoLimit*2)seenCargo.delete(seenCargo.values().next().value!);
  }
  draw(x,y);
}
export type Graphics='auto'|'full'|'economy';
const spatial=new WeakMap<Factory,SpatialIndex<Node>>();
const motionIndexes=new WeakMap<Factory,{moves:Factory['moves'];index:SpatialIndex<Factory['moves'][number]>}>();
const sprites=new Map<string,HTMLCanvasElement>();
export function clearArtCaches(){releaseSprites(sprites);releaseSprites(cargoSprites);seenCargo.clear();}
export function useVectorArt(){vectorFallback=true;clearArtCaches();}
function sprite(key:string,draw:()=>void){
  if(!rasterSprite(sprites,key,160,192,0,0,draw))draw();
}
function visibleNodes(f:Factory,x0:number,x1:number,y0:number,y1:number){
  let index=spatial.get(f);if(!index){index=new SpatialIndex(f.nodes.values());spatial.set(f,index);}
  return index.query(x0,x1,y0,y1);
}
function visibleMoves(f:Factory,x0:number,x1:number,y0:number,y1:number){
  if(f.moves.length<500)return f.moves.filter(m=>m.x>=x0&&m.x<=x1&&m.y>=y0&&m.y<=y1);
  let entry=motionIndexes.get(f);if(entry?.moves!==f.moves){entry={moves:f.moves,index:new SpatialIndex(f.moves)};motionIndexes.set(f,entry);}
  return entry.index.query(x0,x1,y0,y1);
}
export type Camera = { x: number; y: number; s: number };
export function paint(
  ctx: C,
  W: number,
  H: number,
  cam: Camera,
  f: Factory,
  t: number,
  hover: Cell | undefined,
  gap: boolean,
  showLabels: boolean,
  quality:Graphics='auto',
) {
  c = ctx;
  c.lineJoin = 'round';
  c.lineCap = 'round';
  const { x: cx, y: cy, s } = cam;
  c.fillStyle = '#e7e9e1';
  c.fillRect(0, 0, W, H);
  c.save();
  c.translate(cx, cy);
  c.scale(s / 100, s / 100);
  const x0 = Math.floor(-cx / s) - 1,
    x1 = x0 + Math.ceil(W / s) + 3,
    y0 = Math.floor(-cy / s) - 1,
    y1 = y0 + Math.ceil(H / s) + 3;
  const stride = s < 20 ? 5 * Math.ceil(8 / s) : 1;
  if(stride===1){
    // Retain the same deterministic floor texture, but use direct rectangular
    // fills and batch the decorative dots/crosses rather than stroking each tile.
    const detailed=s>42;
    const crosses:number[]=[];
    const dots:number[]=[];
    for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){
      const h=Math.abs(Math.sin(39*x+97*y)*75237)%1,a=100*x-50,b=100*y-50;
      if(h<.24){c.fillStyle='#ffffff25';c.fillRect(a,b,100,100);}
      else if(h>.84){c.fillStyle='#57665706';c.fillRect(a,b,100,100);}
      if(detailed){
        crosses.push(a,b);
        if(h>.925)for(let j=0;j<3;j++)dots.push(a+18+j*10,b+28-6*(j%2));
      }
    }
    c.beginPath();
    for(let x=x0;x<=x1;x++){c.moveTo(x*100-50,y0*100-50);c.lineTo(x*100-50,y1*100+50);}
    for(let y=y0;y<=y1;y++){c.moveTo(x0*100-50,y*100-50);c.lineTo(x1*100+50,y*100-50);}
    c.strokeStyle='#cbd0c8';c.lineWidth=1.2;c.stroke();
    if(detailed){
      c.beginPath();
      for(let i=0;i<crosses.length;i+=2){const a=crosses[i],b=crosses[i+1];c.moveTo(a-4,b);c.lineTo(a+4,b);c.moveTo(a,b-4);c.lineTo(a,b+4);}
      c.strokeStyle='#aab5ac';c.lineWidth=1.8;c.stroke();
      c.beginPath();
      for(let i=0;i<dots.length;i+=2)c.roundRect(dots[i],dots[i+1],4,4,2);
      c.fillStyle='#c1c9be';c.fill();
    }
  }else{
    c.beginPath();
    for(let x=Math.floor(x0/stride)*stride;x<=x1;x+=stride){c.moveTo(x*100-50,y0*100-50);c.lineTo(x*100-50,y1*100+50);}
    for(let y=Math.floor(y0/stride)*stride;y<=y1;y+=stride){c.moveTo(x0*100-50,y*100-50);c.lineTo(x1*100+50,y*100-50);}
    c.strokeStyle='#cbd0c8';c.lineWidth=5;c.stroke();
  }
  // Restricted Logistics Lab sites: tint outside the boundary and
  // protected surface strips. Underground cargo still passes beneath them.
  const site=f.mission.logistics;
  if(site?.bounds){
    const [a,b,d,e]=site.bounds,fill=(x:number,y:number,w:number,h:number)=>{if(w>0&&h>0)c.fillRect(x*100-50,y*100-50,w*100,h*100);};
    c.fillStyle='#74827d44';fill(x0,y0,Math.max(0,a-x0),y1-y0+1);fill(d+1,y0,Math.max(0,x1-d),y1-y0+1);
    fill(Math.max(a,x0),y0,Math.max(0,Math.min(d,x1)-Math.max(a,x0)+1),Math.max(0,b-y0));
    fill(Math.max(a,x0),e+1,Math.max(0,Math.min(d,x1)-Math.max(a,x0)+1),Math.max(0,y1-e));
    c.strokeStyle='#6e8580';c.lineWidth=4;c.strokeRect(a*100-50,b*100-50,(d-a+1)*100,(e-b+1)*100);
    for(const [x,y,z,w] of site.walls??[]){
      c.fillStyle='#c2a27d';fill(x,y,z-x+1,w-y+1);
      c.save();c.beginPath();c.rect(x*100-50,y*100-50,(z-x+1)*100,(w-y+1)*100);c.clip();
      c.strokeStyle='#92795e';c.lineWidth=5;
      for(let k=x-w;k<=z-y+1;k++)for(let j=y;j<=w;j++)path([(k+j)*100-50,j*100-50,(k+j+1)*100-50,(j+1)*100-50],'#92795e',4);
      c.restore();c.strokeStyle='#84684c';c.lineWidth=4;c.strokeRect(x*100-50,y*100-50,(z-x+1)*100,(w-y+1)*100);
    }
  }
  // Faded paint on the workshop floor
  for (let x of [-7, 6])
    for (let y of [-3, 3]) {
      c.save();
      c.translate(x * 100, y * 100);
      for (let j = 0; j < 5; j++)
        path([j * 18, 0, j * 18 + 12, -20, j * 18 + 20, -20, j * 18 + 8, 0], '#c5cabb');
      c.restore();
    }
  if (!f.batch)
    for (let x of [430, 570])
      for (let y of [-70, 70]) {
        const i = x === 430 ? 1 : -1,
          j = y > 0 ? -1 : 1;
        path([x + i * 23, y, x, y, x, y + j * 23], '#a5aca1', 5);
      }
  if (gap) {
    rect(153, -46, 94, 92, 9, '#ffb87966');
    c.setLineDash([9, 7]);
    rect(153, -46, 94, 92, 9, 'transparent', 3.5, '#ee6b26');
    c.setLineDash([]);
    path([186, 0, 214, 0], '#e9722d', 5);
    path([200, -14, 200, 14], '#e9722d', 5);
  }
  const here = (n: Cell, fn: () => void) => {
    c.save();
    c.translate(n.x * 100, n.y * 100);
    fn();
    c.restore();
  };
  const nodes=visibleNodes(f,x0,x1,y0,y1);
  function marker(n: Cell) {
    if (n.id !== 'hub' || n.lane === undefined) return;
    here(n, () => {
      c.scale(100 / s, 100 / s);
      const width = n.lane! >= 9 ? 30 : 24;
      rect(-width / 2, -9, width, 18, 4, ink, 2, '#ffc63d');
      label('D' + (n.lane! + 1), 0, 0, 12, white, width - 3, 'Mono');
    });
  }
  if (s < 14 || (quality==='economy'&&s<26) || (quality==='auto'&&s<24&&nodes.length>600)) {
    for (const n of nodes) {
      c.fillStyle = n.err
        ? '#be4927'
        : n.id === 'belt'
          ? '#798385'
          : n.id === 'feed'
            ? '#297eb4'
            : n.id === 'src'
              ? '#158068'
              : n.id === 'hub'
                ? '#d68215'
                : '#38414b';
      c.fillRect(n.x * 100 - 48, n.y * 100 - 48, 96, 96);
    }
    const shown: Cell[] = [];
    for (const n of nodes
      .filter((n) => n.id === 'hub' && n.lane !== undefined)
      .sort((a, b) => a.lane! - b.lane!))
      if (shown.every((other) => Math.abs(other.x - n.x) * s >= 32 || Math.abs(other.y - n.y) * s >= 21)) {
        marker(n);
        shown.push(n);
      }
    c.restore();
    return;
  }
  const raster=s<=100&&quality!=='full'&&!vectorFallback;
  const frame=Math.floor(((t*6.25)%1)*8);
  for (const n of nodes) if (n.id === 'belt') here(n, () => {
    if(raster)sprite('belt/'+n.dir+'/'+(n.mode??0)+'/'+n.inlets.join(',')+'/'+frame,()=>belt(n,n.inlets,frame/8));
    else belt(n,n.inlets,(t*6.25)%1);
  });
  for (const m of visibleMoves(f,x0-1,x1+1,y0-1,y1+1))
      chip(m.v, (m.x + dx[m.d] * t) * 100, (m.y + dy[m.d] * t) * 100, s / 100,raster);
  for (const n of nodes) if (n.id === 'belt') {const held=n.out.get(n.dir);if(held)chip(held,n.x*100,n.y*100,s/100,raster);}
  for (const n of nodes)
    if (n.id !== 'belt')
      here(n, () => {
        const hot = n.tick !== undefined && f.time - n.tick < 1;
        const displayResource=n.id==='feed'?stationSymbol(f.mission.task,n):n.res;
        if(raster)sprite(JSON.stringify([n.id,n.dir,displayResource,n.lane,n.mode,n.flip,hot,!!n.err,n.id==='distributor'?n.activeExits:undefined]),()=>block(n,hot,!!n.err,displayResource));
        else block(n,hot,!!n.err,displayResource);
        if (s > 35 && showLabels && !f.at(n.x, n.y + 1) && n.dir !== 1) {
          const name = n.id === 'feed' ? 'INPUT ' + displayResource : catalog[n.id][0].toUpperCase();
          label(name, 0, n.id === 'hub' ? 75 : 69, Math.min(21, 1350 / s), '#52605f', 116, 'Mono');
        }
        if (n.err || (hot && n.id === 'hub')) {
          rect(21, -63, 36, 36, 18, n.err ? '#cf4727' : '#177859', 3);
          label(n.err ? '!' : '✓', 39, -43, 26, white);
        }
      });
  if (s < 30) for (const n of nodes) marker(n);
  if (s >= 46)
    for (const n of nodes)
      if (n.id !== 'cross' && f.arity(n) === 2) {
        const ports = n.inlets;
        if (ports.length !== 2) continue;
        here(n, () =>
          ports.forEach((side, i) => {
            const x = dx[side] * 46,
              y = dy[side] * 46;
            rect(x - 12, y - 12, 24, 24, 6, i ? '#6c4a99' : '#175e80', 2, white);
            label(i ? 'B' : 'A', x, y + 1, 19, white, 20, 'Mono');
          }),
        );
      }
  if (hover) {
    const n = hover;
    here(n, () => {
      const del = n.id === 'erase';
      rect(-48, -48, 96, 96, 6, del ? '#f450382a' : '#ffffff42', 3, del ? '#da4531' : '#ed742b');
      if (catalog[n.id] && !f.at(n.x, n.y)) {
        c.globalAlpha = 0.6;
        if (n.id === 'belt') belt(n, [], 0);
        else block(n,false,false,n.id==='feed'?stationSymbol(f.mission.task,n):n.res);
      }
    });
  }
  c.restore();
}

// Draw a changed belt from the prospective floor, not the pre-edit Factory.
// Repaint the full tile so turning a corner cannot leave an obsolete arm.
export function drawBeltPreview(ctx:C,cam:Camera,n:Cell,ports:number[],blocked:boolean,changed:boolean){
  c=ctx;const {s}=cam;
  c.save();
  c.translate(cam.x+n.x*s,cam.y+n.y*s);
  c.scale(s/100,s/100);
  c.fillStyle='#e7e9e1';c.fillRect(-49,-49,98,98);
  if(s>=14)belt(n,ports,0);
  else{c.fillStyle='#798385';c.fillRect(-40,-40,80,80);}
  const color=blocked?'#ba3d2c':'#16836c';
  c.strokeStyle=color;c.lineWidth=Math.max(2,180/s);
  if(changed||blocked)c.strokeRect(-47,-47,94,94);
  if(blocked){
    rect(17,-48,32,32,8,color,2,white);label('!',33,-32,23,white);
  }
  c.restore();
}
