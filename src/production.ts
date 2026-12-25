import {floorProblem} from './logistics';
import { Factory, type Cell, type Mission } from './game';
import { FlowDiagnostics } from './diagnostics';
import { costOf, pack, type SavedPlan } from './plans';

export const windowTicks=60;
export const windowCount=3;
export const sampleTicks = windowTicks*windowCount;
export const quotaRate=(n:number)=>Math.round(n*60000/(350*windowTicks));
export const benchmarkCadence = 3;
export const speedRate = (count:number) => Math.round(count*60000/(350*sampleTicks));
export type ProductionRecord = {
  cadence?: number; // absent in the short-lived 4.0.0 full-speed benchmark
  counts: number[];
  freightOrigins?:number[][][];
  windows?: number[][];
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
// A large floor often contains many independent departments. Acyclic plants
// warm up according to their longest connected path, not their aggregate size.
// For feedback loops retain the conservative original bound.
function warmupFor(factory:Factory){
  const vertices=new Map<string,{weight:number;next:string[];degree:number;depth:number}>();
  const channel=(n:Cell,d:number)=>n.x+','+n.y+(n.id==='cross'?':'+d:'');
  for(const n of factory.nodes.values()){
    const weight=n.id==='delay'?1+2**(n.mode??0):1;
    for(const d of n.id==='cross'?n.exits:[n.dir])vertices.set(channel(n,d),{weight,next:[],degree:0,depth:weight});
  }
  for(const n of factory.nodes.values())for(const d of n.exits){
    const t=factory.outlet(n,d);
    if(!t?.inlets.includes((d+2)%4))continue;
    const from=vertices.get(channel(n,d))!,to=channel(t,d);
    if(!vertices.has(to))continue;
    from.next.push(to);vertices.get(to)!.degree++;
  }
  const queue=[...vertices.keys()].filter(k=>vertices.get(k)!.degree===0);
  let longest=0;
  for(let i=0;i<queue.length;i++){
    const n=vertices.get(queue[i])!;longest=Math.max(longest,n.depth);
    for(const k of n.next){
      const t=vertices.get(k)!;t.depth=Math.max(t.depth,n.depth+t.weight);
      if(--t.degree===0)queue.push(k);
    }
  }
  return queue.length===vertices.size?Math.max(120,2*longest+60):Math.max(60,factory.cells.length*2+30);
}
export class ProductionTest {
  readonly factory: Factory;
  readonly counts: number[];
  readonly warmup: number;
  readonly windows:number[][];
  readonly diagnostics?:FlowDiagnostics;
  readonly origins:number[][][];
  readonly layoutError?:string;
  freightError='';
  rejected=0;
  done=false;
  constructor(readonly cells:Cell[],readonly mission:Mission,measureFlow=false){
    if(!supportsBenchmark(mission))throw Error('This order has no continuous production benchmark');
    this.counts=Array.from({length:mission.lanes?.length??1},()=>0);
    this.windows=Array.from({length:windowCount},()=>this.counts.map(()=>0));
    this.origins=this.windows.map(w=>w.map(()=>Array(mission.logistics?.sources.length??0).fill(0)));
    this.layoutError=mission.logistics?floorProblem(mission.logistics,cells):undefined;
    // Warm up even very long conveyor networks, then count exactly 180 ticks.
    this.factory=new Factory(cells,mission,(ok,_v,lane)=>{
      if(!ok){this.rejected++;if(this.factory.freight)this.freightError=this.factory.freight.lastIssue;}
      else if(this.factory.time>this.warmup){
        this.counts[lane]++;
        const w=Math.floor((this.factory.time-this.warmup-1)/windowTicks);
        this.windows[w][lane]++;
        const origin=this.factory.freight?.lastOrigin;if(origin!==undefined&&origin>=0)this.origins[w][lane][origin]++;
      }
    },benchmarkCadence);
    if(measureFlow)this.diagnostics=new FlowDiagnostics(this.factory);
    this.warmup=mission.industrial?warmupFor(this.factory):Math.max(60,cells.length*2+30);
  }
  get progress(){return this.factory.time/(this.warmup+sampleTicks);}
  step(){
    if(this.done)return;
    if(this.layoutError){this.done=true;return;}
    this.factory.step();
    if(this.factory.time>this.warmup)this.diagnostics?.sample();
    this.done=this.factory.time>=this.warmup+sampleTicks;
  }
  get logisticsIssue():string|undefined{
    if(this.layoutError)return this.layoutError;
    if(this.freightError)return this.freightError;
    const s=this.mission.logistics;if(!s)return;
    if(this.windows.some(w=>w.reduce((a,b)=>a+b,0)<s.minTotal))return 'Total freight quota: '+s.minTotal+' per window.';
    for(let i=0;i<s.customers.length;i++)for(const [origin,n] of Object.entries(s.customers[i].minimum??{})){
      const worst=Math.min(...this.origins.map(w=>w[i][+origin]));
      if(worst<n)return 'D'+(i+1)+' requires '+n+' from S'+(+origin+1)+' per window; lowest was '+worst+'.';
    }
    return undefined;
  }
  get qualified(){return this.done&&!this.logisticsIssue&&this.rejected===0&&(this.mission.industrial?
    this.windows.every(w=>w.every((n,i)=>n>=this.mission.industrial!.quotas[i])):
    minCount(this.counts)>=this.mission.count);}
  record():ProductionRecord|undefined{
    if(!this.qualified)return;
    return {cadence:benchmarkCadence,counts:[...this.counts],...(this.mission.logistics?{freightOrigins:this.origins}:{}),...(this.mission.industrial?{windows:this.windows.map(w=>[...w])}:{}),footprint:this.cells.length,plan:{cost:costOf(this.cells),tiles:pack(this.cells)}};
  }
}
