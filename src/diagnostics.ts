import { type Factory, type Node, key } from './game';
import { pulse } from './logistics';

// Measurements are observations, not a proof of the unique mathematical
// bottleneck. Ports have separate counters, including independent crossings.
export type FlowMetric={x:number;y:number;id:string;sent:number;blocked:number;busy:number;active:number;faults:number;error?:string;missing:number;ports:number;outletSent:number[];held:number[];waiting:number[];service:number};
export type FlowCauseKind='fault'|'missing'|'outlet'|'dual'|'service'|'processing'|'starvation'|'supply'|'congestion';
export type FlowCause={x:number;y:number;id:string;kind:FlowCauseKind;observed:boolean;title:string;detail:string};
type Vertex={id:string;n:Node;m:FlowMetric;exit?:number;prev:Vertex[];next:Map<number,Vertex>};
type Trace={upstream:Set<Vertex>;related:Set<Vertex>;tiles:Set<string>;crossings:Map<string,number[]>;causes:FlowCause[]};
const counts=()=>[0,0,0,0];
const routing=new Set(['cross','belt','tunnelIn','tunnelOut']);
// Actual mathematical work, not the logistics needed to connect it.
export const mathematicalEquipment=new Set(['add','sub','mul','quo','mod','div','inv','sq','cube','conj','abs','arg','re','im','diff','comp','row','mat','det','trans','tr','exp','integrate','origin','program','sum','delta','rec','counter','constant','dual','pipeline','lag']);
export type SharedProduction={processors:number;sources:number;depots:number};

const optionalInputs=new Set(['merger','priorityMerger','multiplexer','buffer','delay','pipeline']);
const sides=['right','bottom','left','top'];
const causeRank:Record<FlowCauseKind,number>={fault:0,missing:1,outlet:2,dual:3,service:4,processing:5,starvation:6,supply:8,congestion:7};
const metricFields=['sent','blocked','busy','active','faults','service'] as const;
const metricPorts=['outletSent','held','waiting'] as const;
const metricWidth=18;
type WindowMetrics={values:Uint16Array;errors:Map<number,string>;ticks:number};
function readCounter(m:FlowMetric,i:number){return i<6?m[metricFields[i]]:m[metricPorts[Math.floor((i-6)/4)]][(i-6)%4];}
function writeCounter(m:FlowMetric,i:number,n:number){if(i<6)m[metricFields[i]]=n;else m[metricPorts[Math.floor((i-6)/4)]][(i-6)%4]=n;}

export class FlowDiagnostics {
  readonly metrics=new Map<string,FlowMetric>();
  ticks=0;
  private pairs:{n:Node;m:FlowMetric;service?:string}[]=[];
  private graph?:{vertices:Map<string,Vertex>;hubs:Map<number,Vertex>};
  private traces=new Map<number,Trace>();
  // Store measured deltas, not full cumulative snapshots or a factory per
  // window. Six scalar and twelve port counters fit in 36 bytes per tile.
  // Exact repeated periods reuse the same immutable window data.
  private windows:WindowMetrics[]=[];
  private previous?:Uint32Array;
  private previousTick=0;
  private windowErrors=new Map<number,string>();
  private selected?:{index:number;view:FlowDiagnostics};
  get windowCount(){return this.windows.length;}

  constructor(readonly factory:Factory){
    for(const n of factory.nodes.values()){
      const missing=n.id==='cross'?0:n.id==='multiplexer'?Number(!n.inlets.includes((n.dir+1)%4))+Number(!n.inlets.some(d=>d===(n.dir+3)%4||d===(n.dir+2)%4)):['merger','priorityMerger'].includes(n.id)?+(n.inlets.length===0):Math.max(0,factory.arity(n)-n.inlets.length);
      const m:FlowMetric={x:n.x,y:n.y,id:n.id,sent:0,blocked:0,busy:0,active:0,faults:0,missing,ports:n.inlets.length,outletSent:counts(),held:counts(),waiting:counts(),service:0};
      const service=n.id==='hub'?(factory.mission.logistics?.customers[n.lane??0]?.pattern??factory.mission.depotService?.[n.lane??0]):undefined;
      this.metrics.set(key(n.x,n.y),m);this.pairs.push({n,m,service});
    }
  }
  sample(){
    this.ticks++;
    for(const move of this.factory.moves){const m=this.metrics.get(key(move.x,move.y))!;m.sent++;m.outletSent[move.d]++;}
    const now=this.factory.time;
    for(let i=0;i<this.pairs.length;i++){
      const {n,m,service}=this.pairs[i];
      if(this.factory.headless&&n.transferTick===now){
        m.sent+=n.transferCount!;
        const mask=n.transferMask??0;for(let d=0;d<4;d++)if(mask&(1<<d))m.outletSent[d]++;
      }
      const busy=n.readyAt!==undefined&&now<n.readyAt;
      if(busy)m.busy++;
      else if(n.out.size){m.blocked++;for(const d of n.out.keys())m.held[d]++;}
      if(n.tick===now){m.active++;if(n.id==='hub')m.sent++;}
      else if(!busy&&!n.out.size&&n.inlets.length&&!optionalInputs.has(n.id)){
        // Sample only when no operation took place and no output is held.
        // A missing value immediately following a successful consumption is
        // not starvation. Optional control inputs must not be treated as mandatory.
        for(const d of n.inlets)if(!n.input.has(d))m.waiting[d]++;
      }
      if(service&&n.input.size&&!pulse(service,now))m.service++;
      if(n.err){m.faults++;m.error=n.err;this.windowErrors.set(i,n.err);}
    }
    this.traces.clear();
  }
  captureWindow(){
    const values=new Uint16Array(this.pairs.length*metricWidth);
    const previous=this.previous??=new Uint32Array(values.length);
    for(let i=0;i<this.pairs.length;i++)for(let j=0;j<metricWidth;j++){
      const k=i*metricWidth+j,n=readCounter(this.pairs[i].m,j);
      values[k]=n-previous[k];previous[k]=n;
    }
    this.windows.push({values,errors:this.windowErrors,ticks:this.ticks-this.previousTick});
    this.windowErrors=new Map();this.previousTick=this.ticks;
  }
  /** The exact cycle was physically observed. Preserve window order and
   * carry the same delta counters into both the aggregate and the replay. */
  repeatWindows(from:number,to:number,repeats:number){
    const cycle=this.windows.slice(from,to);
    if(!cycle.length||to!==this.windows.length||!Number.isInteger(repeats)||repeats<0)throw Error('Invalid diagnostic cycle');
    if(!repeats)return;
    for(const w of cycle){
      for(let i=0;i<this.pairs.length;i++)for(let j=0;j<metricWidth;j++){
        const m=this.pairs[i].m,k=i*metricWidth+j,delta=w.values[k]*repeats;
        writeCounter(m,j,readCounter(m,j)+delta);
        if(this.previous)this.previous[k]+=delta;
      }
      this.ticks+=w.ticks*repeats;
    }
    for(let i=0;i<repeats;i++)this.windows.push(...cycle);
    this.previousTick=this.ticks;this.traces.clear();
  }
  windowAt(index:number):FlowDiagnostics|undefined{
    const w=this.windows[index];if(!w)return;
    if(this.selected?.index===index)return this.selected.view;
    const view=new FlowDiagnostics(this.factory);
    view.ticks=w.ticks;
    for(let i=0;i<view.pairs.length;i++){
      const m=view.pairs[i].m;
      for(let j=0;j<metricWidth;j++)writeCounter(m,j,w.values[i*metricWidth+j]);
      m.error=w.errors.get(i);
      if(m.error===undefined)delete m.error;
    }
    this.selected={index,view};return view;
  }
  private topology(){
    if(this.graph)return this.graph;
    const vertices=new Map<string,Vertex>(),hubs=new Map<number,Vertex>();
    const id=(n:Node,d?:number)=>key(n.x,n.y)+(n.id==='cross'?':'+d:'');
    for(const {n,m} of this.pairs)for(const d of n.id==='cross'?n.exits:[undefined]){
      const v:Vertex={id:id(n,d),n,m,exit:d,prev:[],next:new Map()};
      vertices.set(v.id,v);if(n.id==='hub')hubs.set(n.lane??0,v);
    }
    for(const v of vertices.values()){
      const n=v.n;
      for(const d of v.exit!==undefined?[v.exit]:n.activeExits??n.exits){
        const target=n.targets?.[d];if(!target)continue;
        const t=vertices.get(id(target,d));if(t){v.next.set(d,t);t.prev.push(v);}
      }
    }
    return this.graph={vertices,hubs};
  }
  private trace(lane:number):Trace{
    const cached=this.traces.get(lane);if(cached)return cached;
    const {vertices,hubs}=this.topology(),hub=hubs.get(lane);
    const upstream=new Set<Vertex>(),stack=lane<0?[...vertices.values()]:hub?[hub]:[];
    for(const v of stack)upstream.add(v);
    for(let i=0;i<stack.length;i++)for(const p of stack[i].prev)if(!upstream.has(p)){upstream.add(p);stack.push(p);}
    // Follow observed held outputs downstream, including congested siblings
    // of a shared splitter. Do not follow the unrelated channel of crossings.
    const related=new Set(upstream),queue=[...upstream];
    const held=(v:Vertex,d:number)=>v.m.held[d]>=Math.max(1,this.ticks*.2);
    for(let i=0;i<queue.length;i++){
      const v=queue[i];
      for(const [d,t] of v.next)if((held(v,d)||v.n.id==='overflow'&&v.m.blocked>=this.ticks*.2)&&!related.has(t)){
        related.add(t);queue.push(t);
      }
    }
    const causes:FlowCause[]=[],seen=new Set<string>(),tiles=new Set<string>(),crossings=new Map<string,number[]>();
    const add=(v:Vertex,kind:FlowCauseKind,observed:boolean,title:string,detail:string)=>{
      const k=key(v.n.x,v.n.y)+':'+kind;if(seen.has(k))return;seen.add(k);
      causes.push({x:v.n.x,y:v.n.y,id:v.n.id,kind,observed,title,detail});
    };
    const percent=(n:number)=>Math.round(n/Math.max(1,this.ticks)*100)+'%';
    for(const v of related){
      const {n,m}=v,pos=key(n.x,n.y);tiles.add(pos);
      if(v.exit!==undefined){const a=crossings.get(pos)??[];a.push(v.exit);crossings.set(pos,a);}
      if(m.faults)add(v,'fault',true,n.id==='hub'?'Rejected shipment':'Machine error',m.error??'Error observed during measurement');
      if(v.exit!==undefined&&upstream.has(v)&&!v.prev.length)add(v,'missing',true,'Missing crossing input','The '+sides[(v.exit+2)%4]+' inlet of this channel has no upstream connection.');
      if(m.missing)add(v,'missing',true,'Missing connection',m.missing+' required input connection'+(m.missing===1?' is':'s are')+' absent.');
      if(m.service)add(v,'service',true,'Depot collection closed','Cargo queued during '+percent(m.service)+' of test ticks while this depot was closed. Check the shared supply and buffering.');
      // A held outlet without an actual recipient is an observed dead end.
      // Overflow dynamically chooses a recipient, so its pending key alone
      // does not establish which physical exit was blocked.
      if(n.id!=='overflow')for(const d of v.exit!==undefined?[v.exit]:n.exits)
        if(held(v,d)&&!v.next.has(d))add(v,'outlet',true,'Output has no receiver','The '+sides[d]+' outlet held cargo during '+percent(m.held[d])+' of test ticks.');
      if(n.id==='dual'){
        const outlets=n.exits.filter(d=>held(v,d));
        if(outlets.length)add(v,'dual',true,'Dual Processor waiting for output',
          outlets.map(d=>(d===n.dir?'First':'Second')+' result · '+sides[d]+' outlet held '+percent(m.held[d])+' of measured ticks').join('; ')+'. A new calculation cannot start while either earlier result is held. Inspect the receiving branch.');
      }
      const incomingPressure=v.prev.some(p=>[...p.next].some(([d,t])=>t===v&&(held(p,d)||p.n.id==='overflow'&&p.m.blocked>=this.ticks*.2)));
      if(m.busy>=this.ticks*.25&&incomingPressure)add(v,'processing',false,'Processing capacity to inspect',percent(m.busy)+' of ticks spent machining, with held upstream output. This may limit throughput.');
      if(!routing.has(n.id)&&n.id!=='hub'&&!m.missing&&!m.faults&&incomingPressure){
        const d=n.inlets.filter(d=>m.waiting[d]>=this.ticks*.25).sort((a,b)=>m.waiting[b]-m.waiting[a])[0];
        if(d!==undefined)add(v,'starvation',false,'Uneven input supply','The '+sides[d]+' input was empty during '+percent(m.waiting[d])+' of ticks while no result was held. Another incoming branch backed up.');
      }
    }
    // When no concrete break or blocked receiver was seen, identify supply
    // and terminal congestion for investigation, not as proven bottlenecks.
    if(!causes.some(c=>c.observed)){
      if(!causes.length)for(const v of upstream){
        const {n,m}=v;
        if((n.id==='src'||n.id==='feed')&&m.sent>0&&m.blocked<this.ticks*.2)
          add(v,'supply',false,'Supply rate to inspect',Math.round(60*m.sent/Math.max(1,this.ticks))+' emitted per 60 ticks. Check whether enough of this stream reaches the selected depot.');
      }
      for(const v of related){
        const ports=v.exit!==undefined?[v.exit]:v.n.exits;
        if(ports.some(d=>held(v,d))&&!ports.some(d=>held(v,d)&&v.next.has(d)&&[...v.next.get(d)!.next.keys()].some(k=>held(v.next.get(d)!,k))))
          add(v,'congestion',false,'Held output near the end of a queue','A held outlet was observed, but no unique downstream cause could be established.');
      }
    }
    causes.sort((a,b)=>causeRank[a.kind]-causeRank[b.kind]||a.y-b.y||a.x-b.x);
    const trace={upstream,related,tiles,crossings,causes};this.traces.set(lane,trace);return trace;
  }
  /** Inspect only connections that carried cargo in the measurement window.
   * Report observed connectivity, not a proof of individual item provenance
   * or a counterfactual minimum machine count. Crossing channels are distinct. */
  observedConsumers():Map<Node,Set<number>>{
    const uses=new Map<Node,Set<number>>();if(!this.ticks)return uses;
    const {hubs}=this.topology();
    for(const [lane,hub] of hubs){
      if(!hub.m.sent)continue;
      const seen=new Set<Vertex>([hub]),stack=[hub];
      for(let i=0;i<stack.length;i++){
        const v=stack[i];
        if(v.m.sent&&(mathematicalEquipment.has(v.n.id)||v.n.id==='src')){
          let set=uses.get(v.n);if(!set)uses.set(v.n,set=new Set());set.add(lane);
        }
        for(const prev of v.prev)if(!seen.has(prev)&&[...prev.next].some(([dir,dest])=>dest===v&&prev.m.outletSent[dir]>0)){
          seen.add(prev);stack.push(prev);
        }
      }
    }
    return uses;
  }
  sharedProduction():SharedProduction{
    let processors=0,sources=0;const depots=new Set<number>();
    for(const [n,lanes] of this.observedConsumers())if(lanes.size>1){
      if(n.id==='src')sources++;
      else {processors++;lanes.forEach(i=>depots.add(i));}
    }
    return {processors,sources,depots:depots.size};
  }
  upstream(lane:number):Set<string>{return new Set([...this.trace(lane).upstream].map(v=>key(v.n.x,v.n.y)));}
  scope(lane:number):Set<string>{return this.trace(lane).tiles;}
  causes(lane:number):FlowCause[]{return this.ticks?this.trace(lane).causes:[];}
  status(m:FlowMetric,lane:number):FlowStatus{
    if(m.id!=='cross'||lane<0)return flowStatus(m,this.ticks);
    const ports=this.trace(lane).crossings.get(key(m.x,m.y))??[];
    const n=this.factory.at(m.x,m.y);
    if(ports.some(d=>!n?.inlets.includes((d+2)%4)))return 'missing';
    if(ports.some(d=>m.held[d]>=this.ticks*.25))return 'blocked';
    return ports.some(d=>m.outletSent[d]>0)?'running':'idle';
  }
  scopedCounts(m:FlowMetric,lane:number){
    if(m.id!=='cross'||lane<0)return {sent:m.sent,blocked:m.blocked};
    const ports=this.trace(lane).crossings.get(key(m.x,m.y))??[];
    return {sent:ports.reduce((s,d)=>s+m.outletSent[d],0),blocked:Math.max(0,...ports.map(d=>m.held[d]))};
  }
}
export type FlowStatus='fault'|'missing'|'blocked'|'idle'|'running';
export function flowStatus(m:FlowMetric,ticks:number):FlowStatus{
  if(m.faults)return 'fault';
  if(m.missing)return 'missing';
  if(ticks>0&&m.blocked/ticks>=.25)return 'blocked';
  if(m.sent===0)return 'idle';
  return 'running';
}
export const flowRank:Record<FlowStatus,number>={fault:0,missing:1,blocked:2,idle:3,running:4};

// Rank test failures ahead of a transient live deficit. The displayed window
// is the actual minimum, not the first window below quota.
export function rankDepots(quotas:number[],windows?:number[][],rejected:number[]=[],live?:number[],originDeficits:number[]=[],liveRejected:number[]=[]){
  return quotas.map((quota,lane)=>{
    const worst=windows?.length?Math.min(...windows.map(w=>w[lane])):undefined;
    const worstWindow=worst===undefined?undefined:windows!.findIndex(w=>w[lane]===worst);
    const rejection=rejected[lane]??0,origin=originDeficits[lane]??0;
    const deficit=worst===undefined?0:Math.max(0,quota-worst);
    const liveDeficit=live?Math.max(0,quota-live[lane]):0;
    const liveRejection=liveRejected[lane]??0;
    const priority=rejection||origin||deficit?0:liveDeficit||liveRejection?1:2;
    return {lane,quota,worst,worstWindow,rejection,origin,deficit,live:live?.[lane],liveDeficit,liveRejection,priority};
  }).sort((a,b)=>a.priority-b.priority||Number(b.rejection>0)-Number(a.rejection>0)||Number(b.origin>0)-Number(a.origin>0)||b.deficit/Math.max(1,b.quota)-a.deficit/Math.max(1,a.quota)||b.deficit-a.deficit||Number(b.liveRejection>0)-Number(a.liveRejection>0)||b.liveDeficit/Math.max(1,b.quota)-a.liveDeficit/Math.max(1,a.quota)||a.lane-b.lane);
}

/** Select the actual weakest delivery window. If every delivery quota is
 * met, prefer an observed rejected shipment or origin-specific deficit.
 * Warm-up rejections are not silently attributed to a measured window. */
export function weakestDiagnosticWindow(delivered:number[],quota:number,rejections:number[]=[],originDeficits:number[]=[]):number|undefined{
  const min=Math.min(...delivered);
  if(min<quota)return delivered.indexOf(min);
  const maxRejected=Math.max(0,...rejections);
  if(maxRejected>0)return rejections.indexOf(maxRejected);
  const maxOrigin=Math.max(0,...originDeficits);
  if(maxOrigin>0)return originDeficits.indexOf(maxOrigin);
}
