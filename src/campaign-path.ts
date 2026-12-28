import {isCapacityPilot} from './pilot-capacity637';
import {levels,type Mission} from './game';
import {pilot6214} from './pilot6214';
import {retiredCampaignMission,retiredCampaignKey,activeMission,activeOrderKey,preCapacityMission} from './campaign5';
import {timingCurrent} from './timing';
import {benchmarkCadence,knownCommissionVersion,windowCount,windowTicks,testedWindows,type ProductionRecord} from './production';
import {recordOf,type Result} from './scoring';
import type {SavedPlan} from './plans';

export const synthesisIndex=(domain:number)=>domain*32+(domain<5?16:24);
export const largeFoundryIndex=(domain:number)=>domain*32+24;
type Commission=Result&{plan?:SavedPlan;production?:ProductionRecord};
export function commissioned(s:Commission|undefined|null,m:Mission){
  const r=s?.production,q=m.industrial?.quotas;
  return !!(q&&s?.plan&&r?.plan?.tiles?.length&&recordOf(s)!==undefined&&timingCurrent(r,m)&&knownCommissionVersion(r.commissionVersion)&&
    r.cadence===benchmarkCadence&&r.windows?.length===windowCount&&testedWindows(r).every(w=>w.length===q.length&&w.every((n,i)=>Number.isInteger(n)&&n>=q[i]&&n<=windowTicks)));
}
// A previous pilot certificate retains its earned access, but does not
// certify any current shipment or carry over a layout for the new product.
export function priorPilotCommissioned(store:Pick<Storage,'getItem'>,prefix:string,i:number){
  if(!pilot6214.has(i))return false;
  try{
    if(commissioned(JSON.parse(store.getItem(prefix+retiredCampaignKey(i))??'null'),retiredCampaignMission(i,levels[i])))return true;
    if(isCapacityPilot(activeMission(i,levels[i]))){
      const s=JSON.parse(store.getItem(prefix+activeOrderKey(i))??'null') as Commission|null;
      return !!s?.production&&s.production.timingVersion===undefined&&s.production.balanceVersion===undefined&&commissioned(s,preCapacityMission(i,levels[i]));
    }
    return false;
  }catch{return false;}
}
export function synthesisResults(store:Pick<Storage,'getItem'>,prefix:string){
  return Array.from({length:7},(_,d)=>{
    // A verified later phase also establishes the site's industrial checkpoint
    // for an older save whose first-phase archive is missing.
    for(let i=synthesisIndex(d);i<synthesisIndex(d)+8;i++){
      if(priorPilotCommissioned(store,prefix,i))return true;
      try{if(commissioned(JSON.parse(store.getItem(prefix+activeOrderKey(i))??'null'),activeMission(i,levels[i])))return true;}catch{}
    }
    return false;
  });
}
/** Existing profiles retain every world they could have entered previously.
 * Do not give future new profiles the old eight-foundation-only unlock. */
export function grandfatherAccess(records:(number|undefined)[],legacy:number){
  for(let d=1;d<7;d++){
    if(records.slice((d-1)*32,(d-1)*32+8).filter(n=>n!==undefined).length===8||
       records.slice(d*32,d*32+32).some(n=>n!==undefined))legacy=Math.max(d,legacy);
  }
  return legacy;
}
export function worldRequirement(d:number,foundations:number){
  const name=['Integers','Rationals','Complex numbers','Polynomials','Matrices','Sequences','Functions'][d];
  return foundations<8?'Finish '+name+' foundations · '+foundations+'/8':
    'Commission '+(d<5?'pilot plant 1':'foundry 1')+' · '+name;
}

/** The expansion preview uses the same quota vectors as commissioning. */
export function phaseDemandDelta(previous:Mission,next:Mission){
  const a=previous.industrial?.quotas??[],b=next.industrial?.quotas??[];
  return {added:b.slice(a.length).map((to,i)=>({lane:a.length+i+1,to})),
    raised:a.flatMap((from,i)=>b[i]>from?[{lane:i+1,from,to:b[i]}]:[]),
    previousTotal:a.reduce((s,n)=>s+n,0),nextTotal:b.reduce((s,n)=>s+n,0)};
}
