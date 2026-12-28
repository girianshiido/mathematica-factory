import {technologyRoots,dualLayout,type TechVariant} from './industrial-tech-graph';
import {legacyIndustry} from './src/industrial-balance';
import {quotaUnit} from './src/timing';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {foundries,foundryIndex,foundryLegacyRecipe} from './src/foundries';
import {type Mission,type Cell} from './src/game';
import {ProductionTest} from './src/production';
import {reserveQuotas} from './src/engineering';
import {constructionLimit} from './src/floor';
import {foundryRoots} from './optimizer';
import {sharedSearch} from './synthesis';
import {foundryOptimizationWitnesses} from './foundry-optimization-witnesses';
import {unpack} from './src/plans';
import {compact} from './compact';
import {type Wire,merge,node,raw,cost,machineCount,wire} from './wiring';

type Candidate={roots:Wire[];price:number};
const cache=new Map<string,Cell[]>();
function cloneRoots(roots:Wire[],shareLeaves:boolean){
  return merge(roots,shareLeaves);
}
function distinctSources(roots:Wire[]){
  const seen=new Map<Wire,Wire>();
  const visit=(w:Wire):Wire=>{
    if(w.id==='src')return raw(w.res!);
    if(seen.has(w))return seen.get(w)!;
    const out={...w,args:w.args.map(visit)};seen.set(w,out);return out;
  };
  return roots.map(visit);
}
function accelerated(roots:Wire[],factor:number){
  const memo=new Map<Wire,Wire>();
  const visit=(w:Wire):Wire=>{
    if(memo.has(w))return memo.get(w)!;
    const out=w.id==='src'&&factor>1?node('merger',...Array.from({length:factor},()=>raw(w.res!))):{...w,args:w.args.map(visit)};
    memo.set(w,out);return out;
  };
  return roots.map(visit);
}
function tiered(roots:Wire[],factors:number[],shareLeaves:boolean){
  const outputs:Wire[][]=roots.map(()=>[]);
  for(let tier=0;tier<Math.max(...factors);tier++){
    const active=factors.map((n,i)=>n>tier?i:-1).filter(i=>i>=0);
    // Each tier gets a disjoint copy of the active subgraph. Within a tier,
    // a common intermediate is produced once and physically split.
    const copy=cloneRoots(active.map(i=>roots[i]),shareLeaves);
    active.forEach((i,j)=>outputs[i].push(copy[j]));
  }
  return outputs.map(out=>out.length===1?out[0]:node('merger',...out));
}
function hashGraph(roots:Wire[]){
  const ids=new Map<Wire,number>(),parts:string[]=[];
  const visit=(w:Wire):number=>{
    if(ids.has(w))return ids.get(w)!;
    const args=w.args.map(visit),i=parts.length;
    parts.push([w.id,w.res,w.program,w.mode,w.flip,...args].join('/'));ids.set(w,i);return i;
  };
  return roots.map(visit).join(',')+'|'+parts.join(';');
}
function candidates(m:Mission,large=true,tech?:TechVariant){
  const factors=m.industrial!.quotas.map(n=>Math.ceil(n/quotaUnit(m)));
  const variants=foundryRoots(m,large),out:Candidate[]=[],seen=new Set<string>();
  if(process.argv.includes('--search48')&&m.lanes!.every(l=>l.target)){
    const targets=m.lanes!.map(l=>l.target!);
    const alternatives=m.lanes!.map((_,i)=>variants.map(g=>g[i]));
    variants.push(...sharedSearch(targets,alternatives,m.d,Math.min(m.par,60)).slice(0,8));
  }
  for(const variant of variants)for(const share of [true,false]){
    const roots=technologyRoots(variant,m.d,tech);
    for(const route of [...(m.d>=5||tech?[cloneRoots(roots,share)]:[]),accelerated(cloneRoots(roots,share),Math.max(...factors)),accelerated(distinctSources(cloneRoots(roots,share)),Math.max(...factors)),tiered(roots,factors,share)]){
      const key=hashGraph(route);if(seen.has(key))continue;seen.add(key);out.push({roots:route,price:cost(route)});
    }
  }
  return out.sort((a,b)=>a.price-b.price);
}
function qualify(cells:Cell[],m:Mission){
  const t=new ProductionTest(cells,m);while(!t.done)t.step();return t;
}
function groupMission(m:Mission,from:number,to:number):Mission{
  return {...m,lanes:m.lanes!.slice(from,to),industrial:{index:-1,quotas:m.industrial!.quotas.slice(from,to)}};
}
const ddx=[1,0,-1,0],ddy=[0,1,0,-1];
function parallelLine(unit:Cell[],factor:number):Cell[]{
  const H=unit.find(c=>c.id==='hub')!;
  const minX=Math.min(...unit.map(c=>c.x)),maxX=Math.max(...unit.map(c=>c.x)),
        minY=Math.min(...unit.map(c=>c.y)),maxY=Math.max(...unit.map(c=>c.y));
  const width=maxX-minX+1,height=maxY-minY+1;
  const cells:Cell[]=[],ends:{x:number;y:number}[]=[];
  for(let j=0;j<factor;j++){
    const shiftX=-minX,shiftY=j*(height+8)-minY;
    const copy=unit.map(c=>({...c,x:c.x+shiftX,y:c.y+shiftY}));
    const hub=copy.find(c=>c.id==='hub')!,rest=copy.filter(c=>c!==hub);
    const key=(x:number,y:number)=>x+','+y;
    const blocked=new Set<string>(rest.map(c=>key(c.x,c.y)));
    // Do not open an accidental outlet from any existing processor or splitter.
    for(const c of rest){
      const exits=c.id==='split'?[c.dir,(c.dir+1)%4,(c.dir+3)%4]:c.id==='cross'||c.id==='switch'?[c.dir,(c.dir+1)%4]:[c.dir];
      for(const d of exits)blocked.add(key(c.x+ddx[d],c.y+ddy[d]));
    }
    const start=key(hub.x,hub.y),endX=width+2,loY=j*(height+8)-3,hiY=loY+height+6;
    type Point={x:number;y:number};
    const queue:Point[]=[hub],prev=new Map<string,Point>();prev.set(start,hub);
    let goal:Point|undefined;
    for(let k=0;k<queue.length;k++){
      const p=queue[k];if(p.x===endX){goal=p;break;}
      for(const d of [0,1,3,2]){
        const v={x:p.x+ddx[d],y:p.y+ddy[d]},keyV=key(v.x,v.y);
        if(v.x< -3||v.x>endX||v.y<loY||v.y>hiY||blocked.has(keyV)||prev.has(keyV))continue;
        prev.set(keyV,p);queue.push(v);
      }
    }
    if(!goal)throw Error('No free outlet from reference line');
    const path:Point[]=[goal];
    while(key(path[0].x,path[0].y)!==start)path.unshift(prev.get(key(path[0].x,path[0].y))!);
    for(let k=0;k<path.length-1;k++){
      const a=path[k],b=path[k+1],dir=ddx.findIndex((dx,d)=>a.x+dx===b.x&&a.y+ddy[d]===b.y);
      cells.push({...a,id:'belt',dir});
    }
    cells.push(...rest);ends.push(goal);
  }
  const right=width+7,mid=ends[Math.floor(factor/2)].y;
  const add=(x:number,y:number,dir:number)=>cells.push({id:'belt',x,y,dir});
  ends.forEach((p,j)=>{
    if(j===Math.floor(factor/2)){for(let x=p.x;x<right;x++)add(x,mid,0);return;}
    for(let x=p.x;x<right;x++)add(x,p.y,0);
    const down=p.y<mid;for(let y=p.y;y!==mid;y+=down?1:-1)add(right,y,down?1:3);
  });
  cells.push({id:'merger',x:right,y:mid,dir:0},{id:'hub',x:right+1,y:mid,dir:0,lane:0});
  assert.equal(new Set(cells.map(c=>c.x+','+c.y)).size,cells.length);
  return cells;
}
function group(m:Mission,from:number,to:number,legacy=false,tech?:TechVariant):Cell[]{
  const local=groupMission(m,from,to),key=[m.foundry?.pilot?'pilot':'foundry',m.foundry?.edition??0,m.d,m.processing??0,from,to,legacy?1:0,tech??'',...local.industrial!.quotas].join('/');
  if(legacy)local.lanes=local.lanes!.map(l=>({...l,recipe:foundryLegacyRecipe(l.name)??l.recipe}));
  const old=cache.get(key);if(old)return old;
  const hubs=local.lanes!.map((_,lane):Cell=>({id:'hub',dir:0,x:5,y:lane*9,lane}));
  const plans=candidates(local,!legacy,tech);
  for(const candidate of plans.slice(0,tech?20:to-from===1?10:7)){
    let c:Cell[]|undefined;try{c=tech==='dual'||tech==='combined'?dualLayout(candidate.roots,hubs,local.d):compact(candidate.roots,hubs);}catch{continue;}
    if(!c||c.length>constructionLimit)continue;
    const t=qualify(c,local);
    if(t.qualified){cache.set(key,c);return c;}
  }
  // An over-constrained shared graph must not make a contract impossible.
  if(to-from>1){
    const center=Math.floor((from+to)/2),a=group(m,from,center,legacy,tech),b=group(m,center,to,legacy,tech);
    const shift=Math.max(...a.map(c=>c.x))+5-Math.min(...b.map(c=>c.x));
    const cells=[...a,...b.map(c=>({...c,x:c.x+shift,...(c.id==='hub'?{lane:c.lane!+center-from}:{})}))];
    assert(qualify(cells,local).qualified,'Split group '+key);cache.set(key,cells);return cells;
  }
  const rate=local.industrial!.quotas[0],unitRate=quotaUnit(m);
  if(rate>unitRate){
    // If a dense accelerated DAG cannot be routed, combine independently
    // verified 20-rate lines physically. This also supplies a hard upper bound.
    const slow={...m,industrial:{index:-1,quotas:m.industrial!.quotas.map((q,i)=>i===from?unitRate:q)}};
    const unit=group(slow,from,to,legacy,tech),cells=parallelLine(unit,Math.ceil(rate/unitRate));
    const t=qualify(cells,local);
    if(t.qualified){cache.set(key,cells);return cells;}
  }else{
    // A conventional sparse floor can route DAGs that the compact placer fails.
    for(const candidate of plans){
      try{
        const c=wire(candidate.roots,hubs);
        if(c.length<=constructionLimit&&qualify(c,local).qualified){cache.set(key,c);return c;}
      }catch{}
    }
  }
  throw Error('No qualifying layout '+key+' '+local.lanes![0].goal);
}
function assemble(m:Mission,ends:number[],legacy=false,tech?:TechVariant){
  const cells:Cell[]=[];let right=0,top=0,rowHeight=0,from=0;
  ends.forEach((end,j)=>{
    const g=group(m,from,end,legacy,tech),left=Math.min(...g.map(c=>c.x)),minY=Math.min(...g.map(c=>c.y));
    const width=Math.max(...g.map(c=>c.x))-left+1,height=Math.max(...g.map(c=>c.y))-minY+1;
    if(j&&j%2===0){right=0;top+=rowHeight+5;rowHeight=0;}
    for(const c of g)cells.push({...c,x:c.x-left+right,y:c.y-minY+top,...(c.id==='hub'?{lane:c.lane!+from}:{})});
    right+=width+5;rowHeight=Math.max(rowHeight,height);from=end;
  });
  return cells;
}
function seedFoundryPlant(d:number,stage:number,reserve=false){
  const base=legacyIndustry(foundries[d][stage]);
  const recorded=foundryOptimizationWitnesses[foundryIndex(d,stage)];
  const m=reserve?{...base,industrial:{index:-1,quotas:reserveQuotas(base)}}:base,n=m.lanes!.length;
  // Compare natural districts to staggered districts on the same real simulator.
  // Reserve only needs one witness; base targets use the cheaper feasible plan.
  const ends=Array.from({length:Math.ceil(n/4)},(_,j)=>Math.min(n,(j+1)*4));
  const alternatives=[ends];
  if((!reserve||d===0)&&n>=5)alternatives.push(Array.from({length:Math.ceil(n/3)},(_,j)=>Math.min(n,(j+1)*3)));
  let best:{cells:Cell[];test:ProductionTest;cost:number}|undefined;
  if(!reserve&&recorded&&!process.argv.includes('--search48')){const cells=unpack(recorded),test=qualify(cells,base);if(test.qualified)best={cells,test,cost:machineCount(cells)};}
  const mixes=[m];
  // A higher-rate shared layout can be cheaper than independent slower lines.
  // Compare the next-stage rate mix for the particularly large integer workshop.
  if(!reserve&&d===0&&stage===5)mixes.push({...m,industrial:{index:-1,quotas:legacyIndustry(foundries[d][stage+1]).industrial!.quotas.slice(0,n)}});
  const modes=d===0&&(stage===5||stage===6)?[false,true]:[false];
  for(const legacy of modes)for(const mix of mixes)for(const partition of alternatives){
    let cells:Cell[];try{cells=assemble(mix,partition,legacy);}catch(e){if(legacy===modes.at(-1)&&mix===mixes.at(-1)&&partition===alternatives.at(-1)&&!best)throw e;continue;}
    if(cells.length>constructionLimit)continue;
    const price=machineCount(cells);
    if(best&&(price>best.cost||price===best.cost&&cells.length>=best.cells.length))continue;
    const test=qualify(cells,m);if(test.qualified)best={cells,test,cost:price};
  }
  assert(best,'No reference foundry '+d+'/'+stage+' reserve '+reserve);
  return best;
}
export function foundryPlant(d:number,stage:number,reserve=false){
  const current=foundries[d][stage],m=reserve?{...current,industrial:{...current.industrial!,quotas:reserveQuotas(current)}}:current;
  const alternate=d===1&&stage===5||d===3&&stage===7;
  const seed=seedFoundryPlant(d,stage,alternate?!reserve:reserve);
  const t=qualify(seed.cells,m);
  if(t.qualified)return {...seed,test:t};
  const planning={...legacyIndustry(current),industrial:{index:-1,quotas:m.industrial!.quotas.map(n=>Math.ceil(n/15)*15)}};
  let best:{cells:Cell[];test:ProductionTest;cost:number}|undefined;
  const n=m.lanes!.length;
  for(const size of [4,3,1])try{
    const cells=assemble(planning,Array.from({length:Math.ceil(n/size)},(_,j)=>Math.min(n,(j+1)*size)));
    if(cells.length>constructionLimit)continue;
    const test=qualify(cells,m),cost=machineCount(cells);
    if(test.qualified&&(!best||cost<best.cost))best={cells,test,cost};
  }catch{}
  assert(best,'No calibrated foundry '+d+'/'+stage+' reserve '+reserve);return best;
}
// Independent customers: each group uses its actual lane index so the
// planner cache cannot confuse different products with equal rate demands.
export function isolatedPilotPlant(m:Mission){
  return assemble(m,m.lanes!.map((_,i)=>i+1));
}
// The same physical commissioning search is used for the smaller pilot sites.
export function pilotPlant(m:Mission,tech?:TechVariant){
  const n=m.lanes!.length;
  let best:{cells:Cell[];test:ProductionTest;cost:number}|undefined;
  for(const size of [4,3]){
    const ends=Array.from({length:Math.ceil(n/size)},(_,j)=>Math.min(n,(j+1)*size));
    try{
      const cells=assemble(m,ends,false,tech),price=machineCount(cells);
      if(cells.length>constructionLimit||best&&price>=best.cost&&cells.length>=best.cells.length)continue;
      const test=qualify(cells,m);
      if(test.qualified&&(!best||price<best.cost||price===best.cost&&cells.length<best.cells.length))best={cells,test,cost:price};
    }catch(e){if(!best&&size===3)throw e;}
  }
  assert(best,'No qualifying pilot '+m.name);return best;
}
if(process.argv.includes('--generate')){
  const pars:Record<number,{machines:number;compact:number;sources:number}>={};
  const worldArg=process.argv.indexOf('--world'),worlds=worldArg<0?foundries.map((_,d)=>d):[Number(process.argv[worldArg+1])];
  const stageArg=process.argv.indexOf('--stage');
  for(const d of worlds)for(let j=0;j<foundries[d].length;j++){
    if(stageArg>=0&&j!==Number(process.argv[stageArg+1]))continue;
    const i=foundryIndex(d,j),m=foundries[d][j],base=foundryPlant(d,j),reserve=foundryPlant(d,j,true);
    pars[i]={machines:base.cost,compact:base.cells.length,sources:base.cells.filter(c=>c.id==='src').length};
    console.log(d,j+1,m.name,base.cost+' machines',base.cells.length+' tiles',base.test.counts.join('/'),'reserve',reserve.cost,reserve.cells.length);
    writeFileSync('/tmp/mf46-foundry-'+i+'.json',JSON.stringify(base.cells));
    writeFileSync('/tmp/mf46-foundry-reserve-'+i+'.json',JSON.stringify(reserve.cells));
    if(worldArg<0)writeFileSync('src/foundry-pars.ts','// Generated by build-foundries.ts from simulated commissioning runs.\nexport const foundryPars:Record<number,{machines:number;compact:number;sources:number}>='+JSON.stringify(pars)+';\n');
    else writeFileSync('/tmp/mf46-world-'+d+(stageArg>=0?'-stage-'+process.argv[stageArg+1]:'')+'.json',JSON.stringify(pars));
  }
}
