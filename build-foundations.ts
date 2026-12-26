import {writeFileSync} from 'node:fs';
import {foundationCampaign} from './src/foundations';
import {verifyQuality} from './build-quality';
import {plans,prove,revisedSolution} from './optimizer';
import {wire,merge} from './wiring';
import {pack} from './src/plans';
import type {Cell} from './src/game';

export function generateFoundations(){
 const pars:Record<number,number>={},fixtures:Record<number,ReturnType<typeof pack>>={};
 for(const [i,m] of foundationCampaign){
   let best:Cell[]|undefined;
   if(m.paired){
     for(const roots of plans(m))for(const r of [roots,merge(roots),merge(roots,false)]){
       try{const c=wire(r,[{id:'hub',x:5,y:0,dir:0}]);prove(m,c);verifyQuality(m,c);
         if(!best||verifyQuality(m,c)<verifyQuality(m,best))best=c;}catch{}
     }
   }else best=revisedSolution(m);
   if(!best)throw Error('Missing physical witness '+i);
   pars[i]=verifyQuality(m,best);fixtures[i]=pack(best);
   console.log(i,m.name,pars[i],best.length);
 }
 writeFileSync('src/foundation-pars.ts','// Physically validated reference layouts; not claimed mathematical minima.\nexport const foundationPars:Record<number,number>='+JSON.stringify(pars)+';\n');
 writeFileSync('foundation-witnesses.ts',"import type {pack} from './src/plans';\nexport const foundationWitnesses:Record<number,ReturnType<typeof pack>>="+JSON.stringify(fixtures)+';\n');
}
if(process.argv.includes('--generate-foundations'))generateFoundations();
