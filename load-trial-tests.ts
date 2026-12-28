import {calibrated634} from './src/reference634';
import assert from 'node:assert/strict';
import {LoadTrial,loadScenarios,supportsLoadTrial,betterLoadTrial,loadTrialVersion,legacyLoadTrialVersion,supportsLegacyLoadTrial,loadTrialView} from './src/load-trials';
import {ProductionTest} from './src/production';
import {lateFoundries} from './src/late-foundries';
import {lateFoundryWitnesses} from './late-foundry-witnesses';
import {foundries,foundryIndex} from './src/foundries';
import {coreLoadWitnesses} from './load-trial-witnesses';
import {industrialTechWitnesses} from './industrial-tech-witnesses';
import {type Cell,type Mission,levels,dx,dy} from './src/game';
import {preDistinctionMission as activeMission,activeOrderKey} from './src/campaign5';
import {unpack,costOf,pack} from './src/plans';
import {parseBackup,makeBackup} from './src/backups';
import {technologyAllowed} from './src/research';
const run=(cells:Cell[],m:Mission,version=loadTrialVersion)=>{const t=new LoadTrial(cells,m,false,version);while(!t.done)t.step();return t;};
const normal=(cells:Cell[],m:Mission)=>{const t=new ProductionTest(cells,m);while(!t.done)t.step();return t;};
function buffered(c:Cell[]){
  const cells=structuredClone(c);
  for(const hub of cells.filter(c=>c.id==='hub')){
    const belt=cells.find(b=>b.id==='belt'&&b.x+dx[b.dir]===hub.x&&b.y+dy[b.dir]===hub.y);
    if(belt){belt.id='buffer';belt.mode=3;}
  }
  return cells;
}
export function runLoadTrialTests(){
  let passed=0,causal=0;
  for(const [d,world] of [...foundries,...lateFoundries].entries())for(const [stage,m] of world.entries()){
    if(!supportsLoadTrial(m))continue;
    const i=foundryIndex(d,stage);
    assert.equal(activeMission(i,levels[i]),calibrated634(i,m));
    const ordinary=d<5?unpack(coreLoadWitnesses[i]):unpack(lateFoundryWitnesses[i].base);
    const cells=d===6&&stage===2?buffered(ordinary):ordinary;
    assert(cells.every(c=>technologyAllowed(c.id,[],'research',100)),m.name+' cannot require research');
    assert(normal(cells,m).qualified,m.name+' baseline');
    const t=run(cells,m),r=t.record();
    assert(r,m.name+' / '+JSON.stringify(t.tests.map(t=>t.allWindows))+' rejected '+t.tests.map(t=>t.rejected));
    assert.equal(r.plan.cost,costOf(cells));assert.equal(r.windows.length,1);
    assert(r.windows.every(w=>w.length===12&&w.every(row=>row.every((n,i)=>n>=m.industrial!.quotas[i]))));
    const scenarios=loadScenarios(m);
    assert(scenarios.every(s=>s.depotService!.length===m.lanes!.length&&s.depotService!.every((p,i)=>p.length===60&&p.split('1').length-1>=m.industrial!.quotas[i])));
    assert.equal(scenarios.length,1);
    assert.deepEqual(scenarios[0].depotService,loadScenarios(m,legacyLoadTrialVersion)[1].depotService);
    const plain=d<5?cells.map(c=>c.id==='buffer'?{...c,id:'belt',mode:undefined}:c):ordinary;
    if(plain.some((c,j)=>c.id!==cells[j].id)){
      assert(normal(plain,m).qualified,'Without buffering baseline '+m.name);
      const constrained=run(plain,m);
      assert(!constrained.record(),'Buffers must have a causal benefit '+m.name);
      assert(constrained.tests.some(t=>t.allWindows.some(w=>w.some((n,i)=>n<m.industrial!.quotas[i]))));
      causal++;
    }
    console.log('Load resilience certified',i,m.name,r.plan.cost,'machines');passed++;
  }
  const i=foundryIndex(6,2),m=lateFoundries[1][2],ordinary=unpack(lateFoundryWitnesses[i].base),floor=buffered(ordinary);
  const rec=run(floor,m).record()!;
  assert(betterLoadTrial(rec));assert(!betterLoadTrial(rec,rec));
  const p={name:'Load resilience',last:0,completed:0,active:i,legacy:6,stars:0};
  const save={cells:ordinary,count:0,done:false,loadTrial:rec};
  const validate=(v:unknown)=>parseBackup(JSON.stringify(makeBackup(p,[[activeOrderKey(i),JSON.stringify(v)]])));
  assert.equal(validate(save).entries.length,1);
  const forged=structuredClone(save);forged.loadTrial.windows[0][0][0]++;
  assert.throws(()=>validate(forged),/Invalid save entry/);
  const bad=structuredClone(save);bad.loadTrial.plan={cost:costOf(ordinary),tiles:pack(ordinary)}; // Replace with nonqualifying ordinary factory
  assert.throws(()=>validate(bad),/Invalid save entry/);
  assert(!supportsLoadTrial(levels[0]));
  assert.equal(passed,9);assert.equal(causal,5);
  console.log(passed+' targeted load trials, '+causal+' causal buffering gains, replay-validated archives.');
  // Previously passed batch evidence is retained exactly; old backups must still
  // prove BOTH original schedules. Retired sites can restore a record but not run.
  const legacy=run(floor,m,legacyLoadTrialVersion).record()!;
  assert.equal(legacy.windows.length,2);assert.deepEqual(loadTrialView(legacy,m),rec);
  assert(validate({...save,loadTrial:legacy}));
  const forgedLegacy=structuredClone(legacy);forgedLegacy.windows[0][0][0]++;
  assert.throws(()=>validate({...save,loadTrial:forgedLegacy}),/Invalid save entry/);
  const retiredIndex=186,retired=activeMission(retiredIndex,levels[retiredIndex]),retiredFloor=unpack(lateFoundryWitnesses[retiredIndex].base);
  assert(supportsLegacyLoadTrial(retired)&&!supportsLoadTrial(retired));assert.equal(loadScenarios(retired).length,0);
  const retiredRecord=run(retiredFloor,retired,legacyLoadTrialVersion).record()!;
  assert(retiredRecord);assert.equal(loadTrialView(retiredRecord,retired)?.windows.length,1);
  assert.deepEqual(loadTrialView(retiredRecord,retired)?.plan,retiredRecord.plan);
  assert.throws(()=>new LoadTrial(retiredFloor,retired));
  const retiredSave={cells:retiredFloor,count:0,done:false,loadTrial:retiredRecord};
  assert(parseBackup(JSON.stringify(makeBackup({...p,active:retiredIndex},[[activeOrderKey(retiredIndex),JSON.stringify(retiredSave)]]))));
  const retiredForged={...retiredSave,loadTrial:{...retiredRecord,version:loadTrialVersion,windows:[retiredRecord.windows[1]]}};
  assert.throws(()=>parseBackup(JSON.stringify(makeBackup({...p,active:retiredIndex},[[activeOrderKey(retiredIndex),JSON.stringify(retiredForged)]]))),/Invalid save entry/);
  assert.equal([...foundries,...lateFoundries].flat().filter(supportsLegacyLoadTrial).length,28);
  // Every retained site must have a known meaningful alternative, not just
  // TWO names for equivalent gates. Five standard examples above and these
  // compact examples cover all nine sites (one overlaps).
  for(const [index,tech] of [[26,'constant'],[91,'combined'],[154,'dual'],[221,'combined'],[223,'combined']] as const){
    const w=industrialTechWitnesses.find(w=>w.index===index&&w.tech===tech)!;
    const goal=activeMission(index,levels[index]),c=unpack(w.tiles);
    assert(supportsLoadTrial(goal));assert(normal(c,goal).qualified);
    assert(!run(c,goal).record(),goal.name+' compact plant must lose reserve under intermittent collection');
  }
  // Previously proven research layouts can also reduce the cost of resilient
  // factories. Conversely, a smaller but tightly coupled layout can lose
  // resilience: the stress trial tests an independent engineering objective.
  for(const [index,tech,limit] of [[186,'constant',23],[189,'dual',56],[220,'combined',59],[223,'pipeline',144]] as const){
    const w=industrialTechWitnesses.find(w=>w.index===index&&w.tech===tech)!;
    const goal=activeMission(index,levels[index]),floor=unpack(w.tiles);
    assert(w.cost<limit&&run(floor,goal,supportsLoadTrial(goal)?loadTrialVersion:legacyLoadTrialVersion).record(),index+' / '+tech);
  }
  const compact=industrialTechWitnesses.find(w=>w.index===223&&w.tech==='combined')!;
  const goal=activeMission(223,levels[223]),compactFloor=unpack(compact.tiles);
  assert(normal(compactFloor,goal).qualified);
  assert(!run(compactFloor,goal).record(),'The smallest standard plant need not be resilient');
  console.log('Four independent research savings under load and one cost-versus-resilience trade-off verified.');
}
if(process.argv.includes('--load-trial'))runLoadTrialTests();
