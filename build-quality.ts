import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {qualityCampaign,qualityDays} from './src/quality-contracts';
import {reference} from './src/contracts';
import {type Mission,type Cell,Factory,catalog,resources} from './src/game';
import {plans,prove,revisedSolution} from './optimizer';
import {wire} from './wiring';
import {costOf,pack} from './src/plans';
import {constructionLimit} from './src/floor';
import {str} from './src/math';
export const allQuality=[...Array.from(qualityCampaign,([i,m])=>['c'+i,m] as const),...qualityDays.flatMap((w,d)=>w.map((m,i)=>['d'+d+':'+i,m] as const))];
export function verifyQuality(m:Mission,cells:Cell[]){
 assert(cells.length<=constructionLimit);
 assert.equal(new Set(cells.map(c=>c.x+','+c.y)).size,cells.length);
 assert.equal(cells.filter(c=>c.id==='hub').length,m.lanes?.length??1);
 for(const l of m.lanes??[m]){
  const a=reference(l.recipe!,m.d===5?m.count+2:1)[0],b=l.otherRecipe?reference(l.otherRecipe)[0]:a;
  assert(l.test(a,b),l.name+' invalid '+str(a)+' '+str(b));
 }
 for(const c of cells){assert(catalog[c.id][3]<=m.d);if(c.id==='src')assert(resources(m.d).includes(c.res!));}
 for(const cadence of [1,2,3]){
  const counts=Array(m.lanes?.length??1).fill(0);
  const f=new Factory(cells,m,(ok,vs,i)=>{assert(ok,m.name+' D'+(i+1)+' '+vs.map(str));counts[i]++;},cadence);
  for(let t=0;t<Math.max(800,3*cells.length+m.count*8)&&counts.some(n=>n<m.count);t++)f.step();
  assert(counts.every(n=>n>=m.count),m.name+' stalled at '+cadence+' · '+counts);
 }
 return costOf(cells);
}
function construct(m:Mission){
 if(m.paired){
  for(const roots of plans(m))try{
   const c=wire(roots,[{id:'hub',x:5,y:0,dir:0}]);prove(m,c);verifyQuality(m,c);return c;
  }catch{}
  throw Error('Could not route '+m.name);
 }
 const c=revisedSolution(m);verifyQuality(m,c);return c;
}
if(process.argv.includes('--generate')){
 const shard=process.argv[3]??'all',rows=allQuality.filter(([key,m])=>shard==='all'||shard==='c5'&&key.startsWith('c')&&m.d===5||shard==='c6'&&key.startsWith('c')&&m.d===6||shard==='d'+m.d&&key.startsWith('d'));
 const pars:Record<string,number>={},fixtures:Record<string,ReturnType<typeof pack>>={};
 for(const [key,m] of rows){
  try{
   const c=construct(m);pars[key]=verifyQuality(m,c);fixtures[key]=pack(c);
   console.log(key,m.name,pars[key]+' machines',c.length+' tiles',m.lanes?.length??1);
   writeFileSync('/tmp/quality-'+shard+'-pars.json',JSON.stringify(pars));writeFileSync('/tmp/quality-'+shard+'-fixtures.json',JSON.stringify(fixtures));
  }catch(e){console.error('FAILED',key,m.name,String(e));process.exitCode=1;}
 }
}
