import assert from 'node:assert/strict';
import {Factory,levels,type Cell} from './src/game';
import {activeMission} from './src/campaign5';
import {Certification} from './src/certification';
import {Batch} from './src/inputs';
import {num} from './src/math';
const index=levels.findIndex(m=>m.name==='Intersection');
export const intersection639=activeMission(index,levels[index]);
export const intersectionIndex639=index;
export const intersectionRows639:[number,number][]=[[0,0],[7,7],[5,2],[4,6],[1,7],[3,2],[2,4],[5,3],[1,2],[6,5]];
export function intersectionFloor639(correct=false){
 const cells:Cell[]=[];
 const put=(x:number,y:number,id:string,dir=0,more:Partial<Cell>={})=>cells.push({x,y,id,dir,...more});
 const src=(x:number,y:number,dir=0)=>put(x,y,'src',dir,{res:'2'});
 const belt=(x:number,y:number,dir=0)=>put(x,y,'belt',dir);
 const line=(x:number,X:number,y:number)=>{for(let i=x;i<=X;i++)belt(i,y);};
 put(0,1,'feed',0,{lane:0});put(0,5,'feed',0,{lane:1});
 src(2,0,1);src(0,2);src(2,2);src(7,0,1);src(7,2);
 put(1,1,'split');put(2,1,'quo',0,{flip:correct});put(3,1,'split');line(4,6,1);
 put(7,1,'quo',0,{flip:true});belt(8,1,1);put(8,2,'mod');put(9,2,'mul');belt(10,2,1);
 put(1,2,'mod',1);put(3,2,'mod');put(4,2,'mul');belt(5,2,1);
 put(1,3,'mul');line(2,3,3);put(4,3,'cross',3);put(5,3,'add');line(6,8,3);put(9,3,'cross',3);put(10,3,'add');line(11,14,3);put(15,3,'hub',0,{lane:0});
 src(0,4);src(2,4);put(1,4,'mod',3,{flip:correct});put(3,4,'mod',0,{flip:correct});put(4,4,'mul',3);src(5,4,2);
 put(1,5,'split');put(2,5,'quo');src(2,6,3);put(3,5,'split');line(4,6,5);put(7,5,'quo');src(7,6,3);belt(8,5,3);
 src(7,4);put(8,4,'mod',0,{flip:true});put(9,4,'mul',3);belt(10,4,2);belt(10,5,3);put(10,6,'mul',3);src(9,6);src(11,6,2);
 return cells;
}
export function runBatch639Tests(){
 const broken=new Factory(intersectionFloor639(),intersection639,()=>{},3,1,intersectionRows639);
 for(let i=0;i<1000&&!broken.batch!.failure&&!broken.batch!.complete;i++)broken.step();
 const err=broken.batch!.failure;
 console.log('Intersection real floor:',JSON.stringify(err), 'first fault',broken.batch!.firstFault);
 assert(err&&err.reason==='Input rows out of order.'&&err.row===0&&err.actual==='0');
 assert(err.diagnostic?.fault?.reason.includes('zero')&&err.diagnostic.fault.args.includes('0')&&err.diagnostic.related);
 assert(err.diagnostic.rows.some(n=>n>0));
 for(const cadence of [1,3]){
   const t=new Certification(intersectionFloor639(true),intersection639,cadence,42);
   for(let i=0;i<100000&&!t.complete&&!t.issue;i++)t.step();
   assert(t.complete&&!t.issue,JSON.stringify(t.issue));
 }
 const b=new Batch(intersection639.task!,1,[[0,0],[2,2]]);
 b.recordFault({x:0,y:0,id:'quo'},[num(2),num(0)],'Division by zero: divisor B is zero',1);
 assert(!b.failure);assert(!b.diagnose(0).related,'untagged constants must not be presented as proven input-row faults');
 console.log('6.3.19 provenance diagnostics passed');
}
