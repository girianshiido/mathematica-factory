import assert from 'node:assert/strict';
import { createBlueprint, blueprintCells, rotateBlock, normalizeBlock, pasteBlock, blueprintRestriction, validBlueprints } from './src/blueprints';
import { type Cell, exact, layout, levels, industrialStart } from './src/game';
import { num } from './src/math';
import { ProductionTest } from './src/production';
import { flowStatus } from './src/diagnostics';
import { archiveEngineering, betterIndustrialRate, distinctions, engineeringGoals, reserveQuotas, sourceCount } from './src/engineering';
import { pack } from './src/plans';
import { makeBackup, parseBackup } from './src/backups';

export function runEngineeringTests(){
  const cells:Cell[]=[
    {id:'src',res:'i',dir:0,x:5,y:-3},
    {id:'program',program:['conj','sq'],dir:1,flip:true,x:6,y:-3},
    {id:'buffer',mode:3,dir:2,x:6,y:-2},
    {id:'hub',dir:0,x:7,y:-2},
    {id:'feed',dir:0,x:8,y:-3,res:'X',lane:0},
  ];
  const bp=createBlueprint('a-1','  Complex line ',cells);
  assert.equal(bp.name,'Complex line');assert.equal(bp.tiles.length,3);assert(validBlueprints([bp]));
  const original=blueprintCells(bp);let rotated=original;
  for(let i=0;i<4;i++)rotated=rotateBlock(rotated);
  assert.deepEqual(rotated,original);
  cells[1].program![0]='abs';assert.equal(blueprintCells(bp)[1].program![0],'conj');
  const moved=pasteBlock([{id:'hub',dir:0,x:0,y:0}],original,{x:10,y:15})!;
  assert.equal(moved.length,4);assert.deepEqual(moved[1],{id:'src',res:'i',dir:0,x:10,y:15});
  assert.equal(pasteBlock(moved,original,{x:10,y:15}),undefined);
  assert.equal(pasteBlock(moved,original,{x:1e9,y:1e9}),undefined);
  assert(blueprintRestriction(original,{domain:0,wins:0,allControl:false,history:false}));
  assert(blueprintRestriction(original,{domain:2,wins:24,allControl:false,history:false}));
  assert.equal(blueprintRestriction(original,{domain:2,wins:32,allControl:false,history:false}),undefined);
  assert.equal(blueprintRestriction(original,{domain:2,wins:0,allControl:true,history:false}),undefined);
  assert(!validBlueprints([bp,bp]));
  assert(!validBlueprints([{...bp,tiles:pack([{id:'hub',x:0,y:0,dir:0}])}]));
  assert(!validBlueprints([{...bp,tiles:[[0,0,'program',0,null,null,null,null,'sq']]}]));
  const profile={name:'Engineering',last:1,completed:0,active:0,legacy:0,stars:0};
  const b=makeBackup(profile,[['blueprints',JSON.stringify([bp])]]);
  assert.deepEqual(parseBackup(JSON.stringify(b)).entries,b.entries);
  b.entries[0][1]=JSON.stringify([bp,bp]);assert.throws(()=>parseBackup(JSON.stringify(b)));
  // A crossing carries two independent branches. The unconnected source
  // backs up continuously, and an isolated addition lacks two input ports.
  const goal=exact('Ones',0,num(1),'',1,20);
  const m={...goal,lanes:[goal,goal],industrial:{index:0,quotas:[20,20]}};
  const floor:Cell[]=[
    {id:'src',res:'1',dir:0,x:-1,y:0},{id:'cross',dir:0,x:0,y:0},{id:'hub',dir:0,x:1,y:0,lane:0},
    {id:'src',res:'1',dir:1,x:0,y:-1},{id:'hub',dir:1,x:0,y:1,lane:1},
    {id:'src',res:'2',dir:0,x:4,y:0},{id:'add',dir:0,x:9,y:0},
  ];
  const test=new ProductionTest(floor,m,true);while(!test.done)test.step();
  assert(test.qualified);assert.deepEqual(test.counts,[60,60]);
  const d=test.diagnostics!;assert.equal(d.ticks,test.measurementTicks);
  assert.deepEqual([...d.upstream(0)].sort(),['-1,0','0,0','1,0']);
  assert.deepEqual([...d.upstream(1)].sort(),['0,-1','0,0','0,1']);
  assert.equal(d.metrics.get('0,0')?.sent,2*test.measurementTicks/3);
  assert.equal(flowStatus(d.metrics.get('4,0')!,d.ticks),'blocked');
  assert.equal(flowStatus(d.metrics.get('9,0')!,d.ticks),'missing');
  assert.equal(flowStatus(d.metrics.get('-1,0')!,d.ticks),'running');
  const record=test.record()!, bigger={...record,footprint:record.footprint+1,plan:{...record.plan,tiles:pack([...floor,{id:'belt',x:6,y:0,dir:0}])}};
  let archive=archiveEngineering(undefined,bigger);archive=archiveEngineering(archive,record);
  assert.equal(archive.compact,record);assert.equal(archive.supply,record);
  const fewer={...record,footprint:record.footprint+1,plan:{...record.plan,tiles:pack(floor.filter(c=>c.x!==4))}};
  archive=archiveEngineering(archive,fewer);
  assert.equal(archive.compact,record);assert.equal(archive.supply,fewer);assert(sourceCount(fewer)<sourceCount(record));
  const high={...record,counts:[120,120],windows:[[40,40],[40,40],[40,40]],stabilityWindows:record.stabilityWindows!.map(()=>[40,40])};
  assert(betterIndustrialRate(high,record,m));assert(!betterIndustrialRate(record,high,m));
  assert.deepEqual(reserveQuotas(m),[40,40]);assert(distinctions(archive,high,m).reserve);
  assert(!distinctions(archive,{...high,windows:[[40,40],[39,40],[41,40]]},m).reserve);
  assert(engineeringGoals(levels[industrialStart+10]));
  console.log('Blueprints, rotation, atomic paste, licences, save validation, measured flow and independent engineering archives passed.');
}
