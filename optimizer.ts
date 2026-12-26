// Offline score compiler. Only the resulting budgets ship in the PWA.
// Search is bounded: the best witnessed cost is an upper bound on the minimum.
import assert from 'node:assert/strict';
import { compact } from './compact';
import {
  type Mission,
  type Cell,
  catalog,
  resources,
  Factory,
  layout,
  baseOrders,
  classicDaily,
  daily,
} from './src/game';
import { type V, type Q, source, op, str } from './src/math';
import {legacyDaily} from './src/daily';
import { type Wire, cost, machineCount, wire, node, raw, merge } from './wiring';
import { wired } from './lab-tests';
import {optimizedWitnesses} from './optimization-witnesses';
import {unpack} from './src/plans';
const optimized=(m:Mission)=>m.optimizationKey&&optimizedWitnesses[m.optimizationKey]?unpack(optimizedWitnesses[m.optimizationKey]):undefined;
const mul = (a: Wire, b: Wire) => node('mul', a, b),
  add = (a: Wire, b: Wire) => node('add', a, b),
  sub = (a: Wire, b: Wire) => node('sub', a, b);
const unary = (name: string, x: Wire) => node(name, x);
const one = raw('1'),
  two = raw('2'),
  three = raw('3');
const size = (w: Wire) => cost([w]);
function cheaper(a: Wire, b: Wire) {
  return size(b) < size(a) ? b : a;
}
function fused(w: Wire): Wire {
  const args = w.args.map(fused),
    a = args[0];
  if (args.length === 1 && !['prod', 'sum', 'delta'].includes(w.id)) {
    const program = w.program ?? [w.id];
    if (a.args.length === 1 && !['prod', 'sum', 'delta'].includes(a.id)) {
      const steps = [...(a.program ?? [a.id]), ...program];
      if (steps.length <= 4) return { id: 'program', args: a.args, program: steps };
    }
  }
  return { ...w, args };
}
// Dynamic programming with relaxation. Seed positive integers with source
// combinations. Try sums, products, nearby overshoots, powers and corrections.
function numbers(program: boolean) {
  const N = 16000,
    table: Wire[] = [sub(one, one), one, two, three];
  const weight = Array(N + 1).fill(Infinity);
  weight.splice(0, 4, 3, 1, 1, 1);
  function offer(n: number, w: number, id: string, a: number, b = 0) {
    if (n < 1 || n > N || w >= weight[n]) return;
    weight[n] = w;
    const x = table[a],
      y = table[b];
    table[n] =
      id === 'sq'
        ? program
          ? unary('sq', x)
          : mul(x, x)
        : id === 'cube'
          ? program
            ? unary('cube', x)
            : mul(mul(x, x), x)
          : node(id, x, y);
  }
  for (let pass = 0; pass < 3; pass++)
    for (let i = 1; i <= N; i++) {
      const c = weight[i];
      offer(i * i, c + (program ? 1 : 2), 'sq', i);
      offer(i * i * i, c + (program ? 1 : 3), 'cube', i);
      for (let k = 1; k <= Math.min(i, Math.floor(N / i)); k++) offer(i * k, c + weight[k] + 1, 'mul', i, k);
      for (let k = 1; k <= Math.min(i, 40); k++) {
        offer(i + k, c + weight[k] + 1, 'add', i, k);
        offer(i - k, c + weight[k] + 1, 'sub', i, k);
      }
      if (pass === 1 && i <= 1000)
        for (let k = 2; k < i; k++) {
          offer(i % k, c + weight[k] + 1, 'mod', i, k);
          offer(Math.floor(i / k), c + weight[k] + 1, 'quo', i, k);
        }
    }
  const memo = new Map<number, Wire>();
  function get(n: number): Wire {
    if (memo.has(n)) return memo.get(n)!;
    let best: Wire;
    if (n < 0) {
      best = sub(one, get(1 - n));
      for (let q = 2; q <= 6; q++) best = cheaper(best, sub(get(q), get(q - n)));
      if (n % 2 === 0) best = cheaper(best, mul(get(n / 2), two));
    } else if (n <= N) best = table[n];
    else {
      const split = (k: number) =>
        n % k ? add(mul(get(Math.floor(n / k)), get(k)), get(n % k)) : mul(get(n / k), get(k));
      best = split(2);
      for (let k = 3; k <= 12; k++) best = cheaper(best, split(k));
    }
    memo.set(n, best);
    return best;
  }
  return get;
}
const integer = numbers(false),
  rich = numbers(true);
function fraction(q: Q) {
  const [x, y] = q.map(Number);
  if (y === 1) return rich(x);
  let best = x === 1 ? unary('inv', rich(y)) : node('div', rich(x), rich(y));
  if (x > 1) {
    if (x > y) best = cheaper(best, add(rich(Math.floor(x / y)), fraction([BigInt(x % y), BigInt(y)])));
    else best = cheaper(best, unary('inv', fraction([q[1], q[0]])));
    if (x === y - 1) best = cheaper(best, sub(one, unary('inv', rich(y))));
  }
  return best;
}
function direct(v: V, d: number): Wire | undefined {
  if (v.v.some((q) => q.some((n) => n > 30000n || n < -30000n))) return;
  if (v.k === 'n') return d ? fraction(v.v[0]) : integer(Number(v.v[0][0]));
  if (v.k === 'c') {
    const [a, b] = v.v,
      imag = raw('i'),
      magnitude = b[0] < 0n ? -b[0] : b[0];
    const imaginary = magnitude === b[1] ? imag : mul(fraction([magnitude, b[1]]), imag);
    return b[0] < 0n ? sub(fraction(a), imaginary) : a[0] ? add(fraction(a), imaginary) : imaginary;
  }
  if (v.k === 'm') {
    const [a, b, c, e] = v.v.map(fraction);
    return node('mat', node('row', a, b), node('row', c, e));
  }
}
const classics = [
  '2 3 add',
  '2 3 mul',
  '3 3 mul',
  '2 3 mul 1 add',
  '3 3 mul 2 mul 1 sub',
  '2 3 div',
  '3 sq inv',
  '2 inv 3 inv add',
  '1 3 2 div add sq',
  '3 2 div cube',
  '2 i add',
  '3 2 i mul sub',
  '1 2 i mul add sq',
  'i 1 sub arg',
  '1 i add 1 i add abs div',
  'X 1 add',
  'X 1 add sq',
  'X 1 add cube diff',
  '2 X 1 add mul 2 X 1 add mul X add mul',
  'X cube X sub',
  'E12 E21 add',
  'I E12 add',
  '2 E12 mul',
  'E11 E12 add',
  'I E12 add',
];
const alternatives: Record<string, string[]> = {
  Clockwork: ['3 3 mul 3 3 mul mul 2 add'],
  'Two digits': ['3 3 mul 3 3 mul 2 add mul'],
  'Crate count': ['3 3 mul 3 3 mul 2 sub mul'],
  'Factor hunt': ['2 2 mul 2 mul 2 2 mul 2 mul mul 2 sub'],
  'Ratio squared': ['2 inv 3 inv add sq'],
  'Mirror ratios': ['2 inv 3 inv add cube'],
  'Time reversal': ['1 X sub X exp inv mul'],
  'Back to zero': ['2 sq'],
  'Double speed': ['X exp sq'],
  'Over the diagonal': ['1 i add inv'],
  Reflection: ['3 i sub'],
  'Close to unity': ['1 2 cube cube inv sub'],
};
type Term = { w: Wire; v?: V };
function parse(recipe: string, d: number, simplify: boolean) {
  const stack: Term[] = [];
  for (const id of recipe.split(' ')) {
    if (resources(d).includes(id)) {
      stack.push({ w: raw(id), v: source(id) });
      continue;
    }
    const arity = catalog[id === 'prod' ? 'sum' : id][2],
      children = stack.splice(-arity);
    assert.equal(arity, children.length);
    const [a, b] = children;
    let w = node(id, ...children.map((t) => t.w)),
      v: V | undefined;
    if (!['rec', 'delta', 'prod', 'sum'].includes(id) && children.every((x) => x.v)) {
      v = op(id, a.v!, b?.v);
      if (simplify) {
        const alt = direct(v, d);
        if (alt) w = cheaper(w, alt);
        for (const child of children)
          if (child.v!.k === v.k && str(child.v!) === str(v)) w = cheaper(w, child.w);
        if (d && id === 'mul' && a.v!.k === b.v!.k && str(a.v!) === str(b.v!))
          w = cheaper(w, unary('sq', a.w));
      }
    }
    stack.push({ v, w });
  }
  assert.equal(stack.length, 1);
  return stack[0].w;
}
// For matrix shears, powers of I+E give large coefficients cheaply.
// A transpose can supply the opposite shear from the very same stream.
function shear(n: number, upper: boolean) {
  const unit = raw(upper ? 'E12' : 'E21'),
    I = raw('I');
  let best = add(I, mul(unit, rich(n)));
  if (n === 1) return add(I, unit);
  if (n < 0) return cheaper(sub(I, mul(unit, rich(-n))), unary('inv', shear(-n, upper)));
  if (n % 2 === 0) best = cheaper(best, unary('sq', shear(n / 2, upper)));
  if (n % 3 === 0) best = cheaper(best, unary('cube', shear(n / 3, upper)));
  return best;
}
function classicWires(m: Mission) {
  const v = m.target!;
  if (m.d <= 2) return [direct(v, m.d)!];
  const a = Number(v.v[1][0]),
    b = Number(v.v[2][0]);
  if (m.d === 3) return [mul(add(raw('X'), rich(a - 5)), add(raw('X'), rich(5)))];
  return [mul(shear(a, true), shear(b, false))];
}
function closure(outputs: Wire[]) {
  const variants = [outputs, outputs.map(fused)];
  return variants.flatMap((a) => [merge(a, false), merge(a)]);
}
function options(m: Mission): Wire[][] {
  let trees: Wire[][] = [];
  if (m.name === 'Daily challenge') trees.push(classicWires(m));
  else {
    const i = baseOrders.indexOf(m);
    const recipe = m.recipe ?? classics[Math.floor(i / 32) * 5 + (i % 32)];
    const other = m.otherRecipe ?? (m.paired ? 'I E21 add' : undefined);
    for (const p of [recipe, ...(m.difficulty ? [] : (alternatives[m.name] ?? []))])
      for (const simple of [false, true]) {
        const pair = other ? [parse(other, m.d, simple)] : [];
        trees.push([parse(p, m.d, simple), ...pair]);
      }
  }
  if (m.target) {
    const short = direct(m.target, m.d);
    if (short) trees.push([short]);
    if (m.target.k === 'm') {
      const [a, b, c, e] = m.target.v;
      if (e[0] === e[1] && c[0] === 0n && a[0] === a[1] && b[1] === 1n && b[0] > 0n)
        trees.push([shear(Number(b[0]), true)]);
      if (e[0] === e[1] && b[0] === 0n && a[0] === a[1] && c[1] === 1n && c[0] !== 0n)
        trees.push([shear(Number(c[0]), false)]);
    }
  }
  return trees.flatMap(closure).sort((a, b) => cost(a) - cost(b));
}
const priced = new WeakMap<Mission, Wire[][]>();
export function plans(m: Mission) {
  if (!priced.has(m)) priced.set(m, options(m));
  return priced.get(m)!;
}
function power(n: number, k: number): Wire {
  if (k === 1) return raw(String(n));
  if (k % 2 === 0) {
    const v = power(n, k / 2);
    return mul(v, v);
  }
  if (k % 3 === 0) {
    const v = power(n, k / 3);
    return mul(mul(v, v), v);
  }
  return mul(power(n, k - 1), raw(String(n)));
}
function foundry(index: number, chain: boolean): Wire {
  const nine = mul(three, three),
    four = mul(two, two),
    five = add(two, three);
  if (index < 6)
    return [
      mul(four, four),
      mul(nine, four),
      mul(three, mul(five, five)),
      add(mul(nine, nine), two),
      mul(nine, add(nine, two)),
      mul(nine, sub(nine, two)),
    ][index];
  const seq = (n: number, k: number, base: number): Wire =>
    !chain || k <= base ? power(n, k) : mul(seq(n, k - 1, base), raw(String(n)));
  const a = seq(3, index, 6),
    b = seq(2, 15 - index, 4);
  return [
    add(a, b),
    sub(a, b),
    sub(mul(a, b), one),
    add(a, mul(b, five)),
    mul(add(a, b), five),
    add(mul(mul(a, b), add(nine, one)), one),
  ][index - 6];
}
const cached = new Map<string, Wire[]>();
function joint(m: Mission, from: number, to: number) {
  const key = [m.d, from, to].join('/');
  if (cached.has(key)) return cached.get(key)!;
  const lanes = m.lanes!.slice(from, to);
  const variants = lanes.map((l, i) => {
    const choices = plans(l).map((p) => p[0]);
    if (m.d === 0) choices.push(foundry(from + i, true), foundry(from + i, false));
    const seen = new Set<string>();
    const hash = (w: Wire): string =>
      w.id + (w.res ?? '') + (w.program ?? []).join() + w.args.map(hash).join(',');
    return choices.filter((w) => {
      const key = hash(w);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  });
  // Coordinate descent from independent solutions and from shared power chains.
  const starts = [0, -1, -2].map((j) => variants.map((a) => a.at(j) ?? a[0]));
  let best = merge(starts[0]);
  for (const current of starts) {
    for (const order of [variants.keys(), Array.from(variants.keys()).reverse()]) {
      for (const i of order) {
        let winning = current[i],
          low = Infinity;
        for (const w of variants[i]) {
          current[i] = w;
          const c = cost(merge(current));
          if (c < low) {
            low = c;
            winning = w;
          }
        }
        current[i] = winning;
      }
    }
    const plan = merge(current);
    if (cost(plan) < cost(best)) best = plan;
  }
  cached.set(key, best);
  return best;
}
function plant(m: Mission, index: number) {
  const hubs = layout(index, true),
    n = hubs.length;
  const full = compact(joint(m, 0, n), hubs);
  if (full) return full;
  // Two independently placed groups can meet the tile limit even when
  // routing every output through a single shared cluster cannot.
  let splitPlan: Cell[] | undefined;
  for (let k = 1; k < n; k++) {
    const left = joint(m, 0, k),
      right = joint(m, k, n);
    if (splitPlan && cost(left) + cost(right) >= machineCount(splitPlan)) continue;
    const a = compact(left, hubs.slice(0, k)),
      b = compact(right, hubs.slice(k));
    if (
      a &&
      b &&
      a.length + b.length <= 2500 &&
      Math.max(...a.map((t) => t.y)) + 1 < Math.min(...b.map((t) => t.y))
    )
      splitPlan = a.concat(b);
  }
  if (splitPlan) return splitPlan;
  // Keep a Pareto frontier by machines and occupied cells for each prefix.
  // Consecutive groups can share equipment while staying under the tile cap.
  const dp: Cell[][][] = Array.from({ length: n + 1 }, () => []);
  dp[0].push([]);
  for (let end = 1; end <= n; end++) {
    const frontier: Cell[][] = [];
    for (let start = end - 1; start >= 0; start--) {
      if (!dp[start].length) continue;
      const shift = hubs[start].y;
      const local = hubs.slice(start, end).map((h) => ({ ...h, y: h.y - shift }));
      const plan = joint(m, start, end);
      const part = wire(plan, local, true, true).map((c) => ({ ...c, y: c.y + shift }));

      if (start && part.some((c) => c.y <= hubs[start - 1].y + 1)) continue;
      for (const prefix of dp[start]) {
        if (prefix.length + part.length > 2500) continue;
        const candidate = prefix.concat(part);
        const count = machineCount(candidate);
        if (frontier.some((f) => f.length <= candidate.length && machineCount(f) <= count)) continue;
        frontier.push(candidate);
      }
    }
    dp[end] = frontier
      .sort((a, b) => machineCount(a) - machineCount(b) || a.length - b.length)
      .filter((p, i, a) => !a.slice(0, i).some((other) => other.length <= p.length));
  }
  assert(dp[n].length, 'No physical plan for ' + m.name);
  return dp[n][0];
}
export function prove(m: Mission, cells: Cell[], seed = 1) {
  const n = m.lanes?.length ?? m.task?.outputs.length ?? 1,
    counts = Array(n).fill(0);
  let todo = n;
  const f = new Factory(
    cells,
    m,
    (ok, vs, i) => {
      if (!ok)
        throw Error(m.name + ' D' + i + ' received ' + vs.map(str) + ' expected ' + (m.lanes?.[i] ?? m).goal);
      if (++counts[i] === m.count) todo--;
    },
    m.lanes ? 1 : 3,
    seed,
  );
  assert(f.nodes.size === cells.length && cells.length <= 2500, m.name);
  for (const c of cells) {
    assert(catalog[c.id][3] <= m.d, c.id);
    if (c.id === 'src') assert(resources(m.d).includes(c.res!), m.name);
    if (c.id === 'program')
      assert(
        c.program!.length <= 4 &&
          c.program!.every(
            (k) =>
              catalog[k][2] === 1 &&
              catalog[k][3] <= m.d &&
              !['lag', 'sum', 'filter', 'register', 'delta', 'hub', 'split', 'belt', 'program'].includes(k),
          ),
      );
  }
  for (let tick = 0; todo && tick < Math.max(500, 2 * cells.length + m.count * 4); tick++) f.step();
  assert(
    !todo,
    m.name +
      ' ' +
      m.goal +
      ' stalled ' +
      counts +
      ' ' +
      [...f.nodes.values()]
        .filter((v) => v.err)
        .slice(0, 3)
        .map((v) => v.id + ' ' + v.err),
  );
  return machineCount(cells);
}
export function solution(m: Mission, index = -1) {
  const improved=optimized(m);if(improved)return improved;
  if (m.lanes) return plant(m, index);
  if (m.task) return wired(index - baseOrders.length + 1);
  const roots = plans(m)[0];
  const cells = wire(roots, layout(-1));
  assert.equal(machineCount(cells), cost(roots));
  return cells;
}
export function benchmarks() {
  const campaign: number[] = [],
    independent: number[] = [],
    lab: number[] = [],
    classic: number[][] = Array.from({ length: 5 }, () => Array(7)),
    days: number[][] = Array.from({ length: 7 }, () => []);
  for (let i = 0; i < baseOrders.length; i++) {
    const m = baseOrders[i],
      cells = solution(m, i);
    const target = prove(m, cells);
    campaign.push(target);
    if (m.lanes) independent.push(m.lanes.reduce((s, l) => s + prove(l, solution(l)), 0));
    if (m.lanes || target > m.par) console.log(m.name, m.par, '->', target, 'tiles', cells.length);
    if (i % 32 === 31) console.log(campaign.slice(-32).join(' '));
  }
  for (let i = 1; i <= 72; i++) {
    const m = levels[223 + i];
    lab.push(prove(m, wired(i)));
  }
  for (let k = 0; k < 3840; k++) {
    const date = new Date(Date.UTC(2026, 0, k + 1)).toISOString().slice(0, 10);
    const old = classicDaily(date),
      a = Number(date.replaceAll('-', '')) % 7;
    if (!classic[old.d][a]) classic[old.d][a] = prove(old, solution(old));
    const m = legacyDaily(date);
    if (m.task) continue;
    const target = prove(m, solution(m));
    days[m.d][Math.floor(k / 8)] = target;
    if (k % 480 === 0) console.log('Daily', k);
  }
  return { campaign, independent, lab, classic, days };
}
import { levels } from './src/game';

// Revised independent contracts: no cache or foundry assumptions shared between
// unrelated objectives. Moveable depots permit a wider reference floor.
export function revisedSolution(m:Mission){
  const improved=optimized(m);if(improved)return improved;
  const lanes=m.lanes??[m];
  const variants=lanes.map(l=>plans(l).map(p=>p[0]));
  const candidates:Wire[][]=[];
  for(const initial of [0,-1,-2]){
    const current=variants.map(v=>v.at(initial)??v[0]);
    for(const order of [variants.keys(),Array.from(variants.keys()).reverse()]){
      for(const i of order){
        let best=current[i],low=Infinity;
        for(const x of variants[i]){current[i]=x;const score=cost(merge(current));if(score<low){best=x;low=score;}}
        current[i]=best;
      }
    }
    candidates.push(merge(current),merge(current,false),current);
  }
  candidates.sort((a,b)=>cost(a)-cost(b));
  const hubs=lanes.map((_,lane):Cell=>({id:'hub',dir:0,x:5,y:lane*9,lane}));
  for(const roots of candidates){
    for(const cells of [compact(roots,hubs),wire(roots,hubs.map((h,i)=>({...h,y:i*48})),true,true)]){
      if(!cells||cells.length>2500)continue;
      try{prove(m,cells);return cells;}catch{}
    }
  }
  // Independent lines remain a valid (but sometimes more expensive) witness.
  const cells:Cell[]=[];
  for(let i=0;i<lanes.length;i++){
    const line=wire(plans(lanes[i])[0],[{...hubs[i],y:0}]);
    const shift=cells.length?Math.max(...cells.map(c=>c.y))+4-Math.min(...line.map(c=>c.y)):0;
    cells.push(...line.map(c=>({...c,y:c.y+shift})));
  }
  prove(m,cells);return cells;
}

// Candidate roots for foundry commissioning. Preserve the witness's natural
// shared expressions as well as independently shortened exact expressions.
export function foundryRoots(m:Mission,large=true){
  const lanes=m.lanes??[m];
  const variants=lanes.map(l=>{
    const candidates=plans(l).map(p=>p[0]),v=l.target;
    if(large&&l.d===0&&v?.k==='n'&&v.v[0][1]===1n&&v.v[0][0]>-1000000000n&&v.v[0][0]<1000000000n)candidates.push(integer(Number(v.v[0][0])));
    return candidates.sort((a,b)=>cost([a])-cost([b]));
  });
  const candidates:Wire[][]=[lanes.map(l=>parse(l.recipe!,l.d,false)),lanes.map(l=>fused(parse(l.recipe!,l.d,false))),variants.map(v=>v[0])];
  for(const initial of [0,-1]){
    const current=variants.map(v=>v.at(initial)??v[0]);
    for(const order of [variants.keys(),Array.from(variants.keys()).reverse()]){
      for(const i of order){
        let best=current[i],low=Infinity;
        for(const x of variants[i]){current[i]=x;const score=cost(merge(current));if(score<low){best=x;low=score;}}
        current[i]=best;
      }
    }
    candidates.push(current);
  }
  return candidates;
}
