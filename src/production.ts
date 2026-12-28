import {timingVersion,processingTicks} from './timing';
import {floorProblem,regimeSpec} from './logistics';
import { Factory, type Cell, type Mission } from './game';
import { Periodicity } from './periodicity';
import { FlowDiagnostics } from './diagnostics';
import { costOf, pack, type SavedPlan } from './plans';

export const windowTicks=60;
export const windowCount=3;
export const sampleTicks = windowTicks*windowCount;
export const commissionVersion=2;
export const knownCommissionVersion=(v:unknown)=>v===undefined||v===1||v===commissionVersion;
export const stabilityWindowCount=9; // twelve consecutive windows for every non-freight industry
export const extendedWindowCount=12; // extra observation when no repeat is established
export const testedWindows=(r:Pick<ProductionRecord,'windows'|'stabilityWindows'>)=>[...(r.windows??[]),...(r.stabilityWindows??[])];
export const quotaRate=(n:number)=>Math.round(n*60000/(350*windowTicks));
export const benchmarkCadence = 3;
export const speedRate = (count:number) => Math.round(count*60000/(350*sampleTicks));
export type ProductionRecord = {
  timingVersion?:number;
  balanceVersion?:number;
  commissionVersion?:number;
  stabilityWindows?:number[][];
  cadence?: number; // absent in the short-lived 4.0.0 full-speed benchmark
  counts: number[];
  freightOrigins?:number[][][];
  freightRegimes?:{name:string;windows:number[][];origins:number[][][]}[];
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
function legacyWarmupFor(factory:Factory){
  const vertices=new Map<string,{weight:number;next:string[];degree:number;depth:number}>();
  const channel=(n:Cell,d:number)=>n.x+','+n.y+(n.id==='cross'?':'+d:'');
  for(const n of factory.nodes.values()){
    const weight=n.id==='delay'?1+2**(n.mode??0):processingTicks(n,factory.mission);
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
// A crossing has TWO independent channels. Follow only physical transfers,
// including tunnel portals and locked belt inlets. Include branches that can
// exert back-pressure, so every connected customer component is self-contained.
const memoryDevices=new Set(['counter','sum','lag','delta','rec','register','buffer','delay','multiplexer','distributor','priorityMerger','overflow','pipeline']);
export function commissioningTopology(factory:Factory){
  type Vertex={id:string;weight:number;next:Vertex[];prev:Vertex[];degree:number;depth:number};
  const vertices=new Map<string,Vertex>();
  const channel=(n:Cell,d:number)=>n.x+','+n.y+(n.id==='cross'?':'+d:'');
  const depots:Vertex[]=[];
  for(const n of factory.nodes.values()){
    const weight=n.id==='delay'?1+2**(n.mode??0):processingTicks(n,factory.mission);
    for(const d of n.id==='cross'?n.exits:[n.dir]){
      const v:Vertex={id:n.id,weight,next:[],prev:[],degree:0,depth:weight};
      vertices.set(channel(n,d),v);
      if(n.id==='hub')depots.push(v);
    }
  }
  for(const n of factory.nodes.values())for(const d of n.activeExits??n.exits){
    const t=factory.outlet(n,d);
    if(!t?.inlets.includes((d+2)%4)||(t.id==='tunnelOut'&&factory.tunnelPartner(t)!==n))continue;
    const from=vertices.get(channel(n,d)),to=vertices.get(channel(t,d));
    if(!from||!to)continue;
    from.next.push(to);to.prev.push(from);
  }
  const seen=new Set<Vertex>();
  let warmup=120,longTest=!!factory.mission.cycle||!!factory.mission.lanes?.some(l=>l.cycle);
  for(const depot of depots){
    if(seen.has(depot))continue;
    const component=[depot];seen.add(depot);
    for(let i=0;i<component.length;i++){
      const v=component[i];
      for(const other of [...v.prev,...v.next])if(!seen.has(other)){seen.add(other);component.push(other);}
      if(memoryDevices.has(v.id))longTest=true;
      v.degree=v.prev.length;
    }
    const queue=component.filter(v=>!v.degree);
    let longest=0;
    for(let i=0;i<queue.length;i++){
      const v=queue[i];longest=Math.max(longest,v.depth);
      for(const t of v.next){t.depth=Math.max(t.depth,v.depth+t.weight);if(--t.degree===0)queue.push(t);}
    }
    if(queue.length!==component.length){
      longTest=true;
      // Only the affected department contributes to this fallback bound.
      longest=component.reduce((sum,v)=>sum+v.weight,0);
    }
    warmup=Math.max(warmup,2*longest+60);
  }
  return {warmup,longTest};
}
export class ProductionTest {
  readonly factory: Factory;
  readonly counts: number[];
  readonly warmup: number;
  readonly windows:number[][];
  readonly stabilityWindows:number[][];
  get allWindows(){return [...this.windows,...this.stabilityWindows];}
  get measurementTicks(){return windowTicks*(windowCount+this.stabilityWindows.length);}
  readonly diagnostics?:FlowDiagnostics;
  readonly origins:number[][][];
  readonly layoutError?:string;
  freightError='';
  rejected=0;
  readonly rejectedByLane:number[];
  readonly rejectionReason:string[];
  done=false;
  readonly regimeTests:ProductionTest[];
  private phase=0;
  private periodicity?:Periodicity;
  private rejectedWindows=new Map<number,number[]>();
  rejectedInWindow(window:number,lane:number){return this.rejectedWindows.get(window)?.[lane]??0;}
  private period=0;
  /** A verified repeated state with all intervening quota windows passing. */
  get periodicWindows(){return this.qualified?this.period:0;}

  get phaseName(){return this.phase===0?'Normal operation':this.mission.logistics?.regimes?.[this.phase-1]?.name??'Complete';}
  get currentTest():ProductionTest{return this.phase===0?this:this.regimeTests[this.phase-1]??this;}
  constructor(readonly cells:Cell[],readonly mission:Mission,measureFlow=false,warmupOffset=0,readonly legacyProtocol=false,readonly accelerate=true,readonly protocolVersion=commissionVersion){
    if(!supportsBenchmark(mission))throw Error('This order has no continuous production benchmark');
    this.counts=Array.from({length:mission.lanes?.length??1},()=>0);
    this.rejectedByLane=this.counts.map(()=>0);this.rejectionReason=this.counts.map(()=>'');
    this.windows=Array.from({length:windowCount},()=>this.counts.map(()=>0));
    this.origins=this.windows.map(w=>w.map(()=>Array(mission.logistics?.sources.length??0).fill(0)));
    this.layoutError=mission.logistics?floorProblem(mission.logistics,cells):undefined;
    // Count a comparable 180-tick sample, then optional stability windows.
    this.factory=new Factory(cells,mission,(ok,_v,lane)=>{
      if(!ok){this.rejected++;this.rejectedByLane[lane]++;
        if(this.factory.time>this.warmup){
          const window=Math.floor((this.factory.time-this.warmup-1)/windowTicks);
          const counts=this.rejectedWindows.get(window)??this.counts.map(()=>0);
          counts[lane]++;this.rejectedWindows.set(window,counts);
        }
        const reason=this.factory.freight?.lastIssue??((mission.lanes?.[lane]??mission).cycle?'Wrong term or order':'Wrong object');
        this.rejectionReason[lane]=reason;
        if(this.factory.freight)this.freightError=reason;}
      else if(this.factory.time>this.warmup){
        const w=Math.floor((this.factory.time-this.warmup-1)/windowTicks);
        if(w<windowCount){
          this.counts[lane]++;
          this.windows[w][lane]++;
          const origin=this.factory.freight?.lastOrigin;if(origin!==undefined&&origin>=0)this.origins[w][lane][origin]++;
        }else this.stabilityWindows[w-windowCount][lane]++;
      }
    },benchmarkCadence,1,undefined,true);
    if(measureFlow)this.diagnostics=new FlowDiagnostics(this.factory);
    const topology=commissioningTopology(this.factory);
    this.warmup=(legacyProtocol?(mission.industrial?legacyWarmupFor(this.factory):Math.max(60,cells.length*2+30)):topology.warmup)+warmupOffset+(mission.depotService?180:0);
    // All non-freight factories can exhibit a long transient, even without
    // explicit counter/feedback devices (shared mergers and tunnels suffice).
    // Keep v1 replay available for archived certificates.
    this.stabilityWindows=Array.from({length:!legacyProtocol&&mission.industrial&&!mission.logistics&&(protocolVersion>=2||topology.longTest||mission.depotService)?stabilityWindowCount:0},()=>this.counts.map(()=>0));
    if(!legacyProtocol&&mission.industrial&&!mission.logistics)
      this.periodicity=new Periodicity(this.factory);
    this.regimeTests=(mission.logistics?.regimes??[]).map(r=>{
      const s=regimeSpec(mission.logistics!,r);
      return new ProductionTest(cells,{...mission,logistics:s,industrial:{...mission.industrial!,quotas:s.customers.map(c=>c.quota)}},measureFlow,0,legacyProtocol,accelerate,protocolVersion);
    });
  }
  private get mayExtend(){return !this.legacyProtocol&&this.protocolVersion>=2&&!!this.mission.industrial&&!this.mission.logistics&&!this.mission.depotService&&this.stabilityWindows.length===stabilityWindowCount&&!this.period&&!this.rejected;}
  get progress(){const t=this.currentTest;return this.done?1:(this.phase+t.factory.time/(t.warmup+t.measurementTicks+(t.mayExtend?extendedWindowCount*windowTicks:0)))/(1+this.regimeTests.length);}
  step(){
    if(this.done)return;
    if(this.layoutError){this.done=true;return;}
    if(this.phase>0){
      const t=this.currentTest;t.step();
      if(t.done){if(this.phase===this.regimeTests.length)this.done=true;else this.phase++;}
      return;
    }
    this.factory.step();
    if(this.factory.time>this.warmup&&this.diagnostics){
      this.diagnostics.sample();
      if((this.factory.time-this.warmup)%windowTicks===0)this.diagnostics.captureWindow();
    }
    if(this.periodicity&&this.factory.time>=this.warmup&&(this.factory.time-this.warmup)%windowTicks===0)this.checkPeriod();
    if(this.factory.time>=this.warmup+this.measurementTicks){
      // A passed short sample without an exact cycle is not a proof of
      // stability. Observe a second set of windows before awarding a pass.
      // Keep optional load trial data round-trip compatible (12 windows).
      if(this.mayExtend&&
        this.allWindows.every(w=>w.every((n,i)=>n>=this.mission.industrial!.quotas[i]))){
        for(let i=0;i<extendedWindowCount;i++)this.stabilityWindows.push(this.counts.map(()=>0));
        return;
      }
      if(this.regimeTests.length)this.phase=1;else this.done=true;
    }
  }
  private checkPeriod(){
    const elapsed=(this.factory.time-this.warmup)/windowTicks;
    const prior=this.periodicity!.observe(elapsed);
    const windows=this.allWindows;
    if(prior!==undefined&&prior<elapsed&&!this.rejected&&windows.slice(prior,elapsed).every(w=>w.every((n,i)=>n>=this.mission.industrial!.quotas[i]))){
      const period=elapsed-prior;
      this.period=period;
      const remaining=windows.length-elapsed;

      // A repeated exact state makes whole subsequent cycles identical.
      // Replicate only complete cycles and their measured diagnostic totals.
      if(this.accelerate&&remaining>0&&remaining%period===0&&(!this.diagnostics||this.diagnostics.windowCount===elapsed)){
        for(let i=elapsed;i<windows.length;i++){
          const source=windows[prior+(i-elapsed)%period];
          for(let lane=0;lane<source.length;lane++){
            windows[i][lane]=source[lane];
            if(i<windowCount)this.counts[lane]+=source[lane];
          }
        }
        const ticks=remaining*windowTicks;
        this.diagnostics?.repeatWindows(prior,elapsed,remaining/period);
        for(const n of this.factory.nodeList){
          if(n.readyAt!==undefined)n.readyAt+=ticks;
          if(n.tick!==undefined)n.tick+=ticks;
          if(n.transferTick!==undefined)n.transferTick+=ticks;
          for(const q of n.queue??[])q.ready+=ticks;
          if(n.id==='hub')n.sent=(n.sent??0)+windows.slice(elapsed).reduce((sum,w)=>sum+w[n.lane??0],0);
        }
        this.factory.time+=ticks;
      }
    }

  }
  // Individual operating condition, distinct from the aggregate freight
  // commissioning verdict. This does not change certification criteria.
  get operationIssue():string|undefined{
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
  get operationQualified(){return this.done&&!this.operationIssue&&this.rejected===0&&(this.mission.industrial?
    this.allWindows.every(w=>w.every((n,i)=>n>=this.mission.industrial!.quotas[i])):
    minCount(this.counts)>=this.mission.count);}
  get logisticsIssue():string|undefined{
    if(this.layoutError)return this.layoutError;
    if(this.freightError)return this.freightError;
    if(this.done)for(let i=0;i<this.regimeTests.length;i++){const t=this.regimeTests[i];if(!t.qualified)return this.mission.logistics!.regimes![i].name+': '+(t.logisticsIssue??'Depot rate below quota');}
    return this.operationIssue;
  }
  get qualified(){return this.done&&!this.logisticsIssue&&this.rejected===0&&(this.mission.industrial?
    this.allWindows.every(w=>w.every((n,i)=>n>=this.mission.industrial!.quotas[i])):
    minCount(this.counts)>=this.mission.count);}
  record():ProductionRecord|undefined{
    if(!this.qualified)return;
    return {cadence:benchmarkCadence,...(this.mission.industrial&&!this.legacyProtocol?{commissionVersion:this.protocolVersion}:{}),...(this.stabilityWindows.length?{stabilityWindows:this.stabilityWindows.map(w=>[...w])}:{}),...(this.mission.processing?{timingVersion}:{}),...(this.mission.industrial?.balanceVersion?{balanceVersion:this.mission.industrial.balanceVersion}:{}),counts:[...this.counts],...(this.mission.logistics?{freightOrigins:this.origins}:{}),...(this.regimeTests.length?{freightRegimes:this.regimeTests.map((t,i)=>({name:this.mission.logistics!.regimes![i].name,windows:t.windows,origins:t.origins}))}:{}),...(this.mission.industrial?{windows:this.windows.map(w=>[...w])}:{}),footprint:this.cells.length,plan:{cost:costOf(this.cells),tiles:pack(this.cells)}};
  }
}
