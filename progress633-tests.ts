import assert from 'node:assert/strict';
import {researchWallet,validResearchSave,buyResearch,researchBalance,researchBreakdown,researchComplete,technologyModeFor,technologyAllowed,researchProblem,researchSpent,type Research} from './src/research';
import {phaseDemandDelta} from './src/campaign-path';
import {preCapacityMission as activeMission,activeOrderKey} from './src/campaign5';
import {levels,type Cell,type Mission} from './src/game';
import {compactManual632} from './reference632-witnesses';
import {pilot6214Witnesses} from './pilot6214-witnesses';
import {capacity633Witnesses} from './capacity633-witnesses';
import {unpack,costOf} from './src/plans';
import {pipelineModes} from './src/processors';
import {ProductionTest} from './src/production';
import {LoadTrial,loadScenarios,loadTrialView,loadTrialName,supportsCapacityTrial,supportsLegacyLoadTrial,supportsLoadTrial} from './src/load-trials';
import {makeBackup,parseBackup} from './src/backups';
export function runProgress633Tests(){
  const p={campaign:24,lab:8,industrial:6,frontier:2,daily:10};
  assert.deepEqual(researchBreakdown(p,10),{campaign:6,lab:1,industrial:6,frontier:2,daily:2});
  assert.equal(researchBreakdown(p).daily,1);
  const old:Research=['distribution','priority','constantProcessing'];
  const w=researchWallet(old);
  assert.deepEqual(w,{version:3,owned:old,paid:{constantProcessing:2}});
  assert.equal(researchBalance(p,w,10),15);
  const oldNext=buyResearch('dualProcessing',p,w,10)!;
  assert.equal(oldNext.paid.constantProcessing,2);assert.equal(researchBalance(p,oldNext,10),11);
  assert.equal(buyResearch('constantProcessing',p,w),undefined);
  const v2={version:2,owned:['dualProcessing','constantProcessing'],constantPaid:8};
  assert.deepEqual(researchWallet(v2),{version:3,owned:v2.owned,paid:{dualProcessing:2,constantProcessing:8}});
  const fresh=researchWallet([]);
  assert(researchProblem('constantProcessing',{...p,campaign:63,industrial:100},fresh));
  assert(researchProblem('constantProcessing',{campaign:64,lab:0,industrial:0,frontier:0,daily:0},researchWallet(['dualProcessing'])));
  const late={campaign:64,lab:8,industrial:14,frontier:2,daily:10};
  const bought=buyResearch('constantProcessing',late,fresh)!;
  assert.equal(bought.paid.constantProcessing,16);assert.equal(researchSpent(bought),16);assert.equal(researchBalance(late,bought),18);
  let all=bought;
  for(const id of ['dualProcessing','multiplexing','pipelinedMachining'])all=buyResearch(id,late,all)!;
  assert(researchComplete(all.owned));assert.equal(researchBalance(late,all),0);
  assert(validResearchSave(old));assert(validResearchSave(all));
  assert(!validResearchSave({...bought,paid:{constantProcessing:3}}));assert(!validResearchSave({...bought,paid:{}}));assert(!validResearchSave({...fresh,paid:{constantProcessing:2}}));
  const profile={name:'6.3.8',last:0,completed:0,active:16,legacy:0,stars:0};
  for(const v of [old,v2,oldNext,bought,all]){
    const backup=makeBackup(profile,[['research',JSON.stringify(v)]]);
    assert.deepEqual(parseBackup(JSON.stringify(backup)).entries,backup.entries);
  }
  assert.throws(()=>parseBackup(JSON.stringify(makeBackup(profile,[['research',JSON.stringify({...bought,paid:{constantProcessing:1}})]]))),/Invalid save entry/);
  const modeCases:[number,Pick<Mission,'logistics'|'task'>,string][]=[
    [0,{},'research'],[-1,{},'open'],[-3,{},'open'],[-2,{},'standard'],
    [-2,{task:{routing:true} as any},'daily-routing'],
    [300,{task:{} as any},'lab'],[400,{logistics:{workshop:0} as any},'lab'],[401,{logistics:{} as any},'open']
  ];
  for(const [i,m,mode] of modeCases)assert.equal(technologyModeFor(i,m),mode);
  const run=(cells:Cell[],m:Mission,off=0)=>{const t=new ProductionTest(cells,m,false,off);while(!t.done)t.step();return t;};
  for(const i of [16,17,18]){
    const m=activeMission(i,levels[i]),next=activeMission(i+1,levels[i+1]),delta=phaseDemandDelta(m,next);
    assert.equal(delta.nextTotal,next.industrial!.quotas.reduce((s,n)=>s+n,0));
    assert.deepEqual(delta.added.map(q=>q.to),next.industrial!.quotas.slice(m.industrial!.quotas.length));
    for(const q of delta.raised){assert.equal(q.from,m.industrial!.quotas[q.lane-1]);assert.equal(q.to,next.industrial!.quotas[q.lane-1]);}
    assert(supportsLoadTrial(m)&&supportsCapacityTrial(m)&&!supportsLegacyLoadTrial(m));assert.equal(loadTrialName(m),'Capacity trial');
    assert.equal(m.processing,undefined);
    const trial=loadScenarios(m)[0];
    assert.equal(trial.processing,1);assert.equal(trial.lanes,m.lanes);assert.equal(trial.depotService,undefined);
    assert.deepEqual(trial.industrial!.quotas,i<18?m.industrial!.quotas.map((q,j)=>j<2?30:q):m.industrial!.quotas);
    assert.equal(loadScenarios(m,1).length,0);
    const nominal=unpack(i===16?compactManual632[i]:pilot6214Witnesses[i].base),alternative=unpack(capacity633Witnesses[i]);
    assert(alternative.every(c=>technologyAllowed(c.id,[],'standard')),'ordinary machines suffice');
    for(const off of [0,37]){
      assert(run(nominal,m,off).qualified,'nominal still feasible');
      assert(!run(nominal,trial,off).qualified,'original layout must not pass stricter test');
      assert.equal(run(nominal,{...m,processing:1},off).qualified,i<18,'separate demand and timing effects');
      const proof=run(alternative,trial,off);assert(proof.qualified&&!proof.rejected);
    }
    if(i===18){
      const pipelined=nominal.map(c=>{const mode=pipelineModes.findIndex(p=>p.op===c.id);return mode>=0?{...c,id:'pipeline',mode}:c;});
      for(const off of [0,37])assert(run(pipelined,trial,off).qualified,'pipelining must yield actual capacity');
      assert.equal(costOf(pipelined),costOf(nominal));assert(costOf(pipelined)<costOf(alternative));
    }
    const t=new LoadTrial(alternative,m);while(!t.done)t.step();
    const r=t.record()!;assert(r);assert.deepEqual(loadTrialView(r,m),r);assert.equal(r.plan.cost,costOf(alternative));
    const save={cells:nominal,count:0,done:false,loadTrial:r};
    const check=(v:unknown)=>parseBackup(JSON.stringify(makeBackup({...profile,active:i},[[activeOrderKey(i),JSON.stringify(v)]])));
    assert(check(save));
    const forged=structuredClone(save);forged.loadTrial.windows[0][0][0]++;
    assert.throws(()=>check(forged),/Invalid save entry/);
    console.log('Timed capacity trial',i,'witness',costOf(alternative),'machines',alternative.length,'tiles; nominal intact; verified archives');
  }
  assert(!supportsCapacityTrial(activeMission(19,levels[19])));assert(!supportsCapacityTrial(activeMission(48,levels[48])));
  console.log('6.3.3: research price and migration, RP gates, technology policies, actual expansion demands and three causal timed capacity trials passed.');
}
if(process.argv.includes('--progress633'))runProgress633Tests();
