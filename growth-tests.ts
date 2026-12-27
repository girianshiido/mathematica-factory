import assert from 'node:assert/strict';
import { growthFloor, growthId, growthSlot, growthOrders, growthStages, growSite, recordMilestone, type GrowthProgress } from './src/growth';
import { type Cell } from './src/game';
import {frontier627,industryProofPlans} from './industry627-witnesses';
import { growthPars } from './src/growth-pars';
import { growthPlant } from './build-growth';
import { ProductionTest } from './src/production';
import { archiveEngineering, distinctions, reserveQuotas, sourceCount } from './src/engineering';
import { pack, unpack } from './src/plans';
import { constructionLimit, depotAt } from './src/floor';
import { makeBackup, parseBackup } from './src/backups';
import { eq } from './src/math';

export function runGrowthTests(){
  assert.equal(growthStages.length,10);
  let progress:GrowthProgress={stage:0,records:[],archives:[]};
  const profile={name:'Frontier',last:1,completed:0,active:growthId,legacy:0,stars:0};
  const validate=(save:unknown)=>parseBackup(JSON.stringify(makeBackup(profile,[[growthSlot,JSON.stringify(save)],['hints',JSON.stringify({'growth-phase-0':1,'growth-phase-9':2})]])));
  let prior:Cell[]=growthFloor(0);
  // A moved depot and reserved future depot tile must never be overwritten.
  prior[0]={...prior[0],x:-15,y:-10};
  prior.push({id:'src',res:'3',x:23,y:0,dir:1},{id:'program',program:['sq'],x:23,y:5,dir:0});
  const expanded=growSite(prior,1)!;
  assert.equal(expanded.length,prior.length+2);
  assert.deepEqual(expanded.slice(0,prior.length),prior);
  assert.equal(new Set(expanded.map(c=>c.x+','+c.y)).size,expanded.length);
  assert.deepEqual(depotAt(expanded,0),prior[0]);
  const full=[...prior,...Array.from({length:constructionLimit-prior.length-1},(_,x):Cell=>({id:'belt',dir:0,x,y:100}))];
  assert.equal(growSite(full,1),undefined);
  validate({cells:growthFloor(0),count:0,done:false,growth:progress});

  for(let i=0;i<growthStages.length;i++){
    const m=growthOrders[i],reference=growthPlant(i),reserve=growthPlant(i,true),separate=growthPlant(i,false,true);
    assert.equal(m.growthStage,i);assert.equal(m.lanes!.length,2*(i+1));assert.equal(m.d,Math.floor(i/2));
    const proof=frontier627[i];
    assert.deepEqual(growthPars[i],{machines:reference.cost,compact:proof?industryProofPlans[proof.compact].tiles:Math.min(reference.cells.length,separate.cells.length),sources:proof?industryProofPlans[proof.supply].sources:Math.min(reference.cells.filter(c=>c.id==='src').length,separate.cells.filter(c=>c.id==='src').length)});
    const rec=reference.test.record()!,large=reserve.test.record()!;
    assert(distinctions(undefined,large,m).reserve);
    assert.deepEqual(reserveQuotas(m).slice(0,-2),m.industrial!.quotas.slice(0,-2));
    const a=archiveEngineering(undefined,rec);
    progress=recordMilestone({...progress,stage:i},rec,large,a);
    assert.equal(progress.records.length,i+1);
    assert.equal(progress.archives[i].production,large);
    const save={cells:reference.cells,count:20,done:true,cleared:true,best:rec.plan.cost,finishedCost:rec.plan.cost,plan:{cost:rec.plan.cost,tiles:pack(reference.cells)},production:large,engineering:a,growth:progress};
    validate(save);
    if(i>0){
      const last=growthOrders[i-1];
      assert(last.lanes!.every((l,j)=>eq(l.target!,m.lanes![j].target!)));
      assert(last.industrial!.quotas.every((n,j)=>n<=m.industrial!.quotas[j]));
      const old=unpack(progress.records[i-1].plan.tiles!),site=growSite(old,i)!;
      assert.deepEqual(site.slice(0,old.length),old);
      assert.equal(site.filter(c=>c.id==='hub').length,m.lanes!.length);
      // Without supplying the new depots, even a previous certified plant must fail.
      const t=new ProductionTest(site,m);while(!t.done)t.step();assert(!t.qualified);
    }
    const tampered=JSON.parse(JSON.stringify(save));
    tampered.growth.records[0].windows[0][0]=0;
    assert.throws(()=>validate(tampered));
    if(i===9){
      assert.equal(m.lanes!.length,20);assert(depotAt(reference.cells,19));
      const missing=JSON.parse(JSON.stringify(save));missing.growth.archives.pop();assert.throws(()=>validate(missing));
      const skipped=JSON.parse(JSON.stringify(save));skipped.growth.records.shift();assert.throws(()=>validate(skipped));
      const bad=JSON.parse(JSON.stringify(save));bad.cells=bad.cells.filter((c:Cell)=>c.lane!==19);assert.throws(()=>validate(bad));
    }
    console.log('Frontier certified',i+1,m.name,reference.cost+' machines',reference.cells.length+' tiles','reserve',reserve.cells.length+' tiles');
  }
  console.log('All ten Frontier phases, preserved layouts, quota increases, reserve targets, sequential checkpoints and complete backup validation passed.');
}
