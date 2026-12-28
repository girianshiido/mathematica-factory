import assert from 'node:assert/strict';
import {levels,catalog,resources,type Cell,type Mission} from './src/game';
import {activeMission,activeOrderKey,preCapacityMission} from './src/campaign5';
import {capacityPars637} from './src/pilot-capacity637-pars';
import {capacityWitnesses637} from './capacity637-witnesses';
import {pilot6214Witnesses} from './pilot6214-witnesses';
import {compactManual632} from './reference632-witnesses';
import {capacity633Witnesses} from './capacity633-witnesses';
import {constructionLimit,extendPlant} from './src/floor';
import {technologyAllowed} from './src/research';
import {controlUnlocked} from './src/control';
import {pipelineModes} from './src/processors';
import {ProductionTest} from './src/production';
import {costOf,unpack} from './src/plans';
import {engineeringGoals,hasReserve,sourceCount} from './src/engineering';
import {rating,progressOf} from './src/contracts';
import {commissioned,priorPilotCommissioned,synthesisResults,phaseDemandDelta} from './src/campaign-path';
import {currentScores,campaignScores,regrade} from './src/scoring';
import {isCapacityPilot,pilotCapacityVersion} from './src/pilot-capacity637';
import {loadTrialView,retiredCapacityTrial,supportsLoadTrial,LoadTrial} from './src/load-trials';
import {makeBackup,parseBackup} from './src/backups';
import {foundryFloor} from './src/foundries';
const current=(i:number)=>activeMission(i,levels[i]);
const previous=(i:number)=>preCapacityMission(i,levels[i]);
const run=(cells:Cell[],m:Mission,off=0,flow=false)=>{const t=new ProductionTest(cells,m,flow,off);while(!t.done)t.step();return t;};
const floor=(i:number,role:'best'|'compactPlan'|'supplyPlan'|'isolated'|'reservePlan')=>{const w=capacityWitnesses637[i];return unpack(w.plans[w[role]]);};
function legal(c:Cell[],m:Mission){
 assert(c.length<=constructionLimit&&new Set(c.map(t=>t.x+','+t.y)).size===c.length);
 assert(c.every(t=>technologyAllowed(t.id,[],'standard')&&controlUnlocked(t.id,8,false)&&catalog[t.id][3]<=m.d&&
   (t.id!=='src'||resources(m.d).includes(t.res!))&&(!t.program||t.program.every(k=>catalog[k][2]===1&&catalog[k][3]<=m.d))));
}
export function runCapacity637Tests(){
 let total=0,isolatedTotal=0,sharedCount=0,strict=0,tradeoffs=0,capacityOnly=0,paidBenefit=0,oldFailed=0;
 assert.equal(Object.keys(capacityPars637).length,40);
 for(const [k,p] of Object.entries(capacityPars637)){
  const i=+k,m=current(i),old=previous(i),w=capacityWitnesses637[i];
  assert(isCapacityPilot(m));assert.equal(m.processing,1);assert.equal(m.industrial!.balanceVersion,pilotCapacityVersion);assert.equal(m.lanes,old.lanes);
  assert.deepEqual(m.industrial!.previousQuotas,old.industrial!.quotas);
  assert.deepEqual(engineeringGoals(m),{machines:p.machines,compact:p.compact,sources:p.sources});
  assert.equal(rating(m.par,m),3);
  const oldFloor=unpack(pilot6214Witnesses[i].base);
  const legacy=run(oldFloor,old);assert(legacy.qualified,'historical reference');
  if(!run(oldFloor,m).qualified)oldFailed++;
  const minutes=m.industrial!.quotas,pr=capacityPars637[i-1];
  if(m.foundry!.stage){
    assert(pr.q.every((n,j)=>minutes[j]>=n),'no customer loses demand');
    const delta=phaseDemandDelta(current(i-1),m);
    assert.deepEqual(m.foundry!.raised,delta.raised.map(q=>q.lane-1));
    assert(delta.nextTotal>delta.previousTotal);
    const prev=floor(i-1,'best');
    if(pr.q.length===minutes.length){
      assert(!run(prev,m).qualified,'quota-only phase must challenge preceding reference '+i);
      capacityOnly++;
    }else{
      const carried=extendPlant(prev,foundryFloor(m));assert(carried,'existing plant can expand');assert.deepEqual(carried.slice(0,prev.length),prev);
    }
  }
  const qualified=w.plans.map((tiles,j)=>{
    const cells=unpack(tiles);legal(cells,m);
    const a=run(cells,m,0,j===w.best||j===w.isolated);assert(a.qualified&&!a.rejected,'ordinary witness '+i+'/'+j);
    const b=run(cells,m,37);assert(b.qualified&&!b.rejected,'shifted witness '+i+'/'+j);
    return a;
  });
  const a=qualified[w.best],b=qualified[w.isolated],compact=qualified[w.compactPlan].record()!,supply=qualified[w.supplyPlan].record()!,r=qualified[w.reservePlan].record()!;
  const best=a.record()!,isolated=b.record()!;
  assert.equal(best.plan.cost,m.par);assert.equal(compact.footprint,p.compact);assert.equal(sourceCount(supply),p.sources);
  assert(hasReserve(r,m),'reserve certified '+i);assert(!hasReserve(best,m),'separate reserve decision '+i);
  assert(w.plans.length>=2,'two physically verified designs');
  assert.deepEqual(b.diagnostics!.sharedProduction(),{processors:0,sources:0,depots:0});
  if(a.diagnostics!.sharedProduction().processors>0)sharedCount++;
  if(isolated.plan.cost>best.plan.cost)strict++;
  if(best.footprint>p.compact||sourceCount(best)>p.sources)tradeoffs++;
  assert(isolated.plan.cost>=best.plan.cost);
  total+=best.plan.cost;isolatedTotal+=isolated.plan.cost;
  // Paid upgrades are optional: prove that overlapping work can recover a
  // bottleneck on the same legacy floor where ordinary machining fails.
  if(!run(oldFloor,m).qualified){
    const upgraded=oldFloor.map(c=>{const mode=pipelineModes.findIndex(p=>p.op===c.id);return mode>=0?{...c,id:'pipeline',mode}:c;});
    if(run(upgraded,m).qualified&&run(upgraded,m,37).qualified){assert.equal(costOf(upgraded),costOf(oldFloor));paidBenefit++;}
  }
  if(m.foundry!.stage===0)assert(!run(oldFloor,m).qualified,'first checkpoint has real new operating demand');
  console.log('Timed pilot',i,m.name,'machines',best.plan.cost,'vs isolated',isolated.plan.cost,'shared processors',a.diagnostics!.sharedProduction().processors,'reserve',p.reserve.join('/'));
 }
 assert(strict>=30&&sharedCount>=25&&tradeoffs>=5&&capacityOnly>=5&&oldFailed>=15&&paidBenefit>0);
 console.log('6.3.17 totals',total,'vs',isolatedTotal,'isolated:',strict,'lower-cost,',sharedCount,'with measured shared mathematics,',capacityOnly,'capacity-only transitions,',tradeoffs,'spatial/source trade-offs,',oldFailed,'older plans fail new regime,',paidBenefit,'causal pipeline gains');
 // Old pilot certificates retain access & archive; new test stamps and grades
 // are separate. Optional v2 capacity archive remains restorable, not playable.
 const i=16,m=current(i),legacy=previous(i),oldCells=unpack(pilot6214Witnesses[i].base),oldRecord=run(oldCells,legacy).record()!;
 const oldTrial=new LoadTrial(unpack(capacity633Witnesses[i]),legacy);while(!oldTrial.done)oldTrial.step();const trial=oldTrial.record()!;
 assert(trial&&retiredCapacityTrial(m)&&!supportsLoadTrial(m));assert.deepEqual(loadTrialView(trial,m),trial);
 const oldSave={cells:oldCells,count:legacy.count,done:true,cleared:true,best:oldRecord.plan.cost,finishedCost:oldRecord.plan.cost,production:oldRecord,plan:oldRecord.plan,commissionVersion:oldRecord.commissionVersion,loadTrial:trial};
 const key=activeOrderKey(i),bank=new Map([[key,JSON.stringify(oldSave)]]),store={getItem:(k:string)=>bank.get(k)??null};
 assert(!commissioned(oldSave,m));assert(priorPilotCommissioned(store,'',i));assert(synthesisResults(store,'')[0]);
 assert.equal(currentScores(store,'').records[i],Infinity);assert.equal(currentScores(store,'').grades[i],1);assert(campaignScores(store,'').records[i]!==undefined);
 const scores=Array(levels.length).fill(undefined);for(let n=0;n<8;n++)scores[n]=3;
 assert(progressOf(scores,0,synthesisResults(store,'')).open[1]);
 assert(!progressOf(scores,0,synthesisResults({getItem:()=>null},'')).open[1]);
 const profile={name:'Historical untimed plant',active:i,legacy:0,completed:9,last:0,stars:30,starCredits:3};
 const backup=(s:unknown)=>parseBackup(JSON.stringify(makeBackup(profile,[[key,JSON.stringify(s)]])));
 assert(backup(oldSave));const p={stars:30,starCredits:3};const sc=campaignScores(store,'');regrade(p,sc.records,sc.grades);assert.equal(p.starCredits,3);
 const newCells=floor(i,'best'),newRecord=run(newCells,m).record()!;
 assert.equal(newRecord.balanceVersion,pilotCapacityVersion);
 const newSave={...oldSave,cells:newCells,best:newRecord.plan.cost,finishedCost:newRecord.plan.cost,production:newRecord,plan:newRecord.plan};
 assert(commissioned(newSave,m));assert(backup(newSave));
 bank.set(key,JSON.stringify(newSave));assert.equal(currentScores(store,'').grades[i],3);
 assert.throws(()=>backup({...newSave,production:{...newRecord,timingVersion:undefined}}),/Invalid save entry/);
 assert.throws(()=>backup({...newSave,production:{...newRecord,balanceVersion:undefined}}),/Invalid save entry/);
 console.log('Capacity migration, archived trial, world gate, verified ratings and backup versions passed.');
}
if(process.argv.includes('--capacity637'))runCapacity637Tests();
