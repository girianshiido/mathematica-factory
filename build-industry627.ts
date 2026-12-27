// Offline search: score actual physical factories, never abstract expressions.
// The game receives only tested targets; no reference layouts are bundled.
import {writeFileSync,readFileSync,existsSync} from 'node:fs';
import {industrialOrders} from './src/industrial';
import {growthOrders} from './src/growth';
import {testPlant} from './build-industrial';
import {growthPlant} from './build-growth';
import {foundryRoots} from './optimizer';
import {technologyAllowed} from './src/research';
import {compact} from './compact';
import {cost,merge,node,raw,type Wire} from './wiring';
import {catalog,resources,type Cell,type Mission} from './src/game';
import {ProductionTest} from './src/production';
import {costOf,pack,unpack,type Tile} from './src/plans';
import {constructionLimit} from './src/floor';

type Plan={cost:number,tiles:number,sources:number,floor:Tile[],min:number[]};
export type Reference={standard:Plan;optimized:Plan;compact:Plan;supply:Plan;reserve?:Plan;reserveQuotas?:number[]};
type RecordSet={industry:Record<number,Reference>,frontier:Record<number,Reference>};
const run=(cells:Cell[],m:Mission,offset=0)=>{const t=new ProductionTest(cells,m,false,offset);while(!t.done)t.step();return t;};
const min=(t:ProductionTest)=>t.counts.map((_,i)=>Math.min(...t.allWindows.map(w=>w[i])));
const stats=(cells:Cell[],t:ProductionTest):Plan=>({cost:costOf(cells),tiles:cells.length,sources:cells.filter(c=>c.id==='src').length,floor:pack(cells),min:min(t)});
function join(inputs:Wire[]):Wire{
  if(inputs.length===1)return inputs[0];
  if(inputs.length>3)return node('merger',join(inputs.slice(0,3)),join(inputs.slice(3)));
  return node('merger',...inputs);
}
function distinct(roots:Wire[]){
  const memo=new Map<Wire,Wire>();
  const visit=(w:Wire):Wire=>{
    if(w.id==='src')return raw(w.res!);
    if(!memo.has(w))memo.set(w,{...w,args:w.args.map(visit)});
    return memo.get(w)!;
  };
  return roots.map(visit);
}
function accelerate(roots:Wire[],factor:number){
  const memo=new Map<Wire,Wire>();
  const visit=(w:Wire):Wire=>{
    if(!memo.has(w))memo.set(w,w.id==='src'&&factor>1?join(Array.from({length:factor},()=>raw(w.res!))):{...w,args:w.args.map(visit)});
    return memo.get(w)!;
  };
  return roots.map(visit);
}
function hashGraph(roots:Wire[]){
  const ids=new Map<Wire,number>(),parts:string[]=[];
  const visit=(w:Wire):number=>{
    if(ids.has(w))return ids.get(w)!;
    const args=w.args.map(visit),i=parts.length;parts.push([w.id,w.res,w.program,w.mode,w.flip,...args].join('/'));ids.set(w,i);return i;
  };
  return roots.map(visit).join(',')+'|'+parts.join(';');
}
function candidates(m:Mission){
  const q=m.industrial!.quotas,seen=new Set<string>(),out:{roots:Wire[],price:number}[]=[];
  for(const roots of foundryRoots(m))for(const share of [0,1,2]){
    // Different fan-out trees and source duplication strategies change
    // throughput as well as counts. No paid processor is permitted.
    const build=(r:Wire[])=>share===0?merge(r):share===1?distinct(merge(r)):r.map(w=>distinct([w])[0]);
    for(const unit of [15,20,30,40,60]){
      const factors=q.map(n=>Math.ceil(n/unit));
      const outputs:Wire[][]=roots.map(()=>[]);
      for(let j=0;j<Math.max(...factors);j++){
        const lanes=factors.map((n,i)=>n>j?i:-1).filter(i=>i>=0);
        const copy=accelerate(build(lanes.map(i=>roots[i])),Math.ceil(unit/20));
        lanes.forEach((lane,k)=>outputs[lane].push(copy[k]));
      }
      const result=outputs.map(join),signature=hashGraph(result);
      if(seen.has(signature))continue;seen.add(signature);out.push({roots:result,price:cost(result)});
    }
  }
  return out.sort((a,b)=>a.price-b.price);
}
function local(m:Mission,indices:number[]):Mission{
  return {...m,lanes:indices.map(i=>m.lanes![i]),industrial:{index:-1,quotas:indices.map(i=>m.industrial!.quotas[i])}};
}
function assemble(groups:{indices:number[],cells:Cell[]}[]):Cell[]{
  let right=0,top=0,rowHeight=0;const cells:Cell[]=[];
  groups.forEach(({cells:c,indices},j)=>{
    const x=Math.min(...c.map(t=>t.x)),y=Math.min(...c.map(t=>t.y)),w=Math.max(...c.map(t=>t.x))-x+1,h=Math.max(...c.map(t=>t.y))-y+1;
    if(j&&j%2===0){top+=rowHeight+5;right=0;rowHeight=0;}
    c.forEach(t=>cells.push({...t,x:t.x-x+right,y:t.y-y+top,...(t.id==='hub'?{lane:indices[t.lane!]}:{})}));
    right+=w+5;rowHeight=Math.max(rowHeight,h);
  });
  return cells;
}
const cache=new Map<string,Cell[]|undefined>();
function group(m:Mission,indices:number[],cap=Infinity):Cell[]|undefined{
  const k=JSON.stringify([m.name,m.processing,indices,indices.map(i=>m.industrial!.quotas[i])]);if(cache.has(k))return cache.get(k);
  const target=local(m,indices);
  const hubs=indices.map((_,lane):Cell=>({id:'hub',dir:0,x:5,y:lane*9,lane}));
  let tries=0,best:Cell[]|undefined;
  for(const candidate of candidates(target)){
    if(candidate.price>cap||best&&candidate.price>costOf(best)||tries++>=30)break;
    let c:Cell[]|undefined;try{c=compact(candidate.roots,hubs);}catch{continue;}
    if(!c||!c.every(t=>technologyAllowed(t.id,[],'standard')&&catalog[t.id][3]<=target.d&&(t.id!=='src'||resources(target.d).includes(t.res!))))continue;
    if(best&&(costOf(c)>costOf(best)||costOf(c)===costOf(best)&&c.length>=best.length))continue;
    const t=run(c,target);if(t.qualified&&run(c,target,37).qualified)best=c;
  }
  if(best)console.log('  district',m.name,indices.join(','),costOf(best),best.length);
  cache.set(k,best);return best;
}
function partition(m:Mission,groups:number[][],cap=Infinity):Cell[]|undefined{
  const plans:{indices:number[],cells:Cell[]}[]=[];
  let total=0;
  for(const indices of groups){
    let c=group(m,indices,cap-total);
    if(!c&&indices.length>1){
      for(const lane of indices){
        const p=group(m,[lane],cap-total);if(!p)return;plans.push({indices:[lane],cells:p});total+=costOf(p);
      }
    }else if(c){plans.push({indices,cells:c});total+=costOf(c);}else return;
    if(total>cap)return;
  }
  return assemble(plans);
}
const groupsOf=(n:number,size:number)=>Array.from({length:Math.ceil(n/size)},(_,j)=>Array.from({length:Math.min(size,n-j*size)},(_,k)=>j*size+k));
const compare=(a:Plan,b:Plan,key:'cost'|'tiles'|'sources')=>a[key]-b[key]||a.cost-b.cost||a.tiles-b.tiles;
function select(m:Mission,baseline:Cell[],partitions:number[][][]):Reference{
  const verified=run(baseline,m);if(!verified.qualified)throw Error('Legacy floor '+m.name+' no longer qualifies');
  const standard=stats(baseline,verified);
  const result:Reference={standard,optimized:standard,compact:standard,supply:standard};
  console.log('BASE',m.name,standard.cost,standard.tiles,standard.sources,standard.min.join('/'), 'quota',m.industrial!.quotas.join('/'));
  for(const groups of partitions){
    const c=partition(m,groups,standard.cost);if(!c||c.length>constructionLimit)continue;
    const t=run(c,m);if(!t.qualified||!run(c,m,37).qualified){console.log('  failed whole floor',m.name,min(t),t.rejected);continue;}
    const p=stats(c,t);
    console.log('  PASS',groups.map(g=>g.join(',')).join(' / '),p.cost,p.tiles,p.sources,p.min.join('/'));
    for(const [key,metric] of [['optimized','cost'],['compact','tiles'],['supply','sources']] as const)if(compare(p,result[key],metric)<0)result[key]=p;
  }
  console.log('RESULT',m.name,standard.cost+'→'+result.optimized.cost,standard.tiles+'→'+result.compact.tiles,standard.sources+'→'+result.supply.sources);
  return result;
}
const outPath=process.env.MF627_OUTPUT??'/tmp/industry627.json';
const output:RecordSet=existsSync(outPath)?JSON.parse(readFileSync(outPath,'utf8')):{industry:{},frontier:{}};
const flush=()=>writeFileSync(outPath,JSON.stringify(output));
if(process.argv.includes('--industry')){
  const start=Number(process.argv[process.argv.indexOf('--industry')+1]??0),end=Number(process.argv[process.argv.indexOf('--industry')+2]??11);
  for(let i=start;i<end;i++){
    const m=industrialOrders[i],n=m.lanes!.length,base=testPlant(i,false,true);
    output.industry[i]=select(m,base.cells,[groupsOf(n,3),groupsOf(n,2),groupsOf(n,1),...(n<=6?[groupsOf(n,n)]:[groupsOf(n,4)])]);flush();
  }
}
if(process.argv.includes('--frontier')){
  const start=Number(process.argv[process.argv.indexOf('--frontier')+1]??4),end=Number(process.argv[process.argv.indexOf('--frontier')+2]??10);
  for(let i=start;i<end;i++){
    const m=growthOrders[i],n=m.lanes!.length,base=growthPlant(i,false,true);
    output.frontier[i]=select(m,base.cells,[groupsOf(n,4),groupsOf(n,3),groupsOf(n,2),[Array.from({length:Math.min(6,n)},(_,i)=>i),...groupsOf(n-6,2).map(g=>g.map(i=>i+6))]]);flush();
  }
}
