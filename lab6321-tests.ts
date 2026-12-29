import assert from 'node:assert/strict';
import {activeMission,activeOrderKey,preLab6321Mission} from './src/campaign5';
import {Factory,labSlotIndex,levels,type Cell} from './src/game';
import {Certification,validationVersion} from './src/certification';
import {lab6321Targets} from './src/lab6321';
import {lab6321Witnesses} from './lab6321-witnesses';
import {labIds} from './src/laboratory';
import {costOf,pack,unpack} from './src/plans';
import {technologyAllowed} from './src/research';
import {hintsFor,buy} from './src/hints';
import {campaignScores,currentScores} from './src/scoring';
import {rating} from './src/contracts';
import {makeBackup,parseBackup} from './src/backups';
import {migrateAchievements} from './src/achievements';
import {wired} from './lab-tests';
import {revisedLabWitness} from './lab628-tests';

const test=(cells:Cell[],slot:number,cadence:number,seed:number)=>{
 const i=labSlotIndex(slot),m=activeMission(i,levels[i]),c=new Certification(cells,m,cadence,seed);
 for(let tick=0;tick<2000000&&!c.complete&&!c.issue;tick++)c.step();return c;
};
export function runLab6321Tests(){
 const slots=Object.keys(lab6321Targets).map(Number);
 assert.equal(labIds.length,113);assert.deepEqual(Object.keys(lab6321Witnesses).map(Number),slots);
 let cases=0,machineSaving=0,footprintBefore=0,footprintAfter=0;
 for(const slot of slots){
  const i=labSlotIndex(slot),old=preLab6321Mission(i,levels[i]),m=activeMission(i,levels[i]),target=lab6321Targets[slot];
  const cells=unpack(lab6321Witnesses[slot]),oldCells=slot===58?revisedLabWitness(slot):wired(slot);
  assert(labIds.includes(slot));assert(m.par===target.par&&m.par<old.par);
  assert.equal(old.goal,m.goal);assert.equal(old.name,m.name);assert.equal(old.count,m.count);
  assert.equal(old.task!.evaluate,m.task!.evaluate);assert.equal(old.task!.domain,m.task!.domain);
  assert.equal(old.task!.object,m.task!.object);assert.equal(old.task!.routing,m.task!.routing);
  assert.equal(old.task!.box,m.task!.box);assert.equal(old.task!.dispatch,m.task!.dispatch);
  assert.equal(m.task!.par,m.par);assert.deepEqual(hintsFor(m),[target.lead,target.hint]);
  assert.equal(costOf(cells),m.par);assert.equal(costOf(oldCells),old.par);
  assert(cells.every(c=>technologyAllowed(c.id,[],'lab')),'Uses paid research: '+slot);
  assert(cells.length<=7000);
  for(const cadence of [1,2,3]){
    for(const seed of [6321,20261229]){
      const cert=test(cells,slot,cadence,seed);
      assert(cert.complete,slot+' cadence '+cadence+' seed '+seed+' '+JSON.stringify(cert.issue));
      cases+=cert.suite.total;
    }
  }
  // Existing work, records, hint purchases and stars are not invalidated by
  // an unchanged objective; only the rating is recalculated from cost.
  const key=activeOrderKey(i),state={cells,count:m.count,done:true,best:m.par,plan:{cost:m.par,tiles:pack(cells),certified:true,validationVersion}};
  const store=new Map([[key,JSON.stringify(state)]]),get={getItem:(k:string)=>store.get(k)??null};
  assert.equal(currentScores(get,'').records[i],m.par);assert.equal(currentScores(get,'').grades[i],3);
  assert.equal(campaignScores(get,'').grades[i],3);
  assert.deepEqual(buy(3,{},key,2),{[key]:2});
  const oldRecord={...state,cells:oldCells,best:old.par,plan:{cost:old.par,tiles:pack(oldCells),certified:true,validationVersion}};
  store.set(key,JSON.stringify(oldRecord));
  assert.equal(currentScores(get,'').records[i],old.par);assert.equal(currentScores(get,'').grades[i],rating(old.par,m));
  assert.equal(campaignScores(get,'').grades[i],rating(old.par,m));
  assert(migrateAchievements(get,'',[key],{[key]:3})[key]&2,'Previously earned golden distinction lost');
  const profile={name:'Algorithmic lab',last:1,completed:1,active:i,legacy:0,stars:3};
  assert(parseBackup(JSON.stringify(makeBackup(profile,[[key,JSON.stringify(state)],['hints',JSON.stringify({[key]:2})]]))));
  footprintBefore+=oldCells.length;footprintAfter+=cells.length;machineSaving+=old.par-m.par;
  console.log(slot,m.name,old.par,'→',m.par,oldCells.length,'→',cells.length,'tiles');
 }
 // The shared data path must be genuinely alternating; a priority
 // arbitration substitute fails independent provenance validation.
 for(const slot of [41,42,43,46,50]){
  const floor=unpack(lab6321Witnesses[slot]);assert(floor.some(c=>c.id==='merger'));assert(floor.some(c=>c.id==='distributor'));
  const invalid=floor.map(c=>c.id==='merger'?{...c,id:'priorityMerger'}:c);
  assert(!test(invalid,slot,1,6321).complete,'Priority merger silently certified '+slot);
 }
 for(const slot of labIds.filter(s=>!slots.includes(s))){
  const i=labSlotIndex(slot);assert.equal(activeMission(i,levels[i]),preLab6321Mission(i,levels[i]));
 }
 console.log(slots.length+' recalibrated Lab contracts; '+machineSaving+' fewer machines; '+footprintBefore+' → '+footprintAfter+' tiles; '+cases+' certification rows.');
}
if(process.argv.includes('--lab6321'))runLab6321Tests();
