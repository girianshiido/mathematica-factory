import {frontier627,industryProofPlans} from './industry627-witnesses';
import {sharedFrontierWitnesses} from './industry624-witnesses';
import {unpack} from './src/plans';
import {legacyIndustry} from './src/industrial-balance';
import {quotaUnit} from './src/timing';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { growthOrders,growthRecipes,growthStages } from './src/growth';
import { catalog,type Cell,type Mission } from './src/game';
import { node,raw,merge,machineCount,type Wire } from './wiring';
import { compact } from './compact';
import { ProductionTest } from './src/production';
import { reserveQuotas } from './src/engineering';
import { constructionLimit } from './src/floor';

function expression(recipe:string):Wire{
  const stack:Wire[]=[];
  for(const token of recipe.split(' ')){
    if(!catalog[token])stack.push(raw(token));
    else stack.push(node(token,...stack.splice(-catalog[token][2])));
  }
  assert.equal(stack.length,1,recipe);return stack[0];
}
function distinctSources(outputs:Wire[]){
  const memo=new Map<Wire,Wire>();
  function visit(w:Wire):Wire{
    if(w.id==='src')return raw(w.res!);
    if(memo.has(w))return memo.get(w)!;
    const out={...w,args:w.args.map(visit)};memo.set(w,out);return out;
  }
  return outputs.map(visit);
}
const cache=new Map<string,Cell[]>();
function department(i:number,rate:number,stage:number){
  const key=i+':'+rate+':'+growthOrders[stage].processing,cached=cache.get(key);if(cached)return cached;
  const base=growthOrders[i],factor=rate/quotaUnit(base),m:Mission={...base,processing:growthOrders[stage].processing,lanes:base.lanes!.slice(i*2,i*2+2),industrial:{index:-1,quotas:[rate,rate]}};
  let best:Cell[]|undefined;
  // The old two-line matrix reserve passed the initial three windows but
  // missed its quota in later windows. Use three parallel copies within the
  // unchanged construction limit; the normal player reference is unchanged.
  const robust=(factor===2&&i===8)||(stage===9&&i===9&&factor>=2);
  for(let variant=robust?5:0;variant<(robust?8:factor>1?5:3);variant++){
    const copies=Array.from({length:variant>=3&&variant<5?1:variant>=5?Math.min(3,factor+1):factor},()=>{
      const expr=growthRecipes[i].map(expression);
      const v=variant>=5?variant-5:variant;
      const shared=v===0||v===3?merge(expr):v===1||v===4?distinctSources(merge(expr)):expr;
      if(variant<3||variant>=5)return shared;
      const memo=new Map<Wire,Wire>();
      function accelerate(w:Wire):Wire{
        if(memo.has(w))return memo.get(w)!;
        const out=w.id==='src'?node('merger',...Array.from({length:factor},()=>raw(w.res!))):{...w,args:w.args.map(accelerate)};
        memo.set(w,out);return out;
      }
      return shared.map(accelerate);
    });
    const output=growthRecipes[i].map((_,k)=>copies.length===1?copies[0][k]:node('merger',...copies.map(c=>c[k])));
    const hubs=Array.from({length:2},(_,lane)=>({id:'hub',dir:0,x:5,y:lane*9,lane}));
    const cells=compact(output,hubs);if(!cells)continue;
    if(best&&(stage===9&&i===9&&factor>=2?cells.length>=best.length:machineCount(cells)>machineCount(best)||machineCount(cells)===machineCount(best)&&cells.length>=best.length))continue;
    const test=new ProductionTest(cells,m);while(!test.done)test.step();
    if(test.qualified){
      if(i===8&&rate===30){
        // Re-run the same machine network with a shifted sampling phase
        // covering all four inverse-machine phases and belt arrival shifts.
        let reliable=true;
        for(const offset of [1,2,3,7,13,31]){
          const shifted=new ProductionTest(cells,m,false,offset);while(!shifted.done)shifted.step();
          if(!shifted.qualified){reliable=false;break;}
        }
        if(!reliable)continue;
      }
      best=cells;
    }
  }
  assert(best,'No reference department '+i+' at '+rate);
  cache.set(key,best);return best;
}
export function growthPlant(stage:number,reserve=false,independent=false){
  const proof=!reserve&&!independent?frontier627[stage]:undefined;
  if(proof){const cells=unpack(industryProofPlans[proof.optimized].floor),test=new ProductionTest(cells,growthOrders[stage]);while(!test.done)test.step();assert(test.qualified);return {cells,test,cost:machineCount(cells)};}
  const shared=!reserve&&!independent?sharedFrontierWitnesses[stage]:undefined;
  if(shared){const cells=unpack(shared.floor),test=new ProductionTest(cells,growthOrders[stage]);while(!test.done)test.step();assert(test.qualified);return {cells,test,cost:machineCount(cells)};}
  const base=growthOrders[stage],seed=legacyIndustry(base),quotas=reserve?reserveQuotas(seed):seed.industrial!.quotas,m={...base,industrial:{...base.industrial!,quotas:reserve?reserveQuotas(base):base.industrial!.quotas}};
  const cells:Cell[]=[];let right=0,top=0,rowHeight=0;
  for(let i=0;i<=stage;i++){
    const c=department(i,quotas[i*2],stage),xs=c.map(t=>t.x),ys=c.map(t=>t.y),left=Math.min(...xs),localTop=Math.min(...ys);
    const width=Math.max(...xs)-left+1,height=Math.max(...ys)-localTop+1;
    if(i&&i%2===0){right=0;top+=rowHeight+5;rowHeight=0;}
    for(const t of c)cells.push({...t,x:t.x-left+right,y:t.y-localTop+top,...(t.id==='hub'?{lane:i*2+t.lane!}:{})});
    rowHeight=Math.max(rowHeight,height);right+=width+5;
  }
  assert(cells.length<=constructionLimit,'Phase '+(stage+1)+' exceeds tile limit: '+cells.length);
  const test=new ProductionTest(cells,m);while(!test.done)test.step();
  if(!test.qualified)console.log('FAIL',stage,reserve,test.allWindows,m.industrial!.quotas,test.rejected);assert(test.qualified,'Phase '+(stage+1)+' does not commission');
  return {cells,test,cost:machineCount(cells)};
}
if(process.argv.includes('--generate')){
  const pars=growthStages.map((s,i)=>{
    const normal=growthPlant(i),large=growthPlant(i,true),separate=growthPlant(i,false,true);
    const proof=frontier627[i];
    const result={machines:normal.cost,compact:proof?industryProofPlans[proof.compact].tiles:Math.min(normal.cells.length,separate.cells.length),sources:proof?industryProofPlans[proof.supply].sources:Math.min(normal.cells.filter(c=>c.id==='src').length,separate.cells.filter(c=>c.id==='src').length)};
    console.log('Growth',i+1,s.name,JSON.stringify(result),'reserve',large.cost,'machines',large.cells.length,'tiles');
    if(process.argv.includes('--fixtures')){
      writeFileSync('/tmp/mf44-plant-'+i+'.json',JSON.stringify(normal.cells));
      writeFileSync('/tmp/mf44-reserve-'+i+'.json',JSON.stringify(large.cells));
    }
    return result;
  });
  writeFileSync('src/growth-pars.ts','// Generated by build-growth.ts using real conveyor factories.\nexport const growthPars='+JSON.stringify(pars)+';\n');
}
