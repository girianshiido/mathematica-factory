/** The 6.3.8 economy starts from a permanent, per-save checkpoint.
 * Counts already rewarded at the previous rates are never charged again or
 * reused for new milestones. Peaks also survive regrading and replays. */
export type RewardProgress = {orders:number;stars:number;days:number;growth:number;unlocks:number;worlds:number};
export type RewardEconomy = {version:1;legacy:boolean;base:RewardProgress;peak:RewardProgress};
const keys = ['orders','stars','days','growth','unlocks','worlds'] as const;
const zero=():RewardProgress=>({orders:0,stars:0,days:0,growth:0,unlocks:0,worlds:0});
export const hintRates={orders:10,stars:30,days:4,growth:2,unlocks:1,worlds:3,start:3} as const;
export const dailyResearchRate=10;
const object=(o:unknown):o is Record<string,unknown>=>!!o&&typeof o==='object'&&!Array.isArray(o);
const validCount=(n:unknown,max=100000)=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=0&&n<=max;
function validProgress(v:unknown):v is RewardProgress{
  return object(v)&&Object.keys(v).length===keys.length&&keys.every(k=>validCount(v[k],k==='growth'?10:k==='unlocks'?6:k==='worlds'?7:100000));
}
export function validEconomy(v:unknown):v is RewardEconomy{
  if(!object(v)||Object.keys(v).length!==4||v.version!==1||typeof v.legacy!=='boolean'||!validProgress(v.base)||!validProgress(v.peak))return false;
  const {base,peak,legacy}=v;
  return keys.every(k=>peak[k]>=base[k]&&(legacy||base[k]===0));
}
export function freshEconomy():RewardEconomy{return {version:1,legacy:false,base:zero(),peak:zero()};}
export function migrateEconomy(previous:unknown,progress:RewardProgress):RewardEconomy{
  if(validEconomy(previous))return advanceEconomy(previous,progress);
  return {version:1,legacy:true,base:{...progress},peak:{...progress}};
}
export function advanceEconomy(e:RewardEconomy,p:RewardProgress):RewardEconomy{
  const peak={...e.peak};
  for(const k of keys)peak[k]=Math.max(peak[k],p[k]);
  return {...e,peak};
}
export function earnedSince(e:RewardEconomy){
  const n=zero();for(const k of keys)n[k]=e.peak[k]-e.base[k];return n;
}
export function legacyHintGrant(p:RewardProgress){
  return 5+Math.floor(p.orders/5)+Math.floor(p.stars/10)+p.days+p.growth+2*p.unlocks+5*p.worlds;
}
export function hintGrants(e:RewardEconomy){
  const n=earnedSince(e);
  const g={start:e.legacy?5:hintRates.start,retained:e.legacy?legacyHintGrant(e.base)-5:0,
    orders:Math.floor(n.orders/hintRates.orders),medals:Math.floor(n.stars/hintRates.stars),
    days:Math.floor(n.days/hintRates.days),growth:Math.floor(n.growth/hintRates.growth),
    unlocks:n.unlocks*hintRates.unlocks,worlds:n.worlds*hintRates.worlds};
  return {...g,total:Object.values(g).reduce((a,b)=>a+b,0)};
}
export function calendarResearch(wins:number,before=0){
  return Math.floor(before/5)+Math.floor(Math.max(0,wins-before)/dailyResearchRate);
}
