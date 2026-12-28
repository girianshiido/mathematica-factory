import assert from 'node:assert/strict';
import {exact, type Cell, type Mission} from './src/game';
import {num} from './src/math';
import {ProductionTest} from './src/production';
import {rankDepots,weakestDiagnosticWindow} from './src/diagnostics';
import {logisticsRevisionOrders} from './src/logistics';
import {logisticsRevisionWitnesses} from './logistics-revision-witnesses';
const tile=(id:string,x:number,y:number,dir=0,extra:Partial<Cell>={}):Cell=>({id,x,y,dir,...extra});
const src=(x:number,y:number,dir=0,res='1')=>tile('src',x,y,dir,{res});
const depot=(x:number,y:number,lane=0,dir=0)=>tile('hub',x,y,dir,{lane});
const one=exact('Ones',0,num(1),'',1,20),two=exact('Twos',0,num(2),'',1,20);
const mission=(quota:number[],lanes=quota.map(()=>one)):Mission=>({...one,lanes,industrial:{index:0,quotas:quota}});
const run=(cells:Cell[],m:Mission,flow=true,accelerate=true)=>{const t=new ProductionTest(cells,m,flow,0,false,accelerate);while(!t.done)t.step();return t;};
export function runDiagnosticsTests(){
  // Missing operand, not the starved conveyor, is the root of D1's failure.
  const missing=[src(-1,0),tile('add',0,0),tile('belt',1,0),depot(2,0),src(-1,5),depot(0,5,1)];
  const t=run(missing,mission([12,12],[two,one])),d=t.diagnostics!;
  assert(!t.qualified);assert.deepEqual(t.counts,[0,60]);assert.equal(d.causes(0)[0].kind,'missing');assert.equal(d.causes(0)[0].x,0);
  assert(!d.causes(1).some(c=>c.kind==='missing'));assert(!d.scope(0).has('0,5'));
  // Splitter blocks because the crossing's horizontal branch goes nowhere;
  // the other channel of that same crossing must remain independent.
  const branch=[src(-1,0),tile('split',0,0),tile('belt',1,0),depot(2,0),tile('cross',0,1,1),tile('belt',0,2,1),
    src(-1,1,0),depot(1,1,1)]; // cross dir=1 exits down and left; replace with right/down below
  branch[4].dir=0;
  const b=run(branch,mission([12,12])),bd=b.diagnostics!;
  assert(b.counts[0]<36);assert.equal(b.counts[1],60);
  assert(bd.causes(0).some(c=>c.kind==='outlet'&&c.x===0&&c.y===2));
  assert(bd.scope(0).has('0,2'));assert(!bd.scope(0).has('-1,1'));
  assert(!bd.scope(1).has('0,2'));assert.equal(bd.status(bd.metrics.get('0,1')!,1),'running');
  assert(!bd.causes(1).some(c=>c.kind==='outlet'));
  // Shared splitter: closed customer can back-pressure another depot, with
  // service observed in the tested condition only.
  const shared=[src(-1,0),tile('split',0,0),depot(1,0),depot(0,1,1,1)];
  const nominal=mission([10,1]),closed={...nominal,depotService:['1'.repeat(60),'1'+'0'.repeat(59)]};
  const normal=run(shared,nominal),load=run(shared,closed);
  assert(normal.operationQualified);assert(!load.operationQualified);
  assert(!normal.diagnostics!.causes(0).some(c=>c.kind==='service'));
  assert(load.diagnostics!.causes(0).some(c=>c.kind==='service'&&c.x===0&&c.y===1));
  assert(load.diagnostics!.scope(0).has('0,1'));
  // Shared supply is not the same as shared mathematical processing.
  assert.deepEqual(normal.diagnostics!.sharedProduction(),{processors:0,sources:1,depots:0});
  const coproduction=[src(-1,0),src(0,-1,1),tile('add',0,0),tile('split',1,0),depot(2,0),depot(1,1,1)];
  const combined=run(coproduction,mission([12,12],[two,two]));
  assert(combined.qualified);assert.deepEqual(combined.diagnostics!.sharedProduction(),{processors:1,sources:2,depots:2});
  const separate=run([src(-1,0),src(0,-1,1),tile('cross',0,0),depot(1,0),depot(0,1,1)],mission([12,12]));
  assert(separate.qualified);assert.deepEqual(separate.diagnostics!.sharedProduction(),{processors:0,sources:0,depots:0});
  // A connected but inactive outlet cannot inflate sharing.
  const conditional=[src(-1,0),src(0,-1,1),tile('switch',0,0),depot(1,0),depot(0,1,1)];
  const gated=run(conditional,mission([12,1]));
  assert(gated.counts[0]>0);assert.equal(gated.counts[1],0);assert.equal(gated.diagnostics!.sharedProduction().sources,0);
  // Errant values, including warm-up, are assigned to their own depot.
  const wrong=run([src(-1,0,0,'2'),depot(0,0),src(-1,4),depot(0,4,1)],mission([10,10]));
  assert(wrong.rejectedByLane[0]>0);assert.equal(wrong.rejectedByLane[1],0);assert.equal(wrong.rejected,wrong.rejectedByLane[0]);assert.equal(wrong.rejectionReason[0],'Wrong object');
  // Tunnel links and cyclic paths remain finite and scoped.
  const tunnel=run([src(-1,0),tile('tunnelIn',0,0),tile('tunnelOut',6,0),depot(7,0)],mission([5]));
  assert.deepEqual([...tunnel.diagnostics!.upstream(0)].sort(),['-1,0','0,0','6,0','7,0'].sort());
  const cycle=[tile('belt',0,0),tile('belt',1,0,1),tile('belt',1,1,2),tile('split',0,1,3),depot(-1,1,0,2)];
  const c=run(cycle,mission([5]));assert(c.diagnostics!.scope(0).size<=cycle.length);assert(!c.qualified);
  // Real worst (not first failing) window and normalized deficit ranking.
  const rows=rankDepots([10,20,10,10],[[9,20,10,10],[3,12,10,10],[8,19,10,10]],[0,0,0,1],[10,10,0,10]);
  assert.deepEqual(rows.map(r=>r.lane),[3,0,1,2]);assert.equal(rows[1].worstWindow,1);assert.equal(rows[1].deficit,7);assert.equal(rows[3].priority,1);
  // Diagnostic observability must never affect certification or archived results.
  for(const m of [nominal,closed]){
    const a=run(shared,m,true),plain=run(shared,m,false),slow=run(shared,m,true,false);
    assert.deepEqual(a.record(),plain.record());assert.deepEqual(a.allWindows,plain.allWindows);
    assert.deepEqual(a.allWindows,slow.allWindows);assert.deepEqual([...a.diagnostics!.metrics],[...slow.diagnostics!.metrics]);
  }
  // Window history must match the measured tick range, including cycles
  // accelerated rather than simulated individually.
  for(const m of [nominal,closed]){
    const fast=run(shared,m,true,true),slow=run(shared,m,true,false);
    const df=fast.diagnostics!,ds=slow.diagnostics!;
    assert.equal(df.windowCount,fast.allWindows.length);
    assert.equal(df.windowAt(-1),undefined);assert.equal(df.windowAt(df.windowCount),undefined);
    let sum=0;
    for(let i=0;i<df.windowCount;i++){
      const window=df.windowAt(i)!;
      assert.equal(window.ticks,60);
      assert.equal(window,df.windowAt(i),'cache selected view');
      assert.deepEqual([...window.metrics],[...ds.windowAt(i)!.metrics]);
      assert.equal(window.metrics.get('1,0')!.sent,fast.allWindows[i][0]);
      sum+=window.metrics.get('1,0')!.sent;
    }
    assert.equal(sum,df.metrics.get('1,0')!.sent);
  }
  // Alternate a fully open and closed collection window. The extended
  // 120-tick pattern deliberately isolates intermittent, not permanent,
  // back-pressure. Only the closed window should flag the second result.
  const paired=[src(-1,0,0,'2'),src(0,-1,1,'3'),tile('dual',0,0,0,{mode:1}),depot(1,0),depot(0,1,1,1)];
  const dualMission={...mission([12,1],[exact('Five',0,num(5),'',1,20),one]),depotService:['1'.repeat(60),'1'.repeat(60)+'0'.repeat(60)]};
  const interrupted=run(paired,dualMission),di=interrupted.diagnostics!;
  const bad=weakestDiagnosticWindow(interrupted.allWindows.map(w=>w[0]),12)!;
  const good=interrupted.allWindows.findIndex(w=>w[0]>=12);
  assert(!interrupted.qualified);assert(bad>=0&&good>=0);
  assert(di.windowAt(bad)!.causes(0).some(c=>c.kind==='dual'&&c.detail.includes('Second result · bottom outlet')));
  assert(di.windowAt(bad)!.causes(0).some(c=>c.kind==='service'&&c.x===0&&c.y===1));
  assert(!di.windowAt(good)!.causes(0).some(c=>c.kind==='dual'));
  assert(!di.windowAt(good)!.causes(0).some(c=>c.kind==='service'));
  assert(di.windowAt(bad)!.metrics.get('0,0')!.held[1]>di.windowAt(good)!.metrics.get('0,0')!.held[1]);
  // Explicit origin shortfalls and rejections should select a measured
  // interval even if it met the ordinary total quota.
  assert.equal(weakestDiagnosticWindow([12,12,12],12,[0,3,1]),1);
  assert.equal(weakestDiagnosticWindow([12,12,12],12,[],[1,0,5]),2);
  assert.equal(weakestDiagnosticWindow([12,12],12),undefined);
  assert.equal(weakestDiagnosticWindow([12,2,5],12,[0,0,4]),1);
  assert(wrong.rejectedByLane[0]>wrong.allWindows.reduce((sum,_,i)=>sum+wrong.rejectedInWindow(i,0),0),'warm-up rejections stay separate');
  assert(wrong.rejectedInWindow(0,0)>0);assert.equal(wrong.rejectedInWindow(0,1),0);
  // Freight operating conditions are independent: no aggregate or
  // window from one condition can leak into a different regime.
  const freight=run(logisticsRevisionWitnesses[8],logisticsRevisionOrders[8]);
  assert(freight.qualified&&freight.regimeTests.length);
  for(const condition of [freight,...freight.regimeTests]){
    const flow=condition.diagnostics!;
    assert.equal(flow.windowCount,3);
    for(let i=0;i<3;i++)for(const hub of condition.factory.nodeList.filter(n=>n.id==='hub')){
      assert.equal(flow.windowAt(i)!.metrics.get(hub.x+','+hub.y)!.sent,condition.windows[i][hub.lane??0]);
    }
  }
  assert.notEqual(freight.diagnostics!.windowAt(0),freight.regimeTests[0].diagnostics!.windowAt(0));
  console.log('Depot cause tracing: missing operand, shared dead-end, independent crossing, closed service, rejection attribution, tunnel, cycle, ranked windows and exact counters.');
}
