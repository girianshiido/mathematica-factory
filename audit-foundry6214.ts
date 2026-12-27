import {writeFileSync} from 'node:fs';
import {foundries,foundryIndex} from './src/foundries';
import {lateFoundries} from './src/late-foundries';
import {foundryPlant,pilotPlant} from './build-foundries';
import {lateFoundryWitnesses} from './late-foundry-witnesses';
import {ProductionTest} from './src/production';
import {reserveQuotas,hasReserve} from './src/engineering';
import {costOf,unpack,pack,type Tile} from './src/plans';
import {type Mission,type Cell} from './src/game';
import assert from 'node:assert/strict';
const run=(c:Cell[],m:Mission,off=0)=>{const t=new ProductionTest(c,m,false,off);while(!t.done)t.step();return t;};
const minima=(t:ProductionTest)=>t.counts.map((_,i)=>Math.min(...t.allWindows.map(w=>w[i])));
const d=Number(process.argv.at(-1)),world=d<5?foundries[d]:lateFoundries[d-5],audit:Record<number,unknown>={},changes:Record<number,{reserve:number[];witness:Tile[];min:number[]}>={};
for(const [stage,current] of world.entries()){
 // Reconstruct the old optional reserve when auditing a 6.2.14 checkout.
 const previous=current.foundry!.previous,original=current.industrial!.quotas.map((q,j)=>j===previous?25:j>previous?20:q);
 const m=d<5?current:{...current,industrial:{...current.industrial!,reserve:original}};
 const i=foundryIndex(d,stage),base=d<5?foundryPlant(d,stage).cells:unpack(lateFoundryWitnesses[i].base);
 const nominal=run(base,m),r=nominal.record();
 assert(r&&costOf(base)===m.par,m.name+' baseline '+costOf(base)+' vs '+m.par);
 const q=m.industrial!.quotas,min=minima(nominal),reserve=reserveQuotas(m);
 const reserveCells=d<5?foundryPlant(d,stage,true).cells:unpack(lateFoundryWitnesses[i].reserve);
 const trial=run(reserveCells,{...m,industrial:{...m.industrial!,quotas:reserve}});
 assert(trial.qualified,m.name+' reserve');
 const automatic=hasReserve(r,m);
 const info={q,min,reserve,reserveMin:minima(trial),auto:automatic,baseCost:costOf(base),reserveCost:costOf(reserveCells)};
 audit[i]=info;
 console.log(i,m.name,JSON.stringify(info));
 // Recalibrate only reserves accidentally already attained by the machine
 // reference, with independently commissioned physical evidence.
 if(automatic){
  const priority=q.map((_,j)=>j).sort((a,b)=>Number(b>=m.foundry!.previous)-Number(a>=m.foundry!.previous)||b-a);
  for(const j of priority.filter(j=>min[j]<60)){
   const r=reserve.map((n,k)=>k===j?Math.min(60,Math.max(n,Math.ceil((min[j]+1)/5)*5)):n);
   const rm={...m,industrial:{...m.industrial!,quotas:r}};
   try{
    let next=reserveCells,candidate=run(next,rm);
    if(!candidate.qualified){ // generator can optimize the same mission at modified rates
      next=pilotPlant(rm).cells;candidate=run(next,rm);
    }
    if(!candidate.qualified||!run(next,rm,37).qualified)continue;
    changes[i]={reserve:r,witness:pack(next),min:minima(candidate)};
    console.log('Recalibrated',i,r.join('/'),costOf(next),'machines');break;
   }catch(e){console.log('Retain reserve',i,String(e));}
  }
 }
 writeFileSync('/tmp/audit6214-'+d+'.json',JSON.stringify(audit));
 writeFileSync('/tmp/reserve6214-'+d+'.json',JSON.stringify(changes));
}
