import { budgets } from './budgets';
import { additions } from './laboratory';
import { advanced } from './advanced';
import { routingTasks } from './routing-lab';
import { congruenceTasks } from './congruence-lab';
import { objectTasks } from './object-lab';
import { type V, num, str, eq } from './math';
import type { Cell, Mission } from './game';
import {inputSymbols,type InputSymbols} from './input-symbols';

export type Task = {
  symbols?: InputSymbols;
  object?: { d: number; banks: [V[],V[]?]; expected: (x:V,y:V)=>V[] };
  box?: number[][];
  lead?: string;
  brief?: string;
  range?: string;
  domain?: [number, number][];
  cases?: [number, number][];
  history?: boolean;
  dispatch?: (x:number,y:number)=>number;
  batchSize?:number;
  routing?: {period:number;active:(row:number,lane:number)=>boolean;origins:(row:number,lane:number)=>number[]};
  name: string;
  goal: string;
  hint: string;
  par: number;
  outputs: string[];
  evaluate: (x: number, y: number, rows: { input: number[] }[]) => number[];
  fixed?: number[];
  pair?: boolean;
  signed?: boolean;
  euclid?: boolean;
};
function gcd(a: number, b: number): number {
  while (b) [a, b] = [b, a % b];
  return a;
}
const tasks: Task[] = [
  {
    name: 'Last digit',
    goal: 'Units digit of n',
    par: 6,
    hint: 'Build 10 from two threes and a one. Feed n into A and 10 into B of a Remainder machine.',
    outputs: ['Units digit'],
    evaluate: (x) => [x % 10],
  },
  {
    name: 'Odd or even',
    goal: 'Even → 0 · Odd → 1',
    par: 2,
    hint: 'What remains after grouping n into pairs?',
    fixed: [0, 1, 2, 7, 10, 19, 32, 55, 98, 101],
    outputs: ['Parity'],
    evaluate: (x) => [x % 2],
  },
  {
    name: 'Full crates',
    goal: 'Full groups of 3 in n',
    par: 2,
    hint: 'Only complete crates count. Use Quotient with a constant divisor.',
    fixed: [1, 2, 3, 4, 8, 9, 10, 26, 27, 100],
    outputs: ['Full crates'],
    evaluate: (x) => [Math.floor(x / 3)],
  },
  {
    name: 'Second dial',
    goal: 'Tens digit of n',
    par: 9,
    hint: 'Remove the units first. A splitter lets you use the same 10 twice.',
    outputs: ['Tens digit'],
    evaluate: (x) => [Math.floor(x / 10) % 10],
  },
  {
    name: 'Paired freight',
    goal: 'n + m',
    par: 1,
    pair: true,
    hint: 'Route each blue input to a different side of one Add machine.',
    outputs: ['Total'],
    evaluate: (x, y) => [x + y],
  },
  {
    name: 'Squared gap',
    goal: '(n − m)²',
    par: 3,
    pair: true,
    hint: 'Split the difference into two identical streams and multiply them together.',
    outputs: ['Squared gap'],
    evaluate: (x, y) => [(x - y) ** 2],
  },
  {
    name: 'Round trip',
    goal: 'n mod m,  m > 0',
    par: 1,
    pair: true,
    signed: true,
    hint: 'n may be negative. The Euclidean remainder stays between 0 and m − 1.',
    outputs: ['Remainder'],
    evaluate: (x, y) => [((x % y) + y) % y],
  },
  {
    name: 'Last shipment',
    goal: 'Crates for n items, m per crate',
    par: 5,
    pair: true,
    hint: 'A partial crate still counts. For n > 0, set one item aside and count the full crates in the rest, then add one.',
    outputs: ['Crates needed'],
    evaluate: (x, y) => [Math.ceil(x / y)],
  },
  {
    name: 'Binary pair',
    goal: 'Bit 0 → 1, bit 1 → 2',
    par: 7,
    hint: 'Split n. Use the parity of n for depot 1 and the parity of its quotient by 2 for depot 2.',
    outputs: ['Units bit', 'Twos bit'],
    evaluate: (x) => [x % 2, Math.floor(x / 2) % 2],
  },
  {
    name: 'Decimal pair',
    goal: 'Tens → 1, units → 2',
    par: 12,
    hint: 'Split n before removing digits. The tens digit is the last digit of the quotient by 10.',
    outputs: ['Tens digit', 'Units digit'],
    evaluate: (x) => [Math.floor(x / 10) % 10, x % 10],
  },
  {
    name: 'Timekeeper',
    goal: 'Hours → 1, minutes → 2',
    par: 13,
    hint: 'Build 60 as 6 × 10. Share both n and 60 between Quotient and Remainder.',
    outputs: ['Whole hours in n minutes', 'Remaining minutes'],
    evaluate: (x) => [Math.floor(x / 60), x % 60],
  },
  {
    name: 'Euclidean works',
    symbols: ['a','b'],
    goal: 'a = bq + r; 0 ≤ r < b · q → D1, r → D2',
    par: 4,
    pair: true,
    signed: true,
    hint: 'Split both inputs. Connect a to A and b to B on both machines. Route a belt around the outside to avoid crossing.',
    outputs: ['Euclidean quotient', 'Remainder'],
    evaluate: (x, y) => [Math.floor(x / y), ((x % y) + y) % y],
  },
  {
    name: 'Euclid’s workshop',
    goal: 'GCD of n and m',
    par: 29,
    pair: true,
    euclid: true,
    hint: '1 ≤ m ≤ n ≤ 12. Start with (a,b) = (m, n mod m). For each next stage, build d = b + a × Comparator[=](b, 0). Make zero with 1 − 1. Send (d, a mod d) to the next stage. Two such stages and one final d suffice. When b is zero, d keeps the answer safe.',
    outputs: ['Greatest common divisor'],
    evaluate: (x, y) => [gcd(x, y)],
  },
  ...advanced,
  ...additions,
];
tasks.forEach((task, i) => {
  task.par = budgets.lab[i];
});
export const batchLength=(task:Task)=>task.batchSize??(task.routing?task.routing.period*4:task.box?(task.history?24:task.domain!.length):10);
export const inputMission=(task:Task):Mission=>({
  name: task.name,
  goal: task.goal,
  par: task.par,
  hint: task.hint,
  d: task.object?.d??0,
  count: batchLength(task),
  task,
  test: () => false,
});
export const inputOrders=[...tasks,...objectTasks].map(inputMission);
export const routingOrders=routingTasks.map(inputMission);
export const congruenceOrders=congruenceTasks.map(inputMission);
export const isFixed = (c: Cell) => c.id === 'feed' || c.id === 'hub';
export function terminals(task: Task): Cell[] {
  const count = task.pair ? 2 : 1;
  return [
    ...Array.from({ length: count }, (_, lane) => ({
      id: 'feed',
      dir: 0,
      x: -5,
      y: count === 1 ? 0 : lane ? 2 : -2,
      lane,
      res: lane ? 'Y' : 'X',
    })),
    ...task.outputs.map((_, lane) => ({
      id: 'hub',
      dir: 0,
      x: 5,
      y: task.outputs.length === 1 ? 0 : (2*lane-task.outputs.length+1)*2,
      lane,
    })),
  ];
}
// The diagnostic origin list does not participate in acceptance or in the
// cycle signature. Cap mixed provenance to avoid unbounded history.
type Tag = { row: number; mask: number; origins?: number[]; mixed?: number[] };
export type BatchFault={x:number;y:number;machine:string;tick:number;reason:string;args:string[];rows:number[]};
export type BatchDiagnostic={rows:number[];fault?:BatchFault;related?:boolean};
export type BatchFailure={lane:number;row:number;reason:string;actual?:string;diagnostic?:BatchDiagnostic};
const provenanceRows=(tag:Tag):number[]=>tag.origins??tag.mixed??(tag.row>=0?[tag.row]:[]);
const boundedRows=(rows:number[])=>[...new Set(rows)].sort((a,b)=>a-b).slice(0,8);
export type BatchRow = {input:number[];expected:(number|V)[];actual:string[];objects?:V[];received?:V[]};
export const asValue=(v:number|V):V=>typeof v==='number'?num(v):v;
export const batchValue=(v:number|V):string=>str(asValue(v));
export class Batch {
  rows: BatchRow[];
  private tags = new WeakMap<V, Tag>();
  failure?: BatchFailure;
  // Session-only: errors consume the machine's actual arguments. Do not
  // immediately fail the batch, since discarding may be intentional.
  private faults:BatchFault[]=[];
  get firstFault(){return this.faults[0];}
  recordFault(machine:{x:number;y:number;id:string},args:V[],reason:string,tick:number){
    const rows=boundedRows(args.flatMap(v=>{const t=this.tags.get(v);return t?provenanceRows(t):[];}));
    const fault:BatchFault={x:machine.x,y:machine.y,machine:machine.id,tick,reason,
      args:args.map(v=>{const label=str(v);return label.length>160?label.slice(0,157)+'…':label;}),rows};
    // Keep the first evidence and the most recent distinct faults, even if an
    // unrelated machine is repeatedly rejecting inputs.
    const last=this.faults.at(-1);
    if(last&&last.x===fault.x&&last.y===fault.y&&last.reason===fault.reason&&last.rows.join()===rows.join())return;
    if(this.faults.length>=32)this.faults.splice(1,1);
    this.faults.push(fault);
  }
  diagnose(row:number,tag?:Tag):BatchDiagnostic{
    const rows=tag?provenanceRows(tag):[];
    const same=this.faults.find(f=>f.rows.includes(row));
    const nearby=this.faults.find(f=>f.rows.some(r=>rows.includes(r)));
    const fault=same??nearby??this.firstFault;
    return {rows,...(fault?{fault,related:!!(same||nearby)}:{})};
  }
  next: number[];
  private emitted:number[];
  private delivered=0;
  constructor(
    public task: Task,
    seed: number,
    scenario?: [number, number][],
  ) {
    const roll = (max: number) => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return Math.floor((seed / 4294967296) * max);
    };
    this.next = task.outputs.map(() => 0);
    this.emitted=Array(task.pair?2:1).fill(0);
    if (scenario) {
      const history: {input: number[]}[] = [];
      this.rows = scenario.map(([x,y]) => {
        const input = task.pair ? [x,y] : [x];
        history.push({input});
        return this.makeRow(input,history);
      });
      this.skipInactive();return;
    }
    const history: { input: number[] }[] = [];
    // Sample without replacement for independent rows. Streams allow repeated values.
    const drawn = new Set<string>();
    const groups = new Map<number,[number,number][]>();
    if(task.dispatch)for(const p of task.domain!){
      const lane=task.dispatch(p[0],p[1]);const list=groups.get(lane)??[];list.push(p);groups.set(lane,list);
    }
    const classes=[...groups.values()];
    // A black box validates its full domain in a shuffled order. The clue
    // table and the player's probes never change the validation inputs.
    const hidden = task.box && !task.history ? task.domain!.slice() : undefined;
    if (hidden)
      for (let i = hidden.length - 1; i > 0; i--) {
        const j = roll(i + 1);
        [hidden[i], hidden[j]] = [hidden[j], hidden[i]];
      }
    this.rows = Array.from({ length: hidden ? Math.min(hidden.length,batchLength(task)) : batchLength(task) }, (_, i) => {
      let x =
        task.fixed?.[i] ??
        (task.signed && i % 2 === 0 ? -(1 + roll(999)) : task.pair ? 1 + roll(999) : roll(1000));
      let y = task.pair ? 2 + roll(38) : 0;
      if (task.euclid) {
        [x, y] = [
          [8, 5],
          [12, 4],
          [9, 9],
          [10, 6],
        ][i] ?? [1 + roll(12), 1 + roll(12)];
        if (x < y) [x, y] = [y, x];
      }
      if (task.domain) {
        let pick = hidden?.[i] ?? task.cases?.[i];
        if (!pick && classes.length) {
          // Deliberately sample every available class. Rare solutions should
          // appear in practice even when their density in the domain is tiny.
          const options=classes[i%classes.length].filter(p=>!drawn.has(p.join(',')));
          if(options.length)pick=options[roll(options.length)];
        }
        if (!pick) {
          let index = roll(task.domain.length);
          while (!task.history && drawn.has(task.domain[index].join(',')))
            index = (index + 1) % task.domain.length;
          pick = task.domain[index];
        }
        [x, y] = pick;
        drawn.add(pick.join(','));
      }
      const input = task.pair ? [x, y] : [x];
      history.push({ input });
      return this.makeRow(input,history);
    });
    this.skipInactive();
  }
  active(row:number,lane:number){
    const t=this.task;
    if(t.dispatch){const [x,y=0]=this.rows[row].input;return t.dispatch(x,y)===lane;}
    return t.routing?.active(row,lane)??true;
  }
  private skipInactive(){
    if(this.task.routing||this.task.dispatch)for(let lane=0;lane<this.next.length;lane++)while(this.next[lane]<this.rows.length&&!this.active(this.next[lane],lane))this.next[lane]++;
  }
  get processed(){const n=Math.min(...this.next,...(this.task.dispatch?this.emitted:[]));return this.task.routing?Math.floor(n/this.task.routing.period)*this.task.routing.period:n;}
  get shipments(){return this.delivered;}
  private makeRow(input:number[],history:{input:number[]}[]):BatchRow{
    const spec=this.task.object;
    if(!spec)return {input,expected:this.task.evaluate(input[0],input[1]??0,history),actual:[]};
    const objects=input.map((index,lane)=>spec.banks[lane]![index]);
    return {input,objects,expected:spec.expected(objects[0],objects[1]??num(0)),actual:[]};
  }
  get inputProgress(){return Math.min(...this.emitted);}
  get complete() {
    return this.next.every((n) => n === this.rows.length)&&(!this.task.dispatch||this.inputProgress===this.rows.length);
  }
  restoreComplete(){this.next.fill(this.rows.length);this.emitted.fill(this.rows.length);this.delivered=this.rows.reduce((n,_,row)=>n+this.task.outputs.filter((_,lane)=>this.active(row,lane)).length,0);}

  emit(lane: number, row: number) {
    const r=this.rows[row];
    this.emitted[lane]=Math.max(this.emitted[lane],row+1);
    // Clone the value wrapper even if the same object occurs in several rows:
    // a shared bank object must never overwrite another row's provenance tag.
    const v = r.objects?{...r.objects[lane]}:num(r.input[lane]);
    this.tags.set(v, { row, mask: 1 << lane,...(this.task.routing?{origins:[row]}:{}) });
    return v;
  }
  // Part of the exact simulation state: equal mathematical values can carry
  // different row identities and must not be conflated by a cycle detector.
  provenanceKey(v:V):string {
    const tag=this.tags.get(v);
    return tag?tag.row+':'+tag.mask+':'+(tag.origins??[]).join(','):'';
  }
  // An untagged constant may join any row. Preserve provenance across belts and splitters.
  trace(v: V, args: V[]) {
    const tags = args.map((x) => this.tags.get(x)).filter((t): t is Tag => !!t);
    if (!tags.length) return v;
    const row = tags.every((t) => t.row === tags[0].row) ? tags[0].row : -1;
    const result = { ...v };
    const origins=this.task.routing?[...new Set(tags.flatMap(t=>t.origins??[t.row]))].sort((a,b)=>a-b):undefined;
    const mixed=!this.task.routing&&row<0?boundedRows(tags.flatMap(provenanceRows)):undefined;
    this.tags.set(result, { row, mask: tags.reduce((m, t) => m | t.mask, 0),...(origins?{origins}:{}),...(mixed?{mixed}:{}) });
    return result;
  }
  receive(lane: number, v: V) {
    const tag = this.tags.get(v);
    if(this.task.dispatch&&tag&&tag.row>=0&&tag.row<this.rows.length&&!this.active(tag.row,lane)){
      const [x,y=0]=this.rows[tag.row].input,correct=this.task.dispatch(x,y);
      this.failure={lane,row:tag.row,reason:correct<0?'This input must be discarded.':'Wrong destination. Send this input to D'+(correct+1)+'.',actual:str(v),diagnostic:this.diagnose(tag.row,tag)};
      return false;
    }
    if(this.next[lane] >= this.rows.length) {
      this.failure={lane,row:this.rows.length-1,reason:'Extra shipment after the final row.',actual:str(v),diagnostic:this.diagnose(this.rows.length-1,tag)};
      return false;
    }
    const row = this.next[lane],
      entry = this.rows[row];
    entry.actual[lane] = str(v);
    if(this.task.object)(entry.received??=[])[lane]=v;
    const reason = !tag
      ? 'Connect the blue input.'
      : (this.task.routing?JSON.stringify(tag.origins)!==JSON.stringify(this.task.routing.origins(row,lane)):tag.row!==row)
        ? this.task.routing?'Wrong input positions or block.':'Input rows out of order.'
        : tag.mask !== (this.task.pair ? 3 : 1)
          ? 'Use both '+inputSymbols(this.task).join(' and ')+'.'
          : !eq(v, asValue(entry.expected[lane]))
            ? 'Wrong value.'
            : '';
    if (reason) this.failure = { lane, row, reason,actual:str(v),diagnostic:this.diagnose(row,tag) };
    else {this.next[lane]++;this.delivered++;this.skipInactive();}
    return !reason;
  }
}
