import assert from 'node:assert/strict';
import {inputSymbol,inputSymbols,stationSymbol} from './src/input-symbols';
import {objectTasks} from './src/object-lab';
import {object629Tasks} from './src/object629';
import {Batch,asValue,terminals} from './src/inputs';
import {activeMission,activeOrderKey} from './src/campaign5';
import {levels,labSlotIndex,type Cell} from './src/game';
import {eq,num,vec} from './src/math';
import {makeBackup,parseBackup} from './src/backups';

export function runInputSymbolTests(){
  const actual=(slot:number)=>activeMission(labSlotIndex(slot),levels[labSlotIndex(slot)]).task!;
  for(const [i,t] of objectTasks.entries()){
    const d=t.object!.d;
    const expected=d===2?['z','w']:d===3?['P',i===22||i===23?'a':'Q']:d===4?['A','B']:['X','Y'];
    assert.deepEqual(inputSymbols(t),expected.slice(0,t.pair?2:1),t.name);
    const live=actual(i+73);
    assert.deepEqual(inputSymbols(live),inputSymbols(object629Tasks.get(i+73)??t),live.name);
    for(const c of terminals(live).filter(c=>c.id==='feed')){
      assert.equal(c.res,c.lane?'Y':'X');
      assert.equal(stationSymbol(live,c),inputSymbol(live,c.lane!));
    }
  }
  for(const [slot,names] of [[85,['a','b']],[86,['z','w']],[87,['z','w']],[89,['P','Q']],[90,['P']],[92,['P']],[94,['P','Q']],[95,['P','a']],[96,['P','a']],[98,['A','B']],[100,['A','λ']],[103,['A','P']]] as const)
    assert.deepEqual(inputSymbols(actual(slot)),names,actual(slot).name);
  assert.equal(stationSymbol(undefined,{res:'S3',lane:2}),'S3');
  assert.equal(stationSymbol(undefined,{res:'X',lane:0}),'X');
  const root=actual(95);
  assert.equal(root.name,'Multiple-root detector');
  for(const [p,a,want] of [
    [vec('p',0,1),num(0),0],
    [vec('p',0,0,1),num(0),1],
    [vec('p',0,0,0,1),num(0),1],
    [num(0),num(2),1],
    [num(1),num(0),0],
    [vec('p',-1,3,-3,1),num(1),1],
    [vec('p',-1,3,-3,1),num(0),0],
  ] as const)assert(eq(root.object!.expected(p,a)[0],num(want)));
  const batch=new Batch(root,1,[root.domain![0]]);
  const answer=asValue(batch.rows[0].expected[0]);
  assert(!batch.receive(0,batch.trace(answer,[batch.emit(0,0)])));
  assert.equal(batch.failure?.reason,'Use both P and a.');
  const ok=new Batch(root,1,[root.domain![0]]);
  assert(ok.receive(0,ok.trace(asValue(ok.rows[0].expected[0]),[ok.emit(0,0),ok.emit(1,0)])));
  assert(ok.complete);
  // A pre-6.3.10 saved floor still carries X and Y in its serialized cells.
  const index=labSlotIndex(95), key=activeOrderKey(index), cells:Cell[]=terminals(root).map(c=>c.id==='feed'?{...c,x:c.x-2,y:c.y+4}:c);
  const backup=makeBackup({name:'Notation migration',last:1,completed:0,active:index,legacy:0,stars:0},[[key,JSON.stringify({cells,done:false,count:0})],['hints',JSON.stringify({[key]:1})]]);
  assert.deepEqual(parseBackup(JSON.stringify(backup)).entries,backup.entries);
  assert.deepEqual(cells.filter(c=>c.id==='feed').map(c=>stationSymbol(root,c)),['P','a']);
  console.log('6.3.10 mathematical notation, provenance, multiple roots and legacy feed IDs OK');
}
