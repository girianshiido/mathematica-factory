import assert from 'node:assert/strict';
import {daily,dayOffset,position,structuralDayStart} from './src/daily';
import {structuralKey,structuralPosition,structuralMission,structuralLab,familyCount,variantCount,dailyLabFamilies} from './src/daily-structure';
import {structuralPars} from './src/daily-structure-pars';
import {witness} from './build-structural-daily';
import {verifyQuality} from './build-quality';
import {technologyAllowed} from './src/research';
import {Factory, type Mission} from './src/game';
import {str} from './src/math';
import {hintsFor} from './src/hints';
import {wired} from './lab-tests';
import {lab628Tasks} from './src/lab628';
import {revisedLabWitness} from './lab628-tests';
import {objectWired} from './object-tests';
import {object629Tasks} from './src/object629';
import {object629Witness} from './object629-tests';
import {lab6210Tasks} from './src/lab6210';
import {lab6210Witness} from './lab6210-tests';
import {referenceRouting} from './routing-tests';
import {referenceCongruence} from './congruence-tests';
import {costOf} from './src/plans';
import {rating} from './src/contracts';
const iso=(offset:number)=>new Date(Date.UTC(2026,0,offset+1)).toISOString().slice(0,10);
const signature=(m:Mission)=>m.task?'lab:'+m.task.name:(m.lanes??[m]).map(l=>l.stream?l.stream.map(str).join('|'):l.target?str(l.target):l.goal).sort().join(';');
export function runStructuralDailyTests(){
 const length=8*familyCount*variantCount,start=dayOffset(structuralDayStart);
 const exact=new Map<string,string>(),families=new Map<string,number>(),seen=new Set<string>();
 const counts=Array(8).fill(0);
 let gap=Infinity,paired=0,multiple=0,streams=0;
 for(let i=0;i<length*2;i++){
  const date=iso(start+i),m=daily(date),{domain}=position(date),round=Math.floor(i/8);
  assert(m.par>0&&m.difficulty>=1&&m.difficulty<=5);
  const family=domain===7?(round*7+4)%familyCount:structuralPosition(domain,round).f;
  const key=domain+':'+family,prior=families.get(key);
  if(prior!==undefined){gap=Math.min(gap,i-prior);assert(i-prior>=89,key+' repeated too quickly');}
  families.set(key,i);
  if(i>=length){assert(exact.has(domain+':'+signature(m)));continue;}
  counts[domain]++;
  const sig=domain+':'+signature(m);
  assert(!exact.has(sig),'Duplicate objective '+date+' '+m.name+' '+sig+' previously '+exact.get(sig));exact.set(sig,date+' '+m.name+' '+round);
  if(m.paired)paired++;if(m.lanes)multiple++;if(m.d===5)streams++;
  if(!m.task){
   const {f,j}=structuralPosition(domain,round),id=structuralKey(domain,f,j);
   assert.equal(m.par,structuralPars[id]);assert(!seen.has(id));seen.add(id);
   assert(m.d===domain);
   for(const l of m.lanes??[m])assert(hintsFor(l).every(x=>x?.trim()),l.name);
  }else assert(hintsFor(m).every(x=>x?.trim()),m.name);
 }
 assert(counts.every(n=>n===60));assert.equal(exact.size,length);assert.equal(seen.size,420);assert.equal(Object.keys(structuralPars).length,420);
 assert.equal(new Set(dailyLabFamilies.flat()).size,60);
 assert([...lab6210Tasks.keys()].every(slot=>dailyLabFamilies.flat().includes(slot)));
 assert([...object629Tasks.keys()].every(slot=>dailyLabFamilies.flat().includes(slot)));
 // Rebuild every frozen reference at all three source cadences. References are
 // generated test-only, not shipped as solutions or exposed in the factory UI.
 for(let d=0;d<7;d++)for(let f=0;f<familyCount;f++)for(let j=0;j<variantCount;j++){
  const m=structuralMission(d,f,j),c=witness(m);
  assert.equal(verifyQuality(m,c),m.par,m.name);assert.equal(rating(m.par,m),3);
 }
 // Lab missions reuse the certified campaign contracts. Verify the edition's
 // fixed roster and a real delivery batch; the full Lab suites certify domains.
 for(let i=0;i<60;i++){
  const m=structuralLab(i),slot=m.labSlot,mode=m.task.routing?'daily-routing':'standard';
  let c=lab6210Tasks.has(slot)?lab6210Witness(slot):object629Tasks.has(slot)?object629Witness(slot):lab628Tasks.has(slot)?revisedLabWitness(slot):slot<=72?wired(slot):slot<=104?objectWired(slot):slot<=112?referenceRouting(slot-105):undefined;
  if(slot>=113&&!lab6210Tasks.has(slot)){
   for(const variant of [0,1])try{const candidate=referenceCongruence(slot-113,variant);if(candidate&&costOf(candidate)===m.par){c=candidate;break;}}catch{}
  }
  assert(c,m.name);assert.equal(costOf(c),m.par,m.name);
  assert(c.every(x=>technologyAllowed(x.id,[],mode)),m.name+' inaccessible machine');
  const simulator=new Factory(c,m,()=>{},3,133+i);
  for(let tick=0;tick<20000&&!simulator.batch!.complete&&!simulator.batch!.failure;tick++)simulator.step();
  assert(simulator.batch!.complete,m.name+' daily batch '+JSON.stringify(simulator.batch!.failure));
 }
 assert(technologyAllowed('distributor',[],'daily-routing'));assert(!technologyAllowed('dual',['dualProcessing'],'daily-routing'));
 console.log('6.2.5 structural calendar:',length,'distinct objectives;',families.size,'category slots; minimum gap',gap,'days;',multiple,'multiple-depot,',paired,'paired,',streams,'sequence; 420 physically commissioned and 60 Lab references tested.');
}
if(process.argv.includes('--structural-tests'))runStructuralDailyTests();
