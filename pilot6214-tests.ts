import {calibrated632} from './src/reference632';
import assert from 'node:assert/strict';
import {pilot6214,pilot6214Key} from './src/pilot6214';
import {pilot6214Pars} from './src/pilot6214-pars';
import {pilot6214TechWitnesses} from './pilot6214-tech-witnesses';
import {pilot6214Witnesses} from './pilot6214-witnesses';
import {foundryReserves6214} from './src/foundry-reserves6214';
import {foundryReserves6214Witnesses} from './foundry-reserves6214-witnesses';
import {lateFoundryWitnesses} from './late-foundry-witnesses';
import {preCapacityMission as activeMission,activeOrderKey,retiredCampaignMission,retiredCampaignKey,campaign5Floor} from './src/campaign5';
import {Factory,levels,type Cell,type Mission,catalog,resources} from './src/game';
import {ProductionTest} from './src/production';
import {costOf,pack,unpack} from './src/plans';
import {reserveQuotas,engineeringGoals,hasReserve,reserveScore,distinctions} from './src/engineering';
import {FlowDiagnostics} from './src/diagnostics';
import {rating} from './src/contracts';
import {technologyAllowed} from './src/research';
import {constructionLimit,extendPlant} from './src/floor';
import {synthesisResults,priorPilotCommissioned,commissioned} from './src/campaign-path';
import {campaignScores,currentScores} from './src/scoring';
import {makeBackup,parseBackup} from './src/backups';
import {achievementLabel,migrateAchievements} from './src/achievements';
import {buy,hintsFor} from './src/hints';
import {q,num,make,vec,I,eq,mul,add,op,zero,type V} from './src/math';
import {witnesses as w0} from './campaign5-witnesses-0';

const key=(c:Cell)=>c.x+','+c.y;
const mathematical=(c:Cell)=>!['hub','belt','cross','src','split','merger','tunnelIn','tunnelOut'].includes(c.id);
const run=(cells:Cell[],m:Mission,off=0,revision=2)=>{const t=new ProductionTest(cells,m,false,off,false,true,revision);while(!t.done)t.step();return t;};
const minima=(t:ProductionTest)=>t.counts.map((_,i)=>Math.min(...t.allWindows.map(w=>w[i])));
const sources=(cells:Cell[])=>cells.filter(c=>c.id==='src').length;
function legal(c:Cell[],m:Mission){
 assert(c.length<=constructionLimit&&new Set(c.map(key)).size===c.length);
 assert.deepEqual(c.filter(t=>t.id==='hub').map(t=>t.lane).sort((a,b)=>a!-b!),m.lanes!.map((_,i)=>i));
 assert(c.every(t=>technologyAllowed(t.id,[],'standard')&&catalog[t.id][3]<=m.d&&(!t.program||t.program.every(k=>catalog[k][3]<=m.d))&&(t.id!=='src'||resources(m.d).includes(t.res!))));
}
function verifyMath(){
 const expect=(i:number,values:V[])=>{const lanes=pilot6214.get(i)!.lanes!;assert.equal(lanes.length,values.length);values.forEach((v,j)=>assert(eq(lanes[j].target!,v),lanes[j].name));};
 expect(23,[391,69,323,759,4199,4958,266,12].map(x=>num(x)));
 expect(55,[[5,7],[7,19],[19,64],[64,83],[7,64],[19,83],[5,83],[2519,5312]].map(([a,b])=>num(a,b)));
 const c=(a:number,b:number,d:number)=>make('c',q(a,d),q(b,d));
 expect(87,[c(3,4,5),c(5,12,13),c(-33,56,65),c(-2047,-3696,4225),num(-66,65),num(112,65),num(-8188,4225),num(-7392,4225)]);
 const p=(...v:[number,number][])=>make('p',...v.map(([a,b])=>q(a,b)));
 expect(119,[p([0,1],[-1,2],[1,2]),p([1,1],[0,1],[-1,1]),p([0,1],[1,2],[1,2]),p([3,1],[-1,1],[-2,1]),p([3,1],[3,2],[1,2]),p([0,1],[-3,2],[-1,2]),p([-2,1],[-1,1],[4,1]),p([-6,1],[-6,1],[19,2],[11,2],[2,1])]);
 const mat=(...a:number[])=>vec('m',...a),A=mat(-2,4,-1,2),B=mat(1,-1,1,-1);
 const P=mul(A,B),Q=mul(B,A),S=add(mul(num(2),P),mul(num(3),Q)),T=add(mul(num(3),A),mul(num(2),B));
 assert(zero(mul(A,A))&&zero(mul(B,B))&&zero(mul(P,Q))&&eq(add(P,Q),I));
 expect(151,[A,B,P,Q,S,T,mul(S,T),add(op('inv',S),T)]);
}
export function runPilot6214Tests(){
 verifyMath();
 assert.equal(pilot6214.size,40);assert.equal(Object.keys(pilot6214Witnesses).length,40);
 let oldTotal=0,total=0,compact=0,supply=0,capacityOnly=0,sharedPhases=0;
 for(const [i,m] of pilot6214){
  const old=retiredCampaignMission(i,levels[i]),w=pilot6214Witnesses[i],g=pilot6214Pars[i],b=unpack(w.base),r=unpack(w.reserve),quotas=m.industrial!.quotas;
  assert.equal(activeMission(i,levels[i]),calibrated632(i,m));assert.equal(activeOrderKey(i),pilot6214Key(i));assert.notEqual(activeOrderKey(i),retiredCampaignKey(i));assert(old.foundry?.pilot);
  assert.equal(m.foundry!.previous,old.foundry!.previous);assert.equal(m.lanes!.length,old.lanes!.length);
  assert.equal(new Set(m.lanes!.map(l=>l.goal)).size,m.lanes!.length,'duplicate cargo '+m.name);
  assert.equal(campaign5Floor(m).length,m.lanes!.length);assert.equal(m.par,costOf(b));assert.equal(m.par,g.machines);assert.equal(rating(m.par,m),3);
  assert.deepEqual(reserveQuotas(m),g.reserve);assert(g.reserve.every((v,j)=>v>=quotas[j]&&v<=60&&v%5===0));
  assert.equal(engineeringGoals(m),g);assert.equal(g.compact,Math.min(b.length,r.length));assert.equal(g.sources,Math.min(sources(b),sources(r)));
  compact+=Number(g.compact<b.length);supply+=Number(g.sources<sources(b));
  legal(b,m);legal(r,m);
  const a=run(b,m),extra=run(r,m);
  assert(a.qualified&&extra.qualified&&a.rejected===0&&extra.rejected===0,m.name);
  assert.deepEqual(minima(run(b,m,0,1)),w.min);assert.deepEqual(minima(run(r,m,0,1)),w.reserveMin);
  assert(!hasReserve(a.record(),m),'Trivial reserve '+m.name);
  assert(hasReserve(extra.record(),m),'Unproven reserve '+m.name);
  const ao=run(b,m,37),ro=run(r,m,37);
  assert(ao.qualified&&ro.qualified&&hasReserve(ro.record(),m)&&!hasReserve(ao.record(),m),m.name+' offset');
  assert(distinctions({compact:b.length<=r.length?a.record():extra.record()},undefined,m).compact);
  assert(distinctions({supply:sources(b)<=sources(r)?a.record():extra.record()},undefined,m).supply);
  if(m.foundry!.stage){
    const previous=pilot6214.get(i-1)!,oldCells=unpack(pilot6214Witnesses[i-1].base);
    assert.deepEqual(m.lanes!.slice(0,previous.lanes!.length),previous.lanes);
    assert(previous.industrial!.quotas.every((n,j)=>n<=quotas[j]));
    if(previous.lanes!.length===m.lanes!.length){
      assert(previous.industrial!.quotas.some((n,j)=>n<quotas[j]));assert(!run(oldCells,m).qualified,'No-op capacity phase '+m.name);capacityOnly++;
    }else{
      const carried=extendPlant(oldCells,campaign5Floor(m),false)!;
      assert.deepEqual(carried.slice(0,oldCells.length),oldCells);assert.equal(carried.filter(c=>c.id==='hub').length,m.lanes!.length);
      assert(!run(carried,m).qualified,'New customers cannot be automatically certified');
    }
  }
  for(const l of m.lanes!){const [lead,route]=hintsFor(l);assert(lead&&route&&lead!==route);}
  assert(buy(5,{},pilot6214Key(i),1)&&buy(5,{},pilot6214Key(i),2));
  oldTotal+=old.par;total+=m.par;sharedPhases+=Number(w.shared>0);
  console.log('6.2.14 pilot',i,m.name,old.par,'→',m.par,'machines; reserve',g.reserve.join('/'),'shared',w.shared);
 }
 assert(total<oldTotal&&capacityOnly===9&&sharedPhases>=25&&compact>=3&&supply>=3);
 // A forward-planned predecessor can be extended with exactly the same tiles,
 // preserving every prior customer and several computed mathematical streams.
 for(const [i,variant,shared,added] of [[19,'base',5,2],[53,'base',2,3],[83,'base',8,1],[117,'base',5,2],[149,'base',3,8],[151,'reserve',11,2]] as const){
  const m=pilot6214.get(i)!,prior=pilot6214.get(i-1)!,n=prior.lanes!.length,c=unpack(pilot6214Witnesses[i][variant]);
  const diag=new FlowDiagnostics(new Factory(c,m,()=>{},3));
  const upstream=new Set(Array.from({length:n},(_,j)=>Array.from(diag.upstream(j))).flat()),downstream=new Set(Array.from({length:m.lanes!.length-n},(_,j)=>Array.from(diag.upstream(n+j))).flat());
  const before=c.filter(t=>upstream.has(key(t)));
  assert.equal(c.filter(t=>mathematical(t)&&upstream.has(key(t))&&downstream.has(key(t))).length,shared);
  assert.equal(costOf(c)-costOf(before),added);legal(before,prior);
  for(const off of [0,37])assert(run(before,prior,off).qualified&&run(c,m,off).qualified);
  assert(before.every(t=>c.some(v=>key(t)===key(v)&&JSON.stringify(v)===JSON.stringify(t))));
  console.log('Extension',i,shared,'old processors reused,',added,'additional machines,',before.length,'unchanged tiles');
 }
 // Optional reserve updates must not invalidate previously commissioned nominal
 // factories. Four stronger targets are proven; the redundant fifth is absent.
 for(const [key,quotas] of Object.entries(foundryReserves6214)){
  const i=Number(key),m=activeMission(i,levels[i]),base=unpack(lateFoundryWitnesses[i].base);
  assert.deepEqual(m.industrial!.reserve,quotas);
  const a=run(base,m),r=a.record();assert(r&&a.qualified&&!hasReserve(r,m),m.name);
  if(i===185){assert.deepEqual(quotas,m.industrial!.quotas);assert.equal(reserveScore(r,m),0);continue;}
  const extra=unpack(foundryReserves6214Witnesses[i]);legal(extra,m);
  for(const off of [0,37,180])assert(hasReserve(run(extra,m,off).record(),m),'Reserve proof '+i);
 }
 // Researched processors are advantageous, but ordinary proofs above keep
 // every contract independent of research. The player gets no solved-level list.
 const techs=new Set<string>();let gains=0;
 for(const [key,w] of Object.entries(pilot6214TechWitnesses)){
  const m=pilot6214.get(Number(key))!,cells=unpack(w.tiles);
  assert(w.cost===costOf(cells)&&w.cost<m.par&&cells.some(c=>c.id===w.tech));
  assert(cells.every(c=>technologyAllowed(c.id,[],'open')&&catalog[c.id][3]<=m.d));
  for(const off of [0,37])assert(run(cells,m,off).qualified);
  gains+=m.par-w.cost;techs.add(w.tech);
 }
 assert(Object.keys(pilot6214TechWitnesses).length>=10&&techs.size>=2&&gains>100);
 console.log('Optional research savings:',Object.keys(pilot6214TechWitnesses).length,'physically certified alternatives;',gains,'machines saved.');
 // Archive migration: old production and achievement survive, current cargo
 // needs a new factory, previously opened domains and large foundry stay open.
 const i=16,old=retiredCampaignMission(i,levels[i]),m=activeMission(i,levels[i]),oldFloor=unpack(w0[i]),newFloor=unpack(pilot6214Witnesses[i].base);
 const saved=(floor:Cell[],mission:Mission)=>{const r=run(floor,mission).record()!;assert(r);return {cells:floor,count:mission.count,done:true,cleared:true,best:r.plan.cost,finishedCost:r.plan.cost,plan:r.plan,production:r,commissionVersion:r.commissionVersion};};
 const oldSave=saved(oldFloor,old),oldKey=retiredCampaignKey(i),newKey=activeOrderKey(i);
 const bank=new Map([[oldKey,JSON.stringify(oldSave)]]),store={getItem:(k:string)=>bank.get(k)??null};
 assert(priorPilotCommissioned(store,'',i));assert(synthesisResults(store,'')[0]);
 assert(!run(oldFloor,m).qualified);
 assert.equal(currentScores(store,'').records[i],undefined);assert.equal(campaignScores(store,'').records[i],oldSave.best);
 assert(achievementLabel(oldKey)?.kind.includes('Previously earned'));
 const ledger=migrateAchievements(store,'',[oldKey],{[oldKey]:1});assert(ledger[oldKey]);
 const profile={name:'Existing industrial plant',active:i,legacy:0,stars:3,completed:1,last:1};
 assert(parseBackup(JSON.stringify(makeBackup(profile,[[oldKey,JSON.stringify(oldSave)],['achievements',JSON.stringify(ledger)],['hints',JSON.stringify({[oldKey]:3})]]))));
 const newSave=saved(newFloor,m);assert(commissioned(newSave,m));bank.set(newKey,JSON.stringify(newSave));
 assert.equal(currentScores(store,'').grades[i],1);assert(priorPilotCommissioned(store,'',i));
 assert(parseBackup(JSON.stringify(makeBackup(profile,[[oldKey,JSON.stringify(oldSave)],[newKey,JSON.stringify(newSave)],['hints',JSON.stringify({[newKey]:1})],['achievements',JSON.stringify(ledger)]]))));
 console.log('6.2.14: 40 new physical pilot references, '+oldTotal+' → '+total+' machines, '+capacityOnly+' meaningful capacity-only phases, '+compact+' compact and '+supply+' source targets from independent layouts; five reserve revisions and migration passed.');
}
if(process.argv.includes('--pilot6214-tests'))runPilot6214Tests();
