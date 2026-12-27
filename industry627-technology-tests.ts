import assert from 'node:assert/strict';
import {technologyAllowed} from './src/research';
import {industry627,frontier627,industryProofPlans} from './industry627-witnesses';
import {industrialOrders} from './src/industrial';
import {growthOrders} from './src/growth';
import {Factory,type Cell,type Node,type Mission} from './src/game';
import {constantModes,processorProblem} from './src/processors';
import {ProductionTest} from './src/production';
import {unpack,costOf} from './src/plans';
const key=(n:Cell)=>n.x+','+n.y;
// Remove a raw-only operand branch. Preserve the existing computed operand,
// output route, direction and order of noncommutative operations.
function fold(cells:Cell[],m:Mission){
 const f=new Factory(cells,m,()=>{}),removed=new Set<string>(),replace=new Map<string,Cell>();
 for(const n of f.nodes.values()){
  const mode=constantModes.findIndex(k=>k.op===n.id);if(mode<0||n.inlets.length!==2)continue;
  for(let operand=0;operand<2;operand++){
   const chain:Node[]=[];let child=n,parent=f.inletSource(n,n.inlets[operand]);let matched=false;
   while(parent&&parent.targets?.includes(child)&&!chain.includes(parent)){
    if(parent.id==='src'){chain.push(parent);matched=true;break;}
    if(parent.id!=='belt'||parent.inlets.length!==1)break;
    chain.push(parent);child=parent;parent=f.inletSource(parent,parent.inlets[0]);
   }
   if(!matched||!parent||chain.some(c=>removed.has(key(c))))continue;
   const cell:Cell={x:n.x,y:n.y,id:'constant',dir:n.dir,mode,res:parent.res,flip:operand===0};
   if(processorProblem(cell,m.d))continue;replace.set(key(n),cell);chain.forEach(c=>removed.add(key(c)));break;
  }
 }
 return cells.filter(c=>!removed.has(key(c))).map(c=>replace.get(key(c))??c);
}
export function runIndustry627TechnologyTests(){
 let improved=0;
 for(const [bank,orders] of [[industry627,industrialOrders],[frontier627,growthOrders]] as const)for(const [i,p] of Object.entries(bank)){
 const m=orders[Number(i)],c=unpack(industryProofPlans[p.optimized].floor),a=fold(c,m);
 if(costOf(a)===costOf(c))continue;
 assert(a.some(c=>c.id==='constant'));
 assert(a.every(c=>technologyAllowed(c.id,['constantProcessing'],'research',100)));
 assert(costOf(a)<m.par);
 for(const offset of [0,37]){
  const t=new ProductionTest(a,m,false,offset);while(!t.done)t.step();
  assert(t.qualified,m.name+' constant processor improvement '+offset);
  assert.equal(t.rejected,0);
 }
 improved++;console.log('Researched alternative',m.name,costOf(c),'→',costOf(a));
 }
 assert.equal(improved,13);
 console.log('13 ordinary-machine target references can be improved using Constant processing; no paid research is required for three stars.');
}
if(process.argv.includes('--technology627'))runIndustry627TechnologyTests();

