import assert from 'node:assert/strict';
import {pilots,pilotIndex} from './src/campaign5';
import {witnesses as w0} from './campaign5-witnesses-0';
import {witnesses as w1} from './campaign5-witnesses-1';
import {witnesses as w2} from './campaign5-witnesses-2';
import {witnesses as w3} from './campaign5-witnesses-3';
import {witnesses as w4} from './campaign5-witnesses-4';
import {pilotReserveWitnesses,sharedFrontierWitnesses} from './industry624-witnesses';
import {pilotReserves} from './src/pilot-reserves';
import {ProductionTest} from './src/production';
import {hasReserve,reserveQuotas,engineeringGoals} from './src/engineering';
import {costOf,unpack} from './src/plans';
import {type Cell,type Mission,type Node,Factory} from './src/game';
import {technologyAllowed} from './src/research';
import {growthOrders,growSite} from './src/growth';
import {growthPlant} from './build-growth';
const ws={...w0,...w1,...w2,...w3,...w4};
function run(c:Cell[],m:Mission,offset=0){const t=new ProductionTest(c,m,false,offset);while(!t.done)t.step();return t;}
function crossDepartmentSharing(c:Cell[],m:Mission){
  const f=new Factory(c,m,()=>{});
  // A directed path from one mathematical machine to customers introduced
  // in different phases, using the actual outlet/inlet graph.
  for(const n of f.nodes.values()){
    if(!['add','sub','mul','div','inv','sq','cube','mod','quo','diff','comp'].includes(n.id))continue;
    const queue:{node:Node;inputDirection?:number}[]=[{node:n}],seen=new Set<string>(),groups=new Set<number>();
    for(let i=0;i<queue.length;i++){
      const {node:v,inputDirection}=queue[i];
      const key=v.x+','+v.y+(v.id==='cross'?':'+inputDirection:'');
      if(seen.has(key))continue;seen.add(key);
      if(v.id==='hub')groups.add(Math.floor((v.lane??0)/2));
      // Crossings are independent straight channels, never branching joints.
      const exits=v.id==='cross'?[inputDirection!]:v.activeExits??v.exits;
      for(const d of exits){
        const t=f.outlet(v,d);
        if(t?.inlets.includes((d+2)%4)&&(t.id!=='tunnelOut'||f.tunnelPartner(t)===v))
          queue.push({node:t,inputDirection:d});
      }
    }
    if(groups.size>=2)return true;
  }
  return false;
}
export function runIndustry624Tests(){
  let count=0,distinct=0;
  for(const [d,world] of pilots.entries())for(const [stage,m] of world.entries()){
    const i=pilotIndex(d,stage),base=unpack(ws[i]),normal=run(base,m),r=normal.record();
    assert(r,m.name);count++;
    const w=pilotReserveWitnesses[i];if(!w)continue;
    assert.deepEqual(pilotReserves[i],reserveQuotas(m));assert.deepEqual(w.reserve,reserveQuotas(m));assert(!hasReserve(r,m),m.name+' reserve too easy');
    const alternative=unpack(w.floor);
    assert(alternative.every(c=>technologyAllowed(c.id,[],'research',100)));
    assert.equal(costOf(alternative),w.cost);assert(w.cost>costOf(base));
    for(const offset of [0,180]){const result=run(alternative,m,offset).record();assert(result&&hasReserve(result,m),m.name+' reserve unproven');}
    console.log('Pilot reserve',i,m.name,costOf(base),'→',w.cost,'with changed reserve only');distinct++;
  }
  assert.equal(count,40);assert.equal(distinct,6);
  for(const [stage,w] of Object.entries(sharedFrontierWitnesses)){
    const i=Number(stage),m=growthOrders[i],shared=unpack(w.floor),independent=growthPlant(i,false,true);
    assert(shared.every(c=>technologyAllowed(c.id,[],'research',100)));
    assert(independent.test.qualified&&crossDepartmentSharing(shared,m));
    assert(w.cost===costOf(shared)&&w.cost===m.par&&w.cost<independent.cost);
    assert(w.tiles===shared.length&&w.tiles>independent.cells.length);
    assert(w.sources===shared.filter(c=>c.id==='src').length&&w.sources<independent.cells.filter(c=>c.id==='src').length);
    assert.deepEqual(engineeringGoals(m),{machines:w.cost,compact:independent.cells.length,sources:w.sources});
    for(const offset of [0,180,360])assert(run(shared,m,offset).qualified,m.name+' shared alternative '+offset);
    console.log('Frontier architecture',i+1,independent.cost,'→',w.cost,'machines',independent.cells.length,'→',w.tiles,'tiles');
  }
  const earlier=unpack(sharedFrontierWitnesses[2].floor),expanded=unpack(sharedFrontierWitnesses[3].floor);
  // Actual expansion, not a reskinned independent build: every old tile stays.
  assert.deepEqual(expanded.slice(0,earlier.length),earlier);
  const unextended=growSite(earlier,3)!;assert(!run(unextended,growthOrders[3]).qualified);
  assert(run(expanded,growthOrders[3]).qualified);
  console.log('All 40 pilots reviewed, six reserve trade-offs and three cross-department alternatives verified; Frontier 3→4 preserves every earlier tile.');
}
if(process.argv.includes('--industry624'))runIndustry624Tests();
