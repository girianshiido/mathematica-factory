import assert from 'node:assert/strict';
import { industrialProjects, industrialOrders, industrialUnlocked } from './src/industrial';
import { exact, industrialStart, layout, levels, type Cell, type Mission } from './src/game';
import { num } from './src/math';
import { ProductionTest, windowCount, windowTicks } from './src/production';
import { makeBackup, parseBackup } from './src/backups';
import { orderKey, rating } from './src/contracts';
import { pack } from './src/plans';
import { testPlant } from './build-industrial';
import {industry627,industryProofPlans} from './industry627-witnesses';
import { industrialPars } from './src/industrial-pars';
import { engineeringGoals, sourceCount } from './src/engineering';

export function runIndustrialTests(){
  assert.equal(industrialStart,328);
  assert.equal(industrialOrders.length,11);
  const noWins=()=>false;
  assert(!industrialUnlocked(0,[7,8,8,8,8],noWins));
  assert(industrialUnlocked(0,[8,0,0,0,0],noWins));
  assert(!industrialUnlocked(1,[8,8,8,8,8],noWins));
  assert(industrialUnlocked(1,[8,0,0,0,0],i=>i===0));
  assert(!industrialUnlocked(10,[8,8,8,8,8],i=>i<8));
  assert(industrialUnlocked(10,[8,8,8,8,8],i=>i%2===0&&i<10));
  const lane=exact('Token',0,num(1),'',1,20);
  const mission:Mission={...lane,lanes:[lane,lane],industrial:{index:0,quotas:[20,40]}};
  const cells:Cell[]=[
    {id:'src',res:'1',x:-1,y:0,dir:0},{id:'hub',x:0,y:0,dir:0,lane:0},
    {id:'src',res:'1',x:-2,y:4,dir:0},{id:'src',res:'1',x:-1,y:3,dir:1},{id:'merger',x:-1,y:4,dir:0},{id:'hub',x:0,y:4,dir:0,lane:1}
  ];
  const run=(c:Cell[])=>{const t=new ProductionTest(c,mission);while(!t.done)t.step();return t;};
  const full=run(cells);
  assert(full.qualified);assert.deepEqual(full.windows,[[20,40],[20,40],[20,40]]);
  assert(!run(cells.filter(c=>c.x!==-2||c.y!==4)).qualified);
  assert(!run(cells.map(c=>c.id==='src'&&c.y===0?{...c,res:'2'}:c)).qualified);
  // A strong later window cannot compensate a deficit earlier, even when
  // aggregate deliveries stay exactly the same.
  full.windows[0][0]=19; full.windows[1][0]=21;
  assert.deepEqual(full.counts,[60,120]);assert(!full.qualified);assert(!full.record());
  industrialProjects.forEach((p,i)=>{
    const m=levels[industrialStart+i];
    assert.equal(layout(industrialStart+i).length,m.industrial!.quotas.length);
    assert.deepEqual(layout(industrialStart+i).map(c=>c.lane),m.lanes!.map((_,j)=>j));
    const {cells,test,cost}=testPlant(i);
    assert.equal(cost,industrialPars[i],p.name);
    assert.equal(rating(cost,m),3);
    const record=test.record()!;
    assert.equal(record.windows!.length,windowCount);
    const proof=industry627[i];
    assert.deepEqual(engineeringGoals(m),{compact:industryProofPlans[proof.compact].tiles,sources:industryProofPlans[proof.supply].sources});
    assert(record.windows!.every(w=>w.every(n=>n<=windowTicks)));
    const profile={name:'Industrial',last:1,completed:0,active:industrialStart+i,legacy:0,stars:0};
    const slot=orderKey(industrialStart+i);
    const save={cells,count:m.count,done:true,best:cost,plan:{cost,tiles:pack(cells)},production:record,engineering:{compact:record,supply:record}};
    const b=makeBackup(profile,[[slot,JSON.stringify(save)]]);
    assert.equal(parseBackup(JSON.stringify(b)).entries.length,1);
    record.windows![0][0]=0;
    b.entries[0][1]=JSON.stringify(save);
    assert.throws(()=>parseBackup(JSON.stringify(b)));
    console.log('Industrial certified',p.name,cost+' machines',cells.length+' tiles',test.warmup+' warm-up ticks');
  });
}
if(process.argv.includes('--industrial'))runIndustrialTests();
