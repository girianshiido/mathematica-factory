import assert from 'node:assert/strict';
import {Factory, type Mission, type Cell} from './src/game';
import {processingTicks,timingCurrent,timingVersion} from './src/timing';
import {ProductionTest} from './src/production';
import {num,eq,source} from './src/math';
import {currentRecordOf} from './src/scoring';
import {reserveQuotas} from './src/engineering';
export function runTimingTests(){
  const mission:Mission={name:'Timing',d:4,goal:'4',par:2,count:1,test:v=>eq(v,num(4))};
  const line:Cell[]=[{id:'src',res:'2',x:0,y:0,dir:0},{id:'sq',x:1,y:0,dir:0},{id:'hub',x:2,y:0,dir:0}];
  function measure(cells:Cell[],m:Mission){let count=0;const f=new Factory(cells,m,ok=>{assert(ok);if(f.time>60)count++;},1);for(let i=0;i<120;i++)f.step();return count;}
  assert.equal(measure(line,mission),60);
  assert.equal(measure(line,{...mission,processing:1}),30);
  assert.equal(measure(line,{...mission,processing:2}),30);
  const inv:Cell[]=[{...line[0],res:'I'},{...line[1],id:'inv'},line[2]];
  assert.equal(measure(inv,{...mission,processing:2,test:v=>eq(v,source('I'))}),15);
  const m={...mission,processing:2 as const,industrial:{index:0,quotas:[15]}};
  const test=new ProductionTest(inv,{...m,test:v=>eq(v,source('I'))});while(!test.done)test.step();
  assert(test.qualified);assert(test.windows.every(w=>w[0]===15));assert.equal(test.record()?.timingVersion,timingVersion);
  assert.equal(processingTicks({id:'constant',mode:5},m),3);
  assert.equal(processingTicks({id:'dual',mode:2},m),3);
  assert.equal(processingTicks({id:'program',program:['sq','inv']},m,[num(2)]),5);
  assert.equal(processingTicks({id:'inv'},m,[num(2)]),3);
  assert.equal(processingTicks({id:'program',program:['det','inv']},m,[source('I')]),5);
  assert.equal(processingTicks({id:'add'},m),1);
  assert.equal(timingCurrent(undefined,m),false);assert(timingCurrent(test.record(),m));assert(timingCurrent(undefined,mission));
  assert.deepEqual(reserveQuotas(m),[30]);
  const parallel:Cell[]=[line[0],line[1],{id:'src',res:'2',x:2,y:-2,dir:1},{id:'sq',x:2,y:-1,dir:1},{id:'merger',x:2,y:0,dir:0},{id:'hub',x:3,y:0,dir:0}];
  assert.equal(measure(parallel,{...mission,processing:2}),60);
  const current={done:true,best:2,production:test.record()};
  assert.equal(currentRecordOf(current,m),2);
  assert.equal(currentRecordOf({...current,production:{...current.production,timingVersion:undefined}},m),Infinity);
  console.log('Machining timing, exact delivery cadence, configurable processors and certification version passed.');
}
if(process.argv.includes('--timing'))runTimingTests();
