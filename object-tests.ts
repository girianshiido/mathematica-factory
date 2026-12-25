import assert from 'node:assert/strict';
import { Factory, layout, baseOrders, type Mission, type Cell } from './src/game';
import { Batch, inputOrders, asValue } from './src/inputs';
import { Certification } from './src/certification';
import { objectReferences, objectTasks } from './src/object-lab';
import { wire, merge, machineCount } from './wiring';
import { eq, op, num, str, vec } from './src/math';
const start=72;
export function objectWired(i:number) {
  const expr=objectReferences[i-start-1],cells=layout(baseOrders.length+i-1);
  // Try both counts and physical topology; only accept layouts that pass real
  // simulation on all admissible object cases.
  const options=[
    wire(expr,cells,false),wire(expr,cells),wire(merge(expr,false),cells),wire(merge(expr),cells)
  ].filter(a=>a.length<=2500).sort((a,b)=>machineCount(a)-machineCount(b)||a.length-b.length);
  assert(options.length,'No feasible candidate for '+i);
  const m=inputOrders[i-1];
  for(const plan of options){
    const c=new Certification(plan,m,3,23189);
    let steps=0;while(!c.complete&&!c.issue&&steps++<200000)c.step();
    if(c.complete)return plan;
  }
  throw Error('All candidate layouts failed for '+i+' '+m.name);
}
export function runObjectTests(){
  let total=0;
  for(let i=73;i<=104;i++){
    const m=inputOrders[i-1],t=m.task!;
    const b=new Batch(t,31);
    assert(b.rows.every(r=>r.objects&&r.expected.length===t.outputs.length));
    assert.equal(new Set(b.rows.map(r=>r.input.join(','))).size,10);
    const plan=objectWired(i);
    assert.equal(machineCount(plan),m.par,m.name);
    for(const cadence of [1,2,3]){
      const f=new Factory(plan,m,()=>{},cadence,724);
      for(let j=0;j<plan.length+200&&!f.batch?.complete&&!f.batch?.failure;j++)f.step();
      assert(f.batch?.complete,m.name+' practice at '+cadence+' · '+JSON.stringify(f.batch?.failure));
    }
    const certify = new Certification(plan,m,1,234);
    for(let j=0;j<200000&&!certify.issue&&!certify.complete;j++)certify.step();
    assert(certify.complete,m.name+' faster full domain '+JSON.stringify(certify.issue));
    total+=certify.suite.total;
    console.log('Object Lab',i,m.name,m.par,'machines,',plan.length,'tiles,',certify.suite.total,'cases');
  }
  // Bank values reused in two rows must have different provenance.
  const task=objectTasks[0], row=task.domain![0],batch=new Batch(task,1,[row,row]);
  const a=batch.emit(0,0),b=batch.emit(1,0),a1=batch.emit(0,1);
  assert(a!==a1&&eq(a,a1));
  assert(batch.receive(0,batch.trace(asValue(batch.rows[0].expected[0]),[a,b])));
  assert(!batch.receive(0,batch.trace(asValue(batch.rows[1].expected[0]),[a1,b])));
  assert.equal(batch.failure?.reason,'Input rows out of order.');
  const adj=objectTasks[24],singular=vec('m',1,2,2,4);
  assert(eq(adj.object!.expected(singular,num(0))[0],vec('m',4,-2,-2,1)));
  const unit=objectTasks[8].object!.expected(vec('c',1,1),num(0))[0];
  assert(eq(op('abs',unit),num(1)));
  console.log(total,'fully certified object input cases; typed tags and independent matrix/complex identities passed.');
}
