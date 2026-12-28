import {calibrated632} from './src/reference632';
import assert from 'node:assert/strict';
import {campaign6213,campaign6213Key} from './src/campaign6213';
import {qualityCampaign,qualityDays} from './src/quality-contracts';
import {qualityPars} from './src/quality-pars';
import {qualityWitnesses} from './quality-witnesses';
import {allQuality,verifyQuality} from './build-quality';
import {daily,legacyDaily,position,qualityDayStart,dayOffset} from './src/daily';
import {activeMission,activeOrderKey,campaign5Floor,campaign5Key} from './src/campaign5';
import {campaignScores,currentScores} from './src/scoring';
import {levels} from './src/game';
import {orderKey,rating} from './src/contracts';
import {unpack} from './src/plans';
import {makeBackup,parseBackup} from './src/backups';
import {buy,hintsFor} from './src/hints';
import {str} from './src/math';
const iso=(offset:number)=>new Date(Date.UTC(2026,0,offset+1)).toISOString().slice(0,10);
export function runQualityTests(){
 assert.equal(qualityCampaign.size,32);
 assert.equal(qualityDays.length,7);assert(qualityDays.every(w=>w.length===8));
 assert.equal(Object.keys(qualityPars).length,88);assert.equal(Object.keys(qualityWitnesses).length,88);
 let multiple=0,paired=0,streams=0;
 const distinct=new Set<string>();
 const signature=(m:typeof levels[number])=>(m.lanes??[m]).map(l=>l.stream?l.stream.map(str).join('|'):l.goal).join(';');
 for(const [key,m] of allQuality){
  const cells=unpack(qualityWitnesses[key]);
  assert.equal(verifyQuality(m,cells),m.par,m.name);assert.equal(rating(m.par,m),3);
  assert(m.par>=5,m.name+' too small');
  if(m.lanes)multiple++;if(m.paired)paired++;if(m.d===5)streams++;
  for(const l of m.lanes??[m]){
   const [lead,route]=hintsFor(l);assert(lead&&route&&lead!==route&&!/undefined|NaN/.test(lead+route),m.name);
  }
  if(key.startsWith('c')){
   const i=+key.slice(1);assert.equal(activeMission(i,levels[i]),calibrated632(i,campaign6213.get(i)??m));assert.equal(activeOrderKey(i),campaign6213.has(i)?campaign6213Key(i):campaign5Key(i));
   assert(buy(5,{},activeOrderKey(i),1));assert.equal(campaign5Floor(m).length,m.lanes?.length??1);
  }else{
   const sig=signature(m);assert(!distinct.has(sig),'Repeated daily objective '+m.name);distinct.add(sig);
  }
 }
 const start=dayOffset(qualityDayStart);
 const days=new Set<string>();
 for(let i=0;i<64;i++){
  const date=iso(start+i),m=daily(date),{domain}=position(date),round=Math.floor(i/8);
  assert.equal(m.difficulty!==undefined,true);
  if(domain===7){assert(m.task);assert.equal(m.labSlot,legacyDaily(date).labSlot);continue;}
  assert.equal(m.name,qualityDays[domain][round].name);assert.equal(signature(m),signature(qualityDays[domain][round]));
  days.add(m.name);
  // All multi-depot daily backups must contain exactly the right terminals.
  const key='daily'+date,fixture=unpack(qualityWitnesses['d'+domain+':'+round]);
  const profile={name:'Calendar migration',active:-2,legacy:6,stars:0,last:0,completed:0,dailySlot:key};
  const save={cells:fixture,count:m.count,done:true,best:m.par};
  assert(parseBackup(JSON.stringify(makeBackup(profile,[[key,JSON.stringify(save)]]))));
  if(m.lanes)assert.throws(()=>parseBackup(JSON.stringify(makeBackup(profile,[[key,JSON.stringify({...save,cells:fixture.filter(c=>c.id!=='hub'||!c.lane)})]]))));
 }
 assert.equal(days.size,56);
 assert.deepEqual(signature(daily(iso(start-1))),signature(legacyDaily(iso(start-1))));
 assert.notEqual(signature(daily(iso(start+64))),signature(legacyDaily(iso(start+64))));
 assert.equal(daily('2026-12-27').par,7);
 // Prior releases retain completion/credit progression but not a false clear of the new order.
 const i=169,oldSlot=orderKey(i),newSlot=activeOrderKey(i),old={cells:[{id:'hub',x:5,y:0,dir:0}],count:12,done:true,best:levels[i].par};
 const data=new Map([[oldSlot,JSON.stringify(old)]]);
 const store={getItem:(k:string)=>data.get(k)??null};
 assert(campaignScores(store,'').records[i]!==undefined);assert.equal(currentScores(store,'').records[i],undefined);
 const profile={name:'Old progress',active:i,legacy:6,stars:3,last:0,completed:1};
 const backup=parseBackup(JSON.stringify(makeBackup(profile,[[oldSlot,JSON.stringify(old)],['achievements',JSON.stringify({[oldSlot]:1})]])));
 assert.deepEqual(JSON.parse(backup.entries.find(([k])=>k==='achievements')![1]),{});
 const m=qualityCampaign.get(i)!;data.set(newSlot,JSON.stringify({cells:unpack(qualityWitnesses['c'+i]),count:m.count,done:true,best:m.par}));
 assert.equal(currentScores(store,'').grades[i],3);
 console.log('5.9: 32 original campaign and 56 calendar orders physically proved at three cadences; '+multiple+' multi-depot, '+paired+' coupled and '+streams+' sequence contracts. Date and save migration passed.');
}
if(process.argv.includes('--quality-tests'))runQualityTests();
