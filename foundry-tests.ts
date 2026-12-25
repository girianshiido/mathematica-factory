import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {foundries,foundrySizes,foundryFloor,foundryIndex} from './src/foundries';
import {foundryPars} from './src/foundry-pars';
import {foundryPlant} from './build-foundries';
import {foundryOptimizationWitnesses} from './foundry-optimization-witnesses';
import {type Cell, levels} from './src/game';
import {ProductionTest} from './src/production';
import {engineeringGoals,reserveQuotas,archiveEngineering,hasReserve} from './src/engineering';
import {constructionLimit,extendPlant} from './src/floor';
import {costOf,pack} from './src/plans';
import {orderKey,rating,progressOf} from './src/contracts';
import {campaignScores} from './src/scoring';
import {revisionKey,revised} from './src/revisions';
import {makeBackup,parseBackup} from './src/backups';

export function runFoundryTests(fixtures=false,full=false){
  const tested=new Map<number,Cell[]>();
  for(const [d,world] of foundries.entries())for(const [stage,m] of world.entries()){
    const i=foundryIndex(d,stage),rates=m.industrial!.quotas,prior=world[stage-1];
    assert.equal(revised.get(i),m);
    assert.equal(m.lanes!.length,foundrySizes[stage]);
    assert.equal(m.foundry!.previous,prior?.lanes?.length??0);
    assert(m.par>0&&foundryPars[i]&&engineeringGoals(m)===foundryPars[i]);
    assert.equal(new Set(m.lanes!.map(l=>l.goal)).size,m.lanes!.length,'duplicate cargo '+i);
    assert(rates.every(n=>[20,40,60].includes(n)));
    assert.equal(foundryFloor(m).length,rates.length);
    assert.equal(reserveQuotas(m).length,rates.length);
    if(prior){
      assert.deepEqual(m.lanes!.slice(0,prior.lanes!.length).map(l=>l.goal),prior.lanes!.map(l=>l.goal));
      assert(prior.industrial!.quotas.every((n,j)=>rates[j]>=n));
      assert(prior.industrial!.quotas.some((n,j)=>rates[j]>n));
      assert.deepEqual(reserveQuotas(m).slice(0,prior.lanes!.length),rates.slice(0,prior.lanes!.length));
    }
    if(!full&&!fixtures&&!(d===2&&stage<=1))continue;
    const base=fixtures?JSON.parse(readFileSync('/tmp/mf46-foundry-'+i+'.json','utf8')) as Cell[]:foundryPlant(d,stage).cells;
    const reserve=fixtures?JSON.parse(readFileSync('/tmp/mf46-foundry-reserve-'+i+'.json','utf8')) as Cell[]:foundryPlant(d,stage,true).cells;
    assert.equal(costOf(base),m.par,'machine budget '+i);
    if(!foundryOptimizationWitnesses[i]){
      assert.equal(base.length,foundryPars[i].compact);
      assert.equal(base.filter(c=>c.id==='src').length,foundryPars[i].sources);
    }else{
      assert(base.length>=foundryPars[i].compact);
      assert(base.filter(c=>c.id==='src').length>=foundryPars[i].sources);
    }
    for(const [cells,quota] of [[base,rates],[reserve,reserveQuotas(m)]] as [Cell[],number[]][]){
      assert(cells.length<=constructionLimit&&new Set(cells.map(c=>c.x+','+c.y)).size===cells.length);
      const test=new ProductionTest(cells,{...m,industrial:{index:-1,quotas:quota}});while(!test.done)test.step();
      assert(test.qualified,'Commissioning failed '+i+' '+quota);
      if(cells===reserve)assert(hasReserve(test.record(),m));
    }
    tested.set(i,base);
    if(stage&&tested.has(i-1)){
      const former=tested.get(i-1)!;
      const carried=extendPlant(former,foundryFloor(m),false)!;
      assert.deepEqual(carried.slice(0,former.length),former);
      assert.equal(carried.filter(c=>c.id==='hub').length,m.lanes!.length);
      // A stage is not automatically completed merely because its predecessor
      // was commissioned. New depots and new quotas must really be supplied.
      const fail=new ProductionTest(carried,m);while(!fail.done)fail.step();assert(!fail.qualified);
    }
    console.log('Foundry certified',d,stage+1,costOf(base),base.length,'tiles; reserve',costOf(reserve),reserve.length);
  }
  const i=foundryIndex(2,0),m=foundries[2][0],cells=tested.get(i)!;
  const bad=foundryFloor(m),first=bad[0];bad.push({id:'src',res:'3',x:first.x-1,y:first.y,dir:0});
  const failed=new ProductionTest(bad,m);while(!failed.done)failed.step();assert(failed.rejected>0&&!failed.qualified);
  const t=new ProductionTest(cells,m);while(!t.done)t.step();const production=t.record()!;
  const revisedSave={cells,count:20,done:true,cleared:true,best:m.par,finishedCost:m.par,plan:{cost:m.par,tiles:pack(cells)},production,engineering:archiveEngineering(undefined,production)};
  const originalSave={cells:foundryFloor(m),count:12,done:true,best:levels[i].par};
  const key='mf:test:',data=new Map([[key+orderKey(i),JSON.stringify(originalSave)],[key+revisionKey(i),JSON.stringify(revisedSave)]]);
  const scores=campaignScores({getItem:k=>data.get(k)??null},key);
  assert.equal(progressOf(scores.records).total,1);
  assert.equal(scores.grades[i],3);
  assert.equal(rating(m.par,m),3);
  const profile={name:'Foundry archive',last:0,completed:1,active:i,legacy:2,stars:3};
  const backup=makeBackup(profile,[[orderKey(i),JSON.stringify(originalSave)],[revisionKey(i),JSON.stringify(revisedSave)]]);
  assert.equal(parseBackup(JSON.stringify(backup)).entries.length,2);
  const invalid=structuredClone(revisedSave);invalid.production.windows![0][0]=0;
  assert.throws(()=>parseBackup(JSON.stringify(makeBackup(profile,[[revisionKey(i),JSON.stringify(invalid)]]))),/Invalid save entry/);
  console.log('All 40 foundry targets, staged quotas, '+tested.size+' base/reserve layouts, carry-forward, wrong cargo, separate scores and backup validation passed.');
}
if(process.argv.includes('--foundries'))runFoundryTests(process.argv.includes('--fixtures'),process.argv.includes('--full'));
