import {writeFileSync,readFileSync} from 'node:fs';
import {pilots} from './src/campaign5';
import {pilot6214} from './src/pilot6214';
import {pilotPlant} from './build-foundries';
import {ProductionTest} from './src/production';
import {type Cell,type Mission,catalog,resources} from './src/game';
import {costOf,pack,unpack,type Tile} from './src/plans';
import {technologyAllowed} from './src/research';
import {FlowDiagnostics} from './src/diagnostics';
import {constructionLimit} from './src/floor';
import {reserveQuotas} from './src/engineering';
import type {Pilot6214Par} from './src/pilot6214-pars';
import assert from 'node:assert/strict';
export type Witness={base:Tile[];reserve:Tile[];min:number[];reserveMin:number[];shared:number;previousPass?:boolean};
const run=(cells:Cell[],m:Mission,offset=0)=>{const t=new ProductionTest(cells,m,false,offset);while(!t.done)t.step();return t;};
const minima=(t:ProductionTest)=>t.counts.map((_,i)=>Math.min(...t.allWindows.map(w=>w[i])));
const stats=(cells:Cell[])=>({machines:costOf(cells),compact:cells.length,sources:cells.filter(c=>c.id==='src').length});
function legal(c:Cell[],m:Mission){
 assert(c.length<=constructionLimit&&new Set(c.map(t=>t.x+','+t.y)).size===c.length);
 assert(c.every(t=>technologyAllowed(t.id,[],'standard')&&catalog[t.id][3]<=m.d&&(!t.program||t.program.every(k=>catalog[k][3]<=m.d))&&(t.id!=='src'||resources(m.d).includes(t.res!))));
}
function share(c:Cell[],m:Mission){
 const t=new ProductionTest(c,m,true),diag=t.diagnostics!,up=m.lanes!.map((_,i)=>diag.upstream(i));
 return c.filter(t=>!['hub','belt','cross','src','split','merger'].includes(t.id)&&up.filter(s=>s.has(t.x+','+t.y)).length>1).length;
}
const quotaMission=(m:Mission,q:number[]):Mission=>({...m,industrial:{index:-1,quotas:q}});
export function generateWorld(d:number){
 const pars:Record<number,Pilot6214Par>={},witnesses:Record<number,Witness>={};
 let prev:Cell[]|undefined;
 for(const [stage,old] of pilots[d].entries()){
  const i=d*32+16+stage,m=pilot6214.get(i)!;
  // Demand is contractual, not a simulator shortcut. For reserve choose only
  // a customer whose measured nominal layout has real headroom to obtain.
  // Keep other quotas unchanged. All normal and reserve proofs use ordinary machinery.
  const base=pilotPlant(m),cells=base.cells,q=m.industrial!.quotas,min=minima(base.test);
  legal(cells,m);assert(run(cells,m,37).qualified);
  const preferred=Array.from({length:q.length},(_,i)=>i).sort((a,b)=>{
    const priority=(j:number)=>Number(j>=m.foundry!.previous)*2+Number(m.foundry!.raised?.includes(j));
    return priority(b)-priority(a)||b-a;
  });
  const selected=preferred.filter(j=>min[j]<60);
  // A reserve goal should never be won by the same nominal reference.
  let extra:Cell[]|undefined,rates:number[]|undefined,rmin:number[]|undefined;
  for(const j of selected){
   const demand=Math.min(60,Math.max(q[j]+20,Math.ceil((min[j]+1)/5)*5));
   const r=q.map((v,k)=>k===j?demand:v);
   try{
    const plan=pilotPlant(quotaMission(m,r)),test=run(plan.cells,quotaMission(m,r),37);
    if(!test.qualified)continue;
    legal(plan.cells,m);extra=plan.cells;rates=r;rmin=minima(plan.test);break;
   }catch(e){console.log('Reserve candidate rejected',i,j,String(e));}
  }
  if(!extra||!rates||!rmin)throw Error('Missing meaningful reserve '+m.name+' '+min);
  let previousPass:boolean|undefined;
  if(prev&&q.length===m.foundry!.previous)previousPass=run(prev,m).qualified;
  pars[i]={...stats(cells),compact:Math.min(cells.length,extra.length),sources:Math.min(stats(cells).sources,stats(extra).sources),reserve:rates};
  witnesses[i]={base:pack(cells),reserve:pack(extra),min,reserveMin:rmin,shared:share(cells,m),previousPass};
  console.log(i,m.name,old.par,'→',base.cost,'machines',q.join('/'),'min',min.join('/'),'reserve',rates.join('/'),costOf(extra),'shared',witnesses[i].shared,'previous pass',previousPass);
  prev=cells;
  writeFileSync('/tmp/pilot6214-'+d+'-pars.json',JSON.stringify(pars));
  writeFileSync('/tmp/pilot6214-'+d+'-witnesses.json',JSON.stringify(witnesses));
 }
}
if(process.argv.includes('--generate6214'))generateWorld(Number(process.argv.at(-1)));
if(process.argv.includes('--combine')){
 const read=(kind:string)=>Object.assign({},...Array.from({length:5},(_,i)=>JSON.parse(readFileSync('/tmp/pilot6214-'+i+'-'+kind+'.json','utf8'))));
 const pars=read('pars'),w=read('witnesses');
 for(const [key,p] of Object.entries(pars) as [string,Pilot6214Par][]){const r=(w[key] as Witness).reserve; p.compact=Math.min(p.compact,r.length);p.sources=Math.min(p.sources,r.filter(t=>t[2]==='src').length);const min=(w[key] as Witness).reserveMin;p.reserve=p.reserve.map((q,i)=>q%5&&Math.ceil(q/5)*5<=min[i]?Math.ceil(q/5)*5:q);}
 assert.equal(Object.keys(pars).length,40);assert.equal(Object.keys(w).length,40);
 writeFileSync('src/pilot6214-pars.ts','// Measured physical reference factories, not mathematical minima.\nexport type Pilot6214Par={machines:number;compact:number;sources:number;reserve:number[]};\nexport const pilot6214Pars:Record<number,Pilot6214Par>='+JSON.stringify(pars)+';\n');
 const imports:string[]=[],names:string[]=[];
 for(let d=0;d<5;d++){
  const name='w'+d,file='pilot6214-witnesses-'+d;names.push('...'+name);imports.push("import {"+name+"} from './"+file+"';");
  const part=Object.fromEntries(Object.entries(w).filter(([k])=>Math.floor(Number(k)/32)===d));
  writeFileSync(file+'.ts',"import type {Witness} from './build-pilot6214';\nexport const "+name+":Record<number,Witness>="+JSON.stringify(part)+';\n');
 }
 writeFileSync('pilot6214-witnesses.ts',imports.join('\n')+'\nexport const pilot6214Witnesses={'+names.join(',')+'};\n');
}
