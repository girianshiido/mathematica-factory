import assert from 'node:assert/strict';
import {logisticsOrders,floorProblem,buildable} from './src/logistics';
import {logisticsStart,levels,layout} from './src/game';
import {ProductionTest} from './src/production';
import {costOf,pack,legacyCostOf,repriceWorkshop} from './src/plans';
import {recordOf} from './src/scoring';
import {rating,orderKey,progressOf} from './src/contracts';
import {makeBackup,parseBackup} from './src/backups';
import {logisticsWitnesses} from './logistics-witnesses';
export function runLogisticsTests(debug=false){
  assert.equal(logisticsOrders.length,32);
  let alternatives=0;
  const run=(i:number,cells:typeof logisticsWitnesses[number])=>{
    const t=new ProductionTest(cells,logisticsOrders[i]);
    while(!t.done)t.step();return t;
  };
  for(let i=0;i<32;i++){
    const m=logisticsOrders[i],s=m.logistics!,cells=logisticsWitnesses[i],t=run(i,cells);
    assert.equal(levels[logisticsStart+i],m);assert.deepEqual(layout(logisticsStart+i),s.terminals);
    assert.equal(costOf(cells),m.par);assert.equal(cells.length,s.footprint);assert(!floorProblem(s,cells));
    console.log(i+1,m.name,m.par,'machines',t.windows[0],t.origins[0],t.qualified?'PASS':t.logisticsIssue??'RATE FAIL');
    if(!debug)assert(t.qualified,JSON.stringify({name:m.name,windows:t.windows,issue:t.logisticsIssue}));
    const target=i<8?'distributor':i<16?'priorityMerger':i<24?'overflow':'tunnelIn';
    const alt=i<8?'split':i<16?'merger':i<24?'distributor':'belt';
    const a=run(i,cells.map(c=>c.id===target?{...c,id:alt}:c));
    if(!a.qualified)alternatives++;
    else console.log('BASELINE ALSO PASSES',i+1,JSON.stringify(a.windows),JSON.stringify(a.origins[0]));
    if(!debug)assert(!a.qualified,'Ordinary replacement must fail: '+m.name);
    if(i>=24){
      // A surface-only route is impossible independently of the reference:
      // flood each permitted source through buildable cells in the bounded site.
      const hubs=s.terminals.filter(c=>c.id==='hub'),feeds=s.terminals.filter(c=>c.id==='feed');
      const reachable=(source:typeof feeds[number])=>{
        const seen=new Set<string>([source.x+','+source.y]),q=[[source.x,source.y]];
        for(let j=0;j<q.length;j++)for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){
          const x=q[j][0]+dx,y=q[j][1]+dy,k=x+','+y;
          if(buildable(s,x,y)&&!seen.has(k)){seen.add(k);q.push([x,y]);}
        }
        return seen;
      };
      const regions=feeds.map(reachable);
      assert(hubs.some((h,j)=>s.customers[j].allowed.every(k=>!regions[k].has(h.x+','+h.y))),
        'A required customer must be unreachable by any surface route: '+m.name);
    }
  }
  console.log('Baseline replacement failed in',alternatives,'/32');
  const i=24,m=logisticsOrders[i],cells=logisticsWitnesses[i],record=run(i,cells).record()!;
  assert.equal(record.plan.cost,0);assert.equal(rating(0,m),3);
  const state={cells,count:20,done:true,cleared:true,best:0,finishedCost:0,plan:{cost:0,tiles:pack(cells)},production:record};
  assert.equal(recordOf(state),0);assert(progressOf([0]).total===1);
  const profile={name:'Freight',last:1,completed:1,active:logisticsStart+i,legacy:0,stars:3};
  const backup=makeBackup(profile,[[orderKey(logisticsStart+i),JSON.stringify(state)]]);
  const restored=JSON.parse(parseBackup(JSON.stringify(backup)).entries[0][1]);assert.equal(restored.best,0);
  const forbidden=[...cells,{id:'belt',dir:0,x:0,y:1}];
  assert(floorProblem(m.logistics!,forbidden));assert(!run(i,forbidden).qualified);
  const moved=cells.map(c=>c.id==='feed'?{...c,y:c.y+1}:c);
  assert(floorProblem(m.logistics!,moved));assert(!run(i,moved).qualified);
  const invalidOrigins=JSON.parse(JSON.stringify(state));invalidOrigins.production.freightOrigins[0][0][0]=0;
  assert.throws(()=>parseBackup(JSON.stringify(makeBackup(profile,[[orderKey(logisticsStart+i),JSON.stringify(invalidOrigins)]]))));
  const historic={cells,count:20,done:true,cleared:true,best:legacyCostOf(cells),finishedCost:legacyCostOf(cells),plan:{cost:legacyCostOf(cells),tiles:pack(cells)}};
  assert.equal(recordOf(historic),0);assert.equal(repriceWorkshop(historic).plan.cost,0);
  console.log('Zero-machine medals, archival repricing, fixed terminals, protected-site validation and origin-certified backups passed.');
}
if(process.argv.includes('--logistics'))runLogisticsTests(process.argv.includes('--debug'));
