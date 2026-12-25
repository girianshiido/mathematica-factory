import assert from 'node:assert/strict';
import {revised,revisionFloor,revisionKey} from './src/revisions';
import {revisedSolution,prove} from './optimizer';
import {Factory,levels} from './src/game';
import {orderKey,rating,progressOf} from './src/contracts';
import {campaignScores,regrade} from './src/scoring';
import {buy} from './src/hints';
import {makeBackup,parseBackup} from './src/backups';
import {str} from './src/math';
export function runRevisionTests(){
  assert.equal(str(revised.get(72)!.target!),'3/10 + 11/10i');
  assert(!revised.has(70),'Preserve useful inverse discovery');
  for(const [i,m] of revised){
    if(m.foundry)continue;
    const cells=revisedSolution(m);
    assert.equal(prove(m,cells),m.par,'Par '+i);
    for(const cadence of [1,2,3]){
      const n=m.lanes?.length??1,counts=Array(n).fill(0);
      const f=new Factory(cells,m,(valid,_,lane)=>{assert(valid,'Reject '+i);counts[lane]++;},cadence);
      for(let ticks=0;ticks<Math.max(800,cells.length*3+m.count*10)&&counts.some(n=>n<m.count);ticks++)f.step();
      assert(counts.every(n=>n>=m.count),m.name+' at cadence '+cadence+' counts '+counts);
    }
  }
  const i=66,m=revised.get(i)!;
  const old=JSON.stringify({cells:[{id:'hub',x:5,y:0,dir:0}],best:levels[i].par,count:8,done:true});
  const fresh=JSON.stringify({cells:revisionFloor(m),count:0,done:false});
  const key='mf:test:',data=new Map([[key+orderKey(i),old],[key+revisionKey(i),fresh]]);
  const getItem=(k:string)=>data.get(k)??null;
  let scores=campaignScores({getItem},key);
  assert.equal(scores.grades[i],3);
  assert.equal(progressOf(scores.records).total,1);
  data.set(key+revisionKey(i),JSON.stringify({cells:revisionFloor(m),count:8,done:true,best:m.par}));
  scores=campaignScores({getItem},key);
  assert.equal(scores.grades[i],3);
  assert.equal(progressOf(scores.records).total,1);
  const p={name:'Earlier factory',last:0,completed:1,active:i,legacy:2,stars:3,activeClassic:true};
  regrade(p,scores.records,scores.grades);assert.equal(p.stars,3);
  assert.deepEqual(buy(5,{},revisionKey(i),1),{[revisionKey(i)]:1});
  const backup=parseBackup(JSON.stringify(makeBackup(p,[[orderKey(i),old],[revisionKey(i),fresh],['hints',JSON.stringify({[revisionKey(i)]:1})]])));
  assert(backup.profile.activeClassic);assert.equal(backup.entries.length,3);
  console.log([...revised.values()].filter(m=>!m.foundry).length+' revised campaign factories, all three cadences, separate archives, progression, hints and backup passed.');
}
