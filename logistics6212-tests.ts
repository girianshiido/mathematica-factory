import assert from 'node:assert/strict';
import {logistics6212List,logisticsRevisionOrders,FreightLedger,floorProblem} from './src/logistics';
import {logisticsRevisionStart,logistics6212Key,logistics6320Orders,levels,type Cell} from './src/game';
import {activeMission,activeOrderKey} from './src/campaign5';
import {currentScores,campaignScores} from './src/scoring';
import {orderKey} from './src/contracts';
import {ProductionTest} from './src/production';
import {costOf,pack} from './src/plans';
import {num,op} from './src/math';
import {makeBackup,parseBackup} from './src/backups';
import {buy,hintsFor} from './src/hints';
import {achievementLabel,migrateAchievements} from './src/achievements';
import {logistics6212Witnesses} from './logistics6212-witnesses';
import {logisticsRevisionWitnesses} from './logistics-revision-witnesses';
import {runWorkshopTests} from './workshop-tests';
export function runLogistics6212Tests(debug=false){
 const run=(i:number,cells:Cell[]=logistics6212Witnesses[i],offset=0)=>{const t=new ProductionTest(cells,logistics6212List[i],false,offset);while(!t.done)t.step();return t;};
 for(const [i,m] of logistics6212List.entries()){
  const cells=logistics6212Witnesses[i],t=run(i);
  console.log(i+1,m.name,costOf(cells),t.windows[0],t.regimeTests.map(t=>t.windows[0]),t.qualified?'PASS':t.logisticsIssue??'RATE FAIL');
  if(!debug){
   assert(t.qualified,m.name+': '+t.logisticsIssue);assert.equal(costOf(cells),m.par);assert(m.par>=3);
   assert(!floorProblem(m.logistics!,cells));if(!logistics6320Orders.has(logisticsRevisionStart+i))assert.equal(activeMission(logisticsRevisionStart+i,levels[logisticsRevisionStart+i]),m);
   if(!logistics6320Orders.has(logisticsRevisionStart+i))assert.equal(activeOrderKey(logisticsRevisionStart+i),logistics6212Key(logisticsRevisionStart+i));
   assert(hintsFor(m).every(Boolean));assert.deepEqual(buy(3,{},logistics6212Key(logisticsRevisionStart+i),2),{[logistics6212Key(logisticsRevisionStart+i)]:2});
   assert(!run(i,logisticsRevisionWitnesses[i]).qualified,'Previous factory must not certify different objective');
   for(const offset of [1,2,7,13,31])assert(run(i,cells,offset).qualified,m.name+' offset '+offset);
  }
 }
 if(debug)return;
 const replace=(i:number,from:string,to:string)=>run(i,logistics6212Witnesses[i].map(c=>c.id===from?{...c,id:to}:c));
 assert(!replace(0,'distributor','split').qualified);
 assert(!replace(1,'cube','sq').qualified);
 assert(!replace(4,'priorityMerger','merger').qualified);
 assert(!replace(7,'overflow','distributor').qualified);
 const express=logistics6212Witnesses[10].filter(c=>!c.id.startsWith('tunnel')).concat(Array.from({length:11},(_,i)=>({x:i+4,y:0,id:'belt',dir:0})));
 assert.equal(costOf(express),costOf(logistics6212Witnesses[10]));assert(!run(10,express).qualified,'A complete surface line must miss express deadlines');
 assert.equal(costOf([{id:'tunnelIn',x:0,y:0,dir:0},{id:'tunnelOut',x:5,y:0,dir:0}]),0);
 const ledger=new FreightLedger(logistics6212List[1].logistics!),x=ledger.emit(0,1);
 const y=ledger.trace(op('sq',x),[x]),z=ledger.trace(op('cube',y),[y]);
 assert(ledger.receive(0,z,9));assert(!ledger.receive(0,z,10));assert(!ledger.receive(0,num(64),10));
 const i=8,index=logisticsRevisionStart+i,record=run(i).record()!,cells=logistics6212Witnesses[i];
 const state={cells,count:20,done:true,cleared:true,best:costOf(cells),plan:{cost:costOf(cells),tiles:pack(cells)},production:record};
 const profile={name:'Adaptive freight',last:1,completed:1,active:index,legacy:0,stars:3};
 const newKey=logistics6212Key(index),oldKey=orderKey(index);
 assert(parseBackup(JSON.stringify(makeBackup(profile,[[newKey,JSON.stringify(state)]]))));
 const invalid=JSON.parse(JSON.stringify(state));invalid.production.freightRegimes[0].windows[0][0]=0;
 assert.throws(()=>parseBackup(JSON.stringify(makeBackup(profile,[[newKey,JSON.stringify(invalid)]]))));
 const oldCells=logisticsRevisionWitnesses[i],t=new ProductionTest(oldCells,logisticsRevisionOrders[i]);while(!t.done)t.step();
 const oldState={cells:oldCells,count:20,done:true,cleared:true,best:costOf(oldCells),plan:{cost:costOf(oldCells),tiles:pack(oldCells)},production:t.record()!};
 const storage=new Map([[oldKey,JSON.stringify(oldState)]]),store={getItem:(k:string)=>storage.get(k)??null};
 assert.equal(currentScores(store,'').records[index],undefined);assert.equal(campaignScores(store,'').records[index],oldState.best);
 assert(achievementLabel(oldKey)?.kind.includes('Previously earned'));assert(migrateAchievements(store,'',[oldKey],{[oldKey]:1})[oldKey]);
 const entries:[[string,string],[string,string]]=[[oldKey,JSON.stringify(oldState)],[newKey,JSON.stringify(state)]];
 assert(parseBackup(JSON.stringify(makeBackup(profile,entries))));
 storage.set(newKey,JSON.stringify(state));assert.equal(currentScores(store,'').records[index],state.best);assert.equal(campaignScores(store,'').grades[index],3);
}
if(process.argv.includes('--logistics6212')){runLogistics6212Tests(process.argv.includes('--debug'));runWorkshopTests();}
