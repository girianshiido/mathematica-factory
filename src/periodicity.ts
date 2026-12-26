import type {Factory} from './game';
import type {V} from './math';

// Exact state equality, not a hash or a repeated output sample. Only the
// deterministic, non-freight continuous engine is eligible. Freight carries
// identity, age and ledger state; finite batches have separate validation.
export class Periodicity {
  private objects=new WeakMap<V,number>();
  private values=new Map<string,number>();
  private seen=new Map<string,number>();
  constructor(readonly factory:Factory){}
  private value(v:V|undefined){
    if(!v)return 0;
    let id=this.objects.get(v);
    if(id===undefined){
      const repr=v.k+':'+v.v.map(([a,b])=>a+'/'+b).join(',');
      id=this.values.get(repr);
      if(id===undefined){id=this.values.size+1;this.values.set(repr,id);}
      this.objects.set(v,id);
    }
    return id;
  }
  observe(window:number){
    const f=this.factory,time=f.time;
    const entries=(m:Map<number,V>)=>Array.from(m,([d,v])=>[d,this.value(v)]);
    const state=JSON.stringify([time%f.cadence,f.mission.depotService?.map(p=>time%p.length)??[],
      f.nodeList.map(n=>{
        const cycle=n.id==='hub'?(f.mission.lanes?.[n.lane??0]??f.mission).cycle:undefined;
        // A depot's absolute count is a statistic, except for its cyclic
        // target cursor. A Counter's absolute count is genuine machine memory.
        const cursor=n.id==='hub'?cycle?(n.sent??0)%cycle.length:0:n.sent??0;
        return [entries(n.input),entries(n.out),n.id==='register'?Number(!!n.last):0,
          this.value(n.acc),this.value(n.previous),n.seq?.map(v=>this.value(v))??[],
          cursor,n.turn??0,Math.max(0,(n.readyAt??0)-time),
          n.queue?.map(q=>[this.value(q.v),Math.max(0,q.ready-time)])??[],n.err??''];
      })]);
    const prior=this.seen.get(state);
    this.seen.set(state,window);
    return prior;
  }
}
