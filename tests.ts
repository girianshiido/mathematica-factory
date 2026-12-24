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
assert.equal(levels.length, 192);
assert.equal(new Set(levels.map((_, i) => orderKey(i))).size, 192);
for (let d = 0; d < 6; d++) {
  const scores = Array(192).fill(undefined);
  scores.fill(3, d * 32, d * 32 + 7);
  if (d < 5) assert.equal(progressOf(scores).open[d + 1], false);
  scores[d * 32 + 23] = 7;
  if (d < 5) assert.ok(progressOf(scores).open[d + 1]);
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
assert.equal(tested, 167);
console.log('All 167 additional orders passed, including all 48 industrial batches.');
