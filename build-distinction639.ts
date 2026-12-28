/** Offline recalibration of optional foundry distinctions; real commissioning decides. */
import {writeFileSync,readFileSync,existsSync} from 'node:fs';
import {foundries,foundryIndex} from './src/foundries';
import {lateFoundries} from './src/late-foundries';
import {levels,Factory,type Cell,type Node,type Mission} from './src/game';
import {preDistinctionMission as activeMission} from './src/campaign5';
import {engineeringGoals,reserveQuotas} from './src/engineering';
import {ProductionTest} from './src/production';
import {costOf,pack,unpack,type Tile} from './src/plans';
import {technologyAllowed} from './src/research';
import {shared634Witnesses} from './reference634-witnesses';
import {coreLoadWitnesses} from './load-trial-witnesses';
import {foundryOptimizationWitnesses} from './foundry-optimization-witnesses';
import {lateFoundryWitnesses} from './late-foundry-witnesses';
import {foundryReserves6214Witnesses} from './foundry-reserves6214-witnesses';
import {foundryPlant,pilotPlant} from './build-foundries';
type Tagged=Cell&{tag:number};type TaggedNode=Node&{tag:number};
// Shorten transport by removing complete, straight rows/columns. Preserve
// every surviving port and edge, then independently commission the changed floor.
export function squash(c:Cell[],m:Mission){
 let cells:Tagged[]=c.map((t,tag)=>({...t,tag}));
 for(const axis of ['x','y'] as const){
  let x=Math.min(...cells.map(t=>t[axis])),max=Math.max(...cells.map(t=>t[axis]));
  while(x<max){
   const row=cells.filter(t=>t[axis]===x);
   if(row.some(t=>t.id!=='belt'||t.dir%2!==(axis==='x'?0:1))){x++;continue;}
   const f=new Factory(cells,m,()=>{},3,1,undefined,true);
   if(row.some(t=>{const n=f.at(t.x,t.y)!;return n.inlets.length!==1||n.inlets[0]!==(t.dir+2)%4||!n.targets?.[t.dir];})){x++;continue;}
   const removed=new Set(row.map(t=>t.tag)),next=cells.filter(t=>!removed.has(t.tag)).map(t=>({...t,[axis]:t[axis]>x?t[axis]-1:t[axis]}));
   const g=new Factory(next,m,()=>{},3,1,undefined,true),newById=new Map(g.nodeList.map(t=>[(t as TaggedNode).tag,t]));
   let okay=true;
   for(const a of f.nodeList as TaggedNode[]){
    if(removed.has(a.tag))continue;
    const b=newById.get(a.tag)!;
    if(a.inlets.join()!==b.inlets.join()){okay=false;break;}
    for(const d of [0,1,2,3]){
     let t=a.targets?.[d] as TaggedNode|undefined;
     if(t&&removed.has(t.tag))t=t.targets?.[t.dir] as TaggedNode|undefined;
     if(t?.tag!==(b.targets?.[d] as TaggedNode|undefined)?.tag){okay=false;break;}
    }
    if(!okay)break;
   }
   if(okay){cells=next;max--;}else x++;
  }
 }
 return cells.map(({tag,...t})=>t);
}
const sources=(c:Cell[])=>c.filter(t=>t.id==='src').length;
const stats=(c:Cell[])=>({cost:costOf(c),compact:c.length,sources:sources(c),area:(Math.max(...c.map(t=>t.x))-Math.min(...c.map(t=>t.x))+1)*(Math.max(...c.map(t=>t.y))-Math.min(...c.map(t=>t.y))+1)});
type Candidate={cells:Cell[];min:number[];metrics:ReturnType<typeof stats>;label:string};
function candidate(c:Cell[],m:Mission,label:string):Candidate|undefined{
 if(c.length>7000||c.some(t=>!technologyAllowed(t.id,[],'standard'))||new Set(c.map(t=>t.x+','+t.y)).size!==c.length)return;
 const tests=[];
 for(const off of [0,37]){
  const t=new ProductionTest(c,m,false,off);while(!t.done)t.step();
  if(!t.qualified||t.rejected)return;
  tests.push(t);
 }
 return {cells:c,min:m.industrial!.quotas.map((_,i)=>Math.min(...tests.flatMap(t=>t.allWindows.map(w=>w[i])))),metrics:stats(c),label};
}
const meets=(p:Candidate,q:number[])=>q.every((n,i)=>p.min[i]>=n);
const world=+process.argv[2],file='/tmp/mf639-world-'+world+'.json';
const out:Record<number,any>=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};
for(const [stage,old] of [...foundries,...lateFoundries][world].entries()){
 const i=foundryIndex(world,stage);if(out[i])continue;
 const m=activeMission(i,levels[i]),g=engineeringGoals(m),q=m.industrial!.quotas,oldReserve=reserveQuotas(m);
 console.log('begin',i,m.name,g,oldReserve);
 const w=shared634Witnesses[i],late=lateFoundryWitnesses[i];
 const pool:[string,Tile[]|undefined][]=[['shared',w?.tiles],['separate',w?.isolated],['original',coreLoadWitnesses[i]],['optimized',foundryOptimizationWitnesses[i]],['late',late?.base],['late-reserve',late?.reserve],['reserve',foundryReserves6214Witnesses[i]]];
 const valid:Candidate[]=[],seen=new Set<string>();
 const add=(c:Cell[],label:string)=>{const k=JSON.stringify(pack(c));if(seen.has(k))return;seen.add(k);const r=candidate(c,m,label);if(r)valid.push(r);};
 for(const [label,tiles] of pool)if(tiles){
  const c=unpack(tiles).map(t=>t.id==='buffer'?{...t,id:'belt',mode:undefined}:t);
  add(c,label);
 }
 // Every phase has a currently budgeted reference. Generate missing ordinary
 // plans from the existing deterministic planner; optionally compare a compact first phase.
 if(!valid.some(p=>p.metrics.cost<=m.par)){
  try{add(foundryPlant(world,stage).cells,'reference');}catch(e){console.log('reference failed',i,String(e));}
 }
 if(stage===0||!valid.length){
  try{add(pilotPlant(m).cells,'alternate');}catch(e){console.log('alternate failed',i,String(e));}
 }
 if(!valid.length){console.log('NO WITNESS',i);continue;}
 // Preserve actual independent alternatives. Compact the two most promising
 // floors (including the most source-efficient), never assuming timing is unchanged.
 const bestNominal=[...valid].sort((a,b)=>a.metrics.cost-b.metrics.cost||a.metrics.compact-b.metrics.compact)[0];
 const bestSpatial=[...valid].sort((a,b)=>a.metrics.compact-b.metrics.compact)[0];
 const bestSources=[...valid].sort((a,b)=>a.metrics.sources-b.metrics.sources||a.metrics.cost-b.metrics.cost)[0];
 for(const p of new Set([bestSpatial,bestSources])){const c=squash(p.cells,m);if(c.length<p.metrics.compact)add(c,p.label+'-compact');}
 const compact=[...valid].sort((a,b)=>a.metrics.compact-b.metrics.compact||a.metrics.cost-b.metrics.cost)[0];
 const supply=[...valid].sort((a,b)=>a.metrics.sources-b.metrics.sources||a.metrics.compact-b.metrics.compact)[0];
 // Recalibrate only to achieved stricter spatial/source values. Do not raise
 // quotas or star budgets; the reserve remains an optional side record.
 const targets={compact:Math.min(g.compact,compact.metrics.compact),sources:Math.min(g.sources,supply.metrics.sources),reserve:[...oldReserve]};
 // A new reserve criterion is offered only where an alternative demonstrably
 // exceeds the nominal plan while satisfying all old reserve/customer demands.
 const eligible=valid.filter(p=>meets(p,oldReserve));
 let reserve=eligible.sort((a,b)=>b.min.reduce((s,n,j)=>s+Math.max(0,n-oldReserve[j]),0)-a.min.reduce((s,n,j)=>s+Math.max(0,n-oldReserve[j]),0))[0];
 if(reserve&&meets(bestNominal,oldReserve)){
  const lane=q.map((_,j)=>j).filter(j=>reserve!.min[j]>=Math.max(oldReserve[j]+5,bestNominal.min[j]+5)).sort((a,b)=>reserve!.min[b]-bestNominal.min[b]-(reserve!.min[a]-bestNominal.min[a]))[0];
  if(lane!==undefined)targets.reserve[lane]=Math.min(60,Math.max(oldReserve[lane]+5,bestNominal.min[lane]+5));
 }
 // If an existing numerical target is not improved, it remains unchanged.
 // Include only achieved changes; record the original witness for comparison.
 const changed=targets.compact<g.compact||targets.sources<g.sources||targets.reserve.some((n,j)=>n!==oldReserve[j]);
 const proof={targets,old:g,oldReserve,nominal:pack(bestNominal.cells),compact:pack(compact.cells),supply:pack(supply.cells),reserve:reserve?pack(reserve.cells):undefined,
  metrics:{nominal:bestNominal.metrics,compact:compact.metrics,supply:supply.metrics,reserve:reserve?.metrics},minimum:bestNominal.min,reserveMinimum:reserve?.min,changed};
 out[i]=proof;writeFileSync(file,JSON.stringify(out));
 console.log('PROOF',i,JSON.stringify({targets,old:g,metrics:proof.metrics,min:proof.minimum,reserve:proof.reserveMinimum,changed}));
}
