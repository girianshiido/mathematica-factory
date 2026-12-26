import type {Cell,Mission} from './game';
import type {V} from './math';
import {constantModes,dualModes,pipelineModes} from './processors';

// Timed sites have a progressively more demanding manufacturing regime.
// All ordinary puzzles and the separately specified Logistics Lab keep their
// existing timing. A revision stamp identifies actual commissioning evidence.
export type ProcessingTier=1|2;
export const timingVersion=1;
export const timedQuota=(n:number)=>n*3/4;
export const quotaUnit=(m:Mission)=>m.processing?15:20;
export const quotaCeiling=(m:Mission)=>m.industrial?.reserve?60:m.processing?45:60;
export const processingName=(m:Mission)=>m.processing===2?'Precision machining':m.processing===1?'Industrial machining':'Standard';

const moderate=new Set(['mul','quo','mod','sq','cube','det','abs','arg','diff','div','inv','comp','integrate','exp']);
const precision=new Set(['div','inv','comp','integrate','exp']);
function operationTicks(id:string,tier:ProcessingTier,matrix:boolean){
  if(tier===2&&id==='inv'&&matrix)return 4;
  if(tier===2&&precision.has(id))return 3;
  return moderate.has(id)?2:1;
}
export function processingTicks(c:Pick<Cell,'id'|'mode'|'program'>,m:Pick<Mission,'processing'|'d'>,args?:V[]):number{
  const tier=m.processing;if(!tier)return 1;
  const matrix=args?.length?args[0].k==='m':m.d>=4;
  const ticks=(id:string)=>operationTicks(id,tier,matrix);
  if(c.id==='pipeline')return ticks(pipelineModes[c.mode??0]?.op??'sq');
  if(c.id==='constant')return ticks(constantModes[c.mode??0]?.op??'add');
  if(c.id==='dual')return Math.max(...(dualModes[c.mode??0]?.ops??['add']).map(ticks));
  if(c.id==='program'){
    let total=0,isMatrix=matrix;
    for(const id of c.program??['sq']){total+=operationTicks(id,tier,isMatrix);if(id==='det'||id==='tr')isMatrix=false;}
    return Math.max(1,total);
  }
  return ticks(c.id);
}
export function timingCurrent(record:{timingVersion?:number;balanceVersion?:number}|undefined,m:Pick<Mission,'processing'|'industrial'>){
  return (!m.processing||record?.timingVersion===timingVersion)&&(!m.industrial?.balanceVersion||record?.balanceVersion===m.industrial.balanceVersion);
}
