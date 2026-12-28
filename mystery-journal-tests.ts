import assert from 'node:assert/strict';
import {inputOrders} from './src/inputs';
import {layout,baseOrders,Factory,labSlotIndex,levels,lab628Orders} from './src/game';
import {mysteryJournal,compareObservations,comparisonPair,observedTest} from './src/mystery-journal';
import {probeError,query,PROBES} from './src/laboratory';
import {Certification,validationSuite} from './src/certification';
import {wired} from './lab-tests';
import {revisedLabWitness} from './lab628-tests';
import {activeMission} from './src/campaign5';

export function runMysteryJournalTests(){
  let count=0,experiments=0;
  for(const [i,old] of inputOrders.entries()){
    if(!old.task?.box)continue;
    const slot=i+1,index=labSlotIndex(slot),m=activeMission(index,levels[index]),t=m.task!,probes:number[][]=[];
    for(const [x,y] of t.domain!){
      const input=t.history?[x,x]:t.pair?[x,y]:[x];
      if(!probeError(t,probes,input))probes.push(input);
      if(probes.length===PROBES)break;
    }
    const original=JSON.stringify(probes),journal=mysteryJournal(t,probes);
    assert.equal(journal.length,t.box.length+probes.length);
    assert.equal(JSON.stringify(probes),original,'reading the journal does not consume probes');
    assert.deepEqual(journal.map(o=>o.output),journal.map(o=>query(t,o.input)));
    assert(mysteryJournal(t,[...probes,[999999]]).length===journal.length);
    const cells=lab628Orders.has(index)?revisedLabWitness(slot):wired(slot),floor=JSON.stringify(cells);
    for(const cadence of [1,3]){
      const {observations,test}=observedTest(cells,m,cadence,probes);
      assert.equal(test.suite.scenarios.length,journal.length);
      assert.deepEqual(observations,journal);
      while(!test.complete&&!test.issue)test.step();
      assert(test.complete,slot+' at '+cadence+' '+JSON.stringify(test.issue));
      assert.equal(test.accepted,test.suite.total);
      assert.equal(JSON.stringify(cells),floor);
    }
    // Hidden certification remains independent of the particular probe history.
    const official=new Certification(cells,m,3,121);
    assert.deepEqual(official.suite,validationSuite(t,121));
    assert(!official.complete);
    count++;experiments+=journal.length;
  }
  assert.equal(count,16);
  const m=inputOrders[68],t=m.task!;
  const probes=[[2,3,4,5],[2,3,8,5],[2,3]];
  assert(probes.every(v=>!probeError(t,[],v)));
  const journal=mysteryJournal(t,probes),a=journal.at(-3)!,b=journal.at(-2)!,c=journal.at(-1)!;
  const difference=compareObservations(a,b);
  assert.equal(difference.prefix,2);assert.equal(difference.firstInput,3);assert.equal(difference.firstOutput,3);assert(!difference.ends);
  assert.deepEqual(difference.rows[2],{position:3,aInput:4,bInput:8,aOutput:7,bOutput:11});
  const short=compareObservations(a,c);assert(short.ends);assert.equal(short.prefix,2);assert.equal(short.firstOutput,undefined);assert.equal(short.rows[2].bInput,undefined);
  assert.equal(comparisonPair(journal)[1],journal.length-1);
  // A deliberately wrong pass-through factory fails on a known observation,
  // leaving the player's running batch, floor and saved observations intact.
  const floor=layout(baseOrders.length+68),feed=floor.find(c=>c.id==='feed')!,hub=floor.find(c=>c.id==='hub')!;
  const wrong=wired(69).filter(c=>c.id==='hub'||c.id==='feed');
  // Empty plant must time out, not reveal a hidden value or pass certification.
  const live=new Factory(floor,m,()=>{},3,762);
  live.step();const time=live.time,liveRows=JSON.stringify(live.batch!.rows);
  const d=observedTest(wrong,m,3,probes);
  while(!d.test.issue&&!d.test.complete)d.test.step();
  assert(d.test.issue&&!d.test.complete);
  assert.equal(d.test.issue.test,1);
  assert.deepEqual(d.test.issue.input,[d.observations[0].input[0]]);
  assert.equal(live.time,time);assert.equal(JSON.stringify(live.batch!.rows),liveRows);
  assert.throws(()=>observedTest([],inputOrders[0],3));
  assert.equal(feed.id,'feed');assert.equal(hub.id,'hub');
  console.log(count+' black boxes, '+experiments+' observed experiments at two cadences; comparisons, isolated failure, no hidden domain leakage passed.');
}
if(process.argv.includes('--mystery-journal'))runMysteryJournalTests();
