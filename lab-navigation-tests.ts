import assert from 'node:assert/strict';
import {labEntry,labEntries,labGroups,labGroupOf,labGroupEntries,labHasWork,labResume,labGroupSection,nextUnfinishedLab} from './src/lab-navigation';
import {labIds,sections,archive} from './src/laboratory';
import {labSlotIndex,levels} from './src/game';
import {visibleOrder} from './src/scoring';
import {activeMission,activeOrderKey} from './src/campaign5';
import {terminals} from './src/inputs';
import {makeBackup,parseBackup} from './src/backups';

export function runLabNavigationTests(){
  const ids=labEntries.map(e=>e.index),first=ids[0],last=ids.at(-1)!;
  assert.equal(ids.length,113);
  assert.deepEqual(labEntries.map(e=>e.slot),labIds);
  assert.equal(new Set(ids).size,ids.length);
  assert(ids.every(i=>visibleOrder(i)&&activeMission(i,levels[i]).task));
  assert.deepEqual(labGroups.flatMap((_,i)=>labGroupEntries(i).map(e=>e.index)),ids);
  assert.deepEqual(labGroups.map((_,i)=>labGroupEntries(i).length),[64,32,17]);
  for(const slot of archive)assert.equal(labEntry(labSlotIndex(slot)),undefined);
  for(const invalid of [-2,0,NaN,1.5,'224',null,{},levels.length])assert.equal(labEntry(invalid),undefined);
  const none=()=>false,all=()=>true;
  const matrix=labEntries.find(e=>sections[e.section].name==='Matrices')!;
  const routing=labEntries.find(e=>sections[e.section].name==='Stream routing')!;
  const fresh=labResume(undefined,undefined,none,none);
  assert.equal(fresh.index,first);assert.equal(fresh.source,'suggested');
  assert.equal(labResume(undefined,undefined,none,none,matrix.section).index,matrix.index);
  assert.equal(labResume(matrix.index,routing.index,none,none).source,'current');
  assert.equal(labResume(matrix.index,routing.index,none,none).index,matrix.index);
  const recent=labResume(1,routing.index,none,none);
  assert.equal(recent.index,routing.index);assert.equal(recent.source,'recent');
  const found=labResume(1,labSlotIndex(107),none,i=>i===matrix.index);
  assert.equal(found.index,matrix.index);assert.equal(found.source,'existing');
  assert.equal(labResume(1,undefined,i=>i===matrix.index,i=>i===matrix.index).index,first);
  assert.equal(labGroupSection(2,recent,none),routing.section);
  assert.equal(labGroupOf(labGroupSection(1,recent,none)!),1);
  assert.equal(labGroupSection(1,recent,all),labGroups[1].sections[0]);
  assert.equal(labGroupSection(3,recent,none),undefined);
  assert.equal(nextUnfinishedLab(last,i=>i!==first),first);
  assert.equal(nextUnfinishedLab(first,i=>i!==matrix.index),matrix.index);
  assert.equal(nextUnfinishedLab(first,all),undefined);
  assert.equal(nextUnfinishedLab(-2,none),undefined);

  const m=activeMission(matrix.index,levels[matrix.index]),floor=terminals(m.task!);
  assert(!labHasWork(undefined,floor));
  assert(!labHasWork({cells:floor},floor));
  assert(!labHasWork({cells:[...floor].reverse().map(c=>c.id==='feed'?{...c,res:'S'+(c.lane!+1)}:c)},floor));
  assert(labHasWork({cells:floor.map((c,i)=>i===0?{...c,x:c.x+1}:c)},floor));
  assert(labHasWork({cells:[...floor,{id:'belt',dir:0,x:0,y:0}]},floor));
  assert(labHasWork({cells:floor,probes:[[1]]},floor));

  const entries:[string,string][]=[['lastLab',JSON.stringify(matrix.index)],[activeOrderKey(matrix.index),JSON.stringify({cells:floor,done:false,count:0})]];
  const p={name:'Lab navigation',last:1,completed:0,active:0,legacy:0,stars:0};
  const backup=makeBackup(p,entries);
  const restored=parseBackup(JSON.stringify(backup));
  assert.deepEqual(restored.entries,entries);
  assert.equal(labResume(0,JSON.parse(restored.entries[0][1]),none,none).index,matrix.index);
  for(const bad of [0,-2,labSlotIndex(107),String(matrix.index),null]){
    assert.throws(()=>parseBackup(JSON.stringify(makeBackup(p,[['lastLab',JSON.stringify(bad)]]))),/Invalid save entry: lastLab/);
  }
  assert.equal(parseBackup(JSON.stringify(makeBackup(p,entries.slice(1)))).entries.length,1);
  console.log('Lab navigation: 113 active orders, 3 families, legacy evidence, resume, wrapped progression, retired slots and backup round-trip OK');
}
