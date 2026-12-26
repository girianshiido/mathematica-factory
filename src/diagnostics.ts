import { type Factory, type Node, key } from './game';

// Observed measurement-window statistics only; an idle cell is not by
// itself proof of a bottleneck (it may be intentionally unconnected).
export type FlowMetric={x:number;y:number;id:string;sent:number;blocked:number;busy:number;active:number;faults:number;error?:string;missing:number;ports:number};
export class FlowDiagnostics {
  readonly metrics=new Map<string,FlowMetric>();
  ticks=0;
  private pairs:{n:Node;m:FlowMetric}[]=[];
  private scopes=new Map<number,Set<string>>();
  constructor(readonly factory:Factory){
    for(const n of factory.nodes.values()){
      const missing=n.id==='cross'?0:n.id==='multiplexer'?Number(!n.inlets.includes((n.dir+1)%4))+Number(!n.inlets.some(d=>d===(n.dir+3)%4||d===(n.dir+2)%4)):['merger','priorityMerger'].includes(n.id)?+(n.inlets.length===0):Math.max(0,factory.arity(n)-n.inlets.length);
      const m={x:n.x,y:n.y,id:n.id,sent:0,blocked:0,busy:0,active:0,faults:0,missing,ports:n.inlets.length};
      this.metrics.set(key(n.x,n.y),m);this.pairs.push({n,m});
    }
  }
  sample(){
    this.ticks++;
    for(const move of this.factory.moves)this.metrics.get(key(move.x,move.y))!.sent++;
    for(const {n,m} of this.pairs){
      if(this.factory.headless&&n.transferTick===this.factory.time)m.sent+=n.transferCount!;
      if(n.readyAt!==undefined&&this.factory.time<n.readyAt)m.busy++;else if(n.out.size)m.blocked++;
      if(n.tick===this.factory.time){m.active++;if(n.id==='hub')m.sent++;}
      if(n.err){m.faults++;m.error=n.err;}
    }
  }
  snapshot(){return this.pairs.map(({m})=>[m.sent,m.blocked,m.busy,m.active,m.faults]);}
  repeat(snapshot:number[][],repeats:number,ticks:number){
    const fields=['sent','blocked','busy','active','faults'] as const;
    this.pairs.forEach(({m},i)=>fields.forEach((field,j)=>{m[field]+=(m[field]-snapshot[i][j])*repeats;}));
    this.ticks+=ticks;
  }
  // Walk only actual upstream ports. Crossings are two independent channels,
  // rather than artificial joins between unrelated production departments.
  upstream(lane:number):Set<string>{
    const known=this.scopes.get(lane);if(known)return known;
    const hub=[...this.factory.nodes.values()].find(n=>n.id==='hub'&&(n.lane??0)===lane);
    const result=new Set<string>(),seen=new Set<string>();
    const stack:{n:Node;exit?:number}[]=hub?[{n:hub}]:[];
    while(stack.length){
      const {n,exit}=stack.pop()!;
      const pos=key(n.x,n.y),channel=pos+(n.id==='cross'?':'+exit:'');
      if(seen.has(channel))continue;
      seen.add(channel);result.add(pos);
      const inlets=n.id==='cross'&&exit!==undefined?n.inlets.filter(d=>d===(exit+2)%4):n.inlets;
      for(const d of inlets){
        const source=this.factory.inletSource(n,d);
        if(source)stack.push({n:source,exit:(d+2)%4});
      }
    }
    this.scopes.set(lane,result);return result;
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
