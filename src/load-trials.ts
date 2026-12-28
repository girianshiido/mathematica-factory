import {isCapacityPilot,preCapacityRegime} from './pilot-capacity637';
import type { Cell, Mission } from './game';
import { cloneCells, costOf, pack, type SavedPlan } from './plans';
import { ProductionTest, windowTicks } from './production';

export const legacyLoadTrialVersion=1;
export const loadTrialVersion=2;
export const loadTrialNames=['Batch collection'] as const;
// The first three integer pilot phases offer a timed capacity inspection on
// the same floor. It is an optional condition of the existing factory report,
// not a new order or a change to an already certified contract.
export function supportsCapacityTrial(m:Mission){return !isCapacityPilot(m)&&!!m.foundry?.pilot&&m.foundry.edition===6214&&m.d===0&&m.foundry.stage<3;}
export const retiredCapacityTrial=(m:Mission)=>isCapacityPilot(m)&&supportsCapacityTrial(preCapacityRegime(m));
export const loadTrialName=(m:Mission)=>supportsCapacityTrial(m)||retiredCapacityTrial(m)?'Capacity trial':'Batch collection';
export type LoadTrialRecord={version:number;plan:SavedPlan;windows:number[][][]};
// Roll out only to plants with independently verified, standard-machine layouts.
// Customer downtime introduces real back-pressure while preserving the original
// mathematical specifications and minimum production quotas.
const verifiedCoreSites=new Set([26,27,28,29,30,31,58,59,60,61,62,90,91,123,154,155]);
export function supportsLegacyLoadTrial(m:Mission){
  return !!m.foundry&&!m.foundry.pilot&&m.foundry.stage>=2&&
    (m.d>=5||verifiedCoreSites.has(m.d*32+24+m.foundry.stage));
}
// Only sites with a demonstrated engineering trade-off: standard plants
// that need storage, or compact plants that lose throughput under back-pressure.
// Do not display why a site was chosen or recommend a specific technology.
const discriminatingSites=new Set([26,30,90,91,123,154,218,221,223]);
export function supportsLoadTrial(m:Mission){
  return supportsCapacityTrial(m)||supportsLegacyLoadTrial(m)&&discriminatingSites.has(m.d*32+24+m.foundry!.stage);
}
export function loadScenarios(m:Mission,version=loadTrialVersion):Mission[]{
  if(version===legacyLoadTrialVersion?!supportsLegacyLoadTrial(m):version!==loadTrialVersion||!supportsLoadTrial(m))return [];
  if(supportsCapacityTrial(m)){
    const quotas=m.industrial!.quotas.map((q,i)=>m.foundry!.stage<2&&i<2?30:q);
    return [{...m,processing:1,industrial:{...m.industrial!,quotas}}];
  }
  const n=m.lanes!.length,max=Math.max(...m.industrial!.quotas.filter(q=>q<55));
  const open=Math.min(windowTicks,Math.max(30,max+5));
  const mask=(lane:number,regime:number)=>Array.from({length:windowTicks},(_,t)=>{
    const phase=regime?0:Math.floor(lane*windowTicks/n);
    const pos=(t+phase)%windowTicks;
    return m.industrial!.quotas[lane]>=55||pos<open;
  }).map(v=>v?'1':'0').join('');
  return (version===legacyLoadTrialVersion?[0,1]:[1]).map(r=>({...m,depotService:Array.from({length:n},(_,i)=>mask(i,r))}));
}
export class LoadTrial{
  readonly tests:ProductionTest[];
  readonly cells:Cell[];
  private index=0;
  constructor(cells:Cell[],m:Mission,measureFlow=false,readonly version=loadTrialVersion){
    this.cells=cloneCells(cells);
    this.tests=loadScenarios(m,version).map(s=>new ProductionTest(this.cells,s,measureFlow));
    if(!this.tests.length)throw Error('No load trial for this contract');
  }
  get active(){return this.tests[Math.min(this.index,this.tests.length-1)];}
  get phase(){return Math.min(this.index,this.tests.length-1);}
  get progress(){return this.done?1:(this.index+this.active.progress)/this.tests.length;}
  get done(){return this.index>=this.tests.length;}
  step(){if(!this.done){this.active.step();if(this.active.done)this.index++;}}
  record():LoadTrialRecord|undefined{
    if(!this.done||!this.tests.every(t=>t.qualified))return;
    return {version:this.version,plan:{cost:costOf(this.cells),tiles:pack(this.cells)},windows:this.tests.map(t=>t.allWindows.map(w=>[...w]))};
  }
}
// The old second regime is exactly the current batch schedule. Reuse its
// measured windows and layout, never invent a pass. Raw v1 evidence is retained
// on disk and validated against both original schedules on backup import.
export function loadTrialView(r:LoadTrialRecord|undefined,m:Mission):LoadTrialRecord|undefined{
  if(r?.version===loadTrialVersion&&(supportsLoadTrial(m)||retiredCapacityTrial(m))&&r.windows?.length===1)return r;
  if(r?.version===legacyLoadTrialVersion&&supportsLegacyLoadTrial(m)&&r.windows?.length===2)
    return {...r,version:supportsLoadTrial(m)?loadTrialVersion:legacyLoadTrialVersion,windows:[r.windows[1]]};
}
export function betterLoadTrial(a:LoadTrialRecord,b?:LoadTrialRecord){
  return !b||b.version!==loadTrialVersion||a.plan.cost<b.plan.cost||
    a.plan.cost===b.plan.cost&&a.plan.tiles!.length<b.plan.tiles!.length;
}
