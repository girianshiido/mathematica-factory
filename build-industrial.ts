import {industry627,industryProofPlans} from './industry627-witnesses';
import {unpack} from './src/plans';
import {legacyIndustry} from './src/industrial-balance';
import {reserveQuotas} from './src/engineering';
import {quotaUnit,quotaCeiling,timedQuota} from './src/timing';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { industrialProjects, industrialOrders } from './src/industrial';
import { catalog, type Cell } from './src/game';
import { type Wire, node, raw, merge, machineCount } from './wiring';
import { compact } from './compact';
import { ProductionTest } from './src/production';
import { constructionLimit } from './src/floor';

function expression(recipe:string):Wire{
  const stack:Wire[]=[];
  for(const token of recipe.split(' ')){
    if(!catalog[token])stack.push(raw(token));
    else stack.push(node(token,...stack.splice(-catalog[token][2])));
  }
  assert.equal(stack.length,1,recipe);
  return stack[0];
}
export function referencePlant(index:number,reserve=false):Cell[]{
  const p=industrialProjects[index],m=legacyIndustry(industrialOrders[index]),cells:Cell[]=[];
  let right=0,top=0,rowHeight=0;
  p.departments.forEach((g,j)=>{
    const unit=quotaUnit(m),rate=reserve?Math.min(quotaCeiling(m),timedQuota(g.rate)+unit):timedQuota(g.rate);
    const factor=rate/unit;
    const localMission={...m,lanes:m.lanes!.slice(j*3,j*3+3),industrial:{index,quotas:[rate,rate,rate]}};
    const route=(variant:number)=>{
      function distinctSources(outputs:Wire[]){
        const memo=new Map<Wire,Wire>();
        function visit(w:Wire):Wire{
          if(w.id==='src')return raw(w.res!);
          if(memo.has(w))return memo.get(w)!;
          const out={...w,args:w.args.map(visit)};memo.set(w,out);return out;
        }
        return outputs.map(visit);
      }
      const copies=Array.from({length:variant>=3?1:factor},()=>{
        const expr=g.recipes.map(expression);
        const shared=variant===0||variant===3?merge(expr):variant===1||variant===4?distinctSources(merge(expr)):expr;
        if(variant<3)return shared;
        const memo=new Map<Wire,Wire>();
        function accelerate(w:Wire):Wire{
          if(memo.has(w))return memo.get(w)!;
          const out=w.id==='src'?node('merger',...Array.from({length:factor},()=>raw(w.res!))):{...w,args:w.args.map(accelerate)};
          memo.set(w,out);return out;
        }
        return shared.map(accelerate);
      });
      const outputs=g.recipes.map((_,k)=>copies.length===1?copies[0][k]:node('merger',...copies.map(c=>c[k])));
      const hubs=Array.from({length:3},(_,lane)=>({id:'hub',dir:0,x:5,y:lane*9,lane}));
      return compact(outputs,hubs);
    };
    let local:Cell[]|undefined;
    for(let v=0;v<3;v++){
      const attempt=route(v);
      if(!attempt)continue;
      const t=new ProductionTest(attempt,localMission);while(!t.done)t.step();
      if(t.qualified){local=attempt;break;}
      console.log('Rebalance '+g.name+' · '+v+' · '+t.counts.join('/'));
    }
    assert(local,p.name+' '+g.name+' routing and throughput');
    if(factor>1)for(const v of [3,4]){
      const attempt=route(v);
      if(!attempt||machineCount(attempt)>=machineCount(local))continue;
      const t=new ProductionTest(attempt,localMission);while(!t.done)t.step();
      if(t.qualified){console.log('Shared high-rate '+g.name+' · '+machineCount(local)+' → '+machineCount(attempt));local=attempt;}
    }
    const xs=local.map(c=>c.x),ys=local.map(c=>c.y),left=Math.min(...xs),bottom=Math.max(...ys),localTop=Math.min(...ys);
    const width=Math.max(...xs)-left+1,height=bottom-localTop+1;
    if(j&&j%2===0){right=0;top+=rowHeight+5;rowHeight=0;}
    for(const c of local)cells.push({...c,x:c.x-left+right,y:c.y-localTop+top,...(c.id==='hub'?{lane:j*3+c.lane!}:{})});
    right+=width+5;rowHeight=Math.max(rowHeight,height);
  });
  assert(cells.length<=constructionLimit,p.name+' '+cells.length+' > tile limit');
  assert.equal(new Set(cells.map(c=>c.x+','+c.y)).size,cells.length);
  return cells;
}
export function testPlant(index:number,reserve=false,legacy=false){
  const proof=!reserve&&!legacy?industry627[index]:undefined;
  const cells=proof?unpack(industryProofPlans[proof.optimized].floor):referencePlant(index,reserve),base=industrialOrders[index],m=reserve?{...base,industrial:{...base.industrial!,quotas:reserveQuotas(base)}}:base,test=new ProductionTest(cells,m);
  while(!test.done)test.step();
  if(!test.qualified)console.error(m.name,test.counts,test.windows,test.rejected,[...test.factory.nodes.values()].filter(n=>n.err).slice(0,8).map(n=>[n.id,n.x,n.y,n.err]));
  assert(test.qualified,m.name+' not qualified');
  assert.equal(test.counts.length,m.lanes!.length);
  assert(test.windows.every(w=>w.every((n,i)=>n>=m.industrial!.quotas[i])));
  return {cells,test,cost:machineCount(cells)};
}
if(process.argv.includes('--generate')){
  const pars=industrialOrders.map((m,i)=>{
    const {cells,test,cost}=testPlant(i);
    if(process.argv.includes('--fixtures'))writeFileSync('/tmp/mf42-plant-'+i+'.json',JSON.stringify(cells));
    console.log(m.name+' · '+cost+' machines · '+cells.length+' occupied tiles · '+test.counts.join('/'));
    return cost;
  });
  writeFileSync('src/industrial-pars.ts','// Generated by build-industrial.ts from physically simulated commissioning runs.\nexport const industrialPars='+JSON.stringify(pars)+';\n');
}

if(process.argv.includes('--engineering')){
  const goals=industrialOrders.map((m,i)=>{
    const base=testPlant(i),large=testPlant(i,true);
    const proof=industry627[i];
    const compact=proof?industryProofPlans[proof.compact].tiles:base.cells.length,sources=proof?industryProofPlans[proof.supply].sources:base.cells.filter(c=>c.id==='src').length;
    console.log('ENGINEERING',m.name,compact+' tiles',sources+' sources','reserve '+large.cost+' machines / '+large.cells.length+' tiles');
    if(process.argv.includes('--fixtures')){
      writeFileSync('/tmp/mf43-plant-'+i+'.json',JSON.stringify(base.cells));
      writeFileSync('/tmp/mf43-reserve-'+i+'.json',JSON.stringify(large.cells));
    }
    return {compact,sources};
  });
  writeFileSync('src/engineering-pars.ts','// Simulated industrial reference plans. Reserve verified separately.\nexport const engineeringPars='+JSON.stringify(goals)+';\n');
}
