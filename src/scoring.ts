import {pilot6214} from './pilot6214';
import {campaign6213} from './campaign6213';
import {foundationCampaign,foundationKey} from './foundations';
import {timingCurrent} from './timing';
import type {Mission} from './game';
import {repriceWorkshop} from './plans';
import { orderKey, rating } from './contracts';
import { logistics6320Orders,logistics6212Key,logistics6212Orders,levels,lab628Orders,lab628Key,lab629Orders,lab629Key,lab6210Orders,labSlotNumber,logisticsRevisionStart,logisticsStart } from './game';
import { labIds } from './laboratory';
import { revised, revisionKey } from './revisions';
import { campaign5, campaign5Key, activeOrderKey, activeMission } from './campaign5';

export type Result = { best?: number; done: boolean; finishedCost?: number; cleared?: boolean };
export type ScoreSummary = { stars: number; starCredits?: number; scoreVersion?: number };
export const scoreVersion = 53;

// An old clear without a measured cost earns completion only. Infinity is an
// in-memory marker. Never infer a score from a layout edited after completion.
export function recordOf(s?: Result | null) {
  if (!s) return undefined;
  s=repriceWorkshop(s);
  for (const n of [s.best, s.finishedCost]) {
    if (n !== undefined && Number.isSafeInteger(n) && (n > 0||n===0&&(s.done||s.cleared))) return n;
  }
  return s.done || s.cleared ? Infinity : undefined;
}

// Old industrial completions still count towards access and credits, but a
// machine record earned before the processing regime needs recommissioning.
export function currentRecordOf(s:(Result&{production?:{timingVersion?:number;balanceVersion?:number}})|null|undefined,m:Mission){
  const best=recordOf(s);
  return best!==undefined&&!timingCurrent(s?.production,m)?Infinity:best;
}
export function recordsFor(store: Pick<Storage, 'getItem'>, key: string) {
  return levels.map((_, i) => {
    const raw = store.getItem(key + orderKey(i));
    if (raw) {
      try {
        return recordOf(JSON.parse(raw));
      } catch {
        /* One unreadable order must not block other saves. */
      }
    }
    return undefined;
  });
}

// Preserve earned progression without granting a second completion or comparing
// an old factory's cost against a different mathematical objective.
export function campaignScores(store: Pick<Storage,'getItem'>, key:string) {
  const gradeMission=(i:number,slot:string,m:Mission)=>slot===activeOrderKey(i)?activeMission(i,levels[i]):m;
  const records = recordsFor(store,key);
  const grades:number[] = records.map((best,i)=>rating(best,levels[i].task&&activeOrderKey(i)===orderKey(i)?activeMission(i,levels[i]):levels[i]));
  for(const [i,m] of revised){
    let best:number|undefined;
    try{best=currentRecordOf(JSON.parse(store.getItem(key+revisionKey(i))??'null'),m);}catch{}
    if(best!==undefined) records[i]=records[i]??best;
    grades[i]=Math.max(grades[i],rating(best,gradeMission(i,revisionKey(i),m)));
  }
  for(const [i,m] of campaign5){
    let best:number|undefined;
    try{best=recordOf(JSON.parse(store.getItem(key+campaign5Key(i))??'null'));}catch{}
    if(best!==undefined)records[i]=records[i]??best;
    grades[i]=Math.max(grades[i],rating(best,gradeMission(i,campaign5Key(i),m)));
  }
  for(const [i,m] of foundationCampaign){
    let best:number|undefined;
    try{best=recordOf(JSON.parse(store.getItem(key+foundationKey(i))??'null'));}catch{}
    if(best!==undefined)records[i]=records[i]??best;
    grades[i]=Math.max(grades[i],rating(best,gradeMission(i,foundationKey(i),m)));
  }
  for(const [i,m] of [...lab628Orders,...lab629Orders,...lab6210Orders,...logistics6212Orders,...campaign6213,...pilot6214]){
    let best:number|undefined;
    try{best=currentRecordOf(JSON.parse(store.getItem(key+activeOrderKey(i))??'null'),activeMission(i,levels[i]));}catch{}
    if(best!==undefined) records[i]=records[i]??best;
    grades[i]=Math.max(grades[i],rating(best,gradeMission(i,activeOrderKey(i),m)));
  }
  // A replaced contract retains earned progression, but its old certification
  // is never presented as a solution of the new rules.
  for(const [i] of logistics6320Orders){
    const m=logistics6212Orders.get(i)!;let best:number|undefined;
    try{best=currentRecordOf(JSON.parse(store.getItem(key+logistics6212Key(i))??'null'),m);}catch{}
    if(best!==undefined)records[i]=records[i]??best;
    grades[i]=Math.max(grades[i],rating(best,m));
  }
  return {records,grades};
}
export function regrade(p: ScoreSummary, records: (number | undefined)[], grades?:number[]) {
  const prior = p.stars;
  p.stars = grades ? grades.reduce((a,b)=>a+b,0) : records.reduce<number>((sum, best, i) => sum + rating(best, levels[i]), 0);
  // A milestone already paid under an earlier scale cannot pay a second time.
  p.starCredits = Math.max(p.starCredits ?? 0, Math.floor(prior / 10), Math.floor(p.stars / 10));
  p.scoreVersion = scoreVersion;
}

// Earlier editions remain readable for imports and earned unlocks, never as
// active orders or as a completed result for a different mathematical goal.
export const visibleOrder=(i:number)=>!!levels[i]&&(!(i>=logisticsStart&&i<logisticsRevisionStart))&&(!levels[i].task||labIds.includes(labSlotNumber(i)));
export function currentScores(store:Pick<Storage,'getItem'>,key:string){
  const records=levels.map((_,i)=>{
    if(!visibleOrder(i))return undefined;
    try{return currentRecordOf(JSON.parse(store.getItem(key+activeOrderKey(i))??'null'),activeMission(i,levels[i]));}catch{return undefined;}
  });
  const grades:number[]=records.map((best,i)=>rating(best,activeMission(i,levels[i])));
  return {records,grades};
}

// The golden mastery star is a distinction, not a fourth progression star.
export const goldenStar=(best:number|undefined,par:number)=>best!==undefined&&Number.isSafeInteger(best)&&best>=0&&best<par;
