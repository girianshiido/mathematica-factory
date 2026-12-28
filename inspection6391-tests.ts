import assert from 'node:assert/strict';
import {Factory,sandbox,type Cell,type Mission} from './src/game';
import {inputMission,type Task} from './src/inputs';
import {machineReading} from './src/machine-reading';
import {num,str,type V} from './src/math';
const label=(v:V|undefined)=>v?str(v):undefined;
export const testerFloor6391:Cell[]=[
 {id:'feed',dir:1,x:0,y:-1,lane:0,res:'n'},
 {id:'feed',dir:3,x:0,y:1,lane:1,res:'m'},
 {id:'test',dir:0,x:0,y:0},
 {id:'hub',dir:0,x:1,y:0,lane:0},
];
const task:Task={name:'Inspector test',goal:'Equality',par:1,hint:'',pair:true,outputs:['Result'],evaluate:(a,b)=>[Number(a===b)]};
const testMission=inputMission(task);
const read=(f:Factory)=>machineReading(f.at(0,0)!,f.at(0,0)!.inlets);
function tickFixture(id:string,mode=0,dual=false,unary=false,processing?:1|2){
 const cells:Cell[]=[
   ...(unary?[]:[{id:'src',res:'1',dir:1,x:0,y:-1}]),
   {id:'src',res:'1',dir:0,x:-1,y:0},
   {id,mode,dir:0,x:0,y:0},
   {id:'hub',dir:0,x:1,y:0,lane:0},
   ...(dual?[{id:'hub',dir:1,x:0,y:1,lane:0}]:[]),
 ];
 const f=new Factory(cells,{...sandbox,processing},()=>{},100);
 f.step();const n=f.at(0,0)!;
 const next=(a:number,b?:number)=>{
   // Inject the exact next queued arguments at the machine boundary.
   n.input.clear();n.inlets.forEach((d,i)=>n.input.set(d,num(i?b!:a)));
   f.step();return read(f);
 };
 return {f,n,next};
}
export function runInspection6391Tests(){
 const rows:[number,number][]=[[1,1],[1,0],[0,0],[2,1],[3,3],[0,1]];
 const live=new Factory(testerFloor6391,testMission,()=>{},1,1,rows);
 const headless=new Factory(testerFloor6391,testMission,()=>{},1,1,rows,true);
 live.step();headless.step();
 const initial=read(live);
 assert.deepEqual(initial.inputs.map(label),[undefined,undefined]);assert.deepEqual(initial.waiting.map(label),['1','1']);assert.equal(initial.result,undefined);
 live.step();headless.step();
 const mismatch=read(live);
 assert.deepEqual(mismatch.inputs.map(label),['1','1']);
 assert.deepEqual(mismatch.waiting.map(label),['1','0']);
 assert.equal(label(mismatch.result),'1','The screenshot shows next A=1,B=0 beside previous result 1');
 live.step();headless.step();
 const second=read(live);assert.deepEqual(second.inputs.map(label),['1','0']);assert.equal(label(second.result),'0');
 for(let i=0;i<20&&!live.batch!.complete;i++){live.step();headless.step();}
 assert(live.batch!.complete&&headless.batch!.complete&&!live.batch!.failure&&!headless.batch!.failure);
 assert.deepEqual(live.batch!.rows.map(r=>r.actual),headless.batch!.rows.map(r=>r.actual));
 assert.equal(headless.at(0,0)!.calculation,undefined);
 const divide=tickFixture('quo');
 assert.equal(label(divide.next(8,2).result),'4');
 const zero=divide.next(7,0);assert.equal(zero.result,undefined);assert.deepEqual(zero.inputs.map(label),['7','0']);assert.match(zero.error!,/zero/);
 assert.equal(label(divide.n.last),'4','Transport history is not changed by inspection');
 assert.equal(label(divide.next(9,3).result),'3');
 const filter=tickFixture('filter',0,false,true);
 assert.equal(label(filter.next(2).result),'2');
 const rejected=filter.next(0);assert.equal(rejected.result,undefined);assert.match(rejected.note!,/Discarded/);
 const dual=tickFixture('dual',0,true);
 const pair=dual.next(8,3);assert.deepEqual([...pair.outputs!.values()].map(label),['2','2']);
 assert.equal(dual.next(7,0).outputs,undefined);
 const pipeline=tickFixture('pipeline',3,false,false,2);
 const first=pipeline.next(8,2);assert.equal(label(first.result),'4');assert.equal(pipeline.n.last,undefined,'Still machining; result is labelled calculated, not released');
 const next=pipeline.next(9,3);assert.equal(label(next.result),'3');assert.deepEqual(next.inputs.map(label),['9','3']);
 const muxFloor:Cell[]=[
   {id:'src',res:'1',dir:1,x:0,y:-1},{id:'src',res:'2',dir:0,x:-1,y:0},
   {id:'src',res:'1',dir:3,x:0,y:1},{id:'multiplexer',dir:0,x:0,y:0},
   {id:'hub',dir:0,x:1,y:0,lane:0},
 ];
 const mux=new Factory(muxFloor,sandbox,()=>{},100);
 mux.step();mux.step();
 const node=mux.at(0,0)!;
 const picked=machineReading(node,[3,2,1]);
 assert.deepEqual(picked.inputs.map(label),['1',undefined,'1']);assert.deepEqual(picked.waiting.map(label),[undefined,'2',undefined]);assert.equal(label(picked.result),'1');
 node.input.set(1,num(3));mux.step();
 const bad=machineReading(node,[3,2,1]);assert.deepEqual(bad.inputs.map(label),[undefined,undefined,'3']);assert.equal(bad.result,undefined);assert(bad.error);
 console.log('Inspector: exact paired inputs, waiting inputs, failed division, filter discard, dual and pipeline snapshots; headless acceptance unchanged.');
}
