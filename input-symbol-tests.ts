import assert from 'node:assert/strict';
import {inputSymbol,inputSymbols,stationSymbol} from './src/input-symbols';
import {objectTasks} from './src/object-lab';
import {object629Tasks} from './src/object629';
import {Batch,asValue,terminals,inputOrders,routingOrders,congruenceOrders,inputMission} from './src/inputs';
import {lab628Tasks} from './src/lab628';
import {lab6210Tasks} from './src/lab6210';
import {hintsFor} from './src/hints';
import {structuralLab} from './src/daily-structure';
import {daily,position} from './src/daily';
import {activeMission,activeOrderKey} from './src/campaign5';
import {levels,labSlotIndex,type Cell} from './src/game';
import {eq,num,vec} from './src/math';
import {makeBackup,parseBackup} from './src/backups';

export function runInputSymbolTests(){
  const actual=(slot:number)=>activeMission(labSlotIndex(slot),levels[labSlotIndex(slot)]).task!;
  for(const [i,t] of objectTasks.entries()){
    const d=t.object!.d;
    const expected=d===2?['z','w']:d===3?['P',i===22||i===23?'a':'Q']:d===4?['A','B']:['q','r'];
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
  assert.equal(stationSymbol(undefined,{res:'X',lane:0}),'n');
  // Check all current and historical definitions, all 60 structural Lab days
  // and a full year of older calendar selections. The formal X is allowed
  // only on polynomial orders or in the polynomial side of a mixed order.
  const editions=[...inputOrders,...routingOrders,...congruenceOrders,
    ...[...lab628Tasks.values(),...lab6210Tasks.values(),...object629Tasks.values()].map(inputMission)];
  const all=[...editions,...Array.from({length:122},(_,i)=>activeMission(labSlotIndex(i+1),levels[labSlotIndex(i+1)])),
    ...Array.from({length:60},(_,i)=>structuralLab(i))];
  for(let i=0;i<424;i++){
    const date=new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10);
    if(position(date).domain===7)all.push(daily(date));
  }
  for(const m of all){
    const t=m.task!;
    const names=inputSymbols(t);
    assert.equal(names.length,t.pair?2:1,m.name);
    assert(names.every(n=>n!=='X'&&n!=='Y'),m.name);
    const texts=[t.goal,t.brief,t.range,t.lead,t.hint,...t.outputs,...hintsFor(m)].filter(Boolean);
    if(t.object?.d!==3&&m.name!=='Cayley–Hamilton relay')
      for(const field of texts)assert(!/X(?![a-z])|Y(?![a-z])/.test(field!.replace(/\bXOR\b/g,'')),m.name+': '+field);
    for(const c of terminals(t).filter(c=>c.id==='feed')){
      assert.equal(c.res,c.lane?'Y':'X');
      assert.equal(stationSymbol(t,c),names[c.lane!]);
    }
  }
  for(const [slot,names] of [[1,['n']],[12,['a','b']],[15,['r','s']],[17,['n','k']],[28,['u']],[29,['u']],[30,['u','v']],[36,['a','b']],[37,['a','m']],[44,['n','k']],[57,['n','k']],[61,['r','s']],[63,['n','k']],[69,['u']],[74,['q','r']],[79,['q']],[109,['u']],[110,['u']],[116,['a','b']],[117,['c','d']],[119,['L','U']],[120,['r','s']]] as const)
    assert.deepEqual(inputSymbols(actual(slot)),names,actual(slot).name);
  assert(hintsFor(inputOrders[11]).every(h=>!h.includes('X')&&!h.includes('Y')));
  assert(hintsFor(inputOrders[11])[0].includes('a = qb + r'));
  assert(hintsFor(inputOrders[11])[1].includes('Feed a to A and b to B'));
  assert(actual(92).goal.includes('Q(X+1)'));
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
  console.log('6.3.11 mathematical notation, provenance, multiple roots and legacy feed IDs OK');
}
