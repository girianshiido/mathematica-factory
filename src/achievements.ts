import {Certification} from './certification';
import {timingCurrent} from './timing';
import {masteryChallenge,masterySatisfied} from './mastery';
import {logistics6320Orders,logistics6212Key,logistics6212Orders,daily,levels,Factory,lab628Orders,lab629Orders,lab6210Orders,labSlotIndex,type Cell,type Mission} from './game';
import {activeMission,activeOrderKey,retiredCampaignMission,retiredCampaignKey} from './campaign5';
import {pilot6214} from './pilot6214';
import {campaign6213} from './campaign6213';
import {orderKey} from './contracts';
import {goldenStar,visibleOrder,recordOf,currentRecordOf,type Result} from './scoring';
import {costOf,savedLayout,unpack,pack,type SavedPlan} from './plans';
import {firstDay,todayISO,validDate} from './daily';
import {growthOrders,growthSlot,validGrowthStage,type GrowthProgress} from './growth';
import {engineeringGoals,reserveQuotas,sourceCount,type EngineeringArchive} from './engineering';
import {benchmarkCadence,windowCount,windowTicks,testedWindows,type ProductionRecord} from './production';

// Permanent distinctions, evaluated only on successful orders. Neither a
// blueprint nor an untested floor earns an award. IDs and bit positions are
// stable for save and backup compatibility.
export const achievements=[
  {id:'three-star',bit:1,title:'Three-star engineering',icon:'star',description:'Complete a contract at or below its three-star machine target.'},
  {id:'below-par',bit:2,title:'Beyond the reference',icon:'target',description:'Complete a contract with strictly fewer machines than its three-star reference.'},
  {id:'direct',bit:4,title:'Direct assembly',icon:'link',description:'Complete a three-star contract without belts, crossings or tunnels. Its reference must require at least four machines.'},
  {id:'compact',bit:8,title:'Compact industry',icon:'fit',description:'Commission an industrial factory within its verified occupied-tile target.'},
  {id:'supply',bit:16,title:'Lean supply',icon:'machine',description:'Commission an industrial factory within its raw-source target. Fixed freight supply is excluded.'},
  {id:'reserve',bit:32,title:'Reserve power',icon:'speed',description:'Meet the additional reserve quotas of an industrial contract in all three commissioning windows.'},
  {id:'mastery',bit:64,title:'Contract mastery',icon:'trophy',description:'Complete a special constraint on a selected contract. Its challenge is revealed only after the first completed order.'},
] as const;
export type AchievementLedger=Record<string,number>;
const allBits=achievements.reduce((n,a)=>n|a.bit,0);
export const engineeringAwardMask=(mask:number)=>mask&allBits&~3;
export const awardCount=(mask:number)=>achievements.filter(a=>!!(mask&a.bit)).length;
export function achievementTotals(ledger:AchievementLedger){
  const masks=Object.values(ledger);
  return {contracts:masks.length,total:masks.reduce((sum,m)=>sum+awardCount(m),0),counts:achievements.map(a=>masks.filter(m=>!!(m&a.bit)).length)};
}
export function engineeringAchievementTotals(ledger:AchievementLedger){
  const masks=Object.values(ledger).map(engineeringAwardMask).filter(Boolean);
  return {contracts:masks.length,total:masks.reduce((sum,m)=>sum+awardCount(m),0)};
}
let currentCatalogue:Map<string,{mission:Mission;index:number}>|undefined;
const currentKeys=()=>currentCatalogue??=(new Map(levels.flatMap((m,i)=>visibleOrder(i)?[[activeOrderKey(i),{mission:activeMission(i,m),index:i}] as const]:[])));
// Prior Lab awards remain account distinctions, not clears of new objectives.
const previousLabKeys=()=>new Map([...lab628Orders.keys(),...lab629Orders.keys(),...lab6210Orders.keys(),...logistics6212Orders.keys(),labSlotIndex(107)].map(i=>[orderKey(i),levels[i]] as const).concat([...campaign6213.keys(),...pilot6214.keys()].map(i=>[retiredCampaignKey(i),retiredCampaignMission(i,levels[i])] as const),[...logistics6320Orders.keys()].map(i=>[logistics6212Key(i),logistics6212Orders.get(i)!] as const)));
export const frontierKey=(stage:number)=>'growth-phase-'+stage;
/** One golden star per distinct logical contract, even across replaced editions. */
let previousIndices:Map<string,number>|undefined;
export function goldenStarTotal(ledger:AchievementLedger){
  const old=previousIndices??=new Map([...lab628Orders.keys(),...lab629Orders.keys(),...lab6210Orders.keys(),...logistics6212Orders.keys(),labSlotIndex(107)].map(i=>[orderKey(i),i] as const).concat([...campaign6213.keys(),...pilot6214.keys()].map(i=>[retiredCampaignKey(i),i] as const),[...logistics6320Orders.keys()].map(i=>[logistics6212Key(i),i] as const)));
  const distinct=new Set<string>(),current=currentKeys();
  for(const [key,mask] of Object.entries(ledger))if(mask&2){
    const i=current.get(key)?.index??old.get(key);
    if(i!==undefined)distinct.add('order:'+i);
    else if(/^daily\d{4}-\d{2}-\d{2}$/.test(key)&&validDate(key.slice(5))&&key.slice(5)>=firstDay)distinct.add(key);
    else if(/^growth-phase-\d+$/.test(key)&&validGrowthStage(Number(key.slice(13)))&&frontierKey(Number(key.slice(13)))===key)distinct.add(key);
  }
  return distinct.size;
}

export function validAchievementLedger(value:unknown):value is AchievementLedger{
  if(!value||typeof value!=='object'||Array.isArray(value))return false;
  const entries=Object.entries(value),keys=currentKeys(),old=previousLabKeys();
  return entries.length<=20000&&entries.every(([key,mask])=>
    (keys.has(key)||old.has(key)||(/^growth-phase-\d+$/.test(key)&&validGrowthStage(Number(key.slice(13)))&&frontierKey(Number(key.slice(13)))===key)||
     (/^daily\d{4}-\d{2}-\d{2}$/.test(key)&&validDate(key.slice(5))&&key.slice(5)>=firstDay))&&
    typeof mask==='number'&&Number.isInteger(mask)&&mask>0&&mask<=allBits&&(!(mask&64)||!!masteryChallenge(key,keys.get(key)?.mission.name??'')));
}
export function scoreAwards(m:Mission,best:number|undefined){
  if(best===undefined||!Number.isSafeInteger(best)||best<0)return 0;
  return (best<=m.par?1:0)|(goldenStar(best,m.par)?2:0);
}
export function directAward(m:Mission,cells:Cell[]){
  return m.par>=4&&costOf(cells)<=m.par&&cells.length>0&&cells.every(c=>!['belt','cross','tunnelIn','tunnelOut'].includes(c.id))?4:0;
}
function qualified(r:ProductionRecord|undefined,m:Mission):r is ProductionRecord{
  if(!m.industrial||!r||!timingCurrent(r,m)||r.cadence!==benchmarkCadence||!r.plan?.tiles?.length||r.footprint!==r.plan.tiles.length||
     !r.windows||r.windows.length!==windowCount||!testedWindows(r).every(w=>w.length===m.industrial!.quotas.length&&
       w.every((n,i)=>Number.isInteger(n)&&n>=m.industrial!.quotas[i]&&n<=windowTicks)))return false;
  if(r.plan.cost!==costOf(unpack(r.plan.tiles)))return false;
  return true;
}
export function industrialAwards(m:Mission,production?:ProductionRecord,engineering?:EngineeringArchive){
  if(!m.industrial)return 0;
  const records=[production,engineering?.compact,engineering?.supply].filter((r):r is ProductionRecord=>qualified(r,m));
  if(!records.length)return 0;
  const goal=engineeringGoals(m);
  let mask=0;
  if(goal&&records.some(r=>r.footprint<=goal.compact))mask|=8;
  if(!m.logistics&&goal&&records.some(r=>sourceCount(r)<=goal.sources))mask|=16;
  const reserve=reserveQuotas(m);
  if(!m.logistics&&reserve.some((n,i)=>n>m.industrial!.quotas[i])&&records.some(r=>testedWindows(r).every(w=>w.every((n,i)=>n>=reserve[i]))))mask|=32;
  // Any separately commissioned layout can also prove direct assembly.
  if(records.some(r=>directAward(m,unpack(r.plan.tiles!))))mask|=4;
  return mask;
}
export type MasteryEvidence={plan:SavedPlan;cadence:number};
type Evidence=Result&{cells:Cell[];plan?:SavedPlan;masteryEvidence?:MasteryEvidence;production?:ProductionRecord;engineering?:EngineeringArchive;growth?:GrowthProgress};
const masteryAward=(m:Mission,key:string,cells:Cell[])=>{const challenge=masteryChallenge(key,m.name);return challenge&&masterySatisfied(challenge,cells)?64:0;};
// A separate completed layout preserves mastery when a cheaper, unrestricted
// solution later replaces the machine-count archive.
export function validMasteryEvidence(m:Mission,key:string,e:MasteryEvidence,replay=false){
  try{
    if(!e.plan.tiles?.length||![1,2,3].includes(e.cadence)||m.task&&!e.plan.certified)return false;
    const c=unpack(e.plan.tiles);
    if(costOf(c)!==e.plan.cost||!masteryAward(m,key,c))return false;
    if(!replay)return true;
    if(m.task){
      const cert=new Certification(c,m,e.cadence,31337);
      while(!cert.complete&&!cert.issue)cert.step();
      return cert.complete;
    }
    const counts=Array(m.lanes?.length??1).fill(0);
    let failed=false;
    const f=new Factory(c,m,(ok,_,lane)=>{
      if(!Number.isInteger(lane)||lane<0||lane>=counts.length){failed=true;return;}
      if(ok)counts[lane]=Math.min(m.count,counts[lane]+1);
      else if(m.stream||m.lanes?.[lane]?.stream)failed=true;
      else counts[lane]=0; // the live depot also resets its delivery streak
    },e.cadence,1,undefined,true);
    const limit=Math.max(500,c.length*4+m.count*120);
    for(let i=0;i<limit&&!failed&&counts.some(n=>n<m.count);i++)f.step();
    return !failed&&counts.every(n=>n>=m.count);
  }catch{return false;}
}
export function archiveMastery(m:Mission,s:Evidence,certified:boolean,key:string,cadence:number){
  if(m.task&&!certified||!masteryAward(m,key,s.cells))return;
  const e={plan:{cost:costOf(s.cells),tiles:pack(s.cells),...(certified?{certified:true}:{})},cadence};
  if(!m.task&&!validMasteryEvidence(m,key,e,true))return;
  if(!s.masteryEvidence||!validMasteryEvidence(m,key,s.masteryEvidence)||e.plan.cost<s.masteryEvidence.plan.cost)
    s.masteryEvidence=e;
}
export function recordedAwards(m:Mission,s:Evidence,key=''){
  const best=currentRecordOf(s,m);if(best===undefined)return 0;
  let mask=scoreAwards(m,best);
  // A score alone never establishes the geometry of the solution. Input Lab
  // needs an independently certified plan, not a legacy practice batch.
  try{
    if(s.plan&&(!m.task||s.plan.certified)&&(!m.industrial||qualified(s.production,m))){
      const cells=savedLayout(s);if(cells?.length&&costOf(cells)===s.plan.cost)mask|=directAward(m,cells);
    }
    if(s.masteryEvidence&&validMasteryEvidence(m,key,s.masteryEvidence))mask|=64;
    else if(masteryChallenge(key,m.name)&&s.plan&&(!m.task||s.plan.certified)){
      const cells=savedLayout(s);
      if(cells?.length&&masteryAward(m,key,cells)){
        const cadence=[3,2,1].find(cadence=>validMasteryEvidence(m,key,{plan:{...s.plan!,tiles:pack(cells)},cadence},true));
        if(cadence){s.masteryEvidence={plan:{...s.plan,tiles:pack(cells)},cadence};mask|=64;}
      }
    }
    mask|=industrialAwards(m,s.production,s.engineering);
  }catch{/* An unreadable old layout cannot prove a distinction. */}
  return mask;
}
export function completedAwards(m:Mission,s:Evidence,certified:boolean,key='',cadence=3){
  if(m.task&&!certified)return 0;
  // Only called by the completion path, after live batch or commissioning.
  archiveMastery(m,s,certified,key,cadence);
  return recordedAwards(m,s,key)|directAward(m,s.cells)|scoreAwards(m,costOf(s.cells));
}
// Merge by stable current contract identity. Replaying a level cannot earn
// the same distinction twice, but a different certified layout can add one.
export function addAwards(ledger:AchievementLedger,key:string,mask:number){
  const before=ledger[key]??0,added=mask&~before&allBits;
  if(added)ledger[key]=before|added;
  return added;
}
export function migrateAchievements(store:Pick<Storage,'getItem'>,prefix:string,keys:string[],prior:unknown,today=todayISO(),persist?:(key:string,s:Evidence)=>void):AchievementLedger{
  const result:AchievementLedger={},retained=prior&&typeof prior==='object'&&!Array.isArray(prior)?prior as Record<string,unknown>:{},catalogue=currentKeys();
  const oldMask=(key:string)=>{const n=retained[key];return typeof n==='number'&&Number.isInteger(n)&&n>0&&n<=allBits?n:0;};
  const read=(key:string)=>{try{return JSON.parse(store.getItem(prefix+key)??'null');}catch{return null;}};
  for(const [key,{mission}] of catalogue){
    const s=read(key);if(!s||recordOf(s)===undefined)continue;
    const priorEvidence=s.masteryEvidence;
    addAwards(result,key,(oldMask(key)&63)|recordedAwards(mission,s,key));
    if(!priorEvidence&&s.masteryEvidence)persist?.(key,s);
  }
  for(const [key,mission] of previousLabKeys()){
    const s=read(key);if(!s||recordOf(s)===undefined)continue;
    addAwards(result,key,(oldMask(key)&63)|recordedAwards(mission,s,key));
  }
  for(const full of keys){
    if(!full.startsWith(prefix))continue;const key=full.slice(prefix.length),iso=key.slice(5);
    if(!/^daily\d{4}-\d{2}-\d{2}$/.test(key)||!validDate(iso)||iso<firstDay||iso>today)continue;
    const s=read(key);if(!s||recordOf(s)===undefined)continue;
    try{addAwards(result,key,(oldMask(key)&63)|recordedAwards(daily(iso),s,key));}catch{/* Unavailable day. */}
  }
  const growth=read(growthSlot)?.growth as GrowthProgress|undefined;
  if(growth?.records&&Array.isArray(growth.records))for(let i=0;i<Math.min(growth.records.length,growthOrders.length);i++){
    const m=growthOrders[i],record=growth.records[i],archive=growth.archives?.[i];
    try{
      const key=frontierKey(i);
      if(!qualified(record,m)){if(record&&!timingCurrent(record,m))addAwards(result,key,oldMask(key)&63);continue;}
      addAwards(result,key,(oldMask(key)&63)|scoreAwards(m,record.plan.cost)|directAward(m,unpack(record.plan.tiles!))|
        industrialAwards(m,archive?.production??record,archive?.engineering));
    }catch{/* Invalid record is not an achievement. */}
  }
  return result;
}
export function achievementLabel(key:string):{title:string;kind:string}|undefined{
  const order=currentKeys().get(key);
  if(order){
    const m=order.mission;
    return {title:m.name,kind:m.logistics?'Logistics Lab':m.task?'Input Lab':m.industrial&&!m.foundry?'Industrial Contracts':'Campaign'};
  }
  const old=previousLabKeys().get(key);if(old)return {title:old.name,kind:old.logistics?'Previously earned · Logistics Lab':old.task?'Previously earned · Input Lab':'Previously earned · Campaign'};
  if(key.startsWith('growth-phase-')&&validGrowthStage(Number(key.slice(13))))return {title:growthOrders[Number(key.slice(13))].name,kind:'Industrial Frontier'};
  if(/^daily\d{4}-\d{2}-\d{2}$/.test(key)&&validDate(key.slice(5)))return {title:key.slice(5),kind:'Daily challenge'};
}
