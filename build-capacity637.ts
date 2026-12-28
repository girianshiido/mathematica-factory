/** Test-only certified capacity witnesses for the timed pilot rollout. */
import {writeFileSync,readFileSync,existsSync} from 'node:fs';
import {levels,type Cell,type Mission} from './src/game';
import {preCapacityMission as activeMission} from './src/campaign5';
import {pilot6214Witnesses} from './pilot6214-witnesses';
import {compactManual632,supply632} from './reference632-witnesses';
import {capacity633Witnesses} from './capacity633-witnesses';
import {ProductionTest} from './src/production';
import {unpack,costOf,pack} from './src/plans';
import {constructionLimit} from './src/floor';
import {pilotPlant,isolatedPilotPlant} from './build-foundries';
const world=+process.argv[2],file='/tmp/mf637-world-'+world+'.json';
const out:Record<number,any>=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{};
const stats=(c:Cell[])=>({machines:costOf(c),compact:c.length,sources:c.filter(t=>t.id==='src').length});
function run(c:Cell[],m:Mission,off=0){const t=new ProductionTest(c,m,false,off);while(!t.done)t.step();return t;}
function verify(c:Cell[],m:Mission){return c.length<=constructionLimit&&[0,37].every(off=>{const t=run(c,m,off);return t.qualified&&!t.rejected;});}
const minRates=(c:Cell[],m:Mission)=>{const a=[0,37].map(o=>run(c,m,o));return m.industrial!.quotas.map((q,i)=>Math.min(...a.flatMap(t=>t.allWindows.map(w=>w[i]))));};
export function proposedQuotas(old:Mission){
 const d=old.d,stage=old.foundry!.stage;
 const first=d===0?[30,20]:d===3?[30,15]:d===2&&stage>=1?[40,30]:[15,30];
 return old.industrial!.quotas.map((n,k)=>Math.max(first[k]??0,Math.min(45,d===0&&n===20?20:n*3/4)));
}
for(let j=0;j<8;j++){
 const i=world*32+16+j;if(out[i])continue;
 const old=activeMission(i,levels[i]),w=pilot6214Witnesses[i],q=proposedQuotas(old),m:Mission={...old,processing:1,industrial:{...old.industrial!,quotas:q}};
 const oldCandidates=[w.base,w.reserve,compactManual632[i],supply632[i],capacity633Witnesses[i]].filter(Boolean).map(v=>unpack(v!));
 let candidates=oldCandidates.filter(c=>verify(c,m));
 console.log('begin',i,q,'old witness',candidates.map(stats));
 try{const c=pilotPlant(m).cells;if(verify(c,m))candidates.push(c);}catch(e){console.log('planner error',i,String(e));}
 let isolated:Cell[]|undefined;
 try{const c=isolatedPilotPlant(m);if(verify(c,m)){isolated=c;candidates.push(c);}}catch(e){console.log('isolated error',i,String(e));}
 if(!candidates.length||!isolated){console.log('FAILED',i);break;}
 candidates.sort((a,b)=>costOf(a)-costOf(b)||a.length-b.length);
 let best=candidates[0];
 // A real capacity reserve must exceed the nominal reference's measured worst
 // rate and remain feasible, with an ordinary-machine witness.
 let floorRates=minRates(best,m);
 const preferred=[...q.keys()].reverse().sort((a,b)=>(floorRates[a]-q[a])-(floorRates[b]-q[b]));
 let reserve:Cell[]|undefined,rq:number[]|undefined;
 for(const lane of preferred){
   const target=Math.min(60,Math.max(q[lane]+10,floorRates[lane]+5));if(target<=floorRates[lane])continue;
   const rates=q.map((v,k)=>k===lane?target:v),rm={...m,industrial:{...m.industrial!,quotas:rates}};
   reserve=candidates.find(c=>verify(c,rm));
   if(!reserve){try{const c=pilotPlant(rm).cells;if(verify(c,rm))reserve=c;}catch{}}
   if(reserve){rq=rates;break;}
 }
 if(!reserve||!rq){console.log('no separate reserve',i);reserve=best;rq=q;}
 candidates.push(reserve);
 if(costOf(reserve)<costOf(best)){
   best=reserve;floorRates=minRates(best,m);
   const higher=candidates.filter(c=>c!==best).sort((a,b)=>a.length-b.length);
   for(const c of higher){
     const rates=minRates(c,m);
     const lane=q.map((_,k)=>k).reverse().find(k=>rates[k]>=q[k]+10&&rates[k]>=floorRates[k]+5)??-1;
     if(lane===-1)continue;
     rq=q.map((n,k)=>k===lane?rates[k]:n);reserve=c;break;
   }
 }

 const compact=[...candidates].sort((a,b)=>a.length-b.length||costOf(a)-costOf(b))[0],supply=[...candidates].sort((a,b)=>stats(a).sources-stats(b).sources||costOf(a)-costOf(b))[0];
 out[i]={q,reserve:rq,machines:costOf(best),compact:compact.length,sources:stats(supply).sources,
    best:pack(best),compactPlan:pack(compact),supplyPlan:pack(supply),isolated:pack(isolated),reservePlan:pack(reserve),baseline:stats(best),isolatedStats:stats(isolated),reserveStats:stats(reserve),min:floorRates};
 writeFileSync(file,JSON.stringify(out));console.log('PROOF',i,JSON.stringify({q,reserve:rq,best:stats(best),compact:stats(compact),supply:stats(supply),isolated:stats(isolated),reserveStats:stats(reserve),min:floorRates}));
}
