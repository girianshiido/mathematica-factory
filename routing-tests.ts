import assert from 'node:assert/strict';
import { type Cell, Factory, labSlotIndex, labSlotNumber, levels, industrialStart, industrialEnd, routingStart, layout } from './src/game';
import { type Task, Batch, routingOrders, terminals, inputOrders } from './src/inputs';
import { routingSlots, routingTasks } from './src/routing-lab';
import { labIds } from './src/laboratory';
import { compactGraph } from './compact';
import { type Link } from './wiring';
import { Certification, validationSuite } from './src/certification';
import { costOf } from './src/plans';
import { orderKey } from './src/contracts';
import { technologyAllowed } from './src/research';
import { makeBackup,parseBackup } from './src/backups';
import {num} from './src/math';
type Port={source:Cell;side:number};
export function referenceRouting(index:number){
  const task=routingTasks[index];
  return compactGraph(()=>{
    const cells=terminals(task),edges:Link[]=[];
    const feed=cells.find(c=>c.id==='feed')!,hubs=cells.filter(c=>c.id==='hub');
    const x:Port={source:feed,side:0};
    const link=(from:Port,dest:Cell,inlet=2)=>edges.push({...from,dest,top:inlet===3,inlet});
    const add=(id:string,args:Port[],res?:string)=>{const c:Cell={id,x:0,y:0,dir:0,...(res?{res}:{})};cells.push(c);args.forEach((v,j)=>link(v,c,args.length===1?2:j===0?3:2));return c;};
    const u=(id:string,a:Port):Port=>({source:add(id,[a]),side:0});
    const b=(id:string,a:Port,b:Port):Port=>({source:add(id,[a,b]),side:0});
    const raw=(r:string):Port=>({source:add('src',[],r),side:0});
    const fork=(id:string,a:Port,n=2)=>{const c=add(id,[a]);return [0,2,1].slice(0,n).map(side=>({source:c,side}));};
    const dis=(p:Port,n=2)=>fork('distributor',p,n),split=(p:Port,n=2)=>fork('split',p,n);
    const quad=()=>{const [ac,bd]=dis(x),[a,c]=dis(ac),[b,d]=dis(bd);return [a,b,c,d];};
    let out:Port[];
    switch(index){
      case 0:out=dis(x);break;
      case 1:out=dis(x).map(a=>u('sum',a));break;
      case 2:{const [a,c]=dis(x);out=[b('sub',a,c)];break;}
      case 3:{const [a,c]=dis(x),[a1,a2]=split(a),[c1,c2]=split(c);out=[b('add',a1,c1),b('sub',a2,c2)];break;}
      case 4:{const [a,c,d]=dis(x,3);out=[b('add',b('add',a,b('mul',c,raw('2'))),b('mul',d,raw('3')))];break;}
      case 5:{const [a,c,d,e]=quad();out=[b('sub',b('mul',a,e),b('mul',c,d))];break;}
      case 6:{const [a,c,d,e]=quad(),[r,s,t]=split(raw('2'),3);out=[b('add',b('mul',b('add',b('mul',b('add',b('mul',a,r),c),s),d),t),e)];break;}
      case 7:{const [a,c,d,e]=quad(),[a1,a2]=split(a),[e1,e2]=split(e);out=[b('sub',b('mul',a1,e1),b('mul',c,d)),b('add',a2,e2)];break;}
      default:throw Error('Missing reference');
    }
    out.forEach((p,i)=>link(p,hubs[i]));
    return {cells,edges};
  });
}
export function runRoutingTests(){
  assert.equal(industrialStart,328);assert.equal(industrialEnd,339);assert.equal(routingStart,339);
  assert.equal(orderKey(industrialStart),'contract328');
  assert.equal(orderKey(labSlotIndex(105)),'contract339');
  assert.equal(inputOrders.length,104);assert.equal(labIds.length,114);
  assert(technologyAllowed('distributor',[],'lab'));assert(!technologyAllowed('distributor',[],'standard'));assert(!technologyAllowed('tunnelIn',[],'lab'));
  const r=routingTasks[0];
  const sample=new Batch(r,1,[[5,0],[5,0],[5,0],[5,0]]);
  assert(sample.receive(0,sample.emit(0,0)));assert(sample.receive(1,sample.emit(0,1)));
  assert(sample.receive(0,sample.emit(0,2)));assert(sample.receive(1,sample.emit(0,3)));assert(sample.complete);
  assert(!sample.receive(0,sample.emit(0,3)));
  const dup=new Batch(r,1,[[5,0],[5,0]]);
  const v=dup.emit(0,0);assert(dup.receive(0,v));assert(!dup.receive(1,v),'duplicated equal cargo must fail');
  const pair=new Batch(routingTasks[2],1,[[3,0],[3,0]]);
  assert(!pair.receive(0,pair.trace(num(0),[pair.emit(0,0)])),'one row cannot impersonate a pair');
  const valid=new Batch(routingTasks[2],1,[[3,0],[3,0]]);
  assert(valid.receive(0,valid.trace(num(0),[valid.emit(0,0),valid.emit(0,1)])));assert(valid.complete);
  let histories=0;
  for(let i=0;i<routingOrders.length;i++){
    const slot=routingSlots[i],index=labSlotIndex(slot),m=routingOrders[i],t=m.task!;
    assert.equal(labSlotNumber(index),slot);assert.equal(levels[index],m);assert.equal(layout(index).length,1+t.outputs.length);
    const cells=referenceRouting(i);assert(cells,'No physical reference '+i);
    console.log(slot,m.name,'reference',costOf(cells),'machines',cells.length,'tiles');
    assert.equal(costOf(cells),m.par,'Machine target');
    const factory=new Factory(cells,m,()=>{},3,173);
    for(let n=0;n<2000&&!factory.batch!.complete&&!factory.batch!.failure;n++)factory.step();
    assert(factory.batch!.complete,JSON.stringify(factory.batch!.failure)||'Practice stalled');
    for(const cadence of [1,3]){
      const cert=new Certification(cells,m,cadence,19);
      for(let n=0;n<2000000&&!cert.complete&&!cert.issue;n++)cert.step();
      assert(cert.complete,JSON.stringify(cert.issue)||'Certification timeout');
      histories+=cert.suite.scenarios.length;
    }
  }
  const m=routingOrders[0],cells=referenceRouting(0)!;
  const backup=makeBackup({name:'Routing',last:1,completed:0,active:routingStart,legacy:0,stars:0},[[orderKey(routingStart),JSON.stringify({cells,count:0,done:false})]]);
  assert.deepEqual(parseBackup(JSON.stringify(backup)).entries,backup.entries);
  console.log('All 8 routing refs passed at two cadences · '+histories+' independent histories; provenance, extras, storage and technology gating validated.');
}
if(process.argv.includes('--routing'))runRoutingTests();
