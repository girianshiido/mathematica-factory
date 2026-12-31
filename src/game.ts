import {signalExchange} from './signal-exchange';
import {processingTicks,type ProcessingTier} from './timing';
import {calculateConstant,calculateDual,calculatePipeline,pipelineArity,dualArity,processorProblem} from './processors';
import {logistics6320List, logistics6212List, logisticsRevisionOrders, logisticsOrders, workshopOrders, logisticsFloor, FreightLedger, pulse, type LogisticsSpec} from './logistics';
import { budgets } from './budgets';
import {calibrated} from './optimization';
import { industrialOrders, industrialFloor } from './industrial';
import { capacities, delays, compare, isComparison, comparisonMode, flag, counterValue } from './control';
import {lab628Tasks} from './lab628';
import {object629Tasks} from './object629';
import {lab6210Tasks} from './lab6210';
import { Batch, inputOrders, routingOrders, congruenceOrders, terminals, inputMission } from './inputs';
import { spacing, expand, legacyIndex } from './contracts';
import { type V, make, source, num, vec, eq, op, add, mul, zero, cubic, I, str } from './math';
export const domains = [
  'Integers',
  'Rationals',
  'Complex numbers',
  'Polynomials',
  'Matrices',
  'Sequences',
  'Functions',
];
export const symbols = ['ℤ', 'ℚ', 'ℂ', 'P', 'M₂', 'uₙ', 'ƒ'];
export const resources = (d: number) => [
  '1',
  '2',
  '3',
  ...(d >= 2 ? ['i'] : []),
  ...(d >= 3 ? ['X'] : []),
  ...(d >= 4 ? ['I', 'E11', 'E12', 'E21', 'E22'] : []),
];
// Display, mark, number of inputs, domain, instructions
const comparisonEntry: [string, string, number, number, string] = ['Comparator', '=', 2, 0, 'Compare A and B. Output 1 if true, 0 otherwise. Equality and inequality work for all objects; ordered comparisons need rational scalars.'];
export const catalog: Record<string, [string, string, number, number, string]> = {
  feed: ['Input', 'n', 0, 0, 'Input station. Sends one value per row.'],
  belt: ['Belt', '»', 1, 0, 'Drag a path. Tap a belt to choose which side can feed it.'],
  cross: ['Crossing', '⇢', 2, 0, 'Two independent straight belts. Rotate to align both arrows. Free.'],
  src: ['Source', '2', 0, 0, 'Produces one raw item every three ticks.'],
  add: ['Add', '+', 2, 0, 'A + B. Scalars added to matrices multiply I.'],
  mul: ['Multiply', '×', 2, 0, 'A × B, in that order.'],
  sub: ['Subtract', '−', 2, 0, 'A − B. Swap inputs in the inspector.'],
  quo: ['Quotient', 'q', 2, 0, 'Euclidean quotient of A by B.'],
  mod: ['Remainder', '%', 2, 0, 'Nonnegative remainder of A modulo B.'],
  split: ['Splitter', '⑂', 1, 0, 'Copies to connected outputs in front and on both sides. Feed from behind.'],
  lag: ['Lag', 'z⁻¹', 1, 0, 'Output the previous value for each new item. Starts at zero.'],
  sum: ['Accumulator', 'Σ', 1, 0, 'Running sum. Tap to switch to product or reset.'],
  register: [
    'Register',
    'R',
    1,
    0,
    'Emits a seed once, then forwards input. Loop back through a splitter to generate a recurrence.',
  ],
  merger: ['Merger', '⇉', 1, 0, 'Combine up to three input streams into one. Round-robin arbitration; waits only when every input is empty.'],
  distributor: ['Distributor', '⇶', 1, 0, 'Alternates items evenly among connected outlets (front, clockwise, counterclockwise). Unlike Splitter, never copies cargo. Numbers show the order of connected outlets. A blocked selected outlet waits.'],
  priorityMerger: ['Priority merger', 'P↑', 1, 0, 'Combine up to three streams. Prefer the rear input, then the counterclockwise and clockwise inputs.'],
  overflow: ['Overflow valve', '↳', 1, 0, 'Feed from behind. Send each item forward if the next slot is free; otherwise divert clockwise. If both are blocked, wait.'],
  tunnelIn: ['Tunnel entrance', 'IN', 1, 0, 'Send cargo to the first aligned Tunnel exit 1–12 tiles ahead. Other tunnel endpoints obstruct a pairing; ordinary machinery above is unaffected. Free.'],
  tunnelOut: ['Tunnel exit', 'OUT', 1, 0, 'Receive only from the aligned paired Tunnel entrance behind. Output to the tile in front. Free.'],
  constant: ['Constant Processor', 'x⋆c', 1, 0, 'One variable input; one built-in raw resource. Choose the operation, constant and operand order in the inspector. No free extra source.'],
  dual: ['Dual Processor', 'q/r', 2, 0, 'One or two inputs, two distinct outputs. Unary modes feed from behind. Binary modes: A enters top, B behind. First result exits forward, second clockwise. Connect both outlets.'],
  pipeline: ['Pipeline Processor', 'P²', 2, 0, 'Two machining slots execute the selected operation concurrently. Same processing latency, FIFO output, one item per tick maximum. Unary or binary configuration. Requires sustained supply to beat a standard machine.'],
  compare: comparisonEntry,
  multiplexer: ['Multiplexer', 'MUX', 3, 0, 'Facing right: A enters top, B left, C bottom. C=1 consumes A; C=0 consumes B. Only the selected object and C are consumed. Waits for the selected stream.'],
  selector: ['Selector', '?', 3, 0, 'Facing right: A enters from top, B from left, C from bottom. Consume all three; output A for C=1, B for C=0.'],
  switch: ['Switch', '↳', 2, 0, 'Facing right: data enters left, condition C enters top. Route data right if C=1, down if C=0. Unconnected selected exits block.'],
  buffer: ['Buffer', '▤', 1, 0, 'FIFO storage. Absorb bursts and release them in input order. Tap to set capacity.'],
  delay: ['Delay', '⌛', 1, 0, 'FIFO delay. Add a configurable number of ticks to each item without changing its value.'],
  counter: ['Counter', '#', 1, 0, 'Output 1, 2, 3… on successive input items. Restarts at zero when the factory resets.'],
  test: comparisonEntry,
  program: ['Program', 'ƒ', 1, 1, 'Run a chain of up to four unary operations. Tap to program.'],
  filter: ['Filter', '⋈', 1, 0, 'Pass only matching items. Tap to configure.'],
  div: ['Divide', '÷', 2, 1, 'Exact A / B. For matrices, A times the inverse of B.'],
  inv: ['Inverse', '1/a', 1, 1, 'Reciprocal or matrix inverse.'],
  sq: ['Square', 'a²', 1, 1, 'Multiply an item by itself.'],
  cube: ['Cube', 'a³', 1, 1, 'Raise an item to the third power.'],
  conj: ['Conjugate', 'z̄', 1, 2, 'Reverse the sign of the imaginary part.'],
  abs: ['Modulus', '|z|', 1, 2, 'Exact length. Use it as divisor B to normalize a nonzero complex number.'],
  arg: ['Argument', 'arg', 1, 2, 'Principal angle in (−π, π]. Symbolic angles ship directly.'],
  re: ['Real part', 'Re', 1, 2, 'Extract the real component.'],
  im: ['Imaginary', 'Im', 1, 2, 'Extract the imaginary coefficient.'],
  diff: ['Derivative', 'D', 1, 3, 'Differentiate a polynomial or function.'],
  comp: ['Compose', '∘', 2, 3, 'Evaluate polynomial A at B. For exponential sums, B must be kX.'],
  row: ['Row', 'a b', 2, 4, 'Pack two rational entries into a row.'],
  mat: ['Assemble', 'M', 2, 4, 'Stack row A over row B.'],
  trans: ['Transpose', 'Aᵀ', 1, 4, 'Exchange rows and columns.'],
  det: ['Determinant', 'det', 1, 4, 'Compute ad − bc.'],
  tr: ['Trace', 'tr', 1, 4, 'Add the two diagonal entries.'],
  delta: [
    'Difference',
    'Δ',
    1,
    5,
    'Outputs each term minus the previous one. The first input initializes the machine.',
  ],
  rec: [
    'Recurrence',
    'uₙ',
    2,
    5,
    'Starts at 0, 1. Each next term is A times the last plus B times the one before.',
  ],
  exp: ['Exponential', 'eˣ', 1, 6, 'Send X or kX to produce exp(kX), for integer k.'],
  integrate: ['Integral', '∫', 1, 6, 'Integrate from 0 to X. The answer vanishes at zero.'],
  origin: ['At zero', 'f(0)', 1, 6, 'Evaluate a polynomial or function at zero.'],
  hub: ['Depot', '', 1, 0, 'Deliver consecutive correct shipments to complete the order.'],
};
export const filters = [
  'Nonzero',
  'Positive scalar',
  'Even integer',
  'Integer',
  'Invertible matrix',
  'Idempotent',
];
function accept(v: V, f: number) {
  const [x, y] = v.v[0];
  switch (f) {
    case 1:
      return v.k === 'sqrt' || (v.k === 'n' && x > 0n);
    case 2:
      return v.k === 'n' && y === 1n && x % 2n === 0n;
    case 3:
      return v.k === 'n' && y === 1n;
    case 4:
      return v.k === 'm' && !zero(op('det', v));
    case 5:
      return eq(mul(v, v), v);
    default:
      return !zero(v);
  }
}
export type Mission = {
  name: string;
  d: number;
  goal: string;
  test: (a: V, b: V) => boolean;
  hint: string;
  par: number;
  twoStar?: number;
  count: number;
  paired?: boolean;
  difficulty?: number;
  lead?: string;
  otherRecipe?: string;
  target?: V;
  task?: Batch['task'];
  recipe?: string;
  stream?: V[];
  signalExchange?:boolean;
  depotService?:string[]; // Optional commissioning-only 60-tick customer collection schedules.
  cycle?: V[]; // Perpetual ordered stream, indexed independently at each depot.
  lanes?: Mission[];
  industrial?: {index:number; quotas:number[]; reserve?:number[]; previousQuotas?:number[]; balanceVersion?:number};
  logistics?: LogisticsSpec;
  processing?:ProcessingTier;
  growthStage?:number;
  foundry?:{stage:number;previous:number;brief:string;pilot?:boolean;raised?:number[];edition?:number};
  optimizationKey?:string;
};
export const exact = (name: string, d: number, target: V, hint: string, par: number, count = 8): Mission => ({
  name,
  d,
  target,
  goal: str(target),
  test: (a) => eq(a, target),
  hint,
  par,
  count,
});
const z = (...v: number[]) => vec('c', ...v),
  p = (...v: number[]) => vec('p', ...v),
  m = (...v: number[]) => vec('m', ...v);
export const classic: Mission[] = [
  exact(
    'First shipment',
    0,
    num(5),
    'Place a right-facing belt in the orange gap. The adder combines 2 and 3. Keep the line running until eight crates reach the depot.',
    3,
  ),
  exact(
    'Double shift',
    0,
    num(6),
    'Tap the adder and choose Replace. Select Multiply to turn 2 and 3 into 6.',
    3,
  ),
  exact(
    'One more turn',
    0,
    num(9),
    'Tap the source marked 2 and change its output to 3. Use Multiply at the junction.',
    3,
  ),
  exact(
    'Prime time',
    0,
    num(7),
    'Feed 2 and 3 to Multiply. Add another 1 to the result. Draw the second line from a new source into the side of Add.',
    5,
  ),
  exact(
    'Heavy industry',
    0,
    num(17),
    'Build 3 × 3, multiply by 2, then subtract 1. Swap the inputs of Subtract if needed.',
    7,
  ),
  exact(
    'Split decision',
    1,
    num(2, 3),
    'Use Divide with 2 on input A and 3 on B. Tap the machine to swap A and B.',
    3,
  ),
  exact('In reverse', 1, num(1, 9), 'Square 3, then use Inverse. A single input is enough for each.', 3),
  exact('Fine balance', 1, num(5, 6), 'Combine the reciprocals of 2 and 3.', 5),
  exact('Compound interest', 1, num(25, 4), 'Square the sum of 1 and 3/2.', 6),
  exact('Precision work', 1, num(27, 8), 'Cube a ratio of two adjacent integers.', 4),
  exact('Imaginary cargo', 2, z(2, 1), 'Set one source to i and add 2.', 3),
  exact('Mirror line', 2, z(3, -2), 'Build 3 + 2i and pass it through Conjugate. Subtraction also works.', 5),
  exact('Quarter turn', 2, z(-3, 4), 'Square a complex number with real part 1 and imaginary part 2.', 6),
  exact('True heading', 2, op('arg', z(-1, 1)), 'Feed i − 1 to Argument. It lies in quadrant II.', 4),
  {
    name: 'On the circle',
    d: 2,
    goal: '|z| = 1, Re(z) · Im(z) ≠ 0',
    hint: 'Split 1 + i into two streams. Divide the original by its modulus, or divide 2 + i by its conjugate.',
    par: 6,
    count: 6,
    test: (a) => (a.k === 'c' || a.k === 'rad') && !!a.v[0][0] && !!a.v[1][0] && eq(op('abs', a), num(1)),
  },
  exact('Variable supply', 3, p(1, 1), 'X is a raw resource. Add the constant 1.', 3),
  exact('Perfect square', 3, p(1, 2, 1), 'Route X + 1 through Square.', 4),
  exact('Chain rule', 3, p(3, 6, 3), 'Differentiate the cube of X + 1.', 5),
  exact(
    'Factor floor',
    3,
    p(4, 10, 6),
    'Look for linear factors with constant terms 1 and 4, or 2 and 2. Try (3X + 2)(2X + 2).',
    10,
  ),
  {
    name: 'Three roots',
    d: 3,
    goal: 'Cubic with 3 distinct real roots',
    hint: 'A cubic with a positive discriminant qualifies. Try a difference of two odd powers of X.',
    par: 4,
    count: 6,
    test: cubic,
  },
  exact('Off diagonal', 4, m(0, 1, 1, 0), 'Add E12 and its transpose, or combine two elementary sources.', 3),
  {
    name: 'Unit determinant',
    d: 4,
    goal: 'det A = 1, A ≠ ±I',
    hint: 'Add a strictly upper triangular matrix to I.',
    par: 3,
    count: 8,
    test: (a) => a.k === 'm' && !eq(a, I) && !eq(a, m(-1, 0, 0, -1)) && eq(op('det', a), num(1)),
  },
  {
    name: 'Vanishing act',
    d: 4,
    goal: 'A² = 0, A ≠ 0, tr(AᵀA) > 1',
    hint: 'Double an off-diagonal matrix unit. The trace condition rules out a single unit.',
    par: 3,
    count: 6,
    test: (a) =>
      a.k === 'm' &&
      !zero(a) &&
      zero(mul(a, a)) &&
      accept(op('sub', op('tr', mul(op('trans', a), a)), num(1)), 1),
  },
  {
    name: 'Projection',
    d: 4,
    goal: 'A² = A, rank A = 1, A ≠ Aᵀ',
    hint: 'Make a projection with first row (1, 1) and second row zero.',
    par: 3,
    count: 6,
    test: (a) => a.k === 'm' && eq(mul(a, a), a) && eq(op('tr', a), num(1)) && !eq(a, op('trans', a)),
  },
  {
    name: 'Order matters',
    d: 4,
    goal: 'AB ≠ BA, det A = det B = 1',
    hint: 'Build two shear matrices by adding E12 and E21 separately to I. Feed two sides of the same depot.',
    par: 6,
    count: 6,
    paired: true,
    test: (a, b) =>
      a.k === 'm' &&
      b.k === 'm' &&
      [a, b].every((v) => eq(op('det', v), num(1))) &&
      !eq(mul(a, b), mul(b, a)),
  },
];
export const baseOrders = expand(classic);
// Score the entire plant, including the splitters that serve multiple depots.
baseOrders.forEach((m, i) => {
  m.par = budgets.campaign[i];
  Object.assign(m,calibrated(m,"base"+i));
  if (m.lanes) {
    const independent = budgets.independent[Math.floor(i / 32) * 8 + (i % 32) - 24];
    m.twoStar = Math.max(Math.ceil(m.par * 1.25), independent);
  }
});
export const industrialStart = baseOrders.length + inputOrders.length;
// Preserve all 4.7 campaign, Lab and industrial storage IDs. New Lab
// orders append after the existing industrial slots.
export const industrialEnd=industrialStart+industrialOrders.length;
export const routingStart=industrialEnd;
export const logisticsStart=routingStart+routingOrders.length+congruenceOrders.length;
export const logisticsRevisionStart=logisticsStart+logisticsOrders.length;
export const workshopStart=logisticsRevisionStart+logisticsRevisionOrders.length;
export const signalStart=workshopStart+workshopOrders.length;
export const levels = [...baseOrders, ...inputOrders, ...industrialOrders,...routingOrders,...congruenceOrders,...logisticsOrders,...logisticsRevisionOrders,...workshopOrders,signalExchange];
export const labSlotIndex=(slot:number)=>slot<=inputOrders.length?baseOrders.length+slot-1:routingStart+slot-inputOrders.length-1;
export const labSlotNumber=(index:number)=>index>=routingStart?inputOrders.length+index-routingStart+1:index-baseOrders.length+1;

export const lab628Orders=new Map([...lab628Tasks].map(([slot,t])=>[labSlotIndex(slot),inputMission(t)]));
export const lab628Key=(i:number)=>'v628-order-'+i;
export const lab629Orders=new Map([...object629Tasks].map(([slot,t])=>[labSlotIndex(slot),inputMission(t)]));
export const lab629Key=(i:number)=>'v629-order-'+i;
export const lab6210Orders=new Map([...lab6210Tasks].map(([slot,t])=>[labSlotIndex(slot),inputMission(t)]));
export const lab6210Key=(i:number)=>'v6210-order-'+i;
export const logistics6212Orders=new Map(logistics6212List.map((m,i)=>[logisticsRevisionStart+i,m]));
export const logistics6212Key=(i:number)=>'v6212-order-'+i;
export const logistics6320Orders=new Map(logistics6320List.map(m=>[logisticsRevisionStart+m.logistics!.index,m]));
export const logistics6320Key=(i:number)=>'v6320-order-'+i;

export const sandbox: Mission = {
  name: 'Open workshop',
  d: 6,
  goal: 'Any output',
  hint: 'All machines are available. Tap the depot to inspect the last delivery or turn it into a challenge.',
  par: 0,
  count: 0,
  test: () => true,
};
export { daily } from './daily';
export function classicDaily(date: string) {
  let s = Number(date.replaceAll('-', '')),
    d = s % 5,
    a = 2 + (s % 7),
    b = 1 + ((s * 13) % 5);
  return exact(
    'Daily challenge',
    d,
    [num(a * b + 7), num(a * a + 1, b + 3), z(a, -b), p(a * b, a + b, 1), m(1 + a * b, a, b, 1)][d],
    [
      'Multiply ' + a + ' by ' + b + ', then add 7. Build 7 as 2 × 3 + 1.',
      'Square ' + a + ' and add 1. Divide the result by ' + (b + 3) + '.',
      'Multiply i by ' + b + '. Subtract that stream from ' + a + '.',
      'Multiply (X + ' + a + ') by (X + ' + b + ').',
      'Build I + ' + a + 'E₁₂ on input A and I + ' + b + 'E₂₁ on B of Multiply. Keep this order.',
    ][d],
    budgets.classic[d][s % 7],
    10,
  );
}
export type Cell = {
  x: number;
  y: number;
  id: string;
  dir: number;
  res?: string;
  flip?: boolean;
  mode?: number;
  program?: string[];
  lane?: number;
};
// Store the inlet relative to the travel direction so rotated blocks keep their shape.
export function beltInlet(n: Pick<Cell,'dir'|'mode'>) {
  return n.mode===1 ? (n.dir+2)%4 : n.mode===2 ? (n.dir+3)%4 : n.mode===3 ? (n.dir+1)%4 : undefined;
}
// Physical port geometry shared by live topology and construction previews.
export function cellOutputs(n:Cell):number[]{
  if (['cross','switch','overflow','dual'].includes(n.id)) return [n.dir,(n.dir+1)%4];
  return n.id==='hub'?[]:['split','distributor'].includes(n.id)?[n.dir,(n.dir+1)%4,(n.dir+3)%4]:[n.dir];
}
export function cellInputSides(n:Cell):number[]{
  if(['src','feed','tunnelOut'].includes(n.id))return [];
  const ds=[3,2,1,0].map(t=>(t+n.dir)%4).filter(d=>!cellOutputs(n).includes(d));
  if(n.id==='belt'){const side=beltInlet(n);return side===undefined?ds:ds.filter(d=>d===side);}
  if(n.id==='switch')return [(n.dir+2)%4,(n.dir+3)%4].filter(d=>ds.includes(d));
  if(['distributor','overflow','tunnelIn'].includes(n.id)||n.id==='pipeline'&&pipelineArity(n)===1||n.id==='dual'&&dualArity(n)===1)return ds.filter(d=>d===(n.dir+2)%4);
  if(n.id==='selector'||n.id==='multiplexer')return ds;
  return n.flip?ds.reverse():ds;
}
// UI-only record of one atomic attempt. Do not mix the next queued
// operands or an older successful output into a failed calculation.
export type CalculationReading={inputs:Map<number,V>;result?:V;outputs?:Map<number,V>;note?:string;error?:string};
export type Node = Cell & {
  inlets: number[];
  exits: number[];
  input: Map<number, V>;
  out: Map<number, V>;
  last?: V;
  lastOutputs?:Map<number,V>;
  err?: string;
  acc?: V;
  received?: V[];
  receivedPorts?: Map<number, V>;
  calculation?: CalculationReading;
  tick?: number;
  readyAt?:number;
  previous?: V;
  seq?: V[];
  sent?: number;
  queue?: {v: V; ready: number}[];
  turn?: number;
  neighbors?: (Node|undefined)[];
  activeExits?: number[];
  priorityPorts?: number[];
  arityCount?: number;
  rawValue?: V;
  memoA?: V;
  memoB?: V;
  memoValue?: V;
  targets?: (Node|undefined)[];
  transferTick?: number;
  transferCount?: number;
  transferMask?: number; // diagnostic-only: outlet bits transferred this tick
};
export const dx = [1, 0, -1, 0],
  dy = [0, 1, 0, -1],
  key = (x: number, y: number) => x + ',' + y;
// Historic depot positions are still reachable by relocating the depots.
// Reference circuits keep these coordinates so existing calibrated scores
// can be verified without silently changing the budgets.
export function layout(i: number, referenceFloor = false): Cell[] {
  const cells: Cell[] = [];
  const put = (x: number, y: number, id = 'belt', dir = 0, res?: string) =>
    cells.push({ x, y, id, dir, res });
  if(levels[i]?.logistics)return logisticsFloor(levels[i].logistics!);
  if(levels[i]?.industrial)return industrialFloor(levels[i]);
  const task = levels[i]?.task;
  if (task) return terminals(task);
  if (levels[i]?.lanes)
    return levels[i].lanes!.map((_, lane) => ({
      x: 5,
      y: referenceFloor ? lane * 48 - (levels[i].d === 0 ? Math.min(lane, 5) * 36 : 0) : lane * spacing,
      id: 'hub',
      dir: 0,
      lane,
    }));
  i = legacyIndex(i);
  put(5, 0, 'hub');
  if ((i >= 0 && i < 6) || i === 10 || i === 15 || i === 20) {
    for (const s of [-1, 1]) {
      const r = i === 10 ? ['2', 'i'] : i === 15 ? ['X', '1'] : i === 20 ? ['E12', 'E21'] : ['2', '3'];
      put(-5, s * 2, 'src', 0, r[s === -1 ? 0 : 1]);
      for (let x = -4; x < -1; x++) put(x, s * 2);
      for (let j = 2; j > 0; j--) put(-1, j * s, 'belt', s === 1 ? 3 : 1);
    }
    if (i < 3) put(-1, 0, i === 2 ? 'mul' : 'add');
    for (let x = 0; x < 5; x++) if (!(i === 0 && x === 2)) put(x, 0);
  }
  return cells;
}
export type Motion = { x: number; y: number; d: number; v: V };
export class Factory {
  batch?: Batch;
  freight?: FreightLedger;
  nodes = new Map<string, Node>();
  moves: Motion[] = [];
  readonly nodeList:Node[];
  readonly tunnelPairs=new Map<string,Node>();
  readonly tunnelOrigins=new Map<string,Node>();
  time = 0;
  constructor(
    public cells: Cell[],
    public mission: Mission,
    public deliver: (ok: boolean, v: V[], lane: number) => void,
    public cadence = 3,
    seed = 1,
    scenario?: [number, number][],
    readonly headless=false,
  ) {
    if (mission.task) this.batch = new Batch(mission.task, seed, scenario);
    if(mission.logistics)this.freight=new FreightLedger(mission.logistics);
    for (const c of cells)
      this.nodes.set(key(c.x, c.y), {
        ...c,
        input: new Map(),
        out: new Map(),
        inlets: [],
        exits: this.outputs(c),
      });
    this.nodeList=[...this.nodes.values()];
    // Pair each entrance with the first portal ahead. Ordinary floor cells
    // are not involved; the two endpoint maps are immutable until rebuilding.
    for(const n of this.nodes.values())if(n.id==='tunnelIn'){
      for(let distance=1;distance<=12;distance++){
        const end=this.at(n.x+distance*dx[n.dir],n.y+distance*dy[n.dir]);
        if(end?.id!=='tunnelIn'&&end?.id!=='tunnelOut')continue;
        if(end.id==='tunnelOut'&&end.dir===n.dir&&!this.tunnelOrigins.has(key(end.x,end.y))){
          this.tunnelPairs.set(key(n.x,n.y),end);this.tunnelOrigins.set(key(end.x,end.y),n);
        }
        break;
      }
    }
    // The topology is immutable until a layout edit constructs a new Factory.
    for (const n of this.nodes.values()) n.neighbors=dx.map((x,d)=>this.at(n.x+x,n.y+dy[d]));
    for (const n of this.nodes.values()) {n.inlets = this.ports(n);n.arityCount=this.arity(n);}
    for (const n of this.nodes.values()) {
      n.targets=dx.map((_,d)=>{const t=this.outlet(n,d);return this.connected(n,d,t)?t:undefined;});
      if(['split','distributor','overflow','dual'].includes(n.id))
        n.activeExits=n.exits.filter(d=>this.connected(n,d));
      else n.activeExits=n.exits;
      if(n.id==='priorityMerger')n.priorityPorts=[(n.dir+2)%4,(n.dir+3)%4,(n.dir+1)%4].filter(d=>n.inlets.includes(d));
    }
  }
  at(x: number, y: number) {
    return this.nodes.get(key(x, y));
  }
  near(n: Cell, d: number) {
    const neighbors=(n as Node).neighbors;return neighbors?neighbors[d]:this.at(n.x + dx[d], n.y + dy[d]);
  }
  outlet(n:Cell,d:number){
    return n.id==='tunnelIn'?this.tunnelPairs.get(key(n.x,n.y)):this.near(n,d);
  }
  inletSource(n:Cell,d:number){
    return n.id==='tunnelOut'?this.tunnelOrigins.get(key(n.x,n.y)):this.near(n,d);
  }
  tunnelPartner(n:Cell){return n.id==='tunnelIn'?this.tunnelPairs.get(key(n.x,n.y)):this.tunnelOrigins.get(key(n.x,n.y));}
  outputs(n: Cell) {return cellOutputs(n);}
  ports(n: Cell) {
    if(n.id==='tunnelOut')return this.tunnelOrigins.has(key(n.x,n.y))?[(n.dir+2)%4]:[];
    return cellInputSides(n).filter(d=>{
      const other=this.near(n,d);
      return other&&other.id!=='tunnelIn'&&this.outputs(other).includes((d+2)%4);
    });
  }
  arity(n: Cell) {
    return n.id==='dual'?dualArity(n):n.id==='pipeline'?pipelineArity(n):n.id === 'hub' && this.mission.paired ? 2 : catalog[n.id][2];
  }
  private connected(n:Cell,d:number,t=this.outlet(n,d)){
    return !!t && t.inlets.includes((d+2)%4) &&
      (t.id!=='tunnelOut'||this.tunnelOrigins.get(key(t.x,t.y))===n);
  }
  private canTransfer(n:Cell,d:number,t=this.outlet(n,d)){
    return !!t && !t.input.has((d+2)%4) && this.connected(n,d,t);
  }
  step(drain = false) {
    if(!this.headless)this.moves = [];
    const batch = this.batch;
    if (batch?.failure || (batch?.complete && !drain)) return;
    this.time++;
    const sourceTick=(this.time-1)%this.cadence===0;
    for (const n of this.nodeList) {
      if (n.id === 'cross') {
        // Each belt advances independently, even if the other outlet is blocked.
        for (const d of n.exits) {
          const back = (d + 2) % 4,
            item = n.input.get(back);
          if (!item || n.out.has(d)) continue;
          if(!this.headless)(n.receivedPorts ??= new Map()).set(back, item);
          n.input.delete(back);
          n.out.set(d, item);
          n.tick = this.time;
        }
        continue;
      }
      if(n.id==='pipeline'){
        const problem=processorProblem(n,this.mission.d);
        if(problem){n.err=problem;continue;}
        const queue=n.queue??=[];
        // A completed item waiting for transport still occupies a machining
        // slot. Release at most one result per tick, never overtake a job.
        const release=()=>{
          if(!n.out.size&&queue[0]?.ready<=this.time){
            const {v}=queue.shift()!;n.out.set(n.dir,v);n.last=v;
          }
        };
        release();
        const ports=n.inlets,l=n.arityCount!;
        if(ports.length>l){n.err='Too many inputs';continue;}
        const siteCycle=this.freight?.spec.cycle;
        if(ports.length===l&&ports.every(d=>n.input.has(d))&&queue.length+n.out.size<2&&(!siteCycle||n.tick===undefined||this.time-n.tick>=siteCycle)){
          const args=ports.map(d=>n.input.get(d)!);
          if(!this.headless)n.receivedPorts=new Map(n.input);
          const calculation:CalculationReading|undefined=this.headless?undefined:(n.calculation={inputs:n.receivedPorts!});
          n.input.clear();n.tick=this.time;n.err=undefined;
          try{
            let v=calculatePipeline(n,args[0],args[1]);
            if(batch)v=batch.trace(v,args);
            if(this.freight?.spec.revision)v=this.freight.trace(v,args);
            queue.push({v,ready:this.time+processingTicks(n,this.mission,args)-1});
            if(calculation)calculation.result=v;
          }catch(e){n.err=(e as Error).message;if(calculation)calculation.error=n.err;batch?.recordFault(n,args,n.err,this.time);}
          release();
        }
        continue;
      }
      if (n.id === 'buffer' || n.id === 'delay') {
        const ports=n.inlets;
        if(ports.length>1){n.err='Too many inputs';continue;}
        const queue=n.queue??=[];
        // Release before enqueueing: ordinary Buffer adds one pipeline tick;
        // Delay adds exactly the configured number on top of a belt.
        if(!n.out.size&&queue.length&&queue[0].ready<=this.time){
          const {v}=queue.shift()!;n.out.set(n.dir,v);n.last=v;n.tick=this.time;
        }
        const item=n.input.get(ports[0]);
        const lag=n.id==='delay'?delays[n.mode??0]??1:0;
        const capacity=n.id==='delay'?lag+1:capacities[n.mode??0]??4;
        if(item&&queue.length<capacity){
          if(!this.headless)n.receivedPorts=new Map([[ports[0],item]]);
          n.input.delete(ports[0]);
          // With zero extra delay an empty buffer passes like a normal belt.
          if(!lag&&!queue.length&&!n.out.size){n.out.set(n.dir,item);n.last=item;n.tick=this.time;}
          else queue.push({v:item,ready:this.time+lag});
        }
        continue;
      }
      if(n.id==='tunnelIn'||n.id==='tunnelOut'){
        if(!this.tunnelPartner(n)){n.err='No aligned tunnel partner within 12 tiles';continue;}
      }
      if (n.out.size || n.readyAt!==undefined&&this.time<=n.readyAt) continue;
      // Preserve the single-input transport semantics without building argument
      // arrays and maps on every belt transfer.
      if(n.id==='belt'||n.id==='tunnelIn'||n.id==='tunnelOut'){
        const ports=n.inlets;
        if(ports.length>1){n.err='Too many inputs';continue;}
        const item=n.input.get(ports[0]);
        if(!item)continue;
        if(!this.headless){const received=n.receivedPorts??=new Map();
        received.clear();for(const [d,v] of n.input)received.set(d,v);}
        n.input.clear();n.err=undefined;n.tick=this.time;n.last=item;n.out.set(n.dir,item);
        continue;
      }
      if(n.id==='merger'||n.id==='priorityMerger'){
        const ports=n.priorityPorts??n.inlets;
        for(let i=0;i<ports.length;i++){
          const j=((n.id==='priorityMerger'?0:n.turn??0)+i)%ports.length,d=ports[j],v=n.input.get(d);
          if(!v)continue;
          n.input.delete(d);if(!this.headless)n.receivedPorts=new Map([[d,v]]);
          n.out.set(n.dir,v);n.last=v;n.tick=this.time;n.turn=(j+1)%ports.length;
          break;
        }
        continue;
      }
      if (n.id === 'register' && !n.last) {
        n.last = source(n.res || '1');
        n.out.set(n.dir, n.last);
        n.tick = this.time;
        continue;
      }
      if(n.id==='distributor'||n.id==='overflow'){
        const rear=(n.dir+2)%4,item=n.input.get(rear);
        if(!item)continue;
        const connected=n.activeExits!;
        if(!connected.length){n.err='Connect an outlet';continue;}
        n.err=undefined;
        // A strict distributor waits for its selected outlet. Overflow
        // selects when the transfer phase sees actual backpressure.
        const side=n.id==='distributor'?connected[(n.turn??0)%connected.length]:n.dir;
        n.out.set(side,item);n.last=item;n.tick=this.time;
        if(!this.headless)n.receivedPorts=new Map([[rear,item]]);n.input.delete(rear);
        if(n.id==='distributor')n.turn=((n.turn??0)+1)%connected.length;
        continue;
      }
      if(n.id==='multiplexer'){
        const [a,b,c]=[(n.dir+3)%4,(n.dir+2)%4,(n.dir+1)%4];
        if(!n.inlets.includes(c)){n.err='Connect condition C';continue;}
        const command=n.input.get(c);if(!command)continue;
        if(this.freight?.spec.cycle&&n.tick!==undefined&&this.time-n.tick<this.freight.spec.cycle)continue;
        let selected:number;
        try{selected=flag(command)?a:b;}
        catch(e){n.input.delete(c);n.err=(e as Error).message;
          if(!this.headless){n.receivedPorts=new Map([[c,command]]);n.calculation={inputs:n.receivedPorts,error:n.err};}
          n.tick=this.time;batch?.recordFault(n,[command],n.err,this.time);continue;}
        if(!n.inlets.includes(selected)){n.err='Connect selected input '+(selected===a?'A':'B');continue;}
        n.err=undefined;
        const item=n.input.get(selected);if(!item)continue;
        // A command and exactly one data item form an atomic transaction.
        // Leave the inactive port (and its entire upstream FIFO) untouched.
        if(!this.headless)n.receivedPorts=new Map([[selected,item],[c,command]]);
        n.input.delete(selected);n.input.delete(c);
        // Control contributes row provenance; freight retains the original
        // selected shipment's identity, because the command is not cargo.
        const v=batch?batch.trace(item,[item,command]):item;
        n.out.set(n.dir,v);n.last=v;n.tick=this.time;
        if(!this.headless)n.calculation={inputs:n.receivedPorts!,result:v};
        continue;
      }
      const ports = n.inlets,
        l = n.arityCount!;
      if (l && ports.length > l) {
        n.err = 'Too many inputs';
        continue;
      }
      if(n.id==='dual'&&n.activeExits!.length!==2){n.err='Connect both result outlets';continue;}
      if(n.id==='dual'||n.id==='constant'){const error=processorProblem(n,this.mission.d);if(error){n.err=error;continue;}}
      if (l && (ports.length < l || ports.some((d) => !n.input.has(d)))) continue;
      if(n.id==='hub'&&this.freight&&!pulse(this.freight.spec.customers[n.lane??0].pattern,this.time))continue;
      if(n.id==='hub'&&this.mission.depotService&&!pulse(this.mission.depotService[n.lane??0],this.time))continue;
      if (!l && !(this.freight&&n.id==='feed'?pulse(this.freight.spec.sources[n.lane!].pattern,this.time):sourceTick)) continue;
      // This site's power/thermal constraint applies equally to every processor.
      if(this.freight?.spec.cycle&&n.tick!==undefined&&!['hub','feed','src','split','filter','switch','register'].includes(n.id)&&this.time-n.tick<this.freight.spec.cycle)continue;
      const args = ports.map((d) => n.input.get(d)!);
      if(this.mission.processing){const duration=processingTicks(n,this.mission,args);n.readyAt=duration>1?this.time+duration-1:undefined;}
      if (!this.headless&&ports.length) n.receivedPorts = new Map(n.input);
      const calculation:CalculationReading|undefined=!this.headless&&ports.length&&n.id!=='hub'?(n.calculation={inputs:n.receivedPorts!}):undefined;
      n.input.clear();
      n.err = undefined;
      n.tick = this.time;
      const [a, b, condition] = args;
      try {
        if (n.id === 'hub') {
          n.last = a;
          n.received = args;
          const lane = n.lane ?? 0,
            order = this.mission.lanes?.[lane] ?? this.mission;
          if (batch) {
            const ok = batch.receive(lane, a);
            if (!ok) n.err = batch.failure!.reason;
            this.deliver(ok, args, lane);
            if (!ok) return;
            continue;
          }
          if(this.freight){
            const ok=this.freight.receive(lane,a,this.time);
            if(!ok)n.err=this.freight.lastIssue;
            this.deliver(ok,args,lane);continue;
          }
          const index = n.sent ?? 0;
          if (order.stream && index >= order.stream.length) continue;
          const ok = order.stream ? eq(a, order.stream[index]) : order.cycle ? eq(a, order.cycle[index % order.cycle.length]) : order.test(a, b);
          if (!ok) n.err = order.stream || order.cycle ? 'Wrong term. Edit or restart the line.' : 'Rejected';
          if (order.stream && !ok) n.sent = order.stream.length;
          else if (ok) n.sent = index + 1;
          this.deliver(ok, args, lane);
          continue;
        }
        if(n.id==='dual'){
          // Compute both before committing either result. A failed operation
          // cannot leave half a pair heading toward a depot.
          const pair=calculateDual(n,a,b).map(v=>batch?batch.trace(v,args):this.freight?.spec.revision?this.freight.trace(v,args):v);
          n.last=pair[0];n.lastOutputs=new Map([[n.dir,pair[0]],[(n.dir+1)%4,pair[1]]]);
          for(const [d,v] of n.lastOutputs)n.out.set(d,v);
          if(calculation){calculation.result=pair[0];calculation.outputs=n.lastOutputs;}
          continue;
        }
        let v = a;
        if (n.id === 'feed') {
          const row = n.sent ?? 0;
          if(this.freight)v=this.freight.emit(n.lane!,this.time);
          else {if (!batch || row >= batch.rows.length) continue;v = batch.emit(n.lane!, row);}
          n.sent = row + 1;
        } else if (n.id === 'src') v = batch?source(n.res!):(n.rawValue??=source(n.res!));
        else if (n.id === 'lag') {
          v = n.previous ?? num(0);
          n.previous = a;
        } else if (n.id === 'delta') {
          const prev = n.previous;
          n.previous = a;
          if (!prev) {if(calculation)calculation.note='First input stored';continue;}
          v = op('sub', a, prev);
        } else if (n.id === 'rec') {
          const seq = (n.seq ??= []);
          v = seq.length < 2 ? num(seq.length) : add(mul(a, seq[1]), mul(b, seq[0]));
          seq.push(v);
          if (seq.length > 2) seq.shift();
        } else if (isComparison(n.id)) v = compare(a,b,comparisonMode(n));
        else if(n.id==='selector')v=flag(condition)?a:b;
        else if(n.id==='switch'){
          const side=flag(b)?n.dir:(n.dir+1)%4;
          v=batch?batch.trace(a,args):a;
          n.last=v;n.out.set(side,v);
          if(calculation)calculation.result=v;
          continue;
        }
        else if(n.id==='constant')v=calculateConstant(n,a);
        else if(n.id==='counter')v=counterValue(n.sent=(n.sent??0)+1);
        else if (n.id === 'program') {
          if(!batch&&n.memoA===a&&n.memoValue)v=n.memoValue;
          else {for (const k of n.program || ['sq']) v = op(k, v);
            if(!batch){n.memoA=a;n.memoValue=v;}}
        } else if (n.id === 'filter') {
          if (!accept(a, n.mode || 0)) {if(calculation)calculation.note='Discarded by filter';continue;}
        } else if (n.id === 'sum') v = n.acc = n.acc ? (n.mode ? mul : add)(n.acc, a) : a;
        else if (n.id!=='split'&&n.id!=='register') {
          if(!batch&&n.memoA===a&&n.memoB===b&&n.memoValue)v=n.memoValue;
          else {v=op(n.id,a,b);if(!batch){n.memoA=a;n.memoB=b;n.memoValue=v;}}
        }
        if (batch && args.length && !['belt','split','tunnelIn','tunnelOut'].includes(n.id)) v = batch.trace(v, args);
        if(this.freight?.spec.revision&&args.length&&!['split','filter','register'].includes(n.id))v=this.freight.trace(v,args);
        n.last = v;
        if(calculation)calculation.result=v;
        for (const d of n.activeExits!) n.out.set(d,v);
      } catch (e) {
        n.err = (e as Error).message;
        if(calculation)calculation.error=n.err;
        batch?.recordFault(n,args,n.err,this.time);
      }
    }
    for (const n of this.nodeList)
      for (const [pending, v] of n.out) {
        if(n.readyAt!==undefined&&this.time<n.readyAt)continue;
        const front=n.targets![n.dir];
        const d=n.id==='overflow'?(front&&!front.input.has((n.dir+2)%4)?n.dir:(n.dir+1)%4):pending;
        const t=n.targets![d],back=(d+2)%4;
        if(!t||t.input.has(back))continue;
        t.input.set(back,v);
        n.out.delete(pending);
        if(this.headless){if(n.transferTick!==this.time){n.transferTick=this.time;n.transferCount=0;n.transferMask=0;}n.transferCount!++;n.transferMask!|=1<<d;}
        else this.moves.push({x:n.x,y:n.y,d,v});
      }
  }
}
