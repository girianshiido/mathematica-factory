import assert from 'node:assert/strict';
import {SpatialIndex} from './src/spatial';
import {Factory,sandbox,type Cell} from './src/game';
import {eq,num} from './src/math';
export function runPerformanceTests(){
  const nodes=Array.from({length:2200},(_,i)=>({x:(i%133)-80,y:Math.floor(i/133)*9-70,i}));
  const index=new SpatialIndex(nodes);
  for(const [x0,x1,y0,y1] of [[-80,-50,-70,-30],[-16,16,-16,16],[100,200,100,200],[-1e9,1e9,-1e9,1e9],[-64,-64,-70,-70]]){
    assert.deepEqual(index.query(x0,x1,y0,y1).map(n=>n.i).sort((a,b)=>a-b),nodes.filter(n=>n.x>=x0&&n.x<=x1&&n.y>=y0&&n.y<=y1).map(n=>n.i));
  }
  const cells:Cell[]=[];
  for(let y=0;y<40;y++)for(let x=0;x<160;x++)cells.push({x,y:y*2,id:x===0?'src':x%16===8?'sq':'belt',dir:0,...(x===0?{res:'1'}:{})});
  cells.push({x:160,y:0,id:'hub',dir:0});
  let delivered=0;
  const f=new Factory(cells,sandbox,(ok,items)=>{assert(ok&&eq(items[0],num(1)));delivered++;});
  for(let i=0;i<200;i++)f.step();
  assert.equal(delivered,14); // 160 transport ticks, then one shipment every three ticks
  assert.equal(f.nodes.size,6401);
  assert.equal(f.at(7,0)?.last?.k,'n');
  console.log('Spatial queries and 440-machine 6,401-tile transport simulation passed.');
}

import {FloorPreview,viewportTiles} from './src/spatial';
import {layoutDelta,replayLayout} from './src/history';
import {cloneCells} from './src/plans';
import {paint,clearArtCaches} from './src/art';
import {make,q} from './src/math';
export function runLargeFloorUiTests(){
  const floor:Cell[]=Array.from({length:7000},(_,i)=>({id:'belt',dir:0,x:i%100-50,y:Math.floor(i/100)-35}));
  const index=new FloorPreview(floor);
  for(const cam of [{x:400,y:400,s:80},{x:-173,y:518,s:32},{x:419.5,y:302.25,s:13.7}]){
    const W=375,H=667,bounds=viewportTiles(cam,W,H);
    for(const [ox,oy] of [[0,0],[25,-9],[-75,70]]){
      const expected=floor.filter(t=>{
        const left=cam.x+(t.x+ox-.5)*cam.s,top=cam.y+(t.y+oy-.5)*cam.s;
        return left<=W&&top<=H&&left+cam.s>=0&&top+cam.s>=0;
      });
      const tiles=index.visible(bounds,ox,oy);
      assert.deepEqual(tiles.map(t=>t.x+','+t.y).sort(),expected.map(t=>t.x+','+t.y).sort());
    }
  }
  assert(index.occupied.has('-50,-35'));
  assert(!index.occupied.has('500,500'));
  let current=cloneCells(floor);
  const undo:NonNullable<ReturnType<typeof layoutDelta>>[]=[],redo:typeof undo=[];
  for(let i=0;i<60;i++){
    const before=cloneCells(current),j=100+i*100;
    current[j].dir=1;
    const delta=layoutDelta(before,current)!;
    assert.equal(delta.insert.length,1);
    undo.push(delta);
  }
  const edited=cloneCells(current);
  assert.equal(undo.reduce((sum,d)=>sum+d.insert.length,0),60);
  while(undo.length){const r=replayLayout(current,undo.pop()!);current=r.cells;redo.push(r.inverse);}
  assert.deepEqual(current,floor);
  while(redo.length){const r=replayLayout(current,redo.pop()!);current=r.cells;undo.push(r.inverse);}
  assert.deepEqual(current,edited);
  assert.equal(layoutDelta(current,cloneCells(current)),undefined);
  // Whole-floor, sparse deletions, additions, moved cells, program changes
  // and reordered lists are all replayed with the original traversal order.
  const program:Cell={id:'program',x:1,y:1,dir:0,program:['sq','cube'],flip:false,mode:0};
  const base=[...floor.slice(0,20),program];
  for(const next of [[],[...base,{id:'src',x:500,y:-500,dir:3,res:'2'}],base.slice(4,10),[...base].reverse(),base.map(c=>c===program?{...c,x:1000,dir:2,program:['inv']}:c)]){
    const original=cloneCells(base),target=cloneCells(next),delta=layoutDelta(original,target)!;
    const a=replayLayout(target,delta);
    assert.deepEqual(a.cells,base);
    const b=replayLayout(a.cells,a.inverse);
    assert.deepEqual(b.cells,next);
    const historicProgram=delta.insert.find(c=>c.id==='program');
    if(historicProgram){a.cells.find(c=>c.id==='program')!.program!.push('sqrt');assert.deepEqual(historicProgram.program,['sq','cube']);}
  }
  console.log('7,000-tile previews: exact clipping at three zooms and translated origins; 60 one-tile undo edits retain 60 cells instead of 420,000.');
}
export function runCargoCacheTests(){
  const original=Object.getOwnPropertyDescriptor(globalThis,'document');
  let fills=0,draws=0,allocated=0,strokes=0;
  type Canvas={width:number;height:number;words:string[];getContext:()=>CanvasRenderingContext2D};
  const canvas=():Canvas=>{
    const item:Canvas={width:400,height:400,words:[],getContext:()=>ctx};
    const context={
      fillText(t:string){fills++;item.words.push(t);},
      drawImage(source:Canvas){draws++;item.words.push(...source.words);},
      stroke(){strokes++;},
    };
    const ctx=new Proxy(context,{get(t,k){return k in t?Reflect.get(t,k):()=>{};}}) as unknown as CanvasRenderingContext2D;
    return item;
  };
  Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement:(id:string)=>{assert.equal(id,'canvas');allocated++;return canvas();}}});
  try{
    clearArtCaches();
    const f=new Factory([],sandbox,()=>{});
    const fraction=make('n',q(123456789n,987654323n)),matrix=make('m',q(1,2),q(3),q(-2,3),q(7));
    const repeated=[num(729,125),fraction,matrix];
    f.moves=Array.from({length:300},(_,i)=>({v:repeated[i%3],x:i%15,y:Math.floor(i/15),d:0}));
    // Compare each cached rendering with the full vector mode at exactly
    // the same camera scale, including changes between badges and full values.
    for(const s of [30,100,45,95,30,100]){
      const draw=(quality:'full'|'auto')=>{
        const c=canvas();paint(c.getContext(),1700,2200,{x:100,y:100,s},f,0,undefined,false,false,quality);return c.words;
      };
      assert.deepEqual(draw('auto'),draw('full'));
    }
    const c=canvas();
    fills=draws=strokes=0;
    paint(c.getContext(),1700,2200,{x:100,y:100,s:100},f,0,undefined,false,false,'auto');
    assert.equal(fills,0,'Warm cargo labels should not be painted again');
    assert.equal(draws,300);
    assert(strokes<20,'Grid lines and cross marks use batched strokes');
    assert(c.words.includes('729/125'));
    assert(c.words.includes('123456789')&&c.words.includes('987654323'));
    const a=allocated;
    f.moves=Array.from({length:100},(_,i)=>({v:num(10000+i),x:i%10,y:Math.floor(i/10),d:0}));
    paint(c.getContext(),1700,2200,{x:100,y:100,s:100},f,0,undefined,false,false,'auto');
    assert.equal(allocated,a,'One-off cargo should not allocate canvases');
    clearArtCaches();
    f.moves=[{v:num(729,125),x:0,y:0,d:0},{v:num(729,125),x:1,y:0,d:0}];
    paint(c.getContext(),500,500,{x:100,y:100,s:100},f,0,undefined,false,false,'auto');
    assert.equal(allocated,a+1,'Font/art cache invalidation regenerates sprites');
    console.log('Cargo cache: 300 repeated pallets per frame without repeated text drawing; exact mixed scalar/fraction/matrix labels across six zoom changes; unique cargo bypasses cache.');
  }finally{
    clearArtCaches();
    if(original)Object.defineProperty(globalThis,'document',original);else delete (globalThis as any).document;
  }
}
