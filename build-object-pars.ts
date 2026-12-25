import { writeFileSync } from 'node:fs';
import { objectWired } from './object-tests';
import { machineCount } from './wiring';
const pars=[];
for(let i=73;i<=104;i++){
  const plan=objectWired(i);
  pars.push(machineCount(plan));console.log(i,pars.at(-1),plan.length);
}
writeFileSync('src/object-pars.ts','// Generated from real certified factory layouts by build-object-pars.ts.\nexport const objectPars = '+JSON.stringify(pars)+';\n');
