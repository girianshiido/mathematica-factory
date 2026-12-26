import assert from 'node:assert/strict';
import {workshopOrders,workshopSpecs,extendWorkshop,FreightLedger,floorProblem} from './src/logistics';
import {type Cell,workshopStart,levels} from './src/game';
import {ProductionTest} from './src/production';
import {costOf,pack} from './src/plans';
import {makeBackup,parseBackup} from './src/backups';
import {orderKey} from './src/contracts';
import {num,op} from './src/math';
const tile=(id:string,x:number,y:number,dir=0,extra:Partial<Cell>={}):Cell=>({id,x,y,dir,...extra});
const stock:Cell[]=[
  ...workshopSpecs[0].terminals,tile('src',-1,0,0,{res:'2'}),tile('src',0,-1,1,{res:'3'}),tile('add',0,0),
  tile('src',1,-1,1,{res:'3'}),tile('mul',1,0),tile('split',2,0),
  tile('belt',3,0),tile('belt',4,0),
  tile('sq',2,1,1),tile('belt',2,2,1),tile('belt',2,3,1),tile('belt',2,4),tile('belt',3,4),tile('belt',4,4)
];
const press:Cell[]=[...extendWorkshop(stock,workshopSpecs[1])!,
  tile('belt',-1,10),tile('distributor',0,10),tile('sq',1,10),tile('merger',2,10),
  tile('sq',0,11),tile('belt',1,11),tile('belt',2,11,3)];
const urgent:Cell[]=[...extendWorkshop(press,workshopSpecs[2])!.map(c=>
  c.x===-1&&c.y===10?{...c,id:'priorityMerger'}:c.x===4&&c.y===0?{...c,id:'merger'}:c),
  tile('belt',2,-1),tile('belt',3,-1),tile('belt',4,-1,1)];
export const workshopWitnesses=[stock,press,urgent];
const run=(stage:number,cells:Cell[],offset=0)=>{
  const t=new ProductionTest(cells,workshopOrders[stage],false,offset);
  while(!t.done)t.step();return t;
};
export function runWorkshopTests(){
  for(const [stage,cells] of workshopWitnesses.entries()){
    const m=workshopOrders[stage],t=run(stage,cells);
    console.log(m.name,costOf(cells),cells.length,t.windows,t.origins,t.regimeTests.map(r=>[r.windows,r.origins]),t.logisticsIssue);
    assert(t.qualified);assert(costOf(cells)<=m.par);assert.equal(levels[workshopStart+stage],m);
    assert(!floorProblem(m.logistics!,cells));
    const r=t.record()!;
    const state={cells,count:20,done:true,cleared:true,best:costOf(cells),plan:{cost:costOf(cells),tiles:pack(cells)},production:r};
    const profile={name:'Workshop',last:1,completed:1,active:workshopStart+stage,legacy:0,stars:3};
    assert(parseBackup(JSON.stringify(makeBackup(profile,[[orderKey(workshopStart+stage),JSON.stringify(state)]]))));
    if(stage){
      const inherited=extendWorkshop(workshopWitnesses[stage-1],m.logistics!)!;
      assert.deepEqual(inherited.slice(0,workshopWitnesses[stage-1].length),workshopWitnesses[stage-1]);
      assert(!run(stage,inherited).qualified);
    }
    for(const offset of [1,2,3,7,13,31])assert(run(stage,cells,offset).qualified);
  }
  assert(!run(1,press.map(c=>c.id==='distributor'?{...c,id:'split'}:c)).qualified,'Duplicating unique pieces is rejected');
  assert(!run(1,press.filter(c=>!(c.x===0&&c.y===11))).qualified,'One press cannot process 60');
  assert(!run(2,urgent.map(c=>c.id==='priorityMerger'?{...c,id:'merger'}:c)).qualified,'Ordinary merger fails priority regime');
  const moved=stock.map(c=>c.id==='hub'?{...c,x:c.x+12}:c);
  assert(!floorProblem(workshopSpecs[0],moved));
  const blocked=[...stock,tile('belt',-2,10)];
  const appended=extendWorkshop(blocked,workshopSpecs[1])!;
  assert.deepEqual(appended.slice(0,blocked.length),blocked);
  const ledger=new FreightLedger(workshopSpecs[1]),x=ledger.emit(0),v=ledger.trace(op('sq',x),[x]);
  assert(!ledger.receive(2,num(4)));assert(ledger.receive(2,v));assert(!ledger.receive(2,v));
  assert(!ledger.receive(0,ledger.trace(num(15),[x])));assert(ledger.receive(0,num(15)));
}
if(process.argv.includes('--workshop'))runWorkshopTests();
