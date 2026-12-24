import { notation } from './src/notation';
import assert from 'node:assert/strict';
import { type V, op, source, vec, num, make, eq, add, mul, q, cubic, str, zero, I } from './src/math';
import {
  Factory,
  dx,
  dy,
  type Mission,
  type Cell,
  layout,
  classic,
  levels,
  sandbox,
  exact,
  catalog,
} from './src/game';
const check = (a: V, b: V) => assert.ok(eq(a, b), str(a) + ' ≠ ' + str(b));
check(op('div', num(-10), num(-15)), num(2, 3));
check(op('inv', vec('c', 1, 1)), make('c', q(1, 2), q(-1, 2)));
check(op('sq', op('abs', vec('c', 1, 1))), num(2));
check(op('abs', vec('c', 3, 4)), num(5));
check(op('arg', vec('c', 1, 1)), op('arg', vec('c', 5, 5)));
assert.throws(() => op('arg', num(0)));
assert.throws(() => op('inv', num(0)));
assert.throws(() => op('inv', vec('m', 0, 1, 0, 0)));
assert.throws(() => op('div', num(1), num(0)));
check(op('comp', vec('p', 1, 0, 1), vec('p', 1, 1)), vec('p', 2, 2, 1));
check(op('comp', vec('p', 1, -5, 1), vec('m', 2, 1, 5, 3)), vec('m', 0, 0, 0, 0));
assert(!cubic(vec('p', 1, -3, 3, -1)));
assert(!cubic(vec('p', 1, 1, 0, 1)));
assert(cubic(vec('p', 0, -1, 0, 1)));
check(op('mat', op('row', num(1), num(2)), op('row', num(3), num(4))), vec('m', 1, 2, 3, 4));
for (let a = -12; a <= 12; a++)
  for (let b = -8; b <= 8; b++) {
    if (b) {
      const A = num(a),
        B = num(b),
        h = op('mod', A, B);
      assert(h.v[0][0] >= 0n && h.v[0][0] < Math.abs(b));
      check(add(mul(B, op('quo', A, B)), h), A);
    }
    const M = vec('m', a, b, 2, -1),
      N = vec('m', 3, -1, a, b);
    check(op('trans', mul(M, N)), mul(op('trans', N), op('trans', M)));
    check(op('det', mul(M, N)), mul(op('det', M), op('det', N)));
    if (!zero(op('det', M))) check(mul(M, op('inv', M)), I);
  }
console.log('Exact arithmetic and algebra checks passed.');
type Expr = string | [string, Expr, Expr?];
const e = (id: string, a: Expr, b?: Expr): Expr => [id, a, b];
const s = (a: Expr, b: Expr) => e('add', a, b),
  t = (a: Expr, b: Expr) => e('mul', a, b),
  u = (a: Expr, b: Expr) => e('sub', a, b);
const d = (a: Expr, b: Expr) => e('div', a, b),
  sq = (a: Expr) => e('sq', a),
  cube = (a: Expr) => e('cube', a);
const z = s('2', 'i'),
  p = s('X', '1'),
  A = s('I', 'E12'),
  B = s('I', 'E21');
const examples: Expr[] = [
  s('2', '3'),
  t('2', '3'),
  t('3', '3'),
  s(t('2', '3'), '1'),
  u(t(t('3', '3'), '2'), '1'),
  d('2', '3'),
  e('inv', sq('3')),
  s(e('inv', '2'), e('inv', '3')),
  sq(s('1', d('3', '2'))),
  cube(d('3', '2')),
  z,
  u('3', t('2', 'i')),
  sq(s('1', t('2', 'i'))),
  e('arg', u('i', '1')),
  d(z, e('conj', z)),
  p,
  sq(p),
  e('diff', cube(p)),
  t(t('2', p), s(t('3', 'X'), '2')),
  u(cube('X'), 'X'),
  s('E12', 'E21'),
  A,
  t('2', 'E12'),
  s('E11', 'E12'),
  A,
];
// Wire complete layouts from expression trees, then simulate actual conveyors.
function wire(n: Expr, x: number, y: number, span: number, c: Cell[]) {
  if (typeof n === 'string') {
    c.push({ x, y, id: 'src', res: n, dir: 0 });
    return;
  }
  const [id, a, b] = n;
  c.push({ x, y, id, dir: 0 });
  if (!b) {
    wire(a, x - 1, y, span, c);
    return;
  }
  for (const side of [-1, 1]) {
    wire(side < 0 ? a : b, x - 1, y + side * span, span / 2, c);
    for (let i = 1; i <= span; i++) c.push({ x, y: y + side * i, id: 'belt', dir: side < 0 ? 1 : 3 });
  }
}
function run(c: Cell[], m: Mission, n = 200) {
  let count = 0;
  const f = new Factory(c, m, (ok) => {
    assert(ok, m.name + ' wrong delivery');
    count++;
  });
  assert.equal(f.nodes.size, c.length);
  for (let i = 0; i < n; i++) f.step();
  assert(count >= m.count, m.name + ' insufficient deliveries');
  return f;
}
for (const [i, m] of classic.entries()) {
  const cells: Cell[] = [{ x: 0, y: 0, id: 'hub', dir: 0 }];
  wire(examples[i], -1, 0, 16, cells);
  if (m.paired) {
    wire(B, -1, 40, 8, cells);
    for (let y = 1; y <= 40; y++) cells.push({ x: 0, y, id: 'belt', dir: 3 });
  }
  run(cells, m);
}
console.log('All 25 physical production lines passed.');
const starter = layout(0);
starter.push({ id: 'belt', x: 2, y: 0, dir: 0 });
run(starter, levels[0], 40);
const split: Cell[] = [
  { x: 0, y: 0, id: 'src', dir: 0, res: '3' },
  { x: 1, y: 0, id: 'split', dir: 0 },
  { x: 2, y: 0, id: 'belt', dir: 0 },
  { x: 1, y: -1, id: 'belt', dir: 0 },
  { x: 2, y: -1, id: 'belt', dir: 0 },
  { x: 3, y: -1, id: 'belt', dir: 1 },
  { x: 3, y: 0, id: 'mul', dir: 0 },
  { x: 4, y: 0, id: 'hub', dir: 0 },
];
run(split, levels[2], 40);
// Rotate a complete splitter junction and verify every copy, including both side belts.
for (let dir = 0; dir < 4; dir++) {
  const exits = [dir, (dir + 1) % 4, (dir + 3) % 4];
  const junction = new Factory(
    [
      { x: -dx[dir], y: -dy[dir], id: 'src', dir, res: '2' },
      { x: 0, y: 0, id: 'split', dir },
      ...exits.map((d) => ({ x: dx[d], y: dy[d], id: 'belt', dir: d })),
    ],
    sandbox,
    () => {},
  );
  assert.deepEqual(junction.ports(junction.at(0, 0)!), [(dir + 2) % 4]);
  for (let tick = 0; tick < 10; tick++) junction.step();
  for (const d of exits) check(junction.at(dx[d], dy[d])!.last!, num(2));
}
const bad = split.map((c) => ({ ...c }));
bad[1].dir = 2;
const f = new Factory(bad, sandbox, () => assert.fail('wrong-facing machine must block flow'));
for (let i = 0; i < 60; i++) f.step();
console.log('Starter, splitter and backpressure passed.');

const loop: Cell[] = [
  { id: 'register', x: 0, y: 0, dir: 0, res: '1' },
  { id: 'src', x: 1, y: 1, dir: 3, res: '1' },
  { id: 'add', x: 1, y: 0, dir: 0 },
  { id: 'split', x: 2, y: 0, dir: 0 },
  { id: 'hub', x: 3, y: 0, dir: 0 },
  { id: 'belt', x: 2, y: -1, dir: 2 },
  { id: 'belt', x: 1, y: -1, dir: 2 },
  { id: 'belt', x: 0, y: -1, dir: 1 },
];
let n = 2;
const recurrent = new Factory(loop, sandbox, (_, values) => check(values[0], num(n++)));
for (let i = 0; i < 80; i++) recurrent.step();
assert(n > 10);
const chain: Cell[] = [
  { id: 'src', x: 0, y: 0, dir: 0, res: '2' },
  { id: 'program', x: 1, y: 0, dir: 0, program: ['cube', 'inv', 'sq'] },
  { id: 'hub', x: 2, y: 0, dir: 0 },
];
run(chain, exact('Program test', 1, num(1, 64), '', 2), 40);
console.log('Feedback register and custom programs passed.');

// Order 15. Two sources, an adder, a splitter, Modulus, Divide.
// The original z enters from the left and |z| enters from below.
const diagonal: Cell[] = [
  { id: 'src', x: -1, y: 0, dir: 0, res: '1' },
  { id: 'src', x: 0, y: -1, dir: 1, res: 'i' },
  { id: 'add', x: 0, y: 0, dir: 0 },
  { id: 'split', x: 1, y: 0, dir: 0 },
  { id: 'belt', x: 2, y: 0, dir: 0 },
  { id: 'belt', x: 1, y: 1, dir: 0 },
  { id: 'abs', x: 2, y: 1, dir: 0 },
  { id: 'belt', x: 3, y: 1, dir: 3 },
  { id: 'div', x: 3, y: 0, dir: 0 },
  { id: 'hub', x: 4, y: 0, dir: 0 },
];
const unit = op('div', vec('c', 1, 1), make('sqrt', q(2)));
assert.equal(str(unit), '(1 + i)/√(2)');
check(op('sq', unit), source('i'));
check(op('arg', unit), op('arg', vec('c', 1, 1)));
check(op('re', unit), make('sqrt', q(1, 2)));
check(op('im', unit), op('re', unit));
check(op('sub', unit, unit), num(0));
check(op('inv', unit), op('conj', unit));
check(op('div', unit, unit), num(1));
check(mul(unit, make('sqrt', q(2))), vec('c', 1, 1));
check(op('div', make('sqrt', q(8)), make('sqrt', q(2))), num(2));
check(op('div', vec('c', 2, 2), make('sqrt', q(8))), unit);
check(op('div', num(0), make('sqrt', q(2))), num(0));
assert.throws(() => op('div', unit, num(0)), /zero/);
assert.throws(() => op('div', unit, make('sqrt', q(0))), /zero/);
const order15 = classic[14];
let accepted = 0;
const line = new Factory(diagonal, order15, (ok, [value]) => {
  assert.ok(ok);
  check(value, unit);
  accepted++;
});
assert.deepEqual(line.ports(line.at(3, 0)!), [2, 1]);
for (let t = 0; t < 45 && accepted < order15.count; t++) line.step();
assert.equal(accepted, 6);
console.log('On the circle:', str(line.at(3, 0)!.last!), accepted + '/6 shipments accepted.');
for (let a = -10; a <= 10; a++)
  for (let b = -10; b <= 10; b++) {
    if (!a && !b) continue;
    const v = make('c', q(a, 3), q(b, 5)),
      h = op('abs', v),
      w = op('div', v, h);
    check(op('abs', w), num(1));
    check(op('arg', w), op('arg', v));
    check(mul(w, h), v);
    check(op('div', h, v), op('conj', w));
    check(op('inv', w), op('conj', w));
    check(mul(w, op('conj', w)), num(1));
    check(add(op('re', w), mul(op('im', w), source('i'))), w);
    assert.equal(order15.test(w, num(0)), !!a && !!b);
  }
assert(!order15.test(vec('c', 1, 1), num(0)));
assert(!order15.test(op('div', vec('c', 1, 1), make('sqrt', q(3))), num(0)));
console.log('440 normalizations and axis checks passed.');

const sampleMatrix = make('m', q(-2, 6), q(2), q(0), q(7, 5));
const markup = notation(sampleMatrix, true);
assert.match(markup, /Enlarge Matrix. Row one, -1\/3, 2. Row two, 0, 7\/5/);
assert.equal(markup.match(/class="coefficient"/g)?.length, 4);
assert.equal(markup.match(/class="ratio"/g)?.length, 2);
assert.equal(markup.match(/<svg /g)?.length, 2);
assert(!notation(I).includes('<button'));
assert.equal(notation(op('row', num(1), num(2))).match(/class="coefficient"/g)?.length, 2);
assert.equal(notation(num(3, 5)), str(num(3, 5)));
assert.equal(notation(vec('c', 1, 2)), str(vec('c', 1, 2)));
console.log('Matrix and row rendering passed.');

import { grade, progressOf, orderKey, legacyIndex } from './src/contracts';
import { resources } from './src/game';
assert.equal(levels.length, 296);
assert.equal(new Set(levels.map((_, i) => orderKey(i))).size, 296);
for (let d = 0; d < 7; d++) {
  const scores = Array(224).fill(undefined);
  scores.fill(3, d * 32, d * 32 + 7);
  if (d < 6) assert.equal(progressOf(scores).open[d + 1], false);
  scores[d * 32 + 23] = 7;
  assert(!progressOf(scores).allowed(d * 32 + 8));
  scores[d * 32 + 7] = 3;
  const unlocked = progressOf(scores);
  if (d < 6) assert(unlocked.open[d + 1]);
  assert(unlocked.allowed(d * 32 + 8) && unlocked.allowed(d * 32 + 24) && !unlocked.allowed(d * 32 + 25));
  scores[d * 32 + 24] = 4;
  assert(progressOf(scores).allowed(d * 32 + 25));
  assert.equal(progressOf(scores).cadence, 2);
}
assert.equal(progressOf(Array(24).fill(3)).cadence, 1);
assert.deepEqual(
  [undefined, 11, 10, 8].map((n) => grade(n, 8)),
  [0, 1, 2, 3],
);
assert.equal(legacyIndex(128), 20);
type Tree = { id: string; leaves: number; children: Tree[] };
function assemble(m: Mission, x: number, y: number, cells: Cell[]) {
  const stack: Tree[] = [];
  for (const k of m.recipe!.split(' ')) {
    const id = k === 'prod' ? 'sum' : k;
    const arity = resources(m.d).includes(k) ? 0 : catalog[id][2];
    if (arity) assert.ok(catalog[id][3] <= m.d, k);
    const children = stack.splice(stack.length - arity);
    assert.equal(children.length, arity);
    stack.push({ id: k, children, leaves: children.reduce((n, t) => n + t.leaves, 0) || 1 });
  }
  assert.equal(stack.length, 1);
  const tree = stack[0];
  function axis(t: Tree): number {
    return t.children.length === 1
      ? axis(t.children[0])
      : t.children.length === 2
        ? t.children[0].leaves * 2 - 1
        : 0;
  }
  function lay(t: Tree, x: number, top: number) {
    const y = top + axis(t);
    const [a, b] = t.children;
    cells.push({
      x,
      y,
      id: !a ? 'src' : t.id === 'prod' ? 'sum' : t.id,
      res: !a ? t.id : undefined,
      dir: 0,
      mode: t.id === 'prod' ? 1 : 0,
    });
    if (a) lay(a, x - 1, top);
    if (b) {
      lay(b, x - 1, y + 1);
      for (let i = top + axis(a); i < y; i++) cells.push({ x, y: i, id: 'belt', dir: 1 });
      for (let i = y + 1 + axis(b); i > y; i--) cells.push({ x, y: i, id: 'belt', dir: 3 });
    }
  }
  lay(tree, x, y - axis(tree));
}
let tested = 0;
for (const [i, m] of levels.entries()) {
  if (!m.recipe && !m.lanes) continue;
  const lanes = m.lanes ?? [m];
  const hubs = m.lanes ? layout(i) : layout(-1);
  const cells = hubs.slice();
  hubs.forEach((h, j) => assemble(lanes[j], h.x - 1, h.y, cells));
  assert.ok(cells.length < 2500);
  const counts = lanes.map(() => 0);
  const f = new Factory(
    cells,
    m,
    (ok, args, lane) => {
      assert(ok, m.name + ' ' + lanes[lane].name + ' rejected ' + str(args[0]));
      counts[lane]++;
    },
    i % 2 ? 1 : 3,
  );
  assert.equal(cells.length, f.nodes.size, m.name);
  for (let tick = 0; tick < 280 && counts.some((n) => n < m.count); tick++) f.step();
  assert(
    counts.every((n) => n >= m.count),
    m.name + ' failed ' + counts,
  );
  if (i % 32 === 31)
    console.log(
      m.name,
      cells.filter((c) => c.id !== 'hub' && c.id !== 'belt').length,
      'machines,',
      f.nodes.size,
      'tiles',
    );
  tested++;
}
assert.equal(tested, 199);
console.log('All 199 additional orders passed, including all 56 industrial batches.');

import { Batch, inputOrders, isFixed } from './src/inputs';
import { baseOrders } from './src/game';
import { reference } from './src/contracts';
const E = op('exp', source('X'));
check(mul(E, op('inv', E)), num(1));
check(op('diff', mul(E, source('X'))), mul(E, add(num(1), source('X'))));
check(op('comp', E, vec('p', 0, -2)), op('inv', op('sq', E)));
for (let k = -4; k <= 4; k++)
  for (let j = 0; j <= 5; j++) {
    const power = vec('p', ...Array(j).fill(0), 1);
    const f = mul(power, op('exp', vec('p', 0, k)));
    const F = op('integrate', f);
    check(op('diff', F), f);
    check(op('origin', F), num(0));
  }
for (const m of levels.slice(192, 216)) {
  const f = reference(m.recipe!)[0];
  assert(m.test(f, num(0)));
  assert(!m.test(add(f, num(1)), num(0)));
}
assert.throws(() => op('exp', vec('p', 0, 0, 1)));
assert.throws(() => op('comp', E, vec('p', 1, 1)));
assert.throws(() => op('inv', add(E, num(1))));
assert(!progressOf([]).allowed(1));
assert(!progressOf([]).allowed(24));
assert(progressOf([]).allowed(224));
console.log('Function identities, ODEs, initial conditions, order gates and limits passed.');

function labLayout(index: number) {
  const cells = layout(baseOrders.length + index - 1);
  const put = (x: number, y: number, id: string, dir = 0, flip = false) =>
    cells.push({ x, y, id, dir, flip });
  const raw = (x: number, y: number, res: number, dir = 0) =>
    cells.push({ x, y, id: 'src', dir, res: String(res) });
  const h = (a: number, b: number, y: number) => {
    for (let x = a; x <= b; x++) put(x, y, 'belt');
  };
  const v = (x: number, a: number, b: number) => {
    const s = a <= b ? 1 : -1;
    for (let y = a; s * (y - b) <= 0; y += s) put(x, y, 'belt', s > 0 ? 1 : 3);
  };
  // Each constant is assembled from legal sources.
  const ten = (x: number, y: number) => {
    raw(x - 3, y, 3);
    raw(x - 2, y + 1, 3, 3);
    put(x - 2, y, 'mul');
    raw(x - 1, y + 1, 1, 3);
    put(x - 1, y, 'add');
    put(x, y, 'belt', 3);
  };
  if (index <= 3) {
    h(-4, -1, 0);
    put(0, 0, index === 3 ? 'quo' : 'mod');
    h(1, 4, 0);
    if (index === 1) ten(0, 1);
    else raw(0, 1, index === 2 ? 2 : 3, 3);
  } else if (index === 4) {
    h(-4, -1, 0);
    put(0, 0, 'quo');
    h(1, 2, 0);
    put(3, 0, 'mod');
    put(4, 0, 'belt');
    ten(-1, 2);
    cells.at(-1)!.dir = 0;
    put(0, 2, 'split');
    put(0, 1, 'belt', 3);
    h(1, 2, 2);
    v(3, 2, 1);
  } else if (index <= 8) {
    h(-4, -1, -2);
    h(-4, -1, 2);
    v(0, -2, -1);
    v(0, 2, 1);
    if (index === 8) {
      Object.assign(cells.find((c) => c.x === -2 && c.y === -2)!, { id: 'sub' });
      raw(-2, -1, 1, 3);
    }
    put(0, 0, index === 5 ? 'add' : index === 6 ? 'sub' : index === 7 ? 'mod' : 'quo');
    if (index === 6) {
      put(1, 0, 'split');
      put(1, 1, 'belt');
      put(2, 1, 'belt', 3);
      put(2, 0, 'mul');
      h(3, 4, 0);
    } else if (index === 8) {
      put(1, 0, 'add');
      raw(1, 1, 1, 3);
      h(2, 4, 0);
    } else h(1, 4, 0);
  } else if (index === 9 || index === 10) {
    const bit = index === 9;
    put(-4, 0, 'split');
    for (const s of [-1, 1]) {
      const y = s * 2;
      put(-4, s, 'belt', s > 0 ? 1 : 3);
      h(-4, 0, y);
      put(1, y, 'mod', 0, bit ? s < 0 : s > 0);
      h(2, 4, y);
      if (bit) raw(1, y + s, 2, s < 0 ? 1 : 3);
    }
    const first = cells.find((c) => c.x === -2 && c.y === (bit ? 2 : -2))!;
    first.id = 'quo';
    if (bit) raw(-2, 3, 2, 3);
    else {
      raw(4, 0, 3, 2);
      raw(3, 1, 3, 3);
      put(3, 0, 'mul', 2);
      raw(2, 1, 1, 3);
      put(2, 0, 'add', 2);
      put(1, 0, 'split', 2);
      put(1, -1, 'belt', 3);
      put(1, 1, 'belt', 1);
      put(0, 0, 'belt', 2);
      put(-1, 0, 'belt', 2);
      v(-2, 0, -1);
    }
  } else if (index === 11 || index === 12) {
    // Two parallel operations. Send Y around the outside to the northern input.
    if (index === 12) {
      h(-4, -3, -2);
      h(-4, -3, 2);
    } else {
      put(-4, 0, 'belt', 3);
      put(-4, -1, 'belt', 3);
      h(-4, -3, -2);
      ten(-4, 2);
      cells.at(-1)!.dir = 0;
      put(-3, 2, 'mul');
      put(-3, 3, 'mul', 3);
      raw(-4, 3, 2);
      raw(-3, 4, 3, 3);
    }
    put(-2, -2, 'split');
    put(-2, 2, 'split');
    h(-1, 1, -2);
    h(-1, 1, 2);
    put(-2, -1, 'belt', 1);
    h(-2, 1, 0);
    v(2, 0, 1);
    put(2, -2, 'quo', 0, true);
    put(2, 2, 'mod');
    h(3, 4, 2);
    h(3, 4, -2);
    put(-2, 3, 'belt', 1);
    h(-2, 7, 4);
    v(8, 4, -4);
    for (let x = 8; x >= 3; x--) put(x, -5, 'belt', 2);
    v(2, -5, -3);
  } else {
    h(-4, 7, -2);
    h(-4, 7, 2);
    put(8, 2, 'split');
    v(8, 1, -1);
    put(8, -2, 'mod');
    for (let stage = 0; stage < 3; stage++) {
      const x = 15 + stage * 8,
        s = stage % 2 ? 1 : -1,
        last = stage === 2;
      const start = stage === 0 ? 9 : x - 5;
      h(start, x - 1, -2 * s);
      h(start, x - 3, 2 * s);
      put(x, -2 * s, last ? 'belt' : 'split', last ? (s > 0 ? 1 : 3) : 0);
      put(x, -s, 'belt', s > 0 ? 1 : 3);
      put(x - 2, 2 * s, 'split');
      put(x - 2, s, 'belt', s > 0 ? 3 : 1);
      raw(x - 4, 0, 1);
      raw(x - 3, -s, 1, s > 0 ? 1 : 3);
      put(x - 3, 0, 'sub');
      put(x - 2, 0, 'test');
      put(x - 1, 0, 'belt');
      put(x, 0, 'mul');
      put(x + 1, 0, 'belt', s > 0 ? 1 : 3);
      put(x + 1, s, 'belt', s > 0 ? 1 : 3);
      h(x - 1, x, 2 * s);
      put(x + 1, 2 * s, 'add');
      if (!last) {
        put(x + 2, 2 * s, 'split');
        v(x + 2, s, -s);
        put(x + 1, -2 * s, 'belt');
        put(x + 2, -2 * s, 'mod', 0, s < 0);
      } else {
        v(x + 2, -2, -5);
        for (let i = x + 2; i > -7; i--) put(i, -6, 'belt', 2);
        v(-7, -6, -1);
        h(-7, 4, 0);
      }
    }
  }
  return cells;
}
for (let index = 1; index <= 13; index++) {
  const cells = labLayout(index),
    m = inputOrders[index - 1];
  const cost = cells.filter((c) => !isFixed(c) && c.id !== 'belt').length;
  assert(cost <= m.par, m.name + ' costs ' + cost);
  for (const seed of [1, 24, 1976]) {
    const f = new Factory(cells, m, () => {}, (seed % 3) + 1, seed);
    assert.equal(cells.length, f.nodes.size, m.name + ' overlap');
    for (let j = 0; j < 320 && !f.batch!.complete && !f.batch!.failure; j++) f.step();
    assert(
      f.batch!.complete,
      m.name +
        ' ' +
        JSON.stringify(f.batch!.failure) +
        ' ' +
        JSON.stringify([...f.nodes.values()].filter((n) => n.err).map((n) => [n.id, n.err, n.x, n.y])),
    );
  }
  console.log(m.name, cost);
}
// Sweep all 78 admissible pairs through the same belts, including zero remainders.
const gcdLine = labLayout(13),
  gcdMission = inputOrders[12];
const allPairs: number[][] = [];
for (let x = 1; x <= 12; x++) for (let y = 1; y <= x; y++) allPairs.push([x, y]);
for (let offset = 0; offset < allPairs.length; offset += 10) {
  const plant = new Factory(gcdLine, gcdMission, () => {}, 1);
  plant.batch!.rows.forEach((row, i) => {
    const [x, y] = allPairs[(offset + i) % allPairs.length];
    row.input = [x, y];
    let d = y;
    while (x % d || y % d) d--;
    row.expected = [d];
  });
  for (let t = 0; t < 260 && !plant.batch!.complete; t++) plant.step();
  assert(plant.batch!.complete, 'GCD failure ' + offset);
}
const mk = (id = 0, seed = 1) => new Batch(inputOrders[id].task!, seed);
assert.deepEqual(mk().rows, mk().rows);
assert.notDeepEqual(mk().rows, mk(0, 42).rows);
assert.deepEqual(mk(1).rows, mk(1, 42).rows);
const fake = mk();
assert(!fake.receive(0, num(fake.rows[0].expected[0])));
const skipped = mk();
assert(!skipped.receive(0, skipped.trace(num(skipped.rows[0].expected[0]), [skipped.emit(0, 1)])));
const mixed = mk(4);
assert(!mixed.receive(0, mixed.trace(num(mixed.rows[0].expected[0]), [mixed.emit(0, 0), mixed.emit(1, 1)])));
const wrong = layout(224);
for (let x = -4; x < 5; x++) wrong.push({ id: 'belt', dir: 0, x, y: 0 });
const rejected = new Factory(wrong, inputOrders[0], () => {});
for (let i = 0; i < 60; i++) rejected.step();
assert.equal(rejected.batch!.failure?.row, 0);
assert(!rejected.batch!.complete);
console.log('All 78 GCD pairs, replay, crossed rows, constant bypass and stop on error passed.');

import { balance, buy, earnings, hintsFor, dailyWins } from './src/hints';
import { daily } from './src/game';
const freshCredits = earnings(progressOf([]), 0, 0);
assert.equal(freshCredits.total, 5);
const oldRecords = Array(237).fill(undefined);
oldRecords.fill(3, 0, 5);
assert.equal(earnings(progressOf(oldRecords), 9, 0).total, 6);
assert.equal(earnings(progressOf(oldRecords), 10, 0).total, 7);
assert.equal(earnings(progressOf(oldRecords, 1), 10, 0).total, 9);
oldRecords.fill(3, 0, 8);
assert.equal(earnings(progressOf(oldRecords), 24, 2).total, 12);
oldRecords.fill(3, 0, 32);
assert.equal(earnings(progressOf(oldRecords), 96, 0).total, 27);
oldRecords.fill(3, 0, 237);
assert.equal(earnings(progressOf(oldRecords), 711, 0).total, 170);
const days = {
  'mf:1:day2026-11-30': '{"done":true}',
  'mf:1:day2026-12-01': '{"best":11,"done":false}',
  'mf:1:day2026-12-02': '{}',
  'mf:2:day2026-12-01': '{"done":true}',
  'mf:1:day2026-12-03': '?',
  'mf:1:build2': '{"best":3}',
};
const storageFixture = { ...days, getItem: (k: string) => days[k as keyof typeof days] };
assert.deepEqual(
  [...dailyWins(storageFixture as unknown as Storage, 'mf:1:')],
  ['day2026-11-30', 'day2026-12-01'],
);
const firstPurchase = buy(5, {}, 'contract224', 2)!;
assert.equal(balance(5, firstPurchase), 3);
assert.equal(buy(5, firstPurchase, 'contract224', 2), undefined);
const both = buy(5, firstPurchase, 'contract224', 1)!;
assert.equal(both.contract224, 3);
assert.equal(balance(5, both), 2);
const empty = buy(5, both, 'day2026-12-24', 2)!;
assert.equal(balance(5, empty), 0);
assert(!buy(5, empty, 'map0', 1));
assert(!buy(5, {}, 'map-1', 1));
assert(!buy(5, {}, 'build2', 1));
assert(buy(6, empty, 'map0', 1));
for (const [i, m] of levels.entries()) {
  assert(buy(5, {}, orderKey(i), 2));
  for (const item of m.lanes ?? [m]) {
    const [basic, advanced] = hintsFor(item);
    assert(basic && advanced && basic !== advanced, m.name);
    assert(!/undefined|NaN/.test(basic + advanced), m.name);
  }
}
for (let j = 1; j <= 31; j++) {
  const [basic, advanced] = hintsFor(daily('2026-12-' + String(j).padStart(2, '0')));
  assert(basic && advanced && basic !== advanced && !/undefined/.test(basic + advanced));
}
console.log('Hint coverage, retroactive grants, daily wins, stage costs, replay and balance checks passed.');

import { runLab } from './lab-tests';
runLab();
import { archive, sections, labIds, probeError, query } from './src/laboratory';
assert.deepEqual(
  sections.map((s) => s.ids.length),
  [4, 12, 12, 12, 8, 12, 4],
);
assert.equal(labIds.length, 64);
assert.equal(new Set([...labIds, ...archive]).size, inputOrders.length);
assert(!labIds.includes(5) && !labIds.includes(6));
assert.equal(inputOrders.filter((m) => m.task?.box).length, 16);
assert.deepEqual(
  layout(24).map((c) => c.y),
  [0, 12],
);
for (let i = 24; i < 32; i++)
  assert.deepEqual(
    layout(i)
      .slice(0, 2)
      .map((c) => c.y),
    [0, 12],
  );
for (const id of labIds) {
  const m = inputOrders[id - 1],
    t = m.task!;
  if (!t.box) continue;
  const b = new Batch(t, 31);
  assert.equal(b.rows.length, m.count);
  if (!t.history) {
    assert.equal(new Set(b.rows.map((row) => String(row.input))).size, t.domain!.length);
    assert.deepEqual(
      new Set(b.rows.map((row) => String(row.input))),
      new Set(t.domain!.map(([x, y]) => (t.pair ? [x, y].join(',') : String(x)))),
    );
  }
  for (const v of t.box) {
    assert(probeError(t, [], v).includes('Already'));
    assert(query(t, v).every(Number.isSafeInteger));
  }
}
const box = inputOrders[63].task!;
assert.deepEqual(query(box, [7, 8]), [4]);
assert(probeError(box, [], [1, 16]));
assert(probeError(box, [], [1, -1]));
assert(probeError(box, [], [NaN, 2]));
assert.equal(probeError(box, [], [1, 1]), '');
assert(probeError(box, [[1, 1]], [1, 1]));
assert(
  probeError(
    box,
    [
      [1, 1],
      [1, 2],
      [1, 3],
      [1, 4],
      [1, 5],
    ],
    [1, 7],
  ),
);
const historyBox = inputOrders[68].task!;
assert.deepEqual(query(historyBox, [4, 7, 2, 8, 3, 6]), [4, 11, 9, 10, 11, 9]);
assert.deepEqual(query(historyBox, [1, 1]), [1, 2]);
assert(probeError(historyBox, [], [1, 2, 3, 4, 5, 6, 7]));
console.log('64 Lab orders, archive IDs, independent probes and full hidden domains passed.');

import { wired } from './lab-tests';
import { firstDay, dayOffset, monthGrid, position, shiftMonth, validDate } from './src/daily';
assert.equal(dayOffset(firstDay), 0);
assert.deepEqual(monthGrid('2028-02-29'), { start: 1, days: 29 });
assert.equal(shiftMonth('2027-01-31', -1), '2026-12-01');
assert(!validDate('2026-02-29'));
assert(validDate('2028-02-29'));
assert(buy(5, {}, 'daily2026-12-24', 1));
assert.equal(
  dailyWins(
    {
      'pday2026-12-24': '',
      'pdaily2026-12-24': '',
      getItem: () => JSON.stringify({ best: 3 }),
    } as unknown as Storage,
    'p',
  ).size,
  1,
);
const targets = new Map<string, number>(),
  ranks = new Set(),
  families = new Set();
for (let i = 0; i < 3840; i++) {
  const date = new Date(Date.UTC(2026, 0, i + 1)).toISOString().slice(0, 10),
    m = daily(date);
  const goal = m.task ? 'Lab ' + m.labSlot : m.stream ? m.stream.map(str).join('|') : m.goal;
  assert(i - (targets.get(goal) ?? -4000) > 366, 'Repeat on ' + date + ' ' + goal);
  targets.set(goal, i);
  ranks.add(m.difficulty);
  families.add(m.name);
  const tips = hintsFor(m);
  assert(tips.every((t) => t && !t.includes('undefined')) && tips[0] !== tips[1], date + ' hints');
  if (m.task && i >= 480) continue; // the other seeds are covered by runLab()
  const cells = m.labSlot ? (m.labSlot === 13 ? labLayout(13) : wired(m.labSlot)) : layout(-1);
  if (!m.task) {
    if (m.paired) {
      for (const sign of [-1, 1]) {
        assemble({ ...m, recipe: sign < 0 ? m.recipe : m.otherRecipe }, 4, sign * 20, cells);
        for (let n = 20; n > 0; n--) cells.push({ id: 'belt', dir: sign < 0 ? 1 : 3, x: 5, y: n * sign });
      }
    } else assemble(m, 4, 0, cells);
  }
  const cost = cells.filter((c) => !isFixed(c) && c.id !== 'belt' && c.id !== 'cross').length;
  assert(cost <= m.par, date + ' par');
  let passed = 0;
  const sim = new Factory(
    cells,
    m,
    (ok, args) => {
      assert(ok, date + ' ' + m.name + ' rejected ' + str(args[0]));
      passed++;
    },
    3,
    dayOffset(date) + 1,
  );
  assert.equal(sim.nodes.size, cells.length);
  for (let t = 0; t < (m.task ? 6000 : 320) && passed < m.count * (m.task?.outputs.length ?? 1); t++)
    sim.step();
  assert(sim.batch ? sim.batch.complete : passed === 10, date + ' ' + m.name + ' stalls ' + passed);
}
assert.equal(targets.size, 3420);
assert.equal(ranks.size, 5);
console.log(
  targets.size +
    ' unique goals, ' +
    families.size +
    ' titles across 3840 daily dates. Verified on wired factories.',
);
