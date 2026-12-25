import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {type Cell,Factory,catalog,resources,levels,labSlotIndex,labSlotNumber,layout} from './src/game';
import {Batch,congruenceOrders,terminals} from './src/inputs';
import {congruenceTasks,congruenceSlots} from './src/congruence-lab';
import {Certification} from './src/certification';
import {compactGraph} from './compact';
import {type Link} from './wiring';
import {costOf} from './src/plans';
import {orderKey} from './src/contracts';
import {makeBackup,parseBackup} from './src/backups';
import {buy,hintsFor} from './src/hints';
import {num} from './src/math';
type Port={source:Cell;side:number};
export function referenceCongruence(index:number,variant=0){
 const task=congruenceTasks[index];
 return compactGraph(()=>{
  const cells=terminals(task),edges:Link[]=[];
  const feeds=cells.filter(c=>c.id==='feed'),hubs=cells.filter(c=>c.id==='hub');
  const port=(source:Cell,side=0):Port=>({source,side});
  const link=(from:Port,dest:Cell,inlet=2)=>edges.push({...from,dest,top:inlet===3,inlet});
  const newCell=(id:string,res?:string,mode?:number)=>{const c:Cell={id,x:0,y:0,dir:0,...(res?{res}:{}),...(mode!==undefined?{mode}:{})};cells.push(c);return c;};
  const u=(id:string,a:Port,mode?:number)=>{const c=newCell(id,undefined,mode);link(a,c);return port(c);};
  const b=(id:string,a:Port,b:Port,mode?:number)=>{const c=newCell(id,undefined,mode);link(a,c,3);link(b,c);return port(c);};
  const fork=(a:Port,n:number):Port[]=>{
   if(n===1)return [a];
   const c=newCell('split');link(a,c);
   if(n<=3)return [0,2,1].slice(0,n).map(side=>port(c,side));
   return [...fork(port(c),n-2),port(c,2),port(c,1)];
  };
  const n=(v:number):Port=>{
   if(v>=1&&v<=3)return port(newCell('src',String(v)));
   if(v===0)return b('sub',n(1),n(1));
   const f:Record<number,[number,number]>={4:[2,2],6:[2,3],8:[2,4],10:[2,5],12:[3,4],15:[3,5],21:[3,7],24:[2,12],35:[5,7],105:[3,35],1001:[7,143],143:[11,13]};
   if(f[v])return b('mul',n(f[v][0]),n(f[v][1]));
   if(v===5)return b('add',n(2),n(3));
   if(v===7)return b('add',n(6),n(1));
   if(v===11)return b('add',b('mul',n(3),n(3)),n(2));
   if(v===13)return b('add',n(12),n(1));
   if(v%3===0)return b('mul',n(v/3),n(3));
   return b('add',b('mul',n(Math.floor(v/3)),n(3)),n(v%3));
  };
  const check=(a:Port,m:number,r:number)=>r===0?b('compare',b('mod',a,n(m)),n(1),2):b('test',b('mod',a,n(m)),n(r));
  const and=(a:Port,b0:Port)=>b('mul',a,b0);
  const gate=(a:Port,f:Port):Port[]=>{const c=newCell('switch');link(a,c,2);link(f,c,3);return [port(c),port(c,2)];};
  const binGate=(a:Port,m:number,r:number)=>{const [data,test]=fork(a,2);return gate(data,check(test,m,r));};
  const x=port(feeds[0]),y=feeds[1]?port(feeds[1]):undefined;
  const conjunction=(p:Port,checks:[number,number][])=>{
   const args=fork(p,checks.length);
   return checks.map(([m,r],j)=>check(args[j],m,r)).reduce(and);
  };
  let out:Port[];
  switch(index){
   case 0:{
    if(variant===0)out=binGate(x,12,10);
    else {const [data,a]=fork(x,2);out=gate(data,conjunction(a,[[3,1],[4,2]]));}
    break;
   }
   case 1:{
    if(variant===1)out=binGate(x,1001,653);
    else {const [data,p]=fork(x,2);out=gate(data,conjunction(p,[[7,2],[11,4],[13,3]]));}
    break;
   }
   case 2:{const [data,a,c]=fork(x,3);const f=b('test',b('add',check(a,6,1),check(c,8,5)),n(1));out=gate(data,f);break;}
   case 3:{const [data,a]=fork(x,2);out=gate(data,check(b('sub',a,y!),12,0));break;}
   case 4:{
    if(variant===0){
     const [data,a]=fork(x,2),[yes,no]=gate(data,check(a,15,7)),[data2,p,q]=fork(no,3);
     const f=b('compare',b('add',check(p,3,1),check(q,5,2)),n(0),4);
     out=[yes,...gate(data2,f)];
    }else{
     const [data,p,q]=fork(x,3),[a1,a2]=fork(check(p,3,1),2),[b1,b2]=fork(check(q,5,2),2);
     const [both1,both2]=fork(and(a1,b1),2),any=b('compare',b('add',a2,b2),n(1),5);
     const [yes,no]=gate(data,both1),[unused,condition]=gate(any,both2);
     // A true 'any' flag in the intersection is odd. The Even filter
     // consumes it without producing cargo.
     u('filter',unused,2);out=[yes,...gate(no,condition)];
    }
    break;
   }
   case 5:{
    if(variant===0){const [yes,no]=binGate(x,3,1);out=[...binGate(yes,4,2),...binGate(no,4,2)];}
    else {const [data,p,q]=fork(x,3),[a1,a2]=fork(check(p,3,1),2),f=check(q,4,2),[yes,no]=gate(data,a1),[fyes,fno]=gate(f,a2);out=[...gate(yes,fyes),...gate(no,fno)];}
    break;
   }
   case 6:{const [data,a,c]=fork(x,3),[d,e]=fork(y!,2);
    out=gate(data,and(check(b('add',a,d),5,2),check(b('sub',c,e),4,1)));break;
   }
   case 7:{
    if(variant===0)out=[b('mod',b('add',b('mul',x,n(21)),b('mul',y!,n(15))),n(35))];
    else {const [a,c]=fork(x,2);out=[b('add',a,b('mul',n(5),b('mod',b('mul',n(3),b('sub',y!,c)),n(7))))];}
    break;
   }
   case 8:{const [data,p]=fork(x,2);const f=variant===1?conjunction(p,[[3,2],[5,1],[7,4]]):check(p,105,11);out=[u('filter',and(data,f),0)];break;}
   case 9:{const [data,p]=fork(x,2);out=[b('sub',u('filter',and(b('add',data,n(1)),check(p,12,0)),0),n(1))];break;}
   default:throw Error('Missing reference');
  }
  out.forEach((v,i)=>link(v,hubs[i]));
  return {cells,edges};
 });
}

function certify(cells:Cell[],i:number,cadence:number){
 const m=congruenceOrders[i],test=new Certification(cells,m,cadence,173);
 let ticks=0;
 while(!test.complete&&!test.issue&&ticks++<1000000)test.step();
 assert(test.complete,JSON.stringify(test.issue)||'Certification timeout');
 assert.equal(test.accepted,test.suite.total);
 return ticks;
}
export function runCongruenceTests(generate=false){
 const budget:number[]=[];
 for(let i=0;i<congruenceTasks.length;i++){
  const m=congruenceOrders[i],t=m.task!,slot=congruenceSlots[i],index=labSlotIndex(slot);
  assert.equal(levels[index],m);assert.equal(labSlotNumber(index),slot);assert.equal(layout(index).length,t.outputs.length+(t.pair?2:1));
  assert(buy(5,{},orderKey(index),1));assert(hintsFor(m).every(Boolean));
  if(t.dispatch){
   const counts=t.outputs.map(()=>0);
   for(const [x,y] of t.domain!){const d=t.dispatch(x,y);assert(d>=-1&&d<t.outputs.length);if(d>=0)counts[d]++;}
   assert(counts.every(n=>n>1),m.name+' missing class');
   const practice=new Batch(t,1);assert(t.outputs.every((_,j)=>practice.rows.some((_,k)=>practice.active(k,j))));
  }
  let best:Cell[]|undefined;
  for(const variant of ([0,1,4,5,7,8].includes(i)?[0,1]:[0])){
   const cells=referenceCongruence(i,variant);
   if(!cells){console.log('Routing failed',i,variant);continue;}
   try{
    assert(cells.every(c=>catalog[c.id][3]===0&&(c.id!=='src'||resources(0).includes(c.res!))));
    const factory=new Factory(cells,m,()=>{},3,133);
    for(let n=0;n<10000&&!factory.batch!.complete&&!factory.batch!.failure;n++)factory.step();
    assert(factory.batch!.complete,JSON.stringify(factory.batch!.failure)||'Practice stalled');
    if(!best||costOf(cells)<costOf(best)){certify(cells,i,3);best=cells;}
    console.log('Candidate',i,variant,costOf(cells),cells.length);
   }catch(e){if(!generate)throw e;console.log('Candidate failed',i,variant,String(e));}
  }
  assert(best,'No working reference '+m.name);
  const ticks=certify(best,i,1);
  budget.push(costOf(best));if(!generate)assert.equal(costOf(best),m.par,m.name);
  console.log('Certified',m.name,costOf(best),'machines',best.length,'tiles',ticks,'ticks');
  if(generate)writeFileSync('/tmp/mf51-congruence-'+i+'.json',JSON.stringify(best));
 }
 const t=congruenceTasks[0];
 const wrong=new Batch(t,1,[[10,0],[1,0]]);
 assert(!wrong.receive(1,wrong.emit(0,0)));assert.match(wrong.failure!.reason,/Wrong destination/);
 const copy=new Batch(t,1,[[10,0],[10,0]]);
 const first=copy.emit(0,0);assert(copy.receive(0,first));assert(!copy.receive(0,first));
 const sieve=congruenceTasks[9];
 const reject=new Batch(sieve,1,[[1,0],[4,0]]);
 assert(!reject.complete);reject.emit(0,0);assert(!reject.complete);reject.emit(0,1);assert(reject.complete);
 const extra=new Batch(sieve,1,[[1,0]]);assert(!extra.receive(0,extra.emit(0,0)));assert.match(extra.failure!.reason,/discarded/);
 const zero=new Batch(sieve,1,[[0,0],[1,0],[12,0]]);
 assert(zero.receive(0,zero.emit(0,0)));zero.emit(0,1);assert(zero.receive(0,zero.emit(0,2)));assert(zero.complete);
 const bypass=new Batch(sieve,1,[[0,0]]);bypass.emit(0,0);assert(!bypass.receive(0,num(0)));
 const pair=congruenceTasks[3],missing=new Batch(pair,1,[[12,0]]);missing.emit(1,0);assert(!missing.receive(0,missing.emit(0,0)));assert.match(missing.failure!.reason,/both X and Y/);
 const badOrder=new Batch(sieve,1,[[0,0],[12,0]]);badOrder.emit(0,0);assert(!badOrder.receive(0,badOrder.emit(0,1)));
 const i=labSlotIndex(congruenceSlots[9]),cells=layout(i);
 const backup=makeBackup({name:'Congruences',last:1,completed:0,active:i,legacy:0,stars:0},[[orderKey(i),JSON.stringify({cells,count:0,done:false})],['hints',JSON.stringify({[orderKey(i)]:1})]]);
 assert.deepEqual(parseBackup(JSON.stringify(backup)).entries,backup.entries);
 console.log('Congruence pars',JSON.stringify(budget));
 console.log('All 10 congruence circuits and full domains, source provenance, wrong destination, missing inputs, repeats, zero, discard and backup passed.');
 if(generate)writeFileSync('/tmp/mf51-congruence-pars.json',JSON.stringify(budget));
}
if(process.argv.includes('--congruences'))runCongruenceTests(process.argv.includes('--generate51'));
