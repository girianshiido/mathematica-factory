import {capacityWitnesses637} from './capacity637-witnesses';
import {calibrated632} from './src/reference632';
import {pilot6214Witnesses} from './pilot6214-witnesses';
import assert from 'node:assert/strict';
import {foundationCampaign,foundationKey} from './src/foundations';
import {foundationWitnesses} from './foundation-witnesses';
import {activeMission,activeOrderKey,campaign5Floor} from './src/campaign5';
import {levels} from './src/game';
import {unpack} from './src/plans';
import {verifyQuality} from './build-quality';
import {progressOf,orderKey,rating} from './src/contracts';
import {campaignScores,currentScores} from './src/scoring';
import {synthesisIndex,synthesisResults,grandfatherAccess,commissioned,largeFoundryIndex} from './src/campaign-path';
import {makeBackup,parseBackup} from './src/backups';
import {buy,hintsFor} from './src/hints';
import {num,op,source} from './src/math';
import {witnesses as w0} from './campaign5-witnesses-0';
import {ProductionTest} from './src/production';
import {writeFileSync} from 'node:fs';

export function runFoundationTests(){
 assert.equal(foundationCampaign.size,8);
 for(const [i,m] of foundationCampaign){
   const cells=unpack(foundationWitnesses[i]);
   assert.equal(verifyQuality(m,cells),m.par,m.name);
   assert.equal(activeMission(i,levels[i]),calibrated632(i,m));
   assert.equal(activeOrderKey(i),foundationKey(i));
   assert.equal(campaign5Floor(m).length,m.lanes?.length??1);
   assert(buy(5,{},foundationKey(i),1));
   for(const l of m.lanes??[m]){const [lead,route]=hintsFor(l);assert(lead&&route&&lead!==route);}
   const p={name:'Current',last:0,completed:0,active:i,legacy:6,stars:0,campaignPath:true};
   const old={cells:[{id:'hub',x:5,y:0,dir:0}],count:0,done:true,best:levels[i].par};
   const current={cells,count:m.count,done:true,best:m.par};
   const data=new Map([[orderKey(i),JSON.stringify(old)]]);
   const store={getItem:(k:string)=>data.get(k)??null};
   assert.equal(currentScores(store,'').records[i],undefined);
   assert(campaignScores(store,'').records[i]!==undefined);
   data.set(foundationKey(i),JSON.stringify(current));
   assert.equal(currentScores(store,'').grades[i],rating(m.par,calibrated632(i,m)));
   const backup=parseBackup(JSON.stringify(makeBackup(p,[...data,['hints',JSON.stringify({[foundationKey(i)]:1})],['achievements',JSON.stringify({[orderKey(i)]:1,[foundationKey(i)]:1})]])));
   assert.equal(backup.profile.campaignPath,true);
   const achievements=JSON.parse(backup.entries.find(([k])=>k==='achievements')![1]);
   assert(!achievements[orderKey(i)]);assert.equal(achievements[foundationKey(i)],1);
   console.log('Foundation',i,m.name,m.par,'machines, three cadences and migration verified');
 }
 const back=foundationCampaign.get(198)!;
 assert(!back.test(num(4),num(4)));assert(!back.test(num(4),num(0)));
 assert(!back.test(op('exp',source('X')),num(4)));
 for(let d=0;d<6;d++){
   const scores=Array(224).fill(undefined);
   scores.fill(3,d*32,d*32+8);
   assert(!progressOf(scores).open[d+1]);
   const gate=Array(7).fill(false);gate[d]=true;
   assert(progressOf(scores,0,gate).open[d+1]);
   assert.equal(grandfatherAccess(scores,0),d+1);
   assert(progressOf(scores,grandfatherAccess(scores,0)).open[d+1]);
   assert.equal(synthesisIndex(d),d*32+(d<5?16:24));
   assert.equal(largeFoundryIndex(d),d*32+24);
 }
 const i=synthesisIndex(0),m=activeMission(i,levels[i]);
 const cells=unpack(capacityWitnesses637[i].plans[capacityWitnesses637[i].best]),t=new ProductionTest(cells,m);while(!t.done)t.step();
 const r=t.record()!;assert(r);const s={cells,done:true,best:r.plan.cost,count:m.count,plan:r.plan,production:r,commissionVersion:r.commissionVersion};
 assert(commissioned(s,m));assert(!commissioned({...s,production:undefined},m));
 assert(!commissioned({...s,production:{...r,windows:r.windows!.map(w=>w.map(()=>0))}},m));
 const data=new Map([[activeOrderKey(i),JSON.stringify(s)]]);
 assert(synthesisResults({getItem:k=>data.get(k)??null},'')[0]);
 if(process.argv.includes('--path-fixture')){
   const entries=Array.from({length:8},(_,j)=>[activeOrderKey(j),{cells:campaign5Floor(activeMission(j,levels[j])),done:true,best:activeMission(j,levels[j]).par,count:8}]);
   writeFileSync('/tmp/mf623-path.json',JSON.stringify({entries,pilot:{index:i,key:activeOrderKey(i),cells,save:s},foundry:largeFoundryIndex(0)}));
 }
}
if(process.argv.includes('--foundations623'))runFoundationTests();
