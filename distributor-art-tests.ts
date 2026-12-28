import assert from 'node:assert/strict';
import {clearArtCaches,icon,paint} from './src/art';
import {Factory,sandbox,dx,dy,type Cell} from './src/game';

type Matrix=[number,number,number,number,number,number];
type Mark={text:string,x:number,y:number,rotation:number};
const digits='#405b9f';
type RecordingCanvas={width:number;height:number;marks:Mark[];getContext:()=> CanvasRenderingContext2D;toDataURL:()=>string};
// A recording 2D context checks actual fillText positions in both the
// vector and cached-sprite rendering paths, without a browser dependency.
function recordingCanvas():RecordingCanvas{
 const canvas:RecordingCanvas={width:400,height:400,marks:[],getContext:()=>ctx,toDataURL:()=>''};
 let matrix:Matrix=[1,0,0,1,0,0];
 let fill:unknown;
 const stack:{matrix:Matrix,fill:unknown}[]=[];
 const apply=([a,b,c,d,e,f]:Matrix)=>{
  const [A,B,C,D,E,F]=matrix;
  matrix=[A*a+C*b,B*a+D*b,A*c+C*d,B*c+D*d,A*e+C*f+E,B*e+D*f+F];
 };
 const mark=(text:string,x:number,y:number)=>{
  const [a,b,c,d,e,f]=matrix;
  canvas.marks.push({text,x:a*x+c*y+e,y:b*x+d*y+f,rotation:Math.atan2(b,a)});
 };
 const context={
  save(){stack.push({matrix:[...matrix],fill});},
  restore(){const item=stack.pop()!;matrix=item.matrix;fill=item.fill;},
  translate(x:number,y:number){apply([1,0,0,1,x,y]);},
  scale(x:number,y:number){apply([x,0,0,y,0,0]);},
  rotate(t:number){apply([Math.cos(t),Math.sin(t),-Math.sin(t),Math.cos(t),0,0]);},
  get fillStyle(){return fill;},
  set fillStyle(v){fill=v;},
  fillText(t:string,x:number,y:number){if(fill===digits&&/^\d+$/.test(t)||fill==='#fffcf0'&&t==='P')mark(t,x,y);},
  drawImage(src:RecordingCanvas,x:number,y:number,w:number,h:number){
   src.marks.forEach(m=>mark(m.text,x+m.x*w/src.width,y+m.y*h/src.height));
  },
 };
 const ctx=new Proxy(context,{get(t,k){return k in t?Reflect.get(t,k):()=>{};}}) as unknown as CanvasRenderingContext2D;
 return canvas;
}
const tile=(id:string,x:number,y:number,dir:number,mode?:number):Cell=>({id,x,y,dir,mode});
const setup=(dir:number,mask:number)=>{
 const all=[dir,(dir+1)%4,(dir+3)%4],active=all.filter((_,i)=>mask&(1<<i));
 const cells=[tile('distributor',0,0,dir),...active.map(d=>tile('belt',dx[d],dy[d],d))];
 return {active,cells};
};
export function runDistributorArtTests(){
 const original=Object.getOwnPropertyDescriptor(globalThis,'document');
 const created:RecordingCanvas[]=[];
 Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement:(id:string)=>{
  assert.equal(id,'canvas');const c=recordingCanvas();created.push(c);return c;
 }}});
 try{
  clearArtCaches();
  icon('distributor');assert.deepEqual(created.at(-1)!.marks,[],'Unplaced icon must not imply a connection order');
  for(const quality of ['full','auto'] as const){
   // Test all 32 topologies in a non-monotone mask sequence; identical
   // machine art except for active outlets must never reuse the wrong sprite.
   for(let dir=0;dir<4;dir++)for(const mask of [7,2,6,0,4,1,5,3,7,6]){
    const {cells,active}=setup(dir,mask);
    const f=new Factory(cells,sandbox,()=>{});
    assert.deepEqual(f.at(0,0)!.activeExits,active);
    const canvas=recordingCanvas();
    paint(canvas.getContext(),400,400,{x:200,y:200,s:100},f,0,undefined,false,false,quality);
    assert.deepEqual(canvas.marks.map(m=>m.text),active.map((_,i)=>String(i+1)));
    canvas.marks.forEach((m,i)=>{
     const d=active[i];
     assert(Math.abs(m.x-(200+dx[d]*19))<0.01,'Wrong horizontal position');
     assert(Math.abs(m.y-(193.5+dy[d]*14.5))<0.01,'Wrong vertical position');
    });
   }
   for(const invalid of [tile('src',0,-1,0),tile('belt',0,-1,1,1),tile('belt',0,-1,0,1)]){
    // A neighbouring tile is not an outlet unless it accepts this machine.
    const {cells}=setup(0,2);const f=new Factory([...cells,...[invalid].map(c=>({...c,...(c.id==='src'?{res:'1'}:{})}))],sandbox,()=>{});
    assert.deepEqual(f.at(0,0)!.activeExits,[1]);
    const canvas=recordingCanvas();paint(canvas.getContext(),400,400,{x:200,y:200,s:100},f,0,undefined,false,false,quality);
    assert.deepEqual(canvas.marks.map(m=>m.text),['1']);
   }
  }
  for(let dir=0;dir<4;dir++){
   icon('merger','2',dir);assert.deepEqual(created.at(-1)!.marks,[]);
   icon('priorityMerger','2',dir);
   const p=created.at(-1)!.marks;
   assert.equal(p.length,1);assert.equal(p[0].text,'P');
   assert(Math.abs(p[0].rotation)<0.001,'P must be upright in toolbar');
   assert(Math.abs(p[0].x-(60-7*dx[dir]))<0.01);
   assert(Math.abs(p[0].y-(53.5-7*dy[dir]))<0.01);
   for(const quality of ['full','auto','economy'] as const){
    const c=recordingCanvas();
    const f=new Factory([tile('merger',-1,0,dir),tile('priorityMerger',1,0,dir)],sandbox,()=>{});
    paint(c.getContext(),400,400,{x:200,y:200,s:100},f,0,undefined,false,false,quality);
    assert.deepEqual(c.marks.map(m=>m.text),['P'],'Only the Priority merger has the badge');
    assert(Math.abs(c.marks[0].rotation)<0.001);
    assert(Math.abs(c.marks[0].x-(300-7*dx[dir]))<0.01);
    assert(Math.abs(c.marks[0].y-(193.5-7*dy[dir]))<0.01);
   }
  }
  console.log('Priority merger: distinct P badge, rotations, toolbar and all map graphics modes passed.');
  console.log('Distributor pictograms: all rotations and connected outlet subsets, removal/reconnection, invalid neighbours and cached/vector rendering passed.');
 }finally{clearArtCaches();if(original)Object.defineProperty(globalThis,'document',original);else delete (globalThis as any).document;}
}
if(process.argv.includes('--distributor-art'))runDistributorArtTests();
