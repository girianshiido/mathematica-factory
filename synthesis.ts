// Offline 4.8 search. Weighted exact-value enumeration, bounded by the
// declared coefficient envelope and queue size. This is NOT a global proof:
// sharing, temporal machinery and candidates outside the envelope can win.
import {resources} from './src/game';
import {type V, op, source, eq, num, make, q, zero} from './src/math';
import {type Wire, raw, node, cost, merge} from './wiring';
type Item={v:V,w:Wire,n:number};
const key=(v:V)=>v.k+':'+v.v.map(([a,b])=>a+'/'+b).join(',');
const hash=(w:Wire):string=>w.id+'('+[w.res,w.program?.join('.'),...w.args.map(hash)].join(',')+')';
const guarded=(id:string,a:V,b?:V)=>{try{return op(id,a,b);}catch{return undefined;}};
function fits(v:V,d:number){
  return v.v.length<=9&&v.v.every(([a,b])=>a>=-1000000000n&&a<=1000000000n&&b<=1024n)&&
    (d!==0||v.k==='n'&&v.v[0][1]===1n);
}
const uniq=(ws:Wire[])=>{const seen=new Set<string>();return ws.filter(w=>{const k=hash(w);if(seen.has(k))return false;seen.add(k);return true;});};
const evaluate=(w:Wire):V=>{
  if(w.id==='src')return source(w.res!);
  const a=evaluate(w.args[0]);
  return w.id==='program'?w.program!.reduce((v,k)=>op(k,v),a):op(w.id,a,w.args[1]?evaluate(w.args[1]):undefined);
};
export const evalWire=evaluate;
export class SynthesisIndex {
  readonly items=new Map<string,Item>();
  readonly layers:Item[][]=[];
  readonly unary:string[];
  readonly binary:string[];
  readonly limit:number; readonly cap:number;
  private memo=new Map<string,Wire[]>();
  constructor(readonly d:number,limit=d===0?17:d===1?6:5,cap=d===0?12000:d===1?5000:2500){
    this.limit=limit;this.cap=cap;
    this.unary=d===0?[]:['sq','cube','inv',...(d>=2?['conj','re','im','abs','arg']:[]),...(d>=3?['diff']:[]),...(d>=4?['trans','det','tr']:[])];
    this.binary=['add','sub','mul','quo','mod',...(d>=1?['div']:[]),...(d>=3?['comp']:[]),...(d>=4?['row','mat']:[])];
    this.layers=Array.from({length:limit+1},()=>[]);
    for(const s of resources(d))this.offer(source(s),raw(s),1);
    for(let n=2;n<=limit;n++){
      // Enumerate all unary chains up to four operations for one processor.
      // Intermediate values are exact; a cap bounds the search deterministically.
      for(const a of this.layers[n-1]){
        if(this.layers[n].length>=Math.floor(cap*0.55))break;
        const seen=new Set([key(a.v)]),queue:[V,string[]][]=[[a.v,[]]];
        for(let i=0;i<queue.length&&queue.length<180;i++){
          const [v,steps]=queue[i];if(steps.length===4)continue;
          for(const k of this.unary){
            const b=guarded(k,v);if(!b||!fits(b,d))continue;
            const h=key(b);if(seen.has(h))continue;seen.add(h);
            const seq=[...steps,k];queue.push([b,seq]);
            this.offer(b,seq.length===1?node(k,a.w):{id:'program',args:[a.w],program:seq},n);
          }
          if(this.layers[n].length>=Math.floor(cap*0.55))break;
        }
      }
      // Binary partitions of the weighted construction cost, including
      // Euclidean remainder/quotient and noncommutative products.
      for(let i=1;i<=n-2&&this.layers[n].length<cap;i++){
        const j=n-i-1;if(i>j)break;
        for(const a of this.layers[i]){
          if(this.layers[n].length>=cap)break;
          for(const b of this.layers[j]){
            if(this.layers[n].length>=cap)break;
            for(const k of this.binary){
              const v=guarded(k,a.v,b.v);if(v)this.offer(v,node(k,a.w,b.w),n);
              if(!['add','mul'].includes(k)||k==='mul'&&a.v.k==='m'&&b.v.k==='m'){
                const v=guarded(k,b.v,a.v);if(v)this.offer(v,node(k,b.w,a.w),n);
              }
            }
          }
        }
      }
    }
  }
  private offer(v:V,w:Wire,n:number){
    if(this.layers[n].length>=this.cap||!fits(v,this.d)||this.items.has(key(v)))return;
    const item={v,w,n};this.items.set(key(v),item);this.layers[n].push(item);
  }
  get(v:V){return this.items.get(key(v));}
  // Meet-in-the-middle: find a cheap component and solve the missing operand
  // algebraically. Always re-evaluate the actual ordered operation.
  candidates(t:V,ceiling:number,extras:Item[]=[]){
    const memoKey=key(t)+'/'+ceiling;
    if(!extras.length&&this.memo.has(memoKey))return this.memo.get(memoKey)!;
    const out:Wire[]=[];let best=ceiling;
    const submit=(w:Wire)=>{for(const r of [w,merge([w])[0],merge([w],false)[0]]){
      const n=cost([r]);if(n>ceiling||n>best+2)continue;
      try{if(eq(evaluate(r),t)){out.push(r);best=Math.min(best,n);}}catch{}
    }};
    const direct=this.get(t);if(direct)submit(direct.w);
    const lookup=(v?:V)=>v&&(extras.find(x=>eq(x.v,v))??this.get(v));
    for(const k of ['inv','conj','trans'])if(this.unary.includes(k)){
      const a=lookup(guarded(k,t));if(a)submit(node(k,a.w));
    }
    const units=[...this.layers.slice(1,this.d===0?12:4).flat().slice(0,420),...extras];
    for(const a of units){
      if(a.n+2>ceiling+2&&!extras.includes(a))continue;
      const tryPair=(k:string,v:V|undefined,reverse=false)=>{
        const b=lookup(v);if(!b)return;
        // Merging common subgraphs can beat the sum of independent prices.
        if(a.n+b.n+1>best+5&&!extras.includes(a)&&!extras.includes(b))return;
        submit(reverse?node(k,b.w,a.w):node(k,a.w,b.w));
      };
      tryPair('add',guarded('sub',t,a.v));
      tryPair('sub',guarded('sub',a.v,t));
      tryPair('sub',guarded('add',t,a.v),true);
      if(this.d===0){
        if(t.k==='n'&&a.v.k==='n'&&!zero(a.v)&&t.v[0][0]%a.v.v[0][0]===0n)
          tryPair('mul',make('n',q(t.v[0][0]/a.v.v[0][0])));
      }else{
        tryPair('mul',guarded('div',t,a.v),true);
        const inverse=guarded('inv',a.v);
        if(inverse)tryPair('mul',guarded('mul',inverse,t));
        tryPair('div',guarded('mul',t,a.v),true);
        const ti=guarded('inv',t);
        if(ti)tryPair('div',guarded('mul',ti,a.v));
      }
    }
    const result=uniq(out).sort((a,b)=>cost([a])-cost([b])||hash(a).localeCompare(hash(b))).slice(0,12);
    if(!extras.length)this.memo.set(memoKey,result);
    return result;
  }
}
const indexes=new Map<number,SynthesisIndex>();
export function synthesis(d:number){
  if(!indexes.has(d)){const started=Date.now(),i=new SynthesisIndex(d);indexes.set(d,i);console.log('Search library',d,i.layers.map(l=>l.length).join('/'),Date.now()-started+'ms');}
  return indexes.get(d)!;
}
// Optimize simultaneous targets with a beam scored by the full DAG's machine
// cost (including every splitter); also derive a target from another target.
export function sharedSearch(targets:V[],variants:Wire[][],d:number,ceiling:number){
  const search=synthesis(d);
  const outgoing=variants.map((v,i)=>uniq([...v,...search.candidates(targets[i],ceiling)]).sort((a,b)=>cost([a])-cost([b])).slice(0,12));
  const bases=outgoing.map((v,i)=>({v:targets[i],w:v[0],n:cost([v[0]])}));
  for(let i=0;i<outgoing.length;i++){
    const extras=bases.filter((_,j)=>i!==j);
    if(extras.length)outgoing[i]=uniq([...outgoing[i],...search.candidates(targets[i],ceiling,extras)]).slice(0,22);
  }
  const graphKey=(ws:Wire[])=>ws.map(hash).join('|');
  let beam:Wire[][]=[[]];
  for(const list of outgoing){
    const candidates=beam.flatMap(prefix=>list.map(w=>[...prefix,w])),seen=new Set<string>();
    beam=candidates.sort((a,b)=>Math.min(cost(merge(a)),cost(merge(a,false)),cost(a))-Math.min(cost(merge(b)),cost(merge(b,false)),cost(b))).filter(ws=>{const h=graphKey(ws);if(seen.has(h))return false;seen.add(h);return true;}).slice(0,16);
  }
  return beam.flatMap(ws=>[merge(ws),merge(ws,false),ws]).sort((a,b)=>cost(a)-cost(b)).slice(0,16);
}
