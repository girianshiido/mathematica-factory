// Exact Q, Q(i) with a shared square-root factor, Q[X], M₂(Q). Coefficients in increasing order for polynomials.
export type Q = [bigint, bigint];
export type Kind = 'n' | 'c' | 'p' | 'm' | 'row' | 'sqrt' | 'rad' | 'angle' | 'f';
export type V = { k: Kind; v: Q[] };
export function fail(s: string): never {
  throw new Error(s);
}
function gcd(a: bigint, b: bigint) {
  while (b) [a, b] = [b, a % b];
  return a < 0n ? -a : a;
}
export function q(a: number | bigint, b: number | bigint = 1): Q {
  let x = BigInt(a),
    y = BigInt(b);
  if (!y) fail('Undefined division by zero');
  let d = gcd(x, y) * (y < 0n ? -1n : 1n);
  x /= d;
  y /= d;
  if (x.toString().length > 48 || y.toString().length > 48) fail('Number exceeds the 48-digit limit');
  return [x, y];
}
const Z = q(0),
  U = q(1);
const plus = ([a, b]: Q, [c, d]: Q) => q(a * d + c * b, b * d);
const times = ([a, b]: Q, [c, d]: Q) => q(a * c, b * d);
const opp = ([a, b]: Q) => q(-a, b);
const inv = ([a, b]: Q) => q(b, a);
const minus = (a: Q, b: Q) => plus(a, opp(b));
const fmt = ([a, b]: Q) => String(a) + (b == 1n ? '' : '/' + b);
export function make(k: Kind, ...v: Q[]): V {
  if (k === 'rad') return normalized(make('c', v[0], v[1]), v[2]);
  if (k === 'sqrt') return exactLength(v[0]);
  if (k === 'p') {
    while (v.length > 1 && !v.at(-1)![0]) v.pop();
    if (v.length > 17) fail('Polynomial degree exceeds 16');
    if (v.length === 1) k = 'n';
  }
  if (k === 'c' && !v[1][0]) return make('n', v[0]);
  return { k, v };
}
export const num = (a: number, b = 1) => make('n', q(a, b));
export const vec = (k: Kind, ...v: number[]) => make(k, ...v.map((x) => q(x)));
export const I = vec('m', 1, 0, 0, 1);
export function source(t: string) {
  return (
    (
      {
        i: vec('c', 0, 1),
        X: vec('p', 0, 1),
        I,
        E11: vec('m', 1, 0, 0, 0),
        E12: vec('m', 0, 1, 0, 0),
        E21: vec('m', 0, 0, 1, 0),
        E22: vec('m', 0, 0, 0, 1),
      } as Record<string, V>
    )[t] ?? num(Number(t))
  );
}
const supers = (n: number) =>
  String(n)
    .split('')
    .map((a) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+a])
    .join('');
export function str({ k, v }: V): string {
  if (k === 'f') return describeFunction({ k, v });
  const [a, b, c, d] = v.map(fmt);
  if (k === 'n') return a;
  if (k === 'm') return '[' + a + '  ' + b + ' ; ' + c + '  ' + d + ']';
  if (k === 'row') return '(' + a + ', ' + b + ')';
  if (k === 'sqrt') return '√(' + a + ')';
  if (k === 'rad') {
    const numerator = str(make('c', v[0], v[1]));
    return (v[0][0] && v[1][0] ? '(' + numerator + ')' : numerator) + '/√(' + c + ')';
  }
  if (k === 'angle') {
    if (!v[0][0]) return v[1][0] > 0n ? 'π/2' : '−π/2';
    if (!v[1][0]) return 'π';
    if (a === b || a === fmt(opp(v[1]))) return (v[1][0] < 0n ? '−' : '') + (v[0][0] < 0n ? '3' : '') + 'π/4';
    return 'atan2(' + b + ', ' + a + ')';
  }
  let out = '';
  for (let i = 0; i < v.length; i++) {
    const j = k === 'p' ? v.length - 1 - i : i,
      [x, y] = v[j];
    if (!x) continue;
    out += x < 0n ? (out ? ' − ' : '−') : out ? ' + ' : '';
    if (!j || (x !== y && x !== -y)) out += fmt([x < 0n ? -x : x, y]);
    if (j) out += k === 'c' ? 'i' : 'X' + (j > 1 ? supers(j) : '');
  }
  return out || '0';
}
export const eq = (a: V, b: V) =>
  a.k === b.k && a.v.length === b.v.length && a.v.every(([x, y], i) => x === b.v[i][0] && y === b.v[i][1]);
export const zero = (a: V) => a.v.every((x) => !x[0]);
const scalar = (a: V) => (a.k === 'n' ? a.v[0] : fail('Needs a rational scalar'));
function scale(a: V, f: Q) {
  return make(a.k, ...a.v.map((x) => times(x, f)));
}
// A rad value stores (x + iy) / √d. Use a primitive integer pair for the
// numerator so equivalent directions and lengths compare exactly, without
// factoring any radicands. Positive real roots retain the original sqrt format.
function rationalRoot(f: Q): Q | undefined {
  if (f[0] < 0n) fail('Expected a nonnegative radicand');
  const r = root(f[0]),
    s = root(f[1]);
  return r * r === f[0] && s * s === f[1] ? q(r, s) : undefined;
}
function exactLength(f: Q): V {
  const r = rationalRoot(f);
  return r ? make('n', r) : { k: 'sqrt', v: [f] };
}
const radical = (a: V) => a.k === 'sqrt' || a.k === 'rad';
function unpack(a: V): [V, Q] {
  if (a.k === 'sqrt') return [num(1), inv(a.v[0])];
  if (a.k === 'rad') return [make('c', a.v[0], a.v[1]), a.v[2]];
  if (a.k === 'n' || a.k === 'c') return [a, U];
  fail('Root arithmetic requires real or complex inputs');
}
function normalized(a: V, d: Q): V {
  if (d[0] <= 0n) fail('A radical denominator must be positive');
  if (zero(a)) return num(0);
  const r = rationalRoot(d);
  if (r) return scale(a, inv(r));
  const [x, y = Z] = a.v;
  if (!y[0] && x[0] > 0n) return exactLength(times(times(x, x), inv(d)));
  const u = x[0] * y[1],
    v = y[0] * x[1],
    g = gcd(u, v);
  const factor = q(x[1] * y[1], g);
  return { k: 'rad', v: [q(u / g), q(v / g), times(d, times(factor, factor))] };
}
function check(a: V) {
  if (['angle', 'sqrt', 'row'].includes(a.k)) fail('Route this result to a depot or compatible assembler');
}
// Canonical finite sums of c X^j exp(kX). A function stores triples (k,j,c)
// sorted by decreasing frequency and degree. Pure polynomials fall back to Q[X].
type Term = [number, number, Q];
function terms(a: V): Term[] {
  if (a.k === 'p' || a.k === 'n') return a.v.map((c, j): Term => [0, j, c]).filter((t) => t[2][0]);
  if (a.k !== 'f') fail('Needs a function, polynomial or rational number');
  const list: Term[] = [];
  for (let i = 0; i < a.v.length; i += 3) list.push([Number(a.v[i][0]), Number(a.v[i + 1][0]), a.v[i + 2]]);
  return list;
}
function canonical(list: Term[]): V {
  const sum = new Map<number, Term>();
  for (const [k, j, c] of list) {
    if (!c[0]) continue;
    if (j > 16 || Math.abs(k) > 32) fail('Limit of degree 16 and exponential rate ±32');
    const key = k * 32 + j;
    sum.set(key, [k, j, plus(sum.get(key)?.[2] ?? Z, c)]);
  }
  const clean = [...sum.values()].filter((t) => t[2][0]).sort(([k, j], [h, l]) => h - k || l - j);
  if (!clean.length) return num(0);
  if (!clean.some(([k]) => k)) {
    const p = Array<Q>(clean[0][1] + 1).fill(Z);
    for (const [, j, c] of clean) p[j] = c;
    return make('p', ...p);
  }
  if (clean.length > 64) fail('Function exceeds 64 terms');
  return { k: 'f', v: clean.flatMap(([k, j, c]) => [q(k), q(j), c]) };
}
function describeFunction(a: V) {
  let out = '';
  for (const [k, j, [x, y]] of terms(a)) {
    out += x < 0n ? (out ? ' − ' : '−') : out ? ' + ' : '';
    if ((!k && !j) || (x !== y && x !== -y)) out += fmt([x < 0n ? -x : x, y]);
    if (j) out += 'X' + (j > 1 ? supers(j) : '');
    if (k) out += 'e' + (k < 0 ? '⁻' : '') + (Math.abs(k) === 1 ? '' : supers(Math.abs(k))) + 'ˣ';
  }
  return out;
}
function rate(a: V) {
  if (zero(a) && a.k === 'n') return 0;
  if (a.k !== 'p' || a.v.length !== 2 || a.v[0][0] || a.v[1][1] !== 1n || a.v[1][0] < -32n || a.v[1][0] > 32n)
    fail('Use kX with an integer k from −32 to 32');
  return Number(a.v[1][0]);
}
function integrate(a: V) {
  const out: Term[] = [];
  for (const [k, j, c] of terms(a)) {
    if (!k) {
      out.push([0, j + 1, times(c, q(1, j + 1))]);
      continue;
    }
    let v = times(c, q(1, k));
    for (let i = j; i >= 0; i--) {
      out.push([k, i, v]);
      if (i) v = times(v, q(-i, k));
    }
  }
  // Normalize at the origin, including the exponential terms.
  const constant = out.reduce((s, [, j, c]) => (j ? s : minus(s, c)), Z);
  return canonical([...out, [0, 0, constant]]);
}

export function add(a: V, b: V): V {
  if (a.k === 'f' || b.k === 'f') return canonical([...terms(a), ...terms(b)]);
  if (radical(a) || radical(b)) {
    const [u, d] = unpack(a),
      [v, e] = unpack(b);
    if (zero(u)) return b;
    if (zero(v)) return a;
    const ratio = rationalRoot(times(d, inv(e)));
    if (!ratio) fail('Addition needs a shared square-root factor');
    return normalized(add(u, scale(v, ratio)), d);
  }
  check(a);
  check(b);
  if (a.k === 'n' && b.k !== 'n') return add(b, a);
  if (b.k === 'n' && a.k === 'm') b = scale(I, b.v[0]);
  if (a.k !== b.k && b.k !== 'n') fail('Incompatible inputs');
  if (a.v.length < b.v.length) return add(b, a);
  return make(a.k, ...a.v.map((x, i) => plus(x, b.v[i] ?? Z)));
}
const dot = (a: Q, b: Q, c: Q, d: Q) => plus(times(a, b), times(c, d));
export function mul(a: V, b: V): V {
  if (a.k === 'f' || b.k === 'f') {
    const right = terms(b);
    return canonical(
      terms(a).flatMap(([k, j, c]) => right.map(([h, l, d]): Term => [k + h, j + l, times(c, d)])),
    );
  }
  if (radical(a) || radical(b)) {
    const [u, d] = unpack(a),
      [v, e] = unpack(b);
    return normalized(mul(u, v), times(d, e));
  }
  check(a);
  check(b);
  if (a.k === 'n') return scale(b, a.v[0]);
  if (b.k === 'n') return scale(a, b.v[0]);
  if (a.k !== b.k) fail('Incompatible inputs');
  const [x, y, z, w] = a.v,
    [r, s, t, u] = b.v;
  if (a.k === 'm') return make('m', dot(x, r, y, t), dot(x, s, y, u), dot(z, r, w, t), dot(z, s, w, u));
  if (a.k === 'c') return make('c', dot(x, r, opp(y), s), dot(x, s, y, r));
  const v = Array<Q>(a.v.length + b.v.length - 1).fill(Z);
  a.v.forEach((f, i) => b.v.forEach((g, j) => (v[i + j] = plus(v[i + j], times(f, g)))));
  return make('p', ...v);
}
function root(x: bigint) {
  if (x < 2n) return x;
  let a = x,
    b = (x + 1n) / 2n;
  while (b < a) {
    a = b;
    b = (a + x / a) / 2n;
  }
  return a;
}
export function op(id: string, a: V, b: V = num(0)): V {
  const [x, y = Z, z, w] = a.v,
    rat = (f: Q) => make('n', f);
  const matrix = () => {
    if (a.k !== 'm') fail('Needs a 2 × 2 matrix');
  };
  const complex = () => {
    if (a.k !== 'c' && a.k !== 'n') fail('Needs a complex number');
  };
  if (radical(a)) {
    const [u, d] = unpack(a);
    switch (id) {
      case 'inv':
        return normalized(op('inv', u), inv(d));
      case 'conj':
      case 're':
      case 'im':
        return normalized(op(id, u), d);
      case 'arg':
        return op('arg', u);
      case 'abs': {
        const [r, s = Z] = u.v;
        return exactLength(times(dot(r, r, s, s), inv(d)));
      }
    }
  }
  switch (id) {
    case 'add':
      return add(a, b);
    case 'sub':
      return add(a, mul(b, num(-1)));
    case 'mul':
      return mul(a, b);
    case 'sq':
      return mul(a, a);
    case 'cube':
      return mul(mul(a, a), a);
    case 'mod':
    case 'quo': {
      const [m, n] = scalar(a),
        [r, s] = scalar(b);
      if (n !== 1n || s !== 1n) fail('Needs integer operands');
      if (!r) fail('Division by zero: divisor B is zero');
      const d = r < 0n ? -r : r,
        h = ((m % d) + d) % d;
      return rat(q(id === 'mod' ? h : (m - h) / r));
    }
    case 'inv':
      if (a.k === 'f') {
        const t = terms(a);
        if (t.length !== 1 || t[0][1]) fail('Only a single pure exponential can be inverted');
        return canonical([[-t[0][0], 0, inv(t[0][2])]]);
      }
      if (a.k === 'm') return scale(make('m', w, opp(y), opp(z), x), inv(op('det', a).v[0]));
      complex();
      return scale(op('conj', a), inv(dot(x, x, y, y)));
    case 'div':
      return mul(a, op('inv', b));
    case 'conj':
      complex();
      return make('c', x, opp(y));
    case 're':
    case 'im':
      complex();
      return rat(id === 're' ? x : y);
    case 'abs': {
      complex();
      return exactLength(dot(x, x, y, y));
    }
    case 'arg': {
      complex();
      if (zero(a)) fail('Zero has no argument');
      if (!y[0] && x[0] > 0n) return num(0);
      const d = inv(x[0] ? x : y),
        pos = d[0] < 0n ? opp(d) : d;
      return make('angle', times(x, pos), times(y, pos));
    }
    case 'exp':
      return canonical([[rate(a), 0, U]]);
    case 'integrate':
      return integrate(a);
    case 'origin':
      return rat(terms(a).reduce((s, [, j, c]) => (j ? s : plus(s, c)), Z));
    case 'diff':
      if (a.k === 'f') {
        const out: Term[] = [];
        for (const [k, j, c] of terms(a)) {
          if (j) out.push([k, j - 1, times(q(j), c)]);
          if (k) out.push([k, j, times(q(k), c)]);
        }
        return canonical(out);
      }
      if (a.k === 'n') return num(0);
      if (a.k !== 'p') fail('Needs a polynomial');
      return make('p', ...a.v.slice(1).map((f, i) => times(f, q(i + 1))));
    case 'comp':
      if (a.k === 'f') {
        const h = rate(b);
        return canonical(terms(a).map(([k, j, c]) => [k * h, j, times(c, q(BigInt(h) ** BigInt(j)))]));
      }
      if (a.k !== 'p' && a.k !== 'n') fail('Input A must be a polynomial');
      return a.v.reduceRight((s, f) => add(mul(s, b), rat(f)), num(0));
    case 'row':
      return make('row', scalar(a), scalar(b));
    case 'mat':
      if (a.k !== 'row' || b.k !== 'row') fail('Connect two Row machines');
      return make('m', ...a.v, ...b.v);
    case 'det':
      matrix();
      return rat(minus(times(x, w), times(y, z)));
    case 'tr':
      matrix();
      return rat(plus(x, w));
    case 'trans':
      matrix();
      return make('m', x, z, y, w);
    default:
      fail('Unknown operation');
  }
}
// A cubic has three distinct real roots exactly when its discriminant is positive.
export function cubic(a: V) {
  if (a.k !== 'p' || a.v.length !== 4) return false;
  const [d, c, b, f] = a.v.map(([x, y]) => (x * a.v.reduce((s, t) => s * t[1], 1n)) / y);
  return b * b * c * c - 4n * f * c ** 3n - 4n * b ** 3n * d - 27n * f * f * d * d + 18n * f * b * c * d > 0n;
}

// Used only for plotting. Order checks always use the exact coefficients above.
export function samples(f: V, steps: number) {
  const values = terms(f).map(([k, j, [x, y]]) => [k, j, Number(x) / Number(y)]);
  return Array.from({ length: steps + 1 }, (_, i) => {
    const x = (2 * i) / steps - 1;
    return values.reduce((y, [k, j, c]) => y + c * x ** j * Math.exp(k * x), 0);
  });
}
