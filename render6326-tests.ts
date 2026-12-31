import assert from 'node:assert/strict';
import {Factory,sandbox,type Cell} from './src/game';
import {paint,icon,clearArtCaches,vectorArtActive} from './src/art';
import {startFrameLoop} from './src/frame-loop';
import {num,str} from './src/math';
import {cloneCells} from './src/plans';
import {layoutDelta,replayLayout} from './src/history';

type MockCanvas={width:number;height:number;getContext:()=>CanvasRenderingContext2D|null;toDataURL:()=>string;words:string[];belts:number;clear:()=>void};
function recordingCanvas(fail=false):MockCanvas{
  const c:MockCanvas={width:400,height:400,words:[],belts:0,getContext:()=>fail?null:context,toDataURL:()=>'data:image/png;base64,test',clear:()=>{c.words=[];c.belts=0;}};
  let style:unknown;
  const context=new Proxy({
    fillText(t:string){c.words.push(t);},
    set fillStyle(v:unknown){style=v;},
    get fillStyle(){return style;},
    fill(){if(style==='#f8bc47')c.belts++;},
    drawImage(src:MockCanvas){assert(src.width>0&&src.height>0,'never draw a released backing store');c.words.push(...src.words);c.belts+=src.belts;}
  },{get(t,k){return k in t?Reflect.get(t,k):()=>{}}}) as unknown as CanvasRenderingContext2D;
  return c;
}
export function runRender6326Tests(){
  const original=Object.getOwnPropertyDescriptor(globalThis,'document');
  const canvases:MockCanvas[]=[];let fail=false;
  Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement:(id:string)=>{
    assert.equal(id,'canvas');const c=recordingCanvas(fail);canvases.push(c);return c;
  }}});
  try{
    clearArtCaches();
    const cell=(id:string,x:number,y:number,res?:string):Cell=>({id,x,y,dir:0,res});
    let cells=[cell('src',0,0,'2'),cell('belt',1,0),cell('hub',2,0),cell('src',0,2,'3'),cell('belt',1,2),cell('hub',2,2)];
    let shipments:string[]=[];
    const create=()=>new Factory(cells,sandbox,(_ok,v)=>shipments.push(str(v[0])),1);
    let factory=create();
    const screen=recordingCanvas(),ctx=screen.getContext()!;
    const draw=(phase=0)=>{screen.clear();paint(ctx,700,400,{x:150,y:100,s:70},factory,phase,undefined,false,false,'auto');};
    for(let i=0;i<8;i++)factory.step();
    draw();assert(canvases.length>0&&screen.belts>0);
    assert(!vectorArtActive());
    // Simulate the failure of additional off-screen canvas allocations
    // after a game has accumulated a live sprite cache. The older code's
    // non-null assertion throws here, ending the animation loop.
    fail=true;
    const before=cloneCells(cells);cells=cells.filter(c=>!(c.x===1&&c.y===0));
    const delta=layoutDelta(before,cells)!;
    factory=create();shipments=[];
    for(let i=0;i<8;i++)factory.step();
    // A different animation frame needs a new belt sprite.
    draw(.075);
    assert(vectorArtActive(),'failed sprite allocation must switch to vectors');
    assert(canvases.every(c=>c.width===0&&c.height===0),'all detached caches are explicitly released');
    assert(!factory.at(1,0),'removed belt is absent from simulation');
    assert.equal(screen.belts,4,'only the surviving belt is painted');
    assert(screen.words.includes('3'),'live cargo remains visible');
    assert(shipments.length>0&&shipments.every(n=>n==='3'),'other line continues delivering');
    const allocated=canvases.length;
    draw(.2);draw(.3);
    assert.equal(canvases.length,allocated,'vector fallback must not allocate every frame');
    // UI icons are optional, too; failed allocation leaves no stale context.
    assert.equal(icon('belt'),'');
    assert(canvases.every(c=>c.width===0&&c.height===0));
    draw(.4);assert.equal(screen.belts,4);
    // Delete, undo and redo must reproduce both map and simulation.
    const undone=replayLayout(cells,delta);cells=undone.cells;factory=create();
    assert(factory.at(1,0));draw();assert.equal(screen.belts,8);
    cells=replayLayout(cells,undone.inverse).cells;factory=create();
    draw();assert.equal(screen.belts,4);
    // Even an unexpected one-off exception outside sprite handling cannot
    // kill the frame loop: the next frame is already scheduled.
    const pending:((t:number)=>void)[]=[],errors:unknown[]=[];let frames=0;
    startFrameLoop(cb=>pending.push(cb),()=>{frames++;if(frames===1)throw Error('injected render failure');factory.step();draw();},error=>errors.push(error));
    for(let i=0;i<5;i++){assert.equal(pending.length,1);pending.shift()!(i*16);}
    assert.equal(frames,5);assert.equal(errors.length,1);assert.equal(factory.time,4);assert.equal(pending.length,1);
    assert.equal(screen.belts,4);
    console.log('Render recovery: injected null Canvas, explicit backing-store release, deleted belts, live downstream cargo, undo/redo and continued frames passed.');
  }finally{clearArtCaches();if(original)Object.defineProperty(globalThis,'document',original);else delete (globalThis as any).document;}
}
