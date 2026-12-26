import type { Cell, Mission } from './game';
import { cloneCells, costOf, pack, type SavedPlan } from './plans';
import { ProductionTest, windowTicks } from './production';

export const loadTrialVersion=1;
export const loadTrialNames=['Staggered collection','Batch collection'] as const;
export type LoadTrialRecord={version:number;plan:SavedPlan;windows:number[][][]};
// Roll out only to plants with independently verified, standard-machine layouts.
// Customer downtime introduces real back-pressure while preserving the original
// mathematical specifications and minimum production quotas.
const verifiedCoreSites=new Set([26,27,28,29,30,31,58,59,60,61,62,90,91,123,154,155]);
export function supportsLoadTrial(m:Mission){
  return !!m.foundry&&!m.foundry.pilot&&m.foundry.stage>=2&&
    (m.d>=5||verifiedCoreSites.has(m.d*32+24+m.foundry.stage));
}
export function loadScenarios(m:Mission):Mission[]{
  if(!supportsLoadTrial(m))return [];
  const n=m.lanes!.length,max=Math.max(...m.industrial!.quotas.filter(q=>q<55));
  const open=Math.min(windowTicks,Math.max(30,max+5));
  const mask=(lane:number,regime:number)=>Array.from({length:windowTicks},(_,t)=>{
    const phase=regime?0:Math.floor(lane*windowTicks/n);
    const pos=(t+phase)%windowTicks;
    return m.industrial!.quotas[lane]>=55||pos<open;
  }).map(v=>v?'1':'0').join('');
  return loadTrialNames.map((_,r)=>({...m,depotService:Array.from({length:n},(_,i)=>mask(i,r))}));
}
export class LoadTrial{
  readonly tests:ProductionTest[];
  readonly cells:Cell[];
  private index=0;
  constructor(cells:Cell[],m:Mission,measureFlow=false){
    this.cells=cloneCells(cells);
    this.tests=loadScenarios(m).map(s=>new ProductionTest(this.cells,s,measureFlow));
    if(!this.tests.length)throw Error('No load trial for this contract');
  }
  get active(){return this.tests[Math.min(this.index,this.tests.length-1)];}
  get phase(){return Math.min(this.index,this.tests.length-1);}
  get progress(){return this.done?1:(this.index+this.active.progress)/this.tests.length;}
  get done(){return this.index>=this.tests.length;}
  step(){if(!this.done){this.active.step();if(this.active.done)this.index++;}}
  record():LoadTrialRecord|undefined{
    if(!this.done||!this.tests.every(t=>t.qualified))return;
    return {version:loadTrialVersion,plan:{cost:costOf(this.cells),tiles:pack(this.cells)},windows:this.tests.map(t=>t.allWindows.map(w=>[...w]))};
  }
}
export function betterLoadTrial(a:LoadTrialRecord,b?:LoadTrialRecord){
  return !b||b.version!==loadTrialVersion||a.plan.cost<b.plan.cost||
    a.plan.cost===b.plan.cost&&a.plan.tiles!.length<b.plan.tiles!.length;
}
