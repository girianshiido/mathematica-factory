/** Offline reference search. The production simulator, not graph cost, decides
 * whether a shared department actually has enough simultaneous capacity. */
import {writeFileSync,readFileSync,existsSync} from 'node:fs';
import {foundries,foundryIndex} from './src/foundries';
import {lateFoundries} from './src/late-foundries';
import {activeMission} from './src/campaign5';
import {levels,type Cell,type Mission} from './src/game';
import {costOf,pack,unpack,type Tile} from './src/plans';
import {foundryRoots} from './optimizer';
import {compact} from './compact';
import {wire,merge,node,raw,cost,type Wire} from './wiring';
import {ProductionTest} from './src/production';
import {source,op,type V,num} from './src/math';
import {constructionLimit} from './src/floor';
import {technologyAllowed} from './src/research';
import {FlowDiagnostics} from './src/diagnostics';

type Group={ids:number[];cells:Cell[];cost:number};
type Proof={machines:number;compact:number;sources:number;independent:number;sharedMath:number;groups:number[][];tiles:Tile[];isolated:Tile[]};
const deep=process.argv.includes('--deep'),selected=process.argv.filter(x=>/^--stage=/.test(x)).map(x=>Number(x.slice(8)));
const world=Number(process.argv[2]),stages=[...foundries,...lateFoundries][world];
const file='/tmp/mf634-'+(deep?'deep-':'')+'world-'+world+'.json';
const out:Record<number,Proof>=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};
const cache=new Map<string,Group|undefined>();
const variantsCache=new Map<string,Wire[][]>();
const mathIds=new Set(['src','add','sub','mul','quo','mod','div','inv','sq','cube','conj','abs','arg','re','im','diff','comp','row','mat','det','trans','tr','exp','integrate','origin','program','sum','delta','rec']);
const simulate=(cells:Cell[],m:Mission,off=0)=>{const t=new ProductionTest(cells,m,false,off);while(!t.done)t.step();return t;};
const local=(m:Mission,ids:number[]):Mission=>({...m,lanes:ids.map(i=>m.lanes![i]),industrial:{index:-1,quotas:ids.map(i=>m.industrial!.quotas[i])}});
const key=(m:Mission,ids:number[])=>[m.processing,m.d,...ids.map(i=>i+':'+m.industrial!.quotas[i])].join('/');
const graphHash=(roots:Wire[])=>{const ids=new Map<Wire,number>(),parts:string[]=[];function visit(w:Wire):number{if(ids.has(w))return ids.get(w)!;const a=w.args.map(visit),i=parts.length;ids.set(w,i);parts.push([w.id,w.res,w.program,w.mode,w.flip,...a].join('/'));return i;}return roots.map(visit).join(',')+'|'+parts.join(';');};
const structural=(w:Wire):string=>[w.id,w.res,w.program,w.mode,w.flip,...w.args.map(structural)].join('/');
function rootVariants(m:Mission,ids:number[]){
 const k=ids.join(',');if(variantsCache.has(k))return variantsCache.get(k)!;
 const variants=foundryRoots(local(m,ids),true);
 // Include the cheapest and natural expression alternatives; distinct DAGs only.
 const seen=new Set<string>(),roots=variants.filter(g=>{const k=g.map(structural).join('|');if(seen.has(k))return false;seen.add(k);return true;});
 variantsCache.set(k,roots);return roots;
}
// Semantic common-subexpression elimination is applied only to immutable
// mathematical values. Never merge independent sequence histories by value.
function semantic(roots:Wire[]):Wire[]{
 const values=new Map<Wire,V>(),keyOf=(v:V)=>v.k+':'+v.v.map(([n,d])=>n+'/'+d).join(',');
 const best=new Map<string,{w:Wire;price:number}>();
 function evaluate(w:Wire):V{
  if(values.has(w))return values.get(w)!;
  const args=w.args.map(evaluate);
  const v=w.id==='src'?source(w.res!):w.id==='program'?(w.program??[]).reduce((a,id)=>op(id,a),args[0]):op(w.id,args[0],args[1]??num(0));
  values.set(w,v);const k=keyOf(v),price=cost([w]);
  if(!best.has(k)||best.get(k)!.price>price)best.set(k,{w,price});
  return v;
 }
 try{roots.forEach(evaluate);}catch{return roots;}
 const memo=new Map<Wire,Wire>();
 function visit(w:Wire):Wire{
  const alternative=best.get(keyOf(values.get(w)!))!.w;
  // Strictly shorter substitutions cannot introduce recursive dependencies.
  if(cost([alternative])<cost([w]))return visit(alternative);
  if(memo.has(w))return memo.get(w)!;
  const c={...w,args:w.args.map(visit)};memo.set(w,c);return c;
 }
 return roots.map(visit);
}
function merger(xs:Wire[]):Wire{return xs.length===1?xs[0]:xs.length<=3?node('merger',...xs):node('merger',merger(xs.slice(0,3)),...xs.slice(3));}
function distinctSources(roots:Wire[]){
 const seen=new Map<Wire,Wire>();function visit(w:Wire):Wire{
  if(w.id==='src')return raw(w.res!);
  if(seen.has(w))return seen.get(w)!;
  const n={...w,args:w.args.map(visit)};seen.set(w,n);return n;
 }return roots.map(visit);
}
function accelerate(roots:Wire[],n:number){
 const seen=new Map<Wire,Wire>();function visit(w:Wire):Wire{
  if(seen.has(w))return seen.get(w)!;
  const x=w.id==='src'&&n>1?merger(Array.from({length:n},()=>raw(w.res!))):{...w,args:w.args.map(visit)};
  seen.set(w,x);return x;
 }return roots.map(visit);
}
function weighted(roots:Wire[],q:number[]){
 const demand=new Map<Wire,number>(),seen=new Map<Wire,Wire>();
 function need(w:Wire,n:number){if((demand.get(w)??0)>=n)return;demand.set(w,n);w.args.forEach(a=>need(a,n));}
 roots.forEach((w,i)=>need(w,q[i]));
 function visit(w:Wire):Wire{
  if(seen.has(w))return seen.get(w)!;
  const n=Math.ceil((demand.get(w)??20)/20);
  const x=w.id==='src'&&n>1?merger(Array.from({length:n},()=>raw(w.res!))):{...w,args:w.args.map(visit)};seen.set(w,x);return x;
 }
 return roots.map(visit);
}
function mixedTiers(roots:Wire[],q:number[],tiers:number[],share:boolean){
 const copies:Wire[][]=q.map(()=>[]);let delivered=0;
 for(const width of tiers){
  const ids=q.map((n,i)=>n>delivered?i:-1).filter(i=>i>=0);
  if(!ids.length)break;
  const shared=weighted(merge(ids.map(i=>roots[i]),share),ids.map(i=>Math.min(width,q[i]-delivered)));
  ids.forEach((i,j)=>copies[i].push(shared[j]));delivered+=width;
 }
 return copies.map(merger);
}
function tiered(roots:Wire[],q:number[],tier:number,share:boolean,acc=1){
 const copies:Wire[][]=q.map(()=>[]),factors=q.map(n=>Math.ceil(n/tier));
 for(let k=0;k<Math.max(...factors);k++){
  const ids=factors.map((n,i)=>n>k?i:-1).filter(i=>i>=0);
  const shared=accelerate(merge(ids.map(i=>roots[i]),share),acc);
  ids.forEach((i,j)=>copies[i].push(shared[j]));
 }
 return copies.map(merger);
}
function routes(m:Mission,ids:number[]){
 const q=ids.map(i=>m.industrial!.quotas[i]),max=Math.max(...q),seen=new Set<string>(),out:{g:Wire[];price:number}[]=[];
 // Cost-aware layer widths accommodate unequal demands. The simulator
 // independently rejects any rate assumption that is too optimistic.
 for(const original of rootVariants(m,ids)){
  for(const g of [original,...(m.d!==5?[semantic(original)]:[])])for(const share of [true,false]){
   const shared=merge(g,share),alternatives=[shared,accelerate(shared,Math.ceil(max/20)),accelerate(distinctSources(shared),Math.ceil(max/20)),tiered(g,q,20,share),tiered(g,q,15,share),tiered(g,q,30,share,2),...(deep?[weighted(shared,q),weighted(distinctSources(shared),q),mixedTiers(g,q,[20,20,20],share),mixedTiers(g,q,[30,30],share),mixedTiers(g,q,[20,30,10],share),mixedTiers(g,q,[30,20,10],share)]:[])];
   for(const candidate of alternatives){
    const hash=graphHash(candidate);if(seen.has(hash))continue;seen.add(hash);out.push({g:candidate,price:cost(candidate)});
   }
  }
 }
 return out.sort((a,b)=>a.price-b.price);
}
function solveGroup(m:Mission,ids:number[],cap=Infinity):Group|undefined{
 const k=key(m,ids);
 if(cache.has(k))return cache.get(k);
 const goal=local(m,ids),hubs=ids.map((_,lane):Cell=>({id:'hub',x:5,y:lane*9,dir:0,lane}));
 let best:Group|undefined;
 const candidates=routes(m,ids);
 let tried=0;
 for(const {g,price} of candidates){
  if(price>=cap||best&&price>best.cost||tried>=(deep?(ids.length===1?24:20):(ids.length===1?18:12)))break;
  tried++;
  // Avoid speculative expensive layouts above the known separate departments.
  for(const planner of [0,1]){
   try{
    if(planner===1&&g.some(w=>w.id==='merger'))continue;
    const c=planner===0?compact(g,hubs.map(c=>({...c}))):wire(g,hubs.map(c=>({...c})),true,true);
    if(!c||c.length>constructionLimit||costOf(c)>=cap||best&&costOf(c)>best.cost)continue;
    if(!simulate(c,goal).qualified)continue;
    const cost=costOf(c);
    if(!best||cost<best.cost||cost===best.cost&&c.length<best.cells.length)best={ids:[...ids],cost,cells:c};
    break;
   }catch{}
  }
  if(best&&tried>=3)break;
 }
 // A failure under the cap can be reused: callers always use the same
 // individual department budgets for this demand vector.
 cache.set(k,best);return best;
}
function assemble(groups:Group[]):Cell[]{
 const result:Cell[]=[];let x=0,y=0,height=0;
 for(const [j,g] of groups.entries()){
  const minX=Math.min(...g.cells.map(c=>c.x)),minY=Math.min(...g.cells.map(c=>c.y)),
   maxX=Math.max(...g.cells.map(c=>c.x)),maxY=Math.max(...g.cells.map(c=>c.y));
  if(j&&j%3===0){x=0;y+=height+6;height=0;}
  result.push(...g.cells.map(c=>({...c,x:c.x-minX+x,y:c.y-minY+y,...(c.id==='hub'?{lane:g.ids[c.lane??0]}:{})})));
  x+=maxX-minX+7;height=Math.max(height,maxY-minY+1);
 }
 return result;
}
const shareCount=(cells:Cell[],m:Mission)=>{
 const t=simulate(cells,m);if(!t.qualified)return -1;
 const f=new FlowDiagnostics(t.factory),counts=new Map<string,number>(),by=new Map(cells.map(c=>[c.x+','+c.y,c]));
 for(let i=0;i<m.lanes!.length;i++)for(const p of f.upstream(i))counts.set(p,(counts.get(p)??0)+1);
 return [...counts].filter(([p,n])=>n>1&&mathIds.has(by.get(p)?.id??'')&&by.get(p)?.id!=='src').length;
};
function affinity(m:Mission,a:number,b:number){
 const v=rootVariants(m,[a,b]),q=m.industrial!.quotas;
 const gain=Math.max(...v.map(g=>cost([g[0]])+cost([g[1]])-cost(merge(g))));
 return gain/(1+Math.abs(q[a]-q[b])/20);
}
function select(m:Mission,singles:Group[]){
 const n=singles.length,options=new Map<number,Group>();const mask=(ids:number[])=>ids.reduce((v,i)=>v|(1<<i),0);
 singles.forEach(g=>options.set(mask(g.ids),g));
 const affinityMatrix=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i===j?-Infinity:affinity(m,i,j)));
 const subsets=new Map<number,number[]>();
 const add=(ids:number[])=>{ids=[...new Set(ids)].sort((a,b)=>a-b);if(ids.length>1&&ids.length<=(deep?6:5))subsets.set(mask(ids),ids);};
 // Consecutive partitions plus cross-district relationships, ranked by
 // structural reuse discounted when rate demands differ substantially.
 for(let i=0;i<n;i++){
  const rank=Array.from({length:n},(_,j)=>j).filter(j=>j!==i).sort((a,b)=>affinityMatrix[i][b]-affinityMatrix[i][a]);
  for(const j of rank.slice(0,2))add([i,j]);
  for(const len of deep?[3,4,5,6]:[3,4,5]){add([i,...rank.slice(0,len-1)]);if(i+len<=n&&i%(len-1)===0)add(Array.from({length:len},(_,j)=>i+j));}
 }
 const byQuota=Array.from({length:n},(_,i)=>i).sort((a,b)=>m.industrial!.quotas[a]-m.industrial!.quotas[b]);
 for(const size of [2,3,4])for(let i=0;i<n;i+=size)add(byQuota.slice(i,i+size));
 const potential=(ids:number[])=>{const projected=Math.min(...routes(m,ids).map(r=>r.price));return singles.reduce((v,g,i)=>v+(ids.includes(i)?g.cost:0),0)-projected;};
 // Try the promising candidates first and keep all feasible savings.
 const approach=[...subsets.values()].map(ids=>({ids,p:potential(ids)})).filter(x=>x.p>0).sort((a,b)=>b.p-a.p);
 for(const {ids,p} of approach.slice(0,deep?(n<=4?20:n<=8?28:40):(n<=4?15:n<=8?18:24))){
  const cap=ids.reduce((s,i)=>s+singles[i].cost,0);
  const g=solveGroup(m,ids,cap);
  if(g&&g.cost<cap)options.set(mask(ids),g);
 }
 const dp:{cost:number;groups:Group[]}[]=Array(1<<n);dp[0]={cost:0,groups:[]};
 for(let k=1;k<dp.length;k++){
  const least=k&-k;
  for(const [a,g] of options){if(!(a&least)||(a&k)!==a||!dp[k^a])continue;
   const price=dp[k^a].cost+g.cost;
   if(!dp[k]||price<dp[k].cost)dp[k]={cost:price,groups:[...dp[k^a].groups,g]};
  }
 }
 return dp.at(-1)!;
}
for(const [stage,old] of stages.entries()){
 const index=foundryIndex(world,stage),m=activeMission(index,levels[index]);
 if(selected.length&&!selected.includes(stage)||out[index]&&!deep)continue;
 try{
  const ids=old.lanes!.map((_,i)=>i);
  const singles=ids.map(i=>solveGroup(old,[i]));
  if(singles.some(g=>!g)){console.log('SKIP',index,'isolated reference unavailable',singles.map((g,i)=>g?null:i).filter(x=>x!==null));continue;}
  const all=singles as Group[],separate=assemble(all),partition=select(old,all),joint=assemble(partition.groups);
  if(separate.length>constructionLimit||joint.length>constructionLimit){console.log('SKIP',index,'limit',separate.length,joint.length);continue;}
  const independent=costOf(separate),machines=costOf(joint),sharedMath=shareCount(joint,old);
  console.log('AUDIT',index,'current',m.par,'separate',independent,'shared',machines,'processors',sharedMath,'tiles',joint.length,'groups',partition.groups.map(g=>g.ids.join(',')).join('|'));
  if(machines>=m.par||out[index]&&machines>=out[index].machines||machines>=independent||sharedMath<1)continue;
  if(!joint.every(c=>technologyAllowed(c.id,[],'standard'))||!separate.every(c=>technologyAllowed(c.id,[],'standard')))continue;
  if(![0,37].every(off=>simulate(joint,old,off).qualified&&simulate(separate,old,off).qualified)){console.log('INVALID',index);continue;}
  out[index]={machines,compact:joint.length,sources:joint.filter(c=>c.id==='src').length,independent,sharedMath,groups:partition.groups.map(g=>g.ids),tiles:pack(joint),isolated:pack(separate)};
  writeFileSync(file,JSON.stringify(out));console.log('PROOF',index,m.par,'→',machines,'split savings',independent-machines);
 }catch(e){console.log('ERROR',index,String(e));}
}
