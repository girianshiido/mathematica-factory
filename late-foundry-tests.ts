import {calibrated634} from './src/reference634';
import assert from 'node:assert/strict';
import {lateFoundries,lateFoundrySlots} from './src/late-foundries';
import {foundryReserves6214Witnesses} from './foundry-reserves6214-witnesses';
import {lateFoundryWitnesses} from './late-foundry-witnesses';
import {lateFoundryPars} from './src/late-foundry-pars';
import {foundrySizes,foundryIndex,foundryFloor} from './src/foundries';
import {ProductionTest,windowCount,stabilityWindowCount,extendedWindowCount} from './src/production';
import {type Cell,type Mission,levels} from './src/game';
import {extendPlant,constructionLimit} from './src/floor';
import {engineeringGoals,hasReserve} from './src/engineering';
import {pack,unpack,costOf} from './src/plans';
import {preDistinctionMission as activeMission,activeOrderKey} from './src/campaign5';
import {orderKey,reference} from './src/contracts';
import {eq} from './src/math';
import {campaignScores,currentScores} from './src/scoring';
import {parseBackup,makeBackup} from './src/backups';

function simulate(cells:Cell[],m:Mission,offset=0){
  const t=new ProductionTest(cells,m,false,offset);while(!t.done)t.step();return t;
}
export function runLateFoundryTests(){
 let count=0;
 for(const [world,stages] of lateFoundries.entries())for(const [stage,m] of stages.entries()){
  const i=foundryIndex(world+5,stage),prior=stages[stage-1],pars=lateFoundryPars[i],w=lateFoundryWitnesses[i],q=m.industrial!.quotas,r=m.industrial!.reserve!;
  const base=unpack(w.base),reserve=unpack(foundryReserves6214Witnesses[i]??w.reserve);
  assert.equal(activeMission(i,levels[i]),calibrated634(i,m));
  assert.notEqual(activeOrderKey(i),orderKey(i));
  assert.equal(m.lanes!.length,foundrySizes[stage]);
  assert.equal(m.foundry!.previous,prior?.lanes?.length??0);
  assert.equal(pars,engineeringGoals(m));assert.equal(m.par,costOf(base));assert.equal(base.length,pars.compact);
  assert.equal(pars.sources,base.filter(c=>c.id==='src').length);
  assert((i===185||r.some((n,j)=>n>q[j]))&&r.every((n,j)=>n>=q[j]));
  if(prior){
    assert.deepEqual(m.lanes!.slice(0,prior.lanes!.length),prior.lanes);
    assert(prior.industrial!.quotas.every((n,j)=>n<=q[j]));
    assert(prior.industrial!.quotas.some((n,j)=>n<q[j]));
    const prev=unpack(lateFoundryWitnesses[i-1].base),carried=extendPlant(prev,foundryFloor(m),false)!;
    assert.deepEqual(carried.slice(0,prev.length),prev);
    assert.equal(carried.filter(c=>c.id==='hub').length,m.lanes!.length);
    assert(!simulate(carried,m).qualified,'Prior stage cannot satisfy new customers '+i);
  }
  for(const [cells,quotas] of [[base,q],[reserve,r]] as [Cell[],number[]][]){
    assert(cells.length<=constructionLimit&&new Set(cells.map(c=>c.x+','+c.y)).size===cells.length);
    const demand={...m,industrial:{...m.industrial!,quotas}};
    for(const offset of [0,180]){
      const t=simulate(cells,demand,offset);
      assert(t.qualified,m.name+' / '+quotas+' offset '+offset+' / '+JSON.stringify(t.allWindows)+' rejected '+t.rejected);
      if(world===0)assert([windowCount+stabilityWindowCount,windowCount+stabilityWindowCount+extendedWindowCount].includes(t.allWindows.length));
      if(cells===reserve)assert.equal(hasReserve(t.record(),m),i!==185);
    }
  }
  console.log('Late foundry certified',i,m.name,'base',costOf(base), 'reserve',costOf(reserve));count++;
 }
 assert.equal(count,16);assert.equal(lateFoundrySlots.length,16);
 const m=lateFoundries[0][7];
 for(const l of m.lanes!){
   const terms=reference(l.recipe!,l.cycle!.length*3);
   assert(terms.every((v,k)=>eq(v,l.cycle![k%l.cycle!.length])));
   assert(l.cycle!.length>1);
 }
 const first=lateFoundries[0][0],i=foundryIndex(5,0),base=unpack(lateFoundryWitnesses[i].base);
 const wrong=base.map(c=>c.id==='sum'&&!c.mode?{...c,mode:1}:c);
 const bad=simulate(wrong,first);
 assert(bad.rejected>0&&!bad.qualified,'Wrong sequence must fail');
 const record=simulate(base,first).record()!;
 const current={cells:base,count:20,done:true,cleared:true,best:first.par,finishedCost:first.par,plan:record.plan,production:record};
 const old={cells:Array.from({length:levels[i].lanes?.length??1},(_,lane)=>({id:'hub',x:0,y:lane*6,dir:0,lane})),done:true,best:levels[i].par,count:levels[i].count};
 const p={name:'Periodic foundry',last:0,completed:1,active:i,legacy:6,stars:3};
 const row:[string,string]=[orderKey(i),JSON.stringify(old)],fresh:[string,string]=[activeOrderKey(i),JSON.stringify(current)];
 assert.equal(parseBackup(JSON.stringify(makeBackup(p,[row,fresh]))).entries.length,2);
 const oldData=new Map([row]),liveData=new Map([row,fresh]);
 assert(campaignScores({getItem:k=>oldData.get(k)??null},'').records[i]!==undefined);
 assert.equal(currentScores({getItem:k=>oldData.get(k)??null},'').records[i],undefined);
 assert.equal(currentScores({getItem:k=>liveData.get(k)??null},'').grades[i],3);
 const forged=structuredClone(current);forged.production.plan={cost:costOf(wrong),tiles:pack(wrong)};
 assert.throws(()=>parseBackup(JSON.stringify(makeBackup(p,[[activeOrderKey(i),JSON.stringify(forged)]]))),/Invalid save entry/);
 const short=structuredClone(current);delete short.production.stabilityWindows;
 assert.throws(()=>parseBackup(JSON.stringify(makeBackup(p,[[activeOrderKey(i),JSON.stringify(short)]]))),/Invalid save entry/);
 console.log('All 16 evolving foundries: ordered cyclic streams, two independent measurement offsets, proven reserve, carry-forward, old scores, backup rejection.');
}
if(process.argv.includes('--late-foundries'))runLateFoundryTests();
