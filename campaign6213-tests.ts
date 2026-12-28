import {calibrated634} from './src/reference634';
import {calibrated632} from './src/reference632';
import assert from 'node:assert/strict';
import {pilot6214,pilot6214Key} from './src/pilot6214';
import {campaign6213,campaign6213Key} from './src/campaign6213';
import {campaign6213Witnesses} from './campaign6213-witnesses';
import {retiredCampaignMission,retiredCampaignKey,preCapacityMission as activeMission,activeOrderKey,campaign5Floor} from './src/campaign5';
import {levels} from './src/game';
import {reference,rating,orderKey} from './src/contracts';
import {costOf,pack,unpack} from './src/plans';
import {verifyQuality} from './build-quality';
import {campaignScores,currentScores} from './src/scoring';
import {makeBackup,parseBackup} from './src/backups';
import {buy,hintsFor} from './src/hints';
import {achievementLabel,migrateAchievements} from './src/achievements';
import {masteryChallenges} from './src/mastery';
import {type V,num,op,eq,add,mul,source} from './src/math';
import {witnesses as w0} from './campaign5-witnesses-0';
const m=(i:number)=>campaign6213.get(i)!;
const x=(i:number)=>reference(m(i).recipe!)[0],y=(i:number)=>reference(m(i).otherRecipe!)[0];
const v=(s:string)=>reference(s)[0];
const test=(i:number,a:V,b:V=a)=>m(i).test(a,b);
export function runCampaign6213Tests(){
 assert.equal(campaign6213.size,28);assert.equal(Object.keys(campaign6213Witnesses).length,28);
 let oldTotal=0,newTotal=0,industrial=0;
 const names=new Set<string>(),worlds=new Set<number>();
 for(let i=0;i<224;i++){
  const old=retiredCampaignMission(i,levels[i]),revised=campaign6213.get(i);
  if(old.foundry){industrial++;assert(!revised);}
  if(!revised){assert.equal(activeMission(i,levels[i]),calibrated634(i,calibrated632(i,pilot6214.get(i)??old)));assert.equal(activeOrderKey(i),pilot6214.has(i)?pilot6214Key(i):retiredCampaignKey(i));continue;}
  assert(!masteryChallenges.some(c=>c.index===i),'Existing mastery unchanged');
  oldTotal+=old.par;newTotal+=revised.par;worlds.add(revised.d);
  assert(!names.has(revised.name));names.add(revised.name);
  assert.equal(activeMission(i,levels[i]),calibrated634(i,calibrated632(i,revised)));assert.equal(activeOrderKey(i),campaign6213Key(i));
  assert.notEqual(activeOrderKey(i),retiredCampaignKey(i));assert.equal(revised.d,old.d);
  const c=unpack(campaign6213Witnesses[i]);
  assert(c.every(c=>!['constant','dual','pipeline','multiplexer'].includes(c.id)));
  assert.equal(verifyQuality(revised,c),revised.par);assert.equal(costOf(c),revised.par);assert.equal(rating(revised.par,revised),3);
  assert.equal(campaign5Floor(revised).length,revised.lanes?.length??1);
  assert(buy(5,{},campaign6213Key(i),1));assert(buy(5,{},campaign6213Key(i),2));
  for(const l of revised.lanes??[revised]){const [lead,route]=hintsFor(l);assert(lead&&route&&lead!==route&&!/undefined|NaN/.test(lead+route));}
  console.log('6.2.13',i,revised.name,old.par,'→',revised.par,'machines',c.length,'tiles');
 }
 assert.equal(industrial,96);assert.equal(worlds.size,7);assert(newTotal<oldTotal,'Do not inflate machine counts for difficulty');
 // Multiple legitimate choices are accepted; deliberately false certificates
 // are rejected even when they satisfy only part of the mathematical rules.
 assert(test(6,num(10),num(17)));assert(!test(6,num(9),num(36)));assert(!test(6,num(11),num(-4)));
 assert(test(10,num(33),num(56)));assert(!test(10,num(25),num(60)));
 assert(!test(13,num(8),num(6)));assert(!test(14,num(6),num(210)));assert(!test(14,num(21),num(60)));
 assert(test(46,num(7,5),num(17,12)));assert(!test(46,num(7,5),num(3,2)));
 assert(!test(45,num(9,16),num(-27,64)));assert(!test(47,num(1),num(1)));
 assert(!test(71,num(3)));assert(!test(76,v('1 3 i mul add'),v('2 3 add 2 i mul add')));
 assert(!test(78,num(1),y(78)));
 assert(!test(101,op('sub',x(101),num(1)),add(y(101),v('X sq 1 add'))));
 assert(!test(105,add(x(105),num(1))));
 assert(!test(110,source('X')));assert(!test(111,x(111),v('X cube')));
 assert(!test(132,mul(num(-1),x(132))));assert(!test(136,x(132)));assert(!test(142,x(142),x(142)));assert(!test(143,source('I'),source('I')));
 assert(!test(194,num(1)));assert(!test(199,v('X exp')));assert(!test(209,v('X exp')));
 assert(!test(214,add(x(214),v('X sq sq X exp inv sq mul'))),'Same initial jet with wrong differential operator must fail');
 // Check readable sequence specifications by independent integer formulas,
 // rather than trusting the witness expression to specify its own answer.
 for(let j=0;j<12;j++){
  const n=j+1,lanes=(i:number)=>m(i).lanes!;
  assert(eq(lanes(168)[0].stream![j],num(n*n%7)));assert(eq(lanes(168)[1].stream![j],num(n*n*n%7)));
  assert(eq(lanes(173)[0].stream![j],num(n%2?n:n*n)));assert(eq(lanes(173)[1].stream![j],num(n%2?n*n:n)));
  assert(eq(lanes(175)[0].stream![j],num(1,n*(n+1))));assert(eq(lanes(175)[1].stream![j],num(n,n+1)));
 }
 let previous=0,current=1;
 for(let j=0;j<12;j++){
  const p=current+previous,q=current,l=m(182).lanes!;
  assert(eq(l[0].stream![j],num(p,q)));assert(eq(l[1].stream![j],num(q)));assert(eq(l[2].stream![j],num(p*p-2*q*q)));
  [previous,current]=[current,2*current+previous];
 }
 // Store the retired and current factory under distinct IDs. Retain earned
 // stars and achievements for progression, but don't clear a new objective.
 const i=14,old=retiredCampaignMission(i,levels[i]),oldKey=retiredCampaignKey(i),newKey=activeOrderKey(i);
 const oldCells=unpack(w0[i]),newCells=unpack(campaign6213Witnesses[i]);
 const state=(cells:typeof oldCells,count:number)=>({cells,count,done:true,cleared:true,best:costOf(cells),plan:{cost:costOf(cells),tiles:pack(cells)}});
 const oldState=state(oldCells,old.count),newState=state(newCells,m(i).count);
 const storage=new Map([[oldKey,JSON.stringify(oldState)]]),store={getItem:(k:string)=>storage.get(k)??null};
 assert.equal(campaignScores(store,'').records[i],oldState.best);assert.equal(currentScores(store,'').records[i],undefined);
 assert(achievementLabel(oldKey)?.kind.includes('Previously earned · Campaign'));
 const ledger=migrateAchievements(store,'',[oldKey],{[oldKey]:1});assert(ledger[oldKey]);
 const profile={name:'Existing campaign',last:1,completed:1,active:i,legacy:6,stars:3};
 assert(parseBackup(JSON.stringify(makeBackup(profile,[[oldKey,JSON.stringify(oldState)],['achievements',JSON.stringify(ledger)]]))));
 storage.set(newKey,JSON.stringify(newState));assert.equal(currentScores(store,'').records[i],m(i).par);assert.equal(campaignScores(store,'').grades[i],3);
 assert(parseBackup(JSON.stringify(makeBackup(profile,[[oldKey,JSON.stringify(oldState)],[newKey,JSON.stringify(newState)],['hints',JSON.stringify({[newKey]:2})],['achievements',JSON.stringify(ledger)]]))));
 console.log('6.2.13: 224 positions retained; 96 industrial phases unchanged; '+oldTotal+' → '+newTotal+' reference machines for 28 new contracts. Three source cadences, mathematical predicates, sequence formulae and migration verified.');
}
if(process.argv.includes('--campaign6213'))runCampaign6213Tests();
