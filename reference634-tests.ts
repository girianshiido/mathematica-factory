import assert from 'node:assert/strict';
import {foundries,foundryIndex,foundryFloor} from './src/foundries';
import {lateFoundries} from './src/late-foundries';
import {preDistinctionMission as activeMission,activeOrderKey,retiredCampaignMission,retiredCampaignKey} from './src/campaign5';
import {levels,catalog,resources,type Cell,type Mission} from './src/game';
import {reference634,calibrated634} from './src/reference634';
import {shared634Witnesses,ordinary634,audit634} from './reference634-witnesses';
import {costOf,unpack,pack} from './src/plans';
import {ProductionTest} from './src/production';
import {engineeringGoals,sourceCount,distinctions} from './src/engineering';
import {technologyAllowed} from './src/research';
import {constructionLimit,extendPlant} from './src/floor';
import {mathematicalEquipment} from './src/diagnostics';
import {verifyMath} from './build-campaign5';
import {rating,twoStar} from './src/contracts';
import {currentScores,campaignScores,regrade,goldenStar,scoreVersion} from './src/scoring';
import {commissioned} from './src/campaign-path';
import {makeBackup,parseBackup} from './src/backups';

const run=(cells:Cell[],m:Mission,off=0,flow=false)=>{const t=new ProductionTest(cells,m,flow,off);while(!t.done)t.step();return t;};
const key=(c:Cell)=>c.x+','+c.y;
const legal=(cells:Cell[],m:Mission)=>{
 assert(cells.length<=constructionLimit&&new Set(cells.map(key)).size===cells.length);
 assert(cells.every(c=>technologyAllowed(c.id,[],'standard')&&catalog[c.id][3]<=m.d&&
   (c.id!=='src'||resources(m.d).includes(c.res!))));
};
export function runReference634Tests(){
 let oldSum=0,newSum=0,separateSum=0,shared=0,extensions=0,asymmetric=0,compact=0,supply=0;
 const domains=new Set<number>(),audited=new Set<number>();
 for(const [d,world] of [...foundries,...lateFoundries].entries())for(const [stage,old] of world.entries()){
  const i=foundryIndex(d,stage),m=activeMission(i,levels[i]),w=shared634Witnesses[i],c=reference634[i];
  assert(audit634[i],'audit missing phase '+i);audited.add(i);
  // Only reference targets change, never customer identities or throughput.
  assert.equal(m,calibrated634(i,old));assert.equal(m.lanes,old.lanes);assert.equal(m.industrial,old.industrial);
  assert.equal(m.processing,old.processing);assert.equal(m.foundry,old.foundry);
  assert.equal(activeOrderKey(i),retiredCampaignKey(i));
  if(!w){assert(!c);assert.equal(m.par,old.par);continue;}
  assert(c);assert.equal(m.par,w.machines);assert(m.par<old.par);
  assert.equal(rating(m.par,m),3);assert.equal(twoStar(m),Math.ceil(m.par*1.25));assert(goldenStar(m.par-1,m.par));
  const joint=unpack(w.tiles),isolated=unpack(w.isolated);legal(joint,m);legal(isolated,m);
  assert.equal(costOf(joint),m.par);assert.equal(costOf(isolated),w.independent);assert(w.independent>m.par);
  for(const off of [0,37]){
   const j=run(joint,m,off,off===0),s=run(isolated,m,off,off===0);
   assert(j.qualified&&!j.rejected&&s.qualified&&!s.rejected,i+' certification');
   if(off===0){
    assert.equal(j.diagnostics!.sharedProduction().processors,w.sharedMath);
    assert(w.sharedMath>0);assert.deepEqual(s.diagnostics!.sharedProduction(),{processors:0,sources:0,depots:0});
    const goals=engineeringGoals(m),previousGoals=engineeringGoals(old);
    assert.equal(goals.machines,m.par);assert(goals.compact<=previousGoals.compact&&goals.sources<=previousGoals.sources);
    if(c.compact!==undefined){assert.equal(joint.length,goals.compact);compact++;}
    if(c.sources!==undefined){assert.equal(sourceCount(j.record()!),goals.sources);supply++;}
    const bad=distinctions(undefined,j.record(),m);if(!bad.compact||!bad.supply)asymmetric++;
    if(w.extension){
     const n=world[stage-1].lanes!.length,before=unpack(w.extension.before),afterBy=new Map(joint.map(c=>[key(c),c]));
     assert(before.every(c=>JSON.stringify(c)===JSON.stringify(afterBy.get(key(c)))),'earlier tiles untouched');
     assert.equal(before.filter(c=>c.id==='hub').length,n);
     assert.equal(costOf(joint)-costOf(before),w.extension.added);
     const reused=[...j.diagnostics!.observedConsumers()].filter(([c,lanes])=>mathematicalEquipment.has(c.id)&&[...lanes].some(l=>l<n)&&[...lanes].some(l=>l>=n)).length;
     assert.equal(reused,w.extension.shared);assert(reused>0);
     const newer=new Set(Array.from({length:m.lanes!.length-n},(_,k)=>[...s.diagnostics!.upstream(n+k)]).flat());
     assert.equal(costOf(isolated.filter(c=>newer.has(key(c)))),w.extension.separateNew);
     assert(w.extension.added<w.extension.separateNew);
     const prior=activeMission(i-1,levels[i-1]);for(const off of [0,37])assert(run(before,prior,off).qualified,i+' preserved preceding phase');
     const expanded=extendPlant(before,foundryFloor(m));assert(expanded);assert.deepEqual(expanded.slice(0,before.length),before);
     assert.equal(expanded.filter(c=>c.id==='hub').length,m.lanes!.length);
     extensions++;
    }
   }
  }
  domains.add(d);oldSum+=old.par;newSum+=m.par;separateSum+=w.independent;shared+=w.sharedMath;
  console.log('6.3.4 shared reference',i,m.name,old.par,'→',m.par,'vs',w.independent,'separate; measured reused',w.sharedMath);
 }
 assert.equal(audited.size,56);assert.equal(domains.size,7);assert(oldSum>newSum&&separateSum>newSum);assert(extensions>=4&&asymmetric>=4);
 // The ordinary arithmetic reference is independent of every research unlock.
 const integer=activeMission(4,levels[4]),before=retiredCampaignMission(4,levels[4]);
 assert.equal(before.par,12);assert.equal(integer.par,10);assert.equal(integer.test,before.test);
 const ordinary=unpack(ordinary634);legal(ordinary,integer);assert.equal(verifyMath(integer,ordinary),10);assert.equal(rating(11,integer),2);
 // An archived factory from the previous scale remains certified and keeps
 // the actual machine count, despite no longer meeting the same star target.
 const i=24,old=foundries[0][0],m=activeMission(i,levels[i]),cells=unpack(shared634Witnesses[i].isolated);
 const record=run(cells,old).record()!;assert.equal(record.plan.cost,old.par);
 const save={cells,count:old.count,done:true,cleared:true,best:record.plan.cost,finishedCost:record.plan.cost,production:record,plan:record.plan,commissionVersion:record.commissionVersion};
 const row:[string,string]=[activeOrderKey(i),JSON.stringify(save)],store={getItem:(k:string)=>k===row[0]?row[1]:null};
 assert(commissioned(save,m));assert.equal(currentScores(store,'').records[i],old.par);assert.equal(currentScores(store,'').grades[i],rating(old.par,m));assert.equal(currentScores(store,'').grades[i],2);
 const profile={name:'Historical reference',last:0,completed:1,active:i,legacy:0,stars:30,starCredits:3,scoreVersion:50};
 assert(parseBackup(JSON.stringify(makeBackup(profile,[row]))));const scores=campaignScores(store,'');regrade(profile,scores.records,scores.grades);
 assert.equal(profile.stars,2);assert.equal(profile.starCredits,3);assert.equal(profile.scoreVersion,scoreVersion);
 console.log('6.3.4:',Object.keys(shared634Witnesses).length,'foundry phases',oldSum,'→',newSum,'machines; separate',separateSum,'measured processors shared',shared,'preserved expansions',extensions,'compact targets',compact,'supply targets',supply,'trade-offs',asymmetric,'and legacy score migration.');
}
if(process.argv.includes('--reference634'))runReference634Tests();
