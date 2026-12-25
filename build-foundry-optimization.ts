import {writeFileSync} from 'node:fs';
import {foundryPlant} from './build-foundries';
import {foundries,foundryIndex} from './src/foundries';
import {foundryPars} from './src/foundry-pars';
import {pack} from './src/plans';
import {foundryOptimizationWitnesses} from './foundry-optimization-witnesses';
const pars={...foundryPars},witnesses={...foundryOptimizationWitnesses};
for(const [d,world] of foundries.entries())for(const [stage,m] of world.entries()){
  const id=foundryIndex(d,stage),old=pars[id];
  try{
    const candidate=foundryPlant(d,stage);
    if(candidate.cost>=old.machines){console.log('Retained',id,old.machines,candidate.cost);continue;}
    const {cells,test}=candidate;
    if(!test.qualified)throw Error('Unqualified');
    const sources=cells.filter(c=>c.id==='src').length;
    // Keep independently earned compact and supply distinctions achievable by
    // their previous witnesses; lower each only with an actual better witness.
    pars[id]={machines:candidate.cost,compact:Math.min(old.compact,cells.length),sources:Math.min(old.sources,sources)};
    witnesses[id]=pack(cells);
    console.log('Improved',id,old.machines,'→',candidate.cost,cells.length,'tiles',test.windows.map(w=>w.join('/')).join(' | '));
    writeFileSync('src/foundry-pars.ts','// Generated from simulated commissioning runs; each distinction has a physical witness.\nexport const foundryPars:Record<number,{machines:number;compact:number;sources:number}>='+JSON.stringify(pars)+';\n');
    writeFileSync('foundry-optimization-witnesses.ts','import type {pack} from "./src/plans";\nexport const foundryOptimizationWitnesses:Record<number,ReturnType<typeof pack>>='+JSON.stringify(witnesses)+';\n');
  }catch(e){console.log('Retained',id,old.machines,String(e));}
}
