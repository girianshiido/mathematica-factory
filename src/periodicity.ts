import type {Factory,Node} from './game';
import type {V} from './math';

// Exact state equality, not a hash or a repeated output sample. Only the
// deterministic, non-freight continuous engine is eligible. Freight carries
// identity, age and ledger state. Batch snapshots include row provenance.
export class Periodicity {
  private objects=new WeakMap<V,number>();
  private values=new Map<string,number>();
  private seen=new Map<string,number>();
  constructor(readonly factory:Factory,readonly nodes:readonly Node[]=factory.nodeList,readonly channels?: Map<Node,Set<number>>){}
  private value(v:V|undefined){
    if(!v)return 0;
    let id=this.objects.get(v);
    if(id===undefined){
      const repr=v.k+':'+v.v.map(([a,b])=>a+'/'+b).join(',')+'|'+(this.factory.batch?.provenanceKey(v)??'');
      id=this.values.get(repr);
      if(id===undefined){id=this.values.size+1;this.values.set(repr,id);}
      this.objects.set(v,id);
    }
    return id;
  }
  signature(){
    const f=this.factory,time=f.time;
    const entries=(m:Map<number,V>)=>Array.from(m,([d,v])=>[d,this.value(v)]);
    return JSON.stringify([time%f.cadence,f.mission.depotService?.map(p=>time%p.length)??[],
      this.nodes.map(n=>{
        // A crossing has independent straight channels. In a finite batch,
        // unrelated cargo on the other channel must not mask quiescence.
        if(n.id==='cross'&&this.channels){
          const selected=this.channels.get(n)!;
          return [entries(new Map([...n.input].filter(([d])=>selected.has((d+2)%4)))),entries(new Map([...n.out].filter(([d])=>selected.has(d))))];
        }
        const cycle=n.id==='hub'?(f.mission.lanes?.[n.lane??0]??f.mission).cycle:undefined;
        // A depot's absolute count is a statistic, except for its cyclic
        // target cursor. A Counter's absolute count is genuine machine memory.
        const cursor=n.id==='hub'?cycle?(n.sent??0)%cycle.length:0:n.sent??0;
        return [entries(n.input),entries(n.out),n.id==='register'?Number(!!n.last):0,
          this.value(n.acc),this.value(n.previous),n.seq?.map(v=>this.value(v))??[],
          cursor,n.turn??0,Math.max(0,(n.readyAt??0)-time),
          n.queue?.map(q=>[this.value(q.v),Math.max(0,q.ready-time)])??[],n.err??''];
      })]);
  }
  observe(window:number){
    const state=this.signature();
    const prior=this.seen.get(state);
    this.seen.set(state,window);
    return prior;
  }
}


// Include the entire weakly connected customer component: an outgoing branch
// may obstruct an upstream splitter even if it never delivers to a depot.
// Ignore wholly disconnected experiments so they cannot prevent termination.
export function customerScope(f:Factory){
  type Vertex={node:Node;dir:number;neighbors:Vertex[]};
  const graph=new Map<Node,Map<number,Vertex>>();
  for(const n of f.nodeList){
    graph.set(n,new Map((n.id==='cross'?n.exits:[n.dir]).map(dir=>[dir,{node:n,dir,neighbors:[]}])));
  }
  const vertex=(n:Node,d:number)=>graph.get(n)!.get(n.id==='cross'?d:n.dir);
  for(const n of f.nodeList)for(const d of n.activeExits??n.exits){
    const t=n.targets?.[d];if(!t)continue;
    const a=vertex(n,d),b=vertex(t,d);
    if(a&&b){a.neighbors.push(b);b.neighbors.push(a);}
  }
  const queue=f.nodeList.filter(n=>n.id==='hub').map(n=>vertex(n,n.dir)!),seen=new Set(queue);
  for(let i=0;i<queue.length;i++)for(const v of queue[i].neighbors)if(!seen.has(v)){seen.add(v);queue.push(v);}
  const channels=new Map<Node,Set<number>>();
  for(const v of queue){
    if(!channels.has(v.node))channels.set(v.node,new Set());
    channels.get(v.node)!.add(v.dir);
  }
  return {nodes:f.nodeList.filter(n=>channels.has(n)),channels};
}
