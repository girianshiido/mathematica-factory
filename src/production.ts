import { Factory, type Cell, type Mission } from './game';
import { costOf, pack, type SavedPlan } from './plans';

export const sampleTicks = 180;
export const benchmarkCadence = 3;
export const speedRate = (count:number) => Math.round(count*60000/(350*sampleTicks));
export type ProductionRecord = {
  cadence?: number; // absent in the short-lived 4.0.0 full-speed benchmark
  counts: number[];
  footprint: number;
  plan: SavedPlan;
};
export function supportsBenchmark(m:Mission){
  return !!m.count&&!m.task&&!m.stream&&!m.lanes?.some(l=>l.stream);
}
export const minCount = (counts:number[]) => Math.min(...counts);
export const speedTier = (counts:number[]) => Math.min(3,Math.floor(minCount(counts)/60));
export const compactTarget = (m:Mission, terminals:number) => m.par*2+terminals;
export function isBetterProduction(a:ProductionRecord,b?:ProductionRecord){
  if(!b||a.cadence!==b.cadence)return true;
  const min=minCount(a.counts)-minCount(b.counts);
  if(min)return min>0;
  const sum=a.counts.reduce((x,y)=>x+y,0)-b.counts.reduce((x,y)=>x+y,0);
  return sum?sum>0:a.plan.cost<b.plan.cost||(a.plan.cost===b.plan.cost&&a.footprint<b.footprint);
}
export class ProductionTest {
  readonly factory: Factory;
  readonly counts: number[];
  readonly warmup: number;
  rejected=0;
  done=false;
  constructor(readonly cells:Cell[],readonly mission:Mission){
    if(!supportsBenchmark(mission))throw Error('This order has no continuous production benchmark');
    this.counts=Array.from({length:mission.lanes?.length??1},()=>0);
    // Warm up even very long conveyor networks, then count exactly 180 ticks.
    this.warmup=Math.max(60,cells.length*2+30);
    this.factory=new Factory(cells,mission,(ok,_v,lane)=>{
      if(!ok)this.rejected++;
      else if(this.factory.time>this.warmup)this.counts[lane]++;
    },benchmarkCadence);
  }
  get progress(){return this.factory.time/(this.warmup+sampleTicks);}
  step(){
    if(this.done)return;
    this.factory.step();
    this.done=this.factory.time>=this.warmup+sampleTicks;
  }
  get qualified(){return this.done&&this.rejected===0&&minCount(this.counts)>=this.mission.count;}
  record():ProductionRecord|undefined{
    if(!this.qualified)return;
    return {cadence:benchmarkCadence,counts:[...this.counts],footprint:this.cells.length,plan:{cost:costOf(this.cells),tiles:pack(this.cells)}};
  }
}
