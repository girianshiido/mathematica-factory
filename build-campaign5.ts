import assert from 'node:assert/strict';
import {writeFileSync,readFileSync} from 'node:fs';
import {campaign5} from './src/campaign5';
import { Factory, catalog, resources, type Cell, type Mission } from './src/game';
import { reference } from './src/contracts';
import { pack, costOf } from './src/plans';
import { revisedSolution, plans, prove } from './optimizer';
import { wire } from './wiring';
import { pilotPlant } from './build-foundries';
import { constructionLimit } from './src/floor';

export function verifyMath(m:Mission,cells:Cell[]){
  assert.equal(new Set(cells.map(c=>c.x+','+c.y)).size,cells.length);
  assert(cells.length<=constructionLimit);
  for(const c of cells){assert(catalog[c.id][3]<=m.d);if(c.id==='src')assert(resources(m.d).includes(c.res!));}
  for(const cadence of [1,2,3]){
    const counts=Array(m.lanes?.length??1).fill(0);
    const f=new Factory(cells,m,(ok,_,lane)=>{assert(ok,m.name+' rejected at cadence '+cadence);counts[lane]++;},cadence);
    for(let i=0;i<Math.max(500,2*cells.length+m.count*6)&&counts.some(n=>n<m.count);i++)f.step();
    assert(counts.every(n=>n>=m.count),m.name+' stalled at cadence '+cadence);
  }
  return costOf(cells);
}
function mathPlant(m:Mission){
  // Validate the mathematical witness independently of the physical router.
  for(const l of m.lanes??[m]){
    const a=reference(l.recipe!)[0],b=l.otherRecipe?reference(l.otherRecipe)[0]:a;
    assert(l.test(a,b),l.name+' invalid mathematical witness: '+l.goal);
  }
  if(m.paired){
    for(const roots of plans(m)){
      try{const c=wire(roots,[{id:'hub',x:5,y:0,dir:0}]);prove(m,c);verifyMath(m,c);return c;}catch{}
    }
    throw Error('Could not route '+m.name);
  }
  return revisedSolution(m);
}
function generate(){
  const mode=process.argv.includes('--math')?'math':process.argv.includes('--pilot')?'pilot':'all';
  const worldFlag=process.argv.indexOf('--world'),world=worldFlag>=0?Number(process.argv[worldFlag+1]):undefined;
  const suffix=world===undefined?mode:mode+'-'+world;
  const pars:Record<number,{machines:number;compact:number;sources:number}>={},witnesses:Record<number,ReturnType<typeof pack>>={};
  for(const [i,m] of campaign5){
    if(i>=160)continue;
    if(mode==='math'&&m.industrial||mode==='pilot'&&!m.industrial||world!==undefined&&m.d!==world)continue;
    const c=m.industrial?pilotPlant(m).cells:mathPlant(m);
    const cost=m.industrial?costOf(c):verifyMath(m,c);
    pars[i]={machines:cost,compact:c.length,sources:c.filter(x=>x.id==='src').length};
    witnesses[i]=pack(c);
    console.log(i,m.name,cost+' machines',c.length+' tiles',m.industrial?.quotas.join('/')??m.goal);
    writeFileSync('/tmp/mf50-'+suffix+'-pars.json',JSON.stringify(pars));
    writeFileSync('/tmp/mf50-'+suffix+'-witnesses.json',JSON.stringify(witnesses));
  }
}
if(process.argv.includes('--generate50'))generate();
