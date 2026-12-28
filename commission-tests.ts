import assert from 'node:assert/strict';
import {Factory, exact, daily, type Cell, type Mission} from './src/game';
import {ProductionTest,commissionVersion, commissioningTopology,stabilityWindowCount} from './src/production';
import {foundries} from './src/foundries';
import {foundryPlant} from './build-foundries';
import {num} from './src/math';
import {growthOrders,growthSlot,growthId,reviewSlot,reviewMilestone,type GrowthProgress} from './src/growth';
import {growthPlant} from './build-growth';
import {archiveEngineering,hasReserve} from './src/engineering';
import {pack} from './src/plans';
import {makeBackup,parseBackup,serializeBackup} from './src/backups';
import {logisticsRevisionOrders} from './src/logistics';
import {logisticsRevisionWitnesses} from './logistics-revision-witnesses';
import {logisticsRevisionStart} from './src/game';
import {orderKey} from './src/contracts';

export function runCommissionTests(){
  const tile=(id:string,x:number,y:number,dir=0,res?:string,mode?:number):Cell=>({x,y,id,dir,...(res===undefined?{}:{res}),...(mode===undefined?{}:{mode})});
  const src=(x:number,y:number,d=0,v='3')=>tile('src',x,y,d,v),belt=(x:number,y:number,d=0)=>tile('belt',x,y,d);
  const loop=[belt(-50,0),belt(-49,0,1),belt(-49,1,2),belt(-50,1,3)];
  const lane=exact('Three',0,num(3),'',5);
  const m:Mission={...lane,industrial:{index:0,quotas:[15]}};
  const cells=[src(-1,0),belt(0,0),tile('hub',1,0)];
  const run=(cells:Cell[],mission:Mission,legacy=false)=>{const t=new ProductionTest(cells,mission,false,0,legacy);while(!t.done)t.step();return t;};
  for(const mission of [m,lane]){
    const a=run(cells,mission),b=run([...cells,...loop,...Array.from({length:300},(_,i)=>belt(100+i,100))],mission);
    assert(a.qualified&&b.qualified);assert.equal(a.warmup,b.warmup);assert.deepEqual(a.allWindows,b.allWindows);
  }
  // An unrelated loop that crosses the main line does not connect through a Crossing.
  const cross=[src(-1,0),tile('cross',0,0),tile('hub',1,0)];
  const ring=[belt(0,-1,1),belt(0,1,2),belt(-1,1,2),belt(-2,1,3),belt(-2,0,3),belt(-2,-1),belt(-1,-1)];
  assert.deepEqual(commissioningTopology(new Factory(cross,m,()=>{})),commissioningTopology(new Factory([...cross,...ring],m,()=>{})));
  // Exact reproduction from the audit: the first customer receives nothing after
  // counter 243. The old three-window test accepted it; the new one rejects both floors.
  const foundry=foundries[0][0],gated=foundryPlant(0,0).cells.map(c=>({...c}));
  gated.find(c=>c.id==='hub'&&c.lane===0)!.x=24;
  gated.push(belt(20,16),belt(21,16),belt(22,16),tile('switch',23,16),tile('compare',23,15,1,undefined,3),tile('counter',24,15,2),src(25,15,2),src(23,10,1));
  for(let j=11;j<=14;j++)gated.push(tile('mul',23,j,1),src(24,j,2));
  const old=run(gated,foundry,true),oldLoop=run([...gated,...loop],foundry,true);
  assert(old.qualified&&!oldLoop.qualified,JSON.stringify([old.windows,oldLoop.windows]));
  const a=run(gated,foundry),b=run([...gated,...loop],foundry);
  assert.equal(a.warmup,b.warmup);assert.deepEqual(a.allWindows,b.allWindows);assert(!a.qualified&&!b.qualified);assert.equal(a.stabilityWindows.length,stabilityWindowCount);
  assert(a.windows.every(w=>w[0]>=15)&&a.stabilityWindows.some(w=>w[0]<15));
  console.log('Late shutdown',old.windows,'→',a.allWindows,'· unchanged warmup',a.warmup);
  // A genuinely stable memory-bearing branch can qualify, but reserve awards
  // must use the additional observations as well.
  const stable=run([src(-1,0),tile('delay',0,0,0,undefined,0),tile('hub',1,0)],m);
  assert(stable.qualified);assert.equal(stable.record()!.commissionVersion,commissionVersion);
  assert.equal(stable.record()!.stabilityWindows!.length,stabilityWindowCount);
  const altered={...stable.record()!,windows:[[40],[40],[40]],stabilityWindows:Array.from({length:9},()=>[20])};
  assert(!hasReserve(altered,m));
  assert(stable.periodicWindows>0,'Stable delay reaches an exact repeated state');
  const scheduled={...m,depotService:['1'.repeat(46)+'0'.repeat(14)]};
  for(const mission of [m,scheduled]){
    const floor=[src(-1,0),tile('delay',0,0,0,undefined,0),tile('hub',1,0)];
    const fast=new ProductionTest(floor,mission,true),slow=new ProductionTest(floor,mission,true,0,false,false);
    while(!fast.done)fast.step();while(!slow.done)slow.step();
    assert.deepEqual(fast.record(),slow.record());assert.deepEqual(fast.allWindows,slow.allWindows);
    assert.deepEqual([...fast.diagnostics!.metrics],[...slow.diagnostics!.metrics]);
    assert.equal(fast.diagnostics!.ticks,slow.diagnostics!.ticks);
  }
  // The audit's longer delayed shutdown cannot be mistaken for an infinite
  // guarantee, even though its finite-window test still qualifies.
  const late=gated.filter(c=>!(c.x===23&&c.y===10&&c.id==='src'));
  late.push(src(23,8,1),tile('mul',23,9,1),src(24,9,2),tile('mul',23,10,1),src(24,10,2));
  const delayed=run(late,foundry);assert(delayed.qualified);assert.equal(delayed.periodicWindows,0);assert.equal(delayed.allWindows.length,24);
  let lateDeliveries=0;const actual=new Factory(late,foundry,(ok,_,lane)=>{if(ok&&lane===0&&actual.time>9000)lateDeliveries++;},3,1,undefined,true);
  for(let i=0;i<9180;i++)actual.step();assert.equal(lateDeliveries,0);
  // Preserve all later records and the active stage when updating an earlier one.
  const x=growthPlant(0),y=growthPlant(1),rec=x.test.record()!,second=y.test.record()!;
  const legacy={...rec,timingVersion:undefined,commissionVersion:undefined};
  const g:GrowthProgress={stage:1,records:[legacy,second],archives:[{production:legacy,engineering:archiveEngineering(undefined,legacy)},{production:second,engineering:archiveEngineering(undefined,second)}]};
  const updated=reviewMilestone(g,0,rec);
  assert.equal(updated.stage,1);assert.equal(updated.records[0],rec);assert.equal(updated.records[1],second);assert.equal(updated.archives[1],g.archives[1]);
  assert.equal(g.records[0],legacy);assert.equal(reviewMilestone(g,1,rec),g);
  const main={cells:y.cells,count:20,done:true,best:second.plan.cost,plan:second.plan,production:second,engineering:g.archives[1].engineering,growth:updated};
  const draft={cells:x.cells,count:20,done:true,best:rec.plan.cost,plan:rec.plan,production:rec,engineering:updated.archives[0].engineering};
  const profile={name:'Review',last:1,completed:0,active:growthId,legacy:0,stars:0};
  const backup=makeBackup(profile,[[growthSlot,JSON.stringify(main)],[reviewSlot(0),JSON.stringify(draft)]]);
  const imported=parseBackup(serializeBackup(backup));assert.equal(imported.entries.length,2);
  assert.deepEqual(JSON.parse(imported.entries[0][1]).cells,JSON.parse(JSON.stringify(y.cells)));
  assert.throws(()=>parseBackup(serializeBackup({...backup,entries:backup.entries.slice(1)})));
  const bad={...draft,production:{...rec,stabilityWindows:[[0,0]]}};
  assert.throws(()=>parseBackup(serializeBackup({...backup,entries:[backup.entries[0],[reviewSlot(0),JSON.stringify(bad)]]})));
  // Earlier freight backups use the original measurement offset when replayed.
  const freight=logisticsRevisionOrders[0],freightCells=logisticsRevisionWitnesses[0];
  const freightLegacy=run(freightCells,freight,true).record()!;
  assert(freightLegacy&&!freightLegacy.commissionVersion);
  const oldFreight={cells:freightCells,count:20,done:true,best:freightLegacy.plan.cost,plan:freightLegacy.plan,production:freightLegacy};
  assert(parseBackup(serializeBackup(makeBackup({...profile,active:logisticsRevisionStart},[[orderKey(logisticsRevisionStart),JSON.stringify(oldFreight)]]))));
  for(let j=0;j<360;j++){const d=new Date(Date.UTC(2026,0,j+1)).toISOString().slice(0,10),order=daily(d);if(order.d<7&&!order.task)assert.equal(order.difficulty,1+[7,10,14,21].filter(n=>order.par>n).length,d);}
  console.log('Isolated topology, late shutdown, extended evidence, independent Frontier review, backup round-trip and daily size passed.');
}
