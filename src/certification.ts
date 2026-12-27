import { Factory, type Cell, type Mission } from './game';
import { batchValue, batchLength, type Task } from './inputs';
import { str } from './math';
import { cloneCells } from './plans';
type Pair = [number,number];

function rng(seed: number) {
  return (max:number) => {
    seed = (Math.imul(seed,1664525)+1013904223)>>>0;
    return Math.floor(seed/4294967296*max);
  };
}
function shuffle<T>(values: T[], roll: (n:number)=>number) {
  const list = [...values];
  for(let i=list.length-1;i>0;i--) {
    const j=roll(i+1);
    [list[i],list[j]]=[list[j],list[i]];
  }
  return list;
}
const unique = (pairs:Pair[]) => [...new Map(pairs.map(p=>[p.join(','),p])).values()];

export type Suite = { scenarios: Pair[][]; description: string; total: number };
export function validationSuite(t: Task, seed: number): Suite {
  const roll = rng(seed);
  let scenarios: Pair[][], description: string;
  if (t.history) {
    const domain = t.domain!, n = batchLength(t);
    const min=domain[0],max=domain.at(-1)!;
    const zero=domain.find(([x,y])=>x===0&&y===0)??min;
    const complete=shuffle(domain,roll);
    const blocks: Pair[][] = [];
    // Every admissible individual input occurs in context. Each independent
    // history begins with empty machine memory.
    for(let i=0;i<complete.length;i+=n)
      blocks.push(Array.from({length:n},(_,j)=>complete[(i+j)%complete.length]));
    const all = (p:Pair)=>Array.from({length:n},()=>p);
    scenarios = [
      all(min),all(max),all(zero),
      Array.from({length:n},(_,i)=>i%2?max:min),
      Array.from({length:n},(_,i)=>i%2?min:max),
      Array.from({length:n},(_,i)=>domain[i%domain.length]),
      Array.from({length:n},(_,i)=>domain[domain.length-1-i%domain.length]),
      // Share a long prefix, then diverge. Also exercise long runs, a
      // return to a previous symbol and a zero in a noninitial position.
      Array.from({length:n},(_,i)=>i<n-1?min:max),
      Array.from({length:n},(_,i)=>i<n-2?min:i===n-2?max:zero),
      Array.from({length:n},(_,i)=>i===Math.floor(n/2)?zero:max),
      Array.from({length:n},(_,i)=>i<Math.floor(n/3)||i>=Math.floor(2*n/3)?min:max),
      ...blocks,
      ...Array.from({length:8},()=>Array.from({length:n},()=>domain[roll(domain.length)])),
    ];
    if(t.routing){
      const size=t.routing.period, combinations=domain.length**size;
      // Every pair, small triple or binary quartet appears in an independent
      // block. Larger four-tuples use a ternary boundary grid plus random histories.
      const alphabet=combinations<=1500?domain:[min,zero,max];
      const count=alphabet.length**size;
      const allBlocks:Pair[][]=Array.from({length:count},(_,code)=>Array.from({length:size},(_,j)=>alphabet[Math.floor(code/alphabet.length**j)%alphabet.length]));
      const perm=shuffle(allBlocks,roll),blocksPerHistory=n/size;
      for(let i=0;i<perm.length;i+=blocksPerHistory)scenarios.push(Array.from({length:blocksPerHistory},(_,j)=>perm[(i+j)%perm.length]).flat());
    }
    // Exercise every possible six-bit prefix in the binary history task.
    if (domain.length===2&&!t.routing) for(let k=0;k<64;k++)
      scenarios.push(Array.from({length:n},(_,j)=>domain[j<6?(k>>j)&1:roll(2)]));
    scenarios= [...new Map(scenarios.map(s=>[s.map(p=>p.join(',')).join(';'),s])).values()];
    description = scenarios.length + ' independent histories';
  } else if (t.domain || t.euclid || !t.pair) {
    let domain:Pair[];
    if (t.domain) domain=t.domain;
    else if(t.euclid) domain=Array.from({length:12},(_,i)=>i+1).flatMap(x=>Array.from({length:x},(_,i):Pair=>[x,i+1]));
    else domain=Array.from({length:1000},(_,x):Pair=>[x,0]);
    scenarios=[shuffle(domain,roll)];
    if(t.dispatch&&t.outputs.length===1){
      const matches=domain.filter(([x,y])=>t.dispatch!(x,y)===0),rejects=domain.filter(([x,y])=>t.dispatch!(x,y)<0);
      if(matches.length&&rejects.length){
        // Exercise all-reject, repeated matches and an alternating stream
        // independently of the exhaustive domain permutation.
        scenarios.push(Array.from({length:10},(_,i)=>rejects[i%rejects.length]),
          Array.from({length:10},(_,i)=>matches[Math.floor(i/2)%matches.length]),
          Array.from({length:12},(_,i)=>i%2?matches[(i>>1)%matches.length]:rejects[(i>>1)%rejects.length]));
      }
    }
    description=domain.length+' inputs · full domain'+(scenarios.length>1?' + independent batches':'');
  } else {
    // Older pair tasks have tens of thousands of possible inputs. Sample
    // independently with systematic boundaries and both signs if admissible.
    const xs=[1,2,3,7,9,10,99,100,998,999].flatMap(x=>t.signed?[x,-x]:[x]);
    const pairs:Pair[]=xs.flatMap(x=>[2,3,4,10,38,39].map(y=>[x,y] as Pair));
    const seen=new Set(pairs.map(p=>p.join(',')));
    while(pairs.length<320) {
      const x=(1+roll(999))*(t.signed&&roll(2)?-1:1),y=2+roll(38);
      const k=x+','+y;
      if(!seen.has(k)){seen.add(k);pairs.push([x,y]);}
    }
    scenarios=[shuffle(unique(pairs),roll)];
    description=scenarios[0].length+' boundary and sampled inputs';
  }
  return {scenarios,description,total:scenarios.reduce((n,r)=>n+r.length,0)};
}
export type ValidationIssue = {
  test: number; row: number; lane: number; reason: string;
  input: number[]; objects?: string[]; prefix?: number[][]; expected: number|string; actual?: string;
};
export class Certification {
  readonly suite: Suite;
  readonly cells: Cell[];
  factory!: Factory;
  index = 0;
  accepted = 0;
  issue?: ValidationIssue;
  complete = false;
  private lastProgress = 0;
  private lastDelivered = 0;
  private drainTicks = 0;
  constructor(cells:Cell[],readonly mission:Mission,readonly cadence:number,seed:number) {
    this.cells=cloneCells(cells);
    this.suite=validationSuite(mission.task!,seed);
    this.restart();
  }
  get processed() {
    return this.accepted + (this.complete ? 0 : this.factory.batch!.processed);
  }
  private restart() {
    this.factory=new Factory(this.cells,this.mission,()=>{},this.cadence,1,this.suite.scenarios[this.index],true);
    this.lastProgress=0;
    this.lastDelivered=0;
    this.drainTicks=0;
  }
  private fail(reason:string,lane:number,row:number) {
    const b=this.factory.batch!;
    const r=b.rows[Math.min(row,b.rows.length-1)];
    this.issue={test:this.index+1,row:row+1,lane:lane+1,reason,input:r.input,
      ...(b.task.history?{prefix:b.rows.slice(0,row+1).map(r=>r.input)}:{}),
      expected:(reason.startsWith('Extra shipment')||!b.active(Math.min(row,b.rows.length-1),lane))?'No shipment':typeof r.expected[lane]==='number'?r.expected[lane] as number:batchValue(r.expected[lane]),
      ...(r.objects?{objects:r.objects.map(str)}:{}),actual:b.failure?.actual??r.actual[lane]};
  }
  step() {
    if(this.complete||this.issue)return;
    const f=this.factory,b=f.batch!;
    f.step(b.complete);
    if(b.failure) {
      this.fail(b.failure.reason,b.failure.lane,b.failure.row);
      return;
    }
    if(b.complete) {
      // Check for surplus deliveries after the final row; other lines may
      // still contain items. Keep the check bounded for large factories.
      const drain=b.task.dispatch?Math.min(4000,Math.max(96,this.cells.length*4)):Math.min(96,Math.max(12,this.cells.length));
      if(++this.drainTicks < drain) return;
      this.accepted+=b.rows.length;
      this.index++;
      if(this.index===this.suite.scenarios.length)this.complete=true;
      else this.restart();
      return;
    }
    const delivered=b.shipments+(b.task.dispatch?b.inputProgress:0);
    if(delivered!==this.lastDelivered) {
      this.lastDelivered=delivered;
      this.lastProgress=f.time;
    }
    if(f.time-this.lastProgress>Math.max(240,this.cells.length*3) ||
       f.time>Math.max(600,this.cells.length*4+b.rows.length*120)) {
      const lane=b.next.indexOf(Math.min(...b.next));
      this.fail('Test timed out. Check for blocked inputs or long feedback loops.',lane,b.next[lane]);
    }
  }
}
