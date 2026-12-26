import {legacyIndustry} from './src/industrial-balance';
import assert from 'node:assert/strict';
import {baseOrders,Factory,type Cell,type Mission,exact} from './src/game';
import {revised} from './src/revisions';
import {candidate,legacyDaily,position} from './src/daily';
import {deck} from './src/daily-index';
import {budgets} from './src/budgets';
import {optimizedPars} from './src/optimization-pars';
import {optimizedWitnesses} from './optimization-witnesses';
import {revisedPars} from './src/revised-pars';
import {checkFactory} from './build-optimization';
import {unpack,costOf} from './src/plans';
import {num,eq,vec} from './src/math';
import {analyzeOptimization} from './src/optimization-report';
import {SynthesisIndex,evalWire} from './synthesis';
import {rating} from './src/contracts';
import {hintsFor} from './src/hints';
import {foundryOptimizationWitnesses} from './foundry-optimization-witnesses';
import {foundries} from './src/foundries';
import {foundryPars} from './src/foundry-pars';
import {ProductionTest} from './src/production';
import {regrade} from './src/scoring';
export function runOptimizationTests(){
  const m=exact('Diagnostic',0,num(2),'',2,5);
  const c=(id:string,x:number,y:number,dir=0,res?:string):Cell=>({id,x,y,dir,res});
  const cells=[c('src',-2,0,0,'2'),c('belt',-1,0),c('hub',0,0),c('src',6,6,0,'3'),c('src',4,-1,1,'2'),c('hub',4,0)];
  const diag=analyzeOptimization(cells,m);
  assert.equal(diag.machines,3);assert.equal(diag.belts,1);assert.equal(diag.disconnected.length,1);
  assert.equal(diag.disconnected[0].res,'3');assert.equal(diag.repetitions.length,1);assert.equal(diag.repetitions[0].cells.length,2);
  // One crossing channel reaches a depot, the other ends in an unconnected belt.
  const cross=[c('src',-1,0,0,'2'),c('src',0,-1,1,'3'),c('cross',0,0,0),c('hub',1,0),c('belt',0,1,1)];
  assert.deepEqual(analyzeOptimization(cross,m).disconnected.map(x=>x.res),['3']);
  const tunnel=[c('src',-1,0,0,'2'),c('tunnelIn',0,0),c('tunnelOut',4,0),c('hub',5,0)];
  assert.equal(analyzeOptimization(tunnel,m).disconnected.length,0);
  const dynamic={...m,stream:[num(2)]};
  assert.equal(analyzeOptimization(cells,dynamic).repetitions.length,0);
  const feedback=[c('register',0,0),c('belt',1,0,1),c('belt',1,1,2),c('belt',0,1,3)];
  assert.equal(analyzeOptimization(feedback,m).repetitions.length,0);
  const i=new SynthesisIndex(2,5,1500),target=vec('c',3,4);
  assert(i.candidates(target,8).length>0);
  assert(i.candidates(target,8).every(w=>eq(evalWire(w),target)));
  let campaign=0,days=0,delta=0;
  for(const [key,par] of Object.entries(optimizedPars)){
    let m:Mission,old:number;
    if(key.startsWith('base')){const k=+key.slice(4);m=baseOrders[k];old=budgets.campaign[k];campaign++;}
    else if(key.startsWith('rev')){const k=+key.slice(3);m=revised.get(k)!;old=revisedPars[k];campaign++;}
    else{const [d,j]=key.slice(3).split(':').map(Number);old=budgets.days[d][j];
      const m0=candidate(d,j%(d===4?13:8),deck[d][j]);
      const date=Array.from({length:8},(_,offset)=>new Date(Date.UTC(2026,0,j*8+offset+1)).toISOString().slice(0,10)).find(date=>position(date).domain===d)!;
      m=legacyDaily(date);
      assert.equal(m.goal,m0.goal);assert.equal(m.recipe,m0.recipe);days++;
    }
    assert.equal(m.optimizationKey,key);assert.equal(m.par,par);assert(par<old);
    const hints=hintsFor(m);assert(hints.every(h=>h&&!h.includes('undefined'))&&hints[0]!==hints[1]);
    const cells=unpack(optimizedWitnesses[key]);assert.equal(costOf(cells),par);
    assert(checkFactory(m,cells),key+' failed actual delivery');
    assert.equal(rating(par,m),3);assert(rating(old,m)<3);delta+=old-par;
  }
  for(const [id,tiles] of Object.entries(foundryOptimizationWitnesses)){
    const index=Number(id),current=legacyIndustry(foundries[Math.floor(index/32)][index%32-24]),m={...current,processing:undefined,industrial:{...current.industrial!,quotas:current.industrial!.quotas.map(n=>n*4/3)}},cells=unpack(tiles);
    const t=new ProductionTest(cells,m);while(!t.done)t.step();
    assert(t.qualified&&t.rejected===0,'Foundry '+id);
    assert(t.windows.every(w=>w.every((n,i)=>n>=m.industrial!.quotas[i])));
  }
  console.log(Object.keys(foundryOptimizationWitnesses).length+' improved foundry plants re-commissioned at standard cadence.');
  const p={stars:30,starCredits:3,scoreVersion:34};regrade(p,[],[1,2]);assert.equal(p.stars,3);assert.equal(p.starCredits,3);
  console.log('Certified '+campaign+' campaign and '+days+' daily improvements: '+delta+' total machines saved; exact repeat analysis, crossing channels, tunnels, feedback, migration and three cadences passed.');
}
if(process.argv.includes('--optimization-tests'))runOptimizationTests();
