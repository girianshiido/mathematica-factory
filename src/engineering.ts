import {calibration639,preDistinctionRegime} from './foundry-distinction639';
import {capacityPars637} from './pilot-capacity637-pars';
import {isCapacityPilot} from './pilot-capacity637';
import {calibration634} from './reference634';
import {calibration632} from './reference632';
import {pilot6214Pars} from './pilot6214-pars';
import {signalExchangePars} from './signal-exchange-pars';
import {lateFoundryPars} from './late-foundry-pars';
import {quotaUnit,quotaCeiling,timingCurrent} from './timing';
import { type Mission } from './game';
import { type ProductionRecord, benchmarkCadence, windowTicks, testedWindows, commissionVersion } from './production';
import { engineeringPars } from './engineering-pars';
import { foundryPars } from './foundry-pars';
import { foundryIndex } from './foundries';
import { growthPars } from './growth-pars';
import { pilotIndex } from './campaign5';
import { campaign5Pars } from './campaign5-pars';

export type EngineeringArchive={compact?:ProductionRecord;supply?:ProductionRecord};
export const sourceCount=(r:ProductionRecord)=>r.plan.tiles?.filter(t=>t[2]==='src').length??Infinity;
export const reserveQuotas=(m:Mission)=>calibration639(m)?.reserve??m.industrial!.reserve??(m.logistics?m.industrial!.quotas:m.industrial!.quotas.map((n,i)=>((m.growthStage!==undefined&&i<m.industrial!.quotas.length-2)||(m.foundry&&i<m.foundry.previous&&!(m.foundry.pilot&&m.foundry.previous===m.industrial!.quotas.length&&m.foundry.raised?.includes(i))))?n:Math.min(quotaCeiling(m),n+quotaUnit(m))));
export function reserveScore(record:ProductionRecord|undefined,m:Mission){
  if(!timingCurrent(record,m)||!record?.windows||record.cadence!==benchmarkCadence)return 0;
  const quota=m.industrial!.quotas,targets=reserveQuotas(m);
  if(!targets.some((n,i)=>n>quota[i]))return 0;
  const ratios=quota.map((n,i)=>targets[i]===n?1:
    Math.max(0,Math.min(1,(Math.min(...testedWindows(record).map(w=>w[i]))-n)/(targets[i]-n))));
  return Math.min(...ratios);
}
export function hasReserve(record:ProductionRecord|undefined,m:Mission){
  return reserveQuotas(m).some((n,i)=>n>m.industrial!.quotas[i])&&timingCurrent(record,m)&&!!record?.windows&&record.cadence===benchmarkCadence&&testedWindows(record).every(w=>w.every((n,i)=>n>=reserveQuotas(m)[i]));
}
const throughput=(r:ProductionRecord)=>r.counts.reduce((sum,n)=>sum+n,0);
export function betterIndustrialRate(candidate:ProductionRecord,prior:ProductionRecord|undefined,m:Mission){
  if(!timingCurrent(prior,m)||!prior?.windows||prior.cadence!==benchmarkCadence||candidate.commissionVersion===commissionVersion&&prior.commissionVersion!==commissionVersion)return true;
  const reserve=reserveScore(candidate,m)-reserveScore(prior,m);
  if(reserve)return reserve>0;
  const sum=throughput(candidate)-throughput(prior);
  return sum?sum>0:candidate.plan.cost<prior.plan.cost||
    (candidate.plan.cost===prior.plan.cost&&candidate.footprint<prior.footprint);
}
export function archiveEngineering(archive:EngineeringArchive|undefined,record:ProductionRecord):EngineeringArchive{
  const result={...archive};
  const c=result.compact,s=result.supply;
  if(!c||!!record.balanceVersion&&record.balanceVersion!==c.balanceVersion||record.commissionVersion===commissionVersion&&c.commissionVersion!==commissionVersion||record.footprint<c.footprint||(record.footprint===c.footprint&&
    (record.plan.cost<c.plan.cost||(record.plan.cost===c.plan.cost&&sourceCount(record)<sourceCount(c)))))result.compact=record;
  if(!s||!!record.balanceVersion&&record.balanceVersion!==s.balanceVersion||record.commissionVersion===commissionVersion&&s.commissionVersion!==commissionVersion||sourceCount(record)<sourceCount(s)||(sourceCount(record)===sourceCount(s)&&
    (record.plan.cost<s.plan.cost||(record.plan.cost===s.plan.cost&&record.footprint<s.footprint))))result.supply=record;
  return result;
}
export function engineeringGoals(m:Mission):{machines?:number;compact:number;sources:number}{
  const revised=calibration639(m);
  if(revised){const old=engineeringGoals(preDistinctionRegime(m));return {...old,compact:revised.compact??old.compact,sources:revised.sources??old.sources};}
  if(m.logistics)return {machines:m.par,compact:m.logistics.footprint,sources:0};
  if(m.signalExchange)return signalExchangePars;
  if(isCapacityPilot(m)){const c=capacityPars637[pilotIndex(m.d,m.foundry!.stage)];return {machines:c.machines,compact:c.compact,sources:c.sources};}
  if(m.foundry?.pilot&&m.foundry.edition===6214){
    const original=pilot6214Pars[pilotIndex(m.d,m.foundry.stage)],c=calibration632(m);
    return c?{...original,...c}:original;
  }
  if(m.foundry&&!m.foundry.pilot){
    const original=(m.d>=5?lateFoundryPars:foundryPars)[foundryIndex(m.d,m.foundry.stage)],c=calibration634(m);
    return c?{...original,...c}:original;
  }
  return m.foundry?.pilot?campaign5Pars[pilotIndex(m.d,m.foundry.stage)]:m.growthStage!==undefined?growthPars[m.growthStage]:engineeringPars[m.industrial!.index];
}
export function bestReserveRecord(archive:EngineeringArchive|undefined,record:ProductionRecord|undefined,m:Mission){
  let best:ProductionRecord|undefined;
  for(const candidate of [record,archive?.compact,archive?.supply]){
    if(!candidate||!timingCurrent(candidate,m)||!candidate.windows||candidate.cadence!==benchmarkCadence)continue;
    if(!best||reserveScore(candidate,m)>reserveScore(best,m)||
      (reserveScore(candidate,m)===reserveScore(best,m)&&betterIndustrialRate(candidate,best,m)))best=candidate;
  }
  return best;
}
export function distinctions(archive:EngineeringArchive|undefined,record:ProductionRecord|undefined,m:Mission){
  const goals=engineeringGoals(m);
  // 4.2 records are valid evidence and may also seed the new archives.
  const valid=(r:ProductionRecord|undefined)=>timingCurrent(r,m)?r:undefined;
  archive={compact:valid(archive?.compact),supply:valid(archive?.supply)};record=valid(record);
  const compact=Math.min(archive?.compact?.footprint??Infinity,archive?.supply?.footprint??Infinity,record?.footprint??Infinity);
  const sources=Math.min(archive?.supply?sourceCount(archive.supply):Infinity,archive?.compact?sourceCount(archive.compact):Infinity,record?sourceCount(record):Infinity);
  return {compact:!!goals&&compact<=goals.compact,supply:!!goals&&sources<=goals.sources,reserve:hasReserve(bestReserveRecord(archive,record,m),m)};
}
