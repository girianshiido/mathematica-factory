import assert from 'node:assert/strict';
import {activeMission,preDistinctionMission} from './src/campaign5';
import {levels,catalog,resources,type Cell,type Mission} from './src/game';
import {foundries,foundryIndex} from './src/foundries';
import {lateFoundries} from './src/late-foundries';
import {reference639} from './src/foundry-distinction639';
import {distinction639Witnesses,type DistinctionRole} from './distinction639-witnesses';
import {engineeringGoals,reserveQuotas,hasReserve,distinctions,bestReserveRecord,sourceCount} from './src/engineering';
import {ProductionTest} from './src/production';
import {costOf,unpack} from './src/plans';
import {technologyAllowed} from './src/research';
import {constructionLimit} from './src/floor';
const verify=(c:Cell[],m:Mission,off:number)=>{
 assert(c.length<=constructionLimit&&new Set(c.map(t=>t.x+','+t.y)).size===c.length);
 assert(c.every(t=>technologyAllowed(t.id,[],'standard')&&catalog[t.id][3]<=m.d&&
  (t.id!=='src'||resources(m.d).includes(t.res!))));
 const t=new ProductionTest(c,m,false,off);while(!t.done)t.step();
 assert(t.qualified&&!t.rejected,m.name+' / '+off);return t.record()!;
};
export function runDistinction639Tests(){
 let total=0,compact=0,supply=0,reserve=0,tradeoffs=0;
 for(const [d,world] of [...foundries,...lateFoundries].entries())for(const [stage] of world.entries()){
  const i=foundryIndex(d,stage),m=activeMission(i,levels[i]),old=preDistinctionMission(i,levels[i]),w=distinction639Witnesses[i],c=reference639[i];
  assert(w);total++;
  assert.equal(m.par,old.par);assert.equal(m.industrial,old.industrial);assert.equal(m.lanes,old.lanes);assert.equal(m.processing,old.processing);
  const target=engineeringGoals(m),before=engineeringGoals(old);
  assert(target.compact<=before.compact&&target.sources<=before.sources);
  const proof=w.plans.map(t=>{const cells=unpack(t);return [verify(cells,m,0),verify(cells,m,37)];});
  const get=(role:DistinctionRole)=>proof[w.roles[role]!];
  assert(get('nominal').every(r=>r.plan.cost<=m.par));
  if(c?.compact!==undefined){compact++;assert(c.compact<before.compact);assert(get('compact').every(r=>r.footprint<=target.compact));}
  if(c?.sources!==undefined){supply++;assert(c.sources<before.sources);assert(get('supply').every(r=>sourceCount(r)<=target.sources));}
  if(c?.reserve){reserve++;assert(reserveQuotas(old).every((n,j)=>c.reserve![j]>=n));assert(get('reserve').every(r=>hasReserve(r,m)));assert(get('nominal').every(r=>!hasReserve(r,m)));
   const base=get('nominal')[0],r=get('reserve')[0],archive={supply:r};
   assert.equal(bestReserveRecord(archive,base,m),r);assert(distinctions(archive,base,m).reserve);
  }
  if(w.tradeoff){tradeoffs++;assert(get('compact').every(r=>r.footprint<=target.compact&&sourceCount(r)>target.sources));assert(get('supply').every(r=>sourceCount(r)<=target.sources&&r.footprint>target.compact));}
  console.log('6.3.19 verified',i,m.name);
 }
 assert.deepEqual([total,compact,supply,reserve,tradeoffs],[56,52,2,2,12]);
 console.log('6.3.19 56 factory phases replayed at offsets 0,37; 52 compact, 2 supply, 2 reserve, 12 trade-offs');
}
