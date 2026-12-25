import assert from 'node:assert/strict';
import { Certification, validationSuite } from './src/certification';
import { Batch, inputOrders } from './src/inputs';
import { type Cell } from './src/game';
import { wired } from './lab-tests';
import { blockCells, translateBlock, extendPlant } from './src/floor';
import { archivePlan, compactSave, materialize, savedLayout, pack, unpack, type SavedPlan } from './src/plans';

export function runCertificationTests() {
  const block:Cell[]=[
    {id:'feed',dir:0,x:0,y:0,lane:0,res:'X'},
    {id:'program',dir:0,x:1,y:0,program:['sq'],flip:true},
    {id:'hub',dir:0,x:2,y:0,lane:0},
    {id:'src',dir:0,x:5,y:0,res:'2'},
  ];
  const selection=blockCells(block,{x:2,y:0},{x:0,y:0},true);
  assert.equal(selection.length,3);
  assert.equal(blockCells(block,{x:0,y:0},{x:2,y:0},false).length,1);
  const moved=translateBlock(block,selection,{x:1,y:0})!;
  assert.deepEqual(moved.slice(0,3),block.slice(0,3).map(c=>({...c,x:c.x+1})));
  assert.equal(translateBlock(block,selection,{x:3,y:0}),undefined);
  assert.deepEqual(block[0],{id:'feed',dir:0,x:0,y:0,lane:0,res:'X'});
  const save:{cells:Cell[],plan?:SavedPlan,best:number}={cells:block,best:1};
  assert(archivePlan(save,true));
  assert.equal(save.plan!.cost,2);
  assert.deepEqual(unpack(JSON.parse(JSON.stringify(pack(block)))),block);
  assert.equal(compactSave(save).plan!.tiles,undefined);
  const disk=materialize(JSON.parse(JSON.stringify(compactSave(save))));
  disk.cells[1].program.push('inv');
  assert.deepEqual(savedLayout(disk),block);
  save.cells=moved.concat({id:'src',x:10,y:2,dir:0,res:'3'});
  assert(!archivePlan(save,true));
  assert.deepEqual(savedLayout(save),block);
  assert(compactSave(save).plan!.tiles);
  assert.equal(save.best,1);
  const factory=extendPlant([{id:'hub',dir:0,x:2,y:0,lane:0}, {id:'belt',dir:0,x:1,y:0}], [{id:'hub',dir:0,x:5,y:0,lane:0},{id:'hub',dir:0,x:5,y:12,lane:1}])!;
  assert.equal(factory.find(c=>c.id==='hub'&&c.lane===0)?.x,2);

  for(const m of inputOrders) {
    const t=m.task!,suite=validationSuite(t,123);
    assert.deepEqual(suite,validationSuite(t,123));
    if(t.history) {
      assert(suite.scenarios.length>=8);
      assert(suite.scenarios.every(s=>s.length===(t.box?24:10)));
      const seen=new Set(suite.scenarios.flat().map(p=>p.join(',')));
      assert(t.domain!.every(p=>seen.has(p.join(','))));
    } else {
      const pairs=suite.scenarios.flat();
      assert.equal(new Set(pairs.map(p=>p.join(','))).size,pairs.length);
      assert.equal(suite.total,t.domain?.length??(t.euclid?78:t.pair?320:1000));
    }
  }
  const binary=validationSuite(inputOrders[27].task!,123);
  assert.equal(new Set(binary.scenarios.map(s=>s.slice(0,6).map(p=>p[0]).join(''))).size,64);
  const run=(i:number,cells=wired(i),cadence=3) => {
    const c=new Certification(cells,inputOrders[i-1],cadence,9231);
    let steps=0;
    while(!c.complete&&!c.issue && steps++<200000)c.step();
    assert(c.complete,inputOrders[i-1].name+' '+JSON.stringify(c.issue)+' '+steps);
    assert.equal(c.processed,c.suite.total);
    console.log('Certified',i,c.suite.total,'rows in',steps,'ticks');
  };
  for(let i=1;i<=72;i++) run(i); // Typed reference factories are tested separately in object-tests.ts.
  // A deliberately wrong circuit can pass some input rows but must not be certified.
  const fake:Cell[]=[{id:'feed',x:0,y:0,dir:0,lane:0,res:'X'}, {id:'hub',x:1,y:0,dir:0,lane:0}];
  const c=new Certification(fake,inputOrders[0],3,1);
  for(let i=0;i<100&&!c.issue;i++)c.step();
  assert(c.issue && !c.complete && c.issue.reason==='Wrong value.');
  const extra=new Batch(inputOrders[0].task!,1,[[7,0]]);
  const value=extra.emit(0,0);
  assert(extra.receive(0,value)&&extra.complete);
  assert(!extra.receive(0,value));
  assert.match(extra.failure!.reason,/Extra shipment/);
  const jam=new Certification(fake.slice(1),inputOrders[0],3,1);
  for(let i=0;i<1000&&!jam.issue;i++)jam.step();
  assert(jam.issue?.reason.includes('timed out'));
  console.log('Block moves, packed independent best plans, complete domain suites, independent streams, failure and timeout passed.');
}
