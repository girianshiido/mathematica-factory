import {writeFileSync} from 'node:fs';
import {qualityDays} from './src/quality-contracts';
import {structuralMission,structuralKey,familyCount,variantCount} from './src/daily-structure';
import {verifyQuality} from './build-quality';
import {plans,revisedSolution} from './optimizer';
import {wire} from './wiring';
import {pack} from './src/plans';
import type {Mission} from './src/game';
export function witness(m:Mission){
 if(!m.paired){
  const c=revisedSolution(m);verifyQuality(m,c);return c;
 }
 for(const roots of plans(m))try{
  const c=wire(roots,[{id:'hub',x:5,y:0,dir:0}]);verifyQuality(m,c);return c;
 }catch{}
 throw Error('Could not route '+m.name);
}
if(process.argv.includes('--commission')){
 const d=Number(process.argv[3]),pars:Record<string,number>={},fixtures:Record<string,ReturnType<typeof pack>>={};
 if(d===7){
  const m=qualityDays[2][0],c=witness(m);console.log('Gaussian',verifyQuality(m,c));writeFileSync('/tmp/gaussian625.json',JSON.stringify(pack(c)));
 }else{
 for(let f=0;f<familyCount;f++)for(let j=0;j<variantCount;j++){
  const key=structuralKey(d,f,j);
  try{
   const m=structuralMission(d,f,j),c=witness(m),par=verifyQuality(m,c);
   pars[key]=par;fixtures[key]=pack(c);
   console.log(key,m.name,par,c.length);
   writeFileSync('/tmp/daily625-'+d+'-pars.json',JSON.stringify(pars));writeFileSync('/tmp/daily625-'+d+'-fixtures.json',JSON.stringify(fixtures));
  }catch(e){console.error('FAILED',key,String(e));process.exitCode=1;}
 }
 }
}
