import assert from 'node:assert/strict';
import {industry627,frontier627,extensions627,industryProofPlans} from './industry627-witnesses';
import {industrialOrders} from './src/industrial';
import {growthOrders,growSite} from './src/growth';
import {Factory,catalog,resources,type Cell,type Mission,industrialStart} from './src/game';
import {FlowDiagnostics} from './src/diagnostics';
import {ProductionTest} from './src/production';
import {engineeringGoals,hasReserve,distinctions,reserveQuotas} from './src/engineering';
import {costOf,unpack,pack} from './src/plans';
import {constructionLimit} from './src/floor';
import {technologyAllowed} from './src/research';
import {rating,twoStar,orderKey} from './src/contracts';
import {currentRecordOf,regrade,scoreVersion} from './src/scoring';
import {makeBackup,parseBackup} from './src/backups';

const run=(c:Cell[],m:Mission,offset=0,revision=2)=>{const t=new ProductionTest(c,m,false,offset,false,true,revision);while(!t.done)t.step();return t;};
const key=(c:Cell)=>c.x+','+c.y;
const mathematical=(c:Cell)=>!['hub','belt','cross','src','split','merger'].includes(c.id);
function legal(c:Cell[],m:Mission){
  assert(c.length<=constructionLimit);assert.equal(new Set(c.map(key)).size,c.length);
  assert.deepEqual(c.filter(t=>t.id==='hub').map(t=>t.lane).sort((a,b)=>a!-b!),m.lanes!.map((_,i)=>i));
  assert(c.every(t=>technologyAllowed(t.id,[],'standard')&&catalog[t.id][3]<=m.d&&
    (t.id!=='src'||resources(m.d).includes(t.res!))&&(!t.program||t.program.every(id=>catalog[id][3]<=m.d))));
}
function sharedMath(c:Cell[],m:Mission,group:(lane:number)=>number){
  const d=new FlowDiagnostics(new Factory(c,m,()=>{},3));
  const upstream=m.lanes!.map((_,i)=>d.upstream(i));
  return c.filter(t=>mathematical(t)&&new Set(upstream.flatMap((s,i)=>s.has(key(t))?[group(i)]:[])).size>1);
}
export function runIndustry627Tests(){
  let reduced=0,compact=0,supply=0,competing=0,shared=0;
  let ironRecord:ReturnType<ProductionTest['record']>;
  for(const [bank,missions,category] of [[industry627,industrialOrders,'Industrial'],[frontier627,growthOrders,'Frontier']] as const){
    for(const [slot,ref] of Object.entries(bank)){
      const m=missions[Number(slot)],p=industryProofPlans[ref.standard],o=industryProofPlans[ref.optimized],c=industryProofPlans[ref.compact],s=industryProofPlans[ref.supply];
      assert(o.cost<=p.cost&&c.tiles<=p.tiles&&s.sources<=p.sources);
      assert.equal(m.par,o.cost);assert.equal(twoStar(m),Math.ceil(o.cost*1.25));assert.equal(rating(o.cost,m),3);
      assert.equal(engineeringGoals(m).compact,c.tiles);assert.equal(engineeringGoals(m).sources,s.sources);
      // A single measured layout must actually witness each target. Do not
      // combine the rate of one plan with the count or footprint of another.
      const records=new Map<number,NonNullable<ReturnType<ProductionTest['record']>>>();
      for(const i of new Set(Object.values(ref))){
        const w=industryProofPlans[i],floor=unpack(w.floor);legal(floor,m);
        assert.equal(costOf(floor),w.cost);assert.equal(floor.length,w.tiles);assert.equal(floor.filter(t=>t.id==='src').length,w.sources);
        const t=run(floor,m),r=t.record();
        assert(r,category+' '+m.name+' reference failed '+JSON.stringify(t.allWindows));
        // The bank stores measurements from revision 1. Replay that
        // evidence independently; the current test must ALSO qualify.
        const historical=run(floor,m,0,1);
        assert.deepEqual(historical.counts.map((_,j)=>Math.min(...historical.allWindows.map(w=>w[j]))),w.min);
        assert.equal(t.rejected,0);
        // Every newly chosen target is tested at a different sampling phase.
        assert(run(floor,m,37).qualified,category+' '+m.name+' offset 37');
        records.set(i,r);
      }
      assert(distinctions({compact:records.get(ref.compact)},undefined,m).compact);
      assert(distinctions({supply:records.get(ref.supply)},undefined,m).supply);
      assert(!hasReserve(records.get(ref.optimized),m),m.name+' nominal reference automatically earns reserve');
      if(o.cost<p.cost){
        ++reduced;
        assert(rating(p.cost,m)<3);
        assert(sharedMath(unpack(o.floor),m,i=>i).length>0,m.name+' no computed intermediate shared');
      }
      compact+=Number(c.tiles<p.tiles);supply+=Number(s.sources<p.sources);
      // Distinct engineering goals create real trade-offs rather than badge
      // inflation: the lower cost layout need not be smaller or use less source.
      if(o.tiles>c.tiles||o.sources>s.sources)competing++;
      if(sharedMath(unpack(o.floor),m,i=>Math.floor(i/(category==='Industrial'?3:2))).length)shared++;
      if(category==='Industrial'&&Number(slot)===0)ironRecord=records.get(ref.standard);
      console.log(category,m.name,'machines',p.cost,'→',o.cost,'tiles',p.tiles,'→',c.tiles,'sources',p.sources,'→',s.sources);
    }
  }
  assert.equal(reduced,11);assert(compact>=12&&supply>=8&&competing>=5&&shared>=5);
  // No change to a mathematical objective, quota regime, commissioning or
  // archived best count. Existing saves qualify and only the grade changes.
  const m=industrialOrders[0],r=ironRecord!,floor=unpack(r.plan.tiles!);
  const old={cells:floor,count:m.count,done:true,best:r.plan.cost,finishedCost:r.plan.cost,plan:{cost:r.plan.cost,tiles:pack(floor)},production:r};
  assert.equal(currentRecordOf(old,m),r.plan.cost);assert.equal(rating(r.plan.cost,m),2);
  const p={name:'Previous factory',last:1,completed:1,active:industrialStart,legacy:4,stars:30,starCredits:3,scoreVersion:scoreVersion-1};
  assert.equal(parseBackup(JSON.stringify(makeBackup(p,[[orderKey(industrialStart),JSON.stringify(old)]]))).entries.length,1);
  regrade(p,[],[2]);assert.equal(p.stars,2);assert.equal(p.starCredits,3);assert.equal(p.scoreVersion,scoreVersion);
  // Three genuine expansions: the new depots depend on old mathematical
  // machines, not on independent lines placed beside an already built plant.
  for(const [slot,e] of Object.entries(extensions627)){
    const i=Number(slot),m=growthOrders[i],before=growthOrders[i-1];
    const a=unpack(industryProofPlans[e.before].floor),b=unpack(industryProofPlans[e.after].floor),previous=new Map(a.map(c=>[key(c),c]));
    for(const c of b)if(previous.has(key(c)))assert.deepEqual(c,previous.get(key(c)));
    assert(a.every(c=>b.some(t=>key(c)===key(t))));
    legal(a,before);legal(b,m);
    for(const offset of [0,37]){
      assert(run(a,before,offset).qualified);assert(run(b,m,offset).qualified);
    }
    const original=growSite(a,i)!;assert(!run(original,m).qualified);
    const oldHubCount=before.lanes!.length,math=sharedMath(b,m,lane=>lane<oldHubCount?0:1);
    assert.equal(math.length,e.shared);assert(math.every(t=>previous.has(key(t))));
    assert(costOf(b)-costOf(a)<=10,m.name+' extension requires too much rebuilding');
    console.log('Frontier expansion',i,'→',i+1,math.length,'previous processors reused;',costOf(b)-costOf(a),'additional machines;',a.length,'original tiles preserved.');
  }
  assert.equal(Object.keys(extensions627).length,3);
  console.log('6.2.7: ',reduced,'lower machine targets,',compact,'smaller footprints,',supply,'lower supply targets,',competing,'independent architectural trade-offs.');
}
if(process.argv.includes('--industry627'))runIndustry627Tests();
