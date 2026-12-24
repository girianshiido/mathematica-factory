import assert from 'node:assert/strict';
import { type Cell, Factory, layout, baseOrders, catalog } from './src/game';
import { Batch, inputOrders, isFixed } from './src/inputs';

// Reference circuits use the same integer machines, constants and fixed stations as a player.
// A shared expression needs real splitters. No free copies or arithmetic on belts.
type Wire = { id: string; args: Wire[]; res?: string };
function circuit(index: number) {
  const node = (id: string, ...args: Wire[]): Wire => ({ id, args });
  const x = node('X'),
    y = node('Y');
  function c(n: number): Wire {
    if (n === 0) return sub(c(1), c(1));
    if (n <= 3) return { id: 'src', args: [], res: String(n) };
    if (n === 10) return add(c(9), c(1));
    if (n === 13) return add(c(12), c(1));
    if (n === 7) return add(c(6), c(1));
    if (n === 5) return add(c(3), c(2));
    if (n === 25) return sq(c(5));
    if (n === 100) return sq(c(10));
    if (n === 99) return sub(c(100), c(1));
    if (n % 3 === 0) return mul(c(3), c(n / 3));
    if (n % 2 === 0) {
      const r = Math.sqrt(n);
      return Number.isInteger(r) ? sq(c(r)) : mul(c(2), c(n / 2));
    }
    throw Error('Unsupported source ' + n);
  }
  const add = (a: Wire, b: Wire) => node('add', a, b),
    sub = (a: Wire, b: Wire) => node('sub', a, b),
    mul = (a: Wire, b: Wire) => node('mul', a, b),
    sq = (a: Wire) => mul(a, a),
    quo = (a: Wire, b: Wire) => node('quo', a, b),
    mod = (a: Wire, b: Wire) => node('mod', a, b),
    eq = (a: Wire, b: Wire) => node('test', a, b),
    sum = (a: Wire) => node('sum', a),
    lag = (v: Wire) => node('lag', v),
    count = () => sum(c(1));
  switch (index) {
    case 14: {
      let a = y,
        b = mod(x, y);
      for (let i = 0; i < 3; i++) {
        const d = add(b, mul(a, eq(b, c(0))));
        [a, b] = [d, mod(a, d)];
      }
      return [quo(x, a), quo(y, a)];
    }
    case 15:
      return [add(y, mul(c(9), mod(mul(c(4), sub(x, y)), c(7))))];
    case 16:
      return [sub(c(1), eq([2, 3, 5, 7].map((n) => mod(x, c(n))).reduce(mul), c(0)))];
    case 17: {
      const diff = sub(x, y),
        five = c(5);
      function valuation(p: number, k: number) {
        function fact(t: Wire) {
          const parts: Wire[] = [];
          for (let i = 0; i < k; i++) {
            t = quo(t, p === 5 ? five : c(p));
            parts.push(t);
          }
          return parts.reduce(add);
        }
        return sub(fact(x), add(fact(y), fact(diff)));
      }
      const a = valuation(2, 5),
        b = valuation(5, 2),
        d = sub(a, b);
      return [sub(b, mul(d, quo(d, c(9))))];
    }
    case 18: {
      const d = sub(x, y),
        t = mul(d, quo(d, c(27)));
      return [sub(y, t), add(x, t)];
    }
    case 19: {
      const t = mul(c(2), mod(x, y)),
        u = add(quo(x, y), quo(t, y));
      return [sub(u, mul(eq(t, y), mod(u, c(2))))];
    }
    case 20: {
      let n = x;
      for (let i = 0; i < 4; i++) {
        const h = quo(n, c(2));
        n = add(h, mul(mod(n, c(2)), add(add(mul(c(2), n), h), c(2))));
      }
      return [n];
    }
    case 21: {
      const seven = c(7),
        a = mod(mul(c(2), x), seven),
        b = quo(sub(x, mul(c(4), a)), seven);
      return [sub(mul(add(add(a, b), c(1)), add(c(1), quo(b, c(27)))), c(1))];
    }
    case 22: {
      // Binary shifts. X div d is nonzero iff X >= d.
      let q = x,
        p = c(1);
      const zero = c(0);
      for (let i = 0; i < 5; i++) {
        q = quo(q, c(2));
        p = add(p, mul(c(2 ** i), sub(c(1), eq(q, zero))));
      }
      return [add(mul(c(2), sub(x, p)), c(1))];
    }
    case 23: {
      let q = x,
        s = x;
      for (let i = 0; i < 7; i++) {
        q = quo(q, c(2));
        s = sub(s, q);
      }
      return [s];
    }
    case 24: {
      const ten = c(10),
        prefix = quo(x, ten),
        a = quo(prefix, ten),
        u = mod(x, ten),
        p = add(add(prefix, c(1)), quo(sub(u, a), ten));
      return [sub(add(mul(ten, p), quo(p, ten)), mul(c(9), eq(p, sq(ten))))];
    }
    case 25: {
      const ten = c(10),
        prefix = quo(x, ten),
        a = quo(prefix, ten),
        b = mod(prefix, ten),
        u = mod(x, ten);
      const abs = (d: Wire) => mul(d, add(c(1), mul(c(2), quo(d, ten))));
      return [mul(sub(sq(ten), c(1)), quo(add(add(abs(sub(a, b)), abs(sub(b, u))), abs(sub(u, a))), c(2)))];
    }
    case 26:
    case 27: {
      const square = index === 26,
        limit = c(square ? 256 : 128);
      const mark = (n: Wire) => (square ? sq(n) : quo(mul(n, add(n, c(1))), c(2)));
      let r: Wire | undefined;
      for (const d of [8, 4, 2, 1]) {
        const inc = c(d),
          u: Wire = r ? add(r, inc) : inc;
        const bit = add(c(1), quo(sub(x, mark(u)), limit));
        const step: Wire = d === 1 ? bit : mul(inc, bit);
        r = r ? add(r, step) : step;
      }
      const rem = sub(x, mark(r!));
      return [square ? r! : sub(r!, rem), rem];
    }
    case 28:
      return [sum(mul(sum(x), sub(c(1), x)))];
    case 29:
      return [sub(mul(count(), sum(sq(x))), sq(sum(x)))];
    case 30:
      return [sum(sub(mul(sum(x), y), mul(sum(y), x)))];
    case 31:
      return [sub(mul(sum(sq(x)), sum(sq(y))), sq(sum(mul(x, y))))];
    case 32: {
      const a = sum(x),
        b = sum(y),
        u = sum(sq(x)),
        v = sum(mul(x, y)),
        w = sum(sq(y));
      return [
        add(
          sub(mul(count(), sub(mul(u, w), sq(v))), mul(a, sub(mul(a, w), mul(b, v)))),
          mul(b, sub(mul(a, v), mul(b, u))),
        ),
      ];
    }
    case 33:
      return [sub(add(c(1), mod(sub(x, c(1)), c(9))), mul(c(9), eq(x, c(0))))];
    case 34:
    case 58: {
      let d = c(2);
      const parts: Wire[] = [],
        z = c(0);
      for (let j = 0; j < 5; j++) {
        parts.push(eq(mod(x, d), z));
        d = mul(d, c(2));
      }
      return [parts.reduce(add)];
    }
    case 35: {
      const five = c(5),
        a = quo(x, five),
        b = quo(a, five);
      return [add(add(a, b), quo(b, five))];
    }
    case 36:
    case 66: {
      const n = index === 36 ? 6 : 10,
        z = c(0);
      let t = c(1);
      for (let i = 2; i <= n; i++) t = add(t, eq(mod(x, c(i)), z));
      return [add(t, quo(add(x, c(n)), c(2 * n + 1)))];
    }
    case 37:
    case 63: {
      let a = y,
        b = mod(x, y);
      const z = c(0);
      for (let i = 0; i < (index === 37 ? 3 : 4); i++) {
        const d = add(b, mul(a, eq(b, z)));
        [a, b] = [d, mod(a, d)];
      }
      return [index === 37 ? quo(mul(x, y), a) : a];
    }
    case 38: {
      const s = (d: Wire) => {
        const a = quo(x, d);
        return mul(d, quo(mul(a, add(a, c(1))), c(2)));
      };
      const three = c(3),
        five = c(5);
      return [sub(add(s(three), s(five)), s(mul(three, five)))];
    }
    case 39: {
      let a = x;
      for (const n of [16, 4, 2]) {
        const d = c(n);
        a = quo(a, add(c(1), mul(sub(d, c(1)), eq(mod(a, d), c(0)))));
      }
      return [a];
    }
    case 40:
      return [sub(c(15), x)];
    case 41:
    case 42:
    case 43:
    case 44:
    case 45:
    case 46:
    case 47:
    case 48:
    case 50:
    case 64:
    case 65: {
      const width = [41, 42, 50, 65].includes(index) ? 3 : [47, 48].includes(index) ? 5 : 4;
      function bits(v: Wire) {
        let a = v;
        const out: Wire[] = [];
        for (let i = 0; i < width - 1; i++) {
          out.push(mod(a, c(2)));
          a = quo(a, c(2));
        }
        return [...out, a];
      }
      const a = bits(x),
        b = bits(y);
      const pack = (ws: Wire[]) => ws.reduce((s, n) => add(mul(c(2), s), n));
      if (index === 45) return [pack(a)];
      if (index === 50) return [pack(a.flatMap((v, i) => [b[i], v]).reverse())];
      const xor = (u: Wire, v: Wire) => sub(c(1), eq(u, v));
      if (index === 47 || index === 48) {
        const g = a.reverse(),
          result = [g[0]];
        for (let j = 1; j < width; j++) result.push(xor(g[j], index === 47 ? g[j - 1] : result[j - 1]));
        return [pack(result)];
      }
      if (index === 65) {
        const flags: Wire[] = [];
        for (let i = 0; i < 3; i++) {
          let s = add(a[i], b[i]);
          if (i) s = add(s, flags[i - 1]);
          flags.push(quo(s, c(2)));
        }
        return [flags.reduce(add)];
      }
      if (index === 46 || index === 64) return [a.map((v, i) => xor(v, b[i])).reduce(add)];
      const mask = pack(a.map((v, i) => (index === 43 ? xor(v, b[i]) : mul(v, b[i]))).reverse());
      return [index === 42 ? sub(add(x, y), mask) : index === 44 ? sub(c(15), mask) : mask];
    }
    case 49: {
      const a = add(x, y),
        d = c(16);
      return [mod(a, d), quo(a, d)];
    }
    case 51: {
      const d = c(12),
        a = mod(sub(x, y), d),
        b = sub(d, a),
        u = sub(a, b);
      return [sub(b, mul(u, quo(u, c(16))))];
    }
    case 52:
      return [add(quo(add(x, c(3)), c(4)), eq(x, c(2)))];
    case 53: {
      const ten = c(10),
        p = quo(x, ten),
        a = quo(p, ten),
        z = c(0);
      return [eq(mod(x, ten), add(a, mul(eq(a, z), add(p, mul(x, eq(p, z))))))];
    }
    case 54: {
      const p = lag(x),
        q = lag(p),
        d = c(10);
      return [mul(mul(quo(sub(x, p), d), quo(sub(q, p), d)), lag(lag(c(1))))];
    }
    case 55: {
      const p = lag(x),
        q = lag(p);
      return [sub(mul(c(3), add(add(sq(x), sq(p)), sq(q))), sq(add(add(x, p), q)))];
    }
    case 56:
      return [sum(sum(x))];
    case 57:
    case 60: {
      const d = c(10),
        a = quo(x, d),
        b = mod(x, d);
      return [index === 57 ? add(a, b) : add(sq(a), sq(b))];
    }
    case 59: {
      const d = c(10);
      return [sub(quo(sub(x, y), d), quo(sub(y, x), d))];
    }
    case 61:
      return [mod(sub(y, x), c(12))];
    case 62:
      return [sub(c(1), eq([4, 9, 25].map((d) => mod(x, c(d))).reduce(mul), c(0)))];
    case 67: {
      const h = quo(x, c(2));
      return [add(h, mul(mod(x, c(2)), add(add(mul(c(2), x), h), c(2))))];
    }
    case 68:
      return [mod(add(sq(x), sq(y)), c(7))];
    case 69:
      return [add(x, lag(x))];
    case 70:
      return [sum(sq(sub(x, lag(x))))];
    case 71:
      return [sum(mul(count(), x))];
    case 72:
      return [sum(mul(x, lag(sum(x))))];
    default:
      throw Error('Missing circuit');
  }
}
// Lay the circuit out on the actual grid. Each edge uses its own vertical columns
// and a shared horizontal track only for nonoverlapping spans.
export function wired(index: number) {
  const outputs = circuit(index),
    cells = layout(baseOrders.length + index - 1);
  const uses = new Map<Wire, number>(),
    sites = new Map<Wire, Cell>(),
    tracks: number[][] = [];
  function visit(w: Wire) {
    const count = uses.get(w) ?? 0;
    uses.set(w, count + 1);
    if (!count) w.args.forEach(visit);
  }
  outputs.forEach(visit);
  const tiles = new Map<string, Cell>();
  function belt(x: number, y: number, d: number) {
    const k = x + ',' + y,
      old = tiles.get(k);
    if (old) {
      assert(old.id === 'belt' && old.dir % 2 !== d % 2, 'Invalid crossing ' + k);
      old.id = 'cross';
      if ((old.dir + 1) % 4 !== d) old.dir = d;
    } else {
      const t = { x, y, dir: d, id: 'belt' };
      tiles.set(k, t);
      cells.push(t);
    }
  }
  function route(source: Cell, dest: Cell, top: boolean, side: boolean) {
    const start = source.x + (side ? 0 : source.id === 'feed' ? 1 + source.lane! : 1);
    const end = dest.x - (top ? 0 : dest.id === 'hub' ? 1 + dest.lane! : 1);
    const left = Math.min(start, end),
      right = Math.max(start, end);
    let i = 0;
    while (tracks[i]?.some((p, j, t) => !(j % 2) && p <= right && t[j + 1] >= left)) i++;
    (tracks[i] ??= []).push(left, right);
    const level = -3 - i;
    for (let a = source.x + 1; a < start; a++) belt(a, source.y, 0);
    for (let b = source.y - Number(side); b > level; b--) belt(start, b, 3);
    const step = Math.sign(end - start);
    assert(step);
    for (let a = start; a !== end; a += step) belt(a, level, step > 0 ? 0 : 2);
    for (let b = level; b < dest.y; b++) belt(end, b, 1);
    for (let a = end; a < dest.x; a++) belt(a, dest.y, 0);
  }
  let pos = 7;
  const remaining = new Map(uses);
  function machine(id: string, res?: string) {
    const cell: Cell = { id, x: pos, y: -2, dir: 0, res };
    pos += 3;
    cells.push(cell);
    return cell;
  }
  function fetch(w: Wire): [Cell, boolean] {
    if (!sites.has(w)) {
      if (w.id === 'X' || w.id === 'Y') sites.set(w, cells.find((c) => c.id === 'feed' && c.res === w.id)!);
      else {
        const args = w.args.map(fetch);
        assert.equal(args.length, catalog[w.id][2]);
        const cell = machine(w.id, w.res);
        sites.set(w, cell);
        args.forEach(([a, side], j) => route(a, cell, args.length === 2 && j === 0, side));
      }
    }
    const left = remaining.get(w)!;
    remaining.set(w, left - 1);
    let prev = sites.get(w)!;
    if (left > 1) {
      const fork = machine('split');
      route(prev, fork, false, false);
      sites.set(w, fork);
      return [fork, true];
    }
    return [prev, false];
  }
  outputs.forEach((w, i) => {
    const [a, side] = fetch(w);
    route(a, cells.find((c) => c.id === 'hub' && c.lane === i)!, false, side);
  });
  assert.equal(cells.length, new Set(cells.map((c) => c.x + ',' + c.y)).size);
  assert(cells.length <= 2500);
  return cells;
}
export function runLab() {
  let total = 0,
    streams = 0;
  // An obstructed vertical outlet must never stop the horizontal lane (and vice versa).
  for (let dir = 0; dir < 4; dir++) {
    const delta = [
      [1, 0],
      [0, 1],
      [-1, 0],
      [0, -1],
    ];
    const at = (d: number, id: string, offset: number, res?: string): Cell => ({
      x: delta[d][0] * offset,
      y: delta[d][1] * offset,
      id,
      dir: d,
      res,
    });
    const other = (dir + 1) % 4;
    let shipped = 0;
    const f = new Factory(
      [at(dir, 'cross', 0), at(dir, 'src', -1, '2'), at(other, 'src', -1, '3'), at(dir, 'hub', 1)],
      baseOrders[0],
      (_, v) => {
        assert.equal(v[0].v[0][0], 2n);
        shipped++;
      },
      1,
    );
    for (let tick = 0; tick < 20; tick++) f.step();
    assert.equal(shipped, 18);
  }

  for (let i = 14; i <= 72; i++) {
    const m = inputOrders[i - 1],
      t = m.task!,
      cells = wired(i);
    const cost = cells.filter((c) => !isFixed(c) && !['cross', 'belt'].includes(c.id)).length;
    console.log(i, m.name, cost, 'machines /', cells.length, 'tiles');
    assert(cost <= m.par, m.name + ' exceeds target');
    const domain = t.domain!;
    if (t.history && !t.box) {
      // Exhaust all ten-bit histories. For the other streams, exercise each
      // possible input in context and include repetitions and reversed paths.
      const batches = i === 28 ? 1024 : Math.ceil(domain.length / 10) + 2;
      for (let k = 0; k < batches; k++) {
        const f = new Factory(cells, m, () => {}, 1, k),
          b = f.batch!;
        b.rows.forEach((row, j) => {
          const idx =
            i === 28
              ? (k >> j) & 1
              : k === batches - 1
                ? 0
                : k === batches - 2
                  ? domain.length - 1 - j
                  : (k * 10 + j) % domain.length;
          const [x, y] = domain[idx];
          row.input = t.pair ? [x, y] : [x];
          row.expected = t.evaluate(x, y, b.rows.slice(0, j + 1));
        });
        for (let n = 0; n < cells.length + 100 && !b.complete && !b.failure; n++) f.step();
        assert(b.complete, m.name + ' history ' + k);
        streams++;
      }
    }
    for (const seed of [1, 2, 3]) {
      const f = new Factory(cells, m, () => {}, seed, seed);
      const b = f.batch!;
      assert.deepEqual(b.rows, new Batch(t, seed).rows);
      for (const row of b.rows)
        assert(domain.some(([x, y]) => x === row.input[0] && (!t.pair || y === row.input[1])));
      if (seed === 1 && !t.history) {
        b.rows = domain.map(([x, y]) => ({
          input: t.pair ? [x, y] : [x],
          expected: t.evaluate(x, y, []),
          actual: [],
        }));
        total += domain.length;
      }
      for (let j = 0; j < cells.length + 6 * b.rows.length && !b.complete && !b.failure; j++) f.step();
      assert(
        b.complete,
        m.name +
          ' ' +
          b.next +
          ' ' +
          JSON.stringify(b.failure) +
          ' ' +
          JSON.stringify(b.rows[b.next[0]]) +
          ' ' +
          JSON.stringify([...f.nodes.values()].filter((n) => n.err).map((n) => [n.id, n.err, n.x, n.y])),
      );
    }
  }
  console.log(
    total,
    'individual cases,',
    streams,
    'stream batches and all advanced physical circuits passed.',
  );
}
