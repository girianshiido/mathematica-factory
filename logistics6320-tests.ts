import assert from 'node:assert/strict';
import {currentLogisticsList,logistics6320List,logistics6212List,workshopOrders,FreightLedger} from './src/logistics';
import {logistics6320Orders,logistics6320Key,logistics6212Key,logisticsRevisionStart,levels,type Cell} from './src/game';
import {activeMission,activeOrderKey} from './src/campaign5';
import {currentScores,campaignScores} from './src/scoring';
import {ProductionTest} from './src/production';
import {costOf,pack} from './src/plans';
import {num,op} from './src/math';
import {makeBackup,parseBackup} from './src/backups';
import {achievementLabel,goldenStarTotal,validAchievementLedger} from './src/achievements';
import {buy,hintsFor} from './src/hints';
import {logistics6320Witnesses} from './logistics6320-witnesses';
import {logistics6212Witnesses} from './logistics6212-witnesses';
import {workshopWitnesses,runWorkshopTests} from './workshop-tests';
import {runLogistics6212Tests} from './logistics6212-tests';

const run=(m:typeof levels[number],cells:Cell[],offset=0)=>{
 const t=new ProductionTest(cells,m,false,offset);while(!t.done)t.step();return t;
};
const state=(m:typeof levels[number],cells:Cell[])=>{
 const t=run(m,cells);assert(t.qualified);return {cells,count:20,done:true,cleared:true,best:costOf(cells),plan:{cost:costOf(cells),tiles:pack(cells)},production:t.record()!};
};
export function runLogistics6320Tests(){
 assert.equal(currentLogisticsList.length+workshopOrders.length,15);
 // Every active contract is demonstrably possible with ordinary machinery.
 for(const [j,m] of [...currentLogisticsList,...workshopOrders].entries()){
   const i=logistics6320List.indexOf(m),cells=j>=12?workshopWitnesses[j-12]:i>=0?logistics6320Witnesses[i]:logistics6212Witnesses[j];
   assert(cells.every(c=>!['constant','dual','pipeline','multiplexer'].includes(c.id)));
   for(const offset of [0,1,2,7,13,31]){const t=run(m,cells,offset);assert(t.qualified,m.name+' offset '+offset+': '+t.logisticsIssue);}
   assert(costOf(cells)<=m.par,m.name);
   console.log(j+1,m.name,costOf(cells),m.par,'PASS');
 }
 const [sort,burst]=logistics6320List,[grading,storage]=logistics6320Witnesses;
 assert(hintsFor(sort)[0].includes('original sign'));assert(hintsFor(burst)[0].includes('peak storage'));
 const gradeLedger=new FreightLedger(sort.logistics!),positive=gradeLedger.emit(0),negative=gradeLedger.emit(0);
 assert(!gradeLedger.receive(0,gradeLedger.trace(op('sq',negative),[negative])));assert.equal(gradeLedger.lastIssue,'Wrong original value grade');
 assert(gradeLedger.receive(0,gradeLedger.trace(op('sq',positive),[positive])));
 assert(!run(sort,grading.map(c=>c.id==='compare'?{...c,mode:4}:c)).qualified);
 assert(!run(sort,grading.map(c=>c.id==='switch'?{...c,id:'distributor'}:c)).qualified);
 assert(!run(burst,storage.map(c=>c.id==='buffer'?{...c,id:'belt'}:c)).qualified);
 assert(!run(burst,storage.map(c=>c.id==='buffer'?{...c,mode:2}:c)).qualified);
 // A long free conveyor can store the burst, but its phase delay violates
 // the maximum age in the other shift. A compact storage line passes both.
 const longBelt=storage.filter(c=>c.id!=='buffer'),n=8;
 const belt=(x:number,y:number,dir:number)=>longBelt.push({id:'belt',x,y,dir});
 for(let x=0;x<n;x++)belt(x,-1,0);for(let y=-1;y<2;y++)belt(n,y,1);for(let x=n;x>0;x--)belt(x,2,2);belt(0,2,3);belt(0,1,3);
 assert(!run(burst,longBelt).qualified);
 const noDeadline={...burst,logistics:{...burst.logistics!,customers:burst.logistics!.customers.map(c=>({...c,deadline:undefined}))}};
 assert(run(noDeadline,longBelt).qualified);
 for(const [j,m] of logistics6320List.entries()){
   const i=logisticsRevisionStart+m.logistics!.index,old=logistics6212List[m.logistics!.index],oldKey=logistics6212Key(i),key=logistics6320Key(i);
   assert.equal(activeMission(i,levels[i]),m);assert.equal(activeOrderKey(i),key);assert.equal(logistics6320Orders.get(i),m);
   const oldState=state(old,logistics6212Witnesses[m.logistics!.index]),newState=state(m,logistics6320Witnesses[j]);
   const entries:[[string,string],[string,string]]=[[oldKey,JSON.stringify(oldState)],[key,JSON.stringify(newState)]];
   const map=new Map(entries),store={getItem:(k:string)=>map.get(k)??null};
   assert.equal(currentScores(store,'').records[i],newState.best);
   map.delete(key);assert.equal(currentScores(store,'').records[i],undefined);assert.equal(campaignScores(store,'').records[i],oldState.best);
   assert(!run(m,oldState.cells).qualified);
   assert(achievementLabel(oldKey)?.kind.includes('Previously earned'));assert(validAchievementLedger({[oldKey]:2,[key]:2}));assert.equal(goldenStarTotal({[oldKey]:2,[key]:2}),1);
   assert.deepEqual(buy(3,{},key,2),{[key]:2});
   const profile={name:'Revised logistics',last:1,completed:1,active:i,legacy:0,stars:3};
   assert(parseBackup(JSON.stringify(makeBackup(profile,entries))));
 }
}
if(process.argv.includes('--logistics6320')){runLogistics6212Tests();runLogistics6320Tests();runWorkshopTests();}
