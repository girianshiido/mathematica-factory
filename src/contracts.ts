import { type V, add, mul, num, eq, op, source, str, zero, I } from './math';
import type { Mission } from './game';

// Every new contract has a constructive witness in postfix notation. Challenge
// descriptions do not need to prescribe the player's choice of machines.
type Design = [string, string, string, string?, ((a: V) => boolean)?];
const real = (v: V, n: number) => eq(v, num(n));
const designs: Design[][] = [
  [
    ['Below zero', '2 3 3 mul sub', 'Subtract a product from a smaller input.'],
    ['Nine lives', '3 1 add 3 1 add mul', 'Square the successor of 3 with a multiplier.'],
    ['Mersenne', '2 2 mul 2 2 mul mul 2 mul 1 sub', 'Build a power of two and subtract one.'],
    ['Overtime', '3 2 mul 3 2 mul mul', 'A square with two identical production lines.'],
    ['Lucky seven', '3 2 mul 1 add 3 2 mul 1 add mul', 'Try two copies of a number you made in order 4.'],
    ['Clean division', '3 2 add 3 2 add mul 3 mul', 'Factor the target into a square and a prime.'],
    ['Clockwork', '3 3 mul 3 mul 3 mul 2 add', 'Start from a fourth power.'],
    ['Two digits', '3 2 add 2 mul 3 2 add 2 mul mul 1 sub', 'Use a difference of squares.'],
    ['Crate count', '3 3 mul 3 2 mul 1 add mul', 'Look for two factors separated by 2.'],
    ['Overflow', '2 2 mul 2 mul 2 2 mul 2 mul mul 2 mul', 'Use the splitter to share powers of two.'],
    ['Factor hunt', '3 2 add 3 2 mul mul 1 add 2 mul', 'Look at half the order.'],
    ['Near miss', '3 3 mul 3 mul 2 sub 3 2 add mul', 'Use a cube or a fifth power.'],
    [
      'Remainder class',
      '2 2 mul 2 mul 3 mul 1 sub',
      'Use the residue shared by −1 modulo 3 and modulo 4.',
      '20 < n < 32, n ≡ −1 mod 12',
      (a) => a.k === 'n' && a.v[0][1] === 1n && a.v[0][0] > 20n && a.v[0][0] < 32n && a.v[0][0] % 12n === 11n,
    ],
    ['Binary shift', '2 2 mul 2 mul 2 2 mul 2 mul mul 2 2 mul mul 1 add', 'Use a power of two plus one.'],
    [
      'Packing list',
      '3 3 mul 2 mul 2 mul 3 2 add mul 2 2 mul mul',
      'This is a factorial. Factor out all the twos.',
    ],
    ['Rail yard', '3 3 mul 3 3 mul mul 3 mul 2 mul 1 sub', 'A little less than twice a fifth power.'],
    ['Twin towers', '3 3 mul 1 add 3 3 mul 1 add mul 3 3 mul 1 add mul 1 sub', 'A cube minus one.'],
    [
      'Negative shift',
      '1 2 3 add 2 mul 3 2 add 2 mul mul 3 2 add 2 mul mul sub 2 mul',
      'Work from the absolute value and reverse a subtraction.',
    ],
    [
      'First millennium',
      '3 3 mul 1 add 3 3 mul 1 add mul 3 3 mul 1 add mul 3 3 mul 3 mul add',
      'Separate the decimal block from the cube of 3.',
    ],
  ],
  [
    ['Negative space', '1 3 sub 3 div', 'Place the negative number on the numerator line.'],
    ['Mixed cargo', '2 1 3 div add', 'Start with the integer part.'],
    ['Common ground', '1 2 div 1 3 div sub', 'Compare two unit fractions.'],
    ['Reciprocal shift', '2 1 3 div add inv', 'Invert the entire sum.'],
    ['Half life', '2 cube inv 3 2 div add', 'Separate a power of two from the target.'],
    ['Half a percent', '2 3 2 add 2 mul sq mul inv', 'The denominator is twice a square.'],
    ['Telescoping', '1 3 2 add inv sub', 'Calculate the distance from 1.'],
    ['Ratio squared', '3 2 add 3 2 mul div sq', 'Take a square root mentally first.'],
    ['Ratio cubed', '3 1 add 3 div cube', 'The numerator and denominator are cubes.'],
    ['Nested gears', '1 2 3 inv add inv add', 'Unfold a continued fraction.'],
    ['Harmonic mean', '2 2 inv 3 inv add div', 'Use the reciprocals of 2 and 3.'],
    [
      'Farey interval',
      '3 2 3 add div',
      'Use the mediant of the endpoints.',
      '1/2 < x < 2/3, denominator ≤ 8',
      (a) => a.k === 'n' && a.v[0][1] <= 8n && 2n * a.v[0][0] > a.v[0][1] && 3n * a.v[0][0] < 2n * a.v[0][1],
    ],
    ['Odd powers', '3 cube 1 sub 3 cube 1 add div', 'Look on both sides of 27.'],
    ['Mirror ratios', '3 2 div 2 3 div sub cube', 'Cube a difference of reciprocals.'],
    ['Compound rate', '1 2 3 add inv add cube sq', 'Apply six equal growth factors.'],
    ['Third approximation', '1 2 2 2 inv add inv add inv add', 'Use three successive reciprocals.'],
    ['Egyptian line', '2 inv 3 inv add 3 2 add inv add', 'Combine three distinct prime denominators.'],
    ['Close to unity', '2 cube cube 1 sub 2 cube cube div', 'Subtract a small reciprocal from unity.'],
    [
      'Power supply',
      '3 2 div 2 3 div add cube sq',
      'Raise the sum of two reciprocal ratios to the sixth power.',
    ],
  ],
  [
    ['Turn left', 'i 2 3 i mul add mul', 'Rotate a first-quadrant number by π/2.'],
    ['Over the diagonal', '1 i add inv', 'Invert a Gaussian integer.'],
    ['Real extraction', '2 3 i mul add cube re', 'Take the real part of (2 + 3i)³.'],
    ['Reflection', '2 i add 1 i sub mul', 'Multiply two short Gaussian integers.'],
    ['Unit diagonal', '1 i add 1 i add abs div', 'Normalize 1 + i.'],
    ['Clockwise', '1 i sub 1 i sub abs div', 'Conjugate a unit vector.'],
    ['Phase shift', '1 1 i add mul 2 i mul sub arg', 'Use a fourth-quadrant diagonal.'],
    ['Radial distance', '3 2 i mul add abs', 'Find two squares whose sum is 13.'],
    ['Pythagoras', '3 2 sq i mul add 3 2 add div', 'Use a 3–4–5 triangle.'],
    [
      'Gaussian norm',
      '2 3 i mul add',
      'Both coordinates must be nonzero integers.',
      'Gaussian integer with |z|² = 13',
      (a) => a.k === 'c' && a.v.every((x) => x[1] === 1n) && real(op('sq', op('abs', a)), 13),
    ],
    [
      'Roots of unity',
      '1 i add 1 i add abs div',
      'Bisect the angle between 1 and i.',
      'z⁴ = −1',
      (a) => ['c', 'rad'].includes(a.k) && real(op('sq', op('sq', a)), -1),
    ],
    ['Imaginary axis', '2 3 i mul add sq im i mul', 'Multiply an imaginary coefficient by i.'],
    ['Fourth power', '2 i add sq sq', 'Rebuild 2 + i and square twice.'],
    ['Two mirrors', '3 i add 3 i sub div', 'Divide a number by its reflection.'],
    ['Backwards', '1 i add cube inv', 'Take the reciprocal of a cube.'],
    ['Orthogonal', '2 i mul 1 sub 2 i mul 1 sub abs div', 'Normalize a vector in quadrant II.'],
    [
      'Real constraint',
      '2 i add',
      'Complete the square.',
      'z² − 4z + 5 = 0',
      (a) => a.k === 'c' && zero(add(add(mul(a, a), mul(num(-4), a)), num(5))),
    ],
    ['Long orbit', '1 2 i mul add cube sq', 'The modulus is a power of √5.'],
    ['Interference', '2 i add cube 3 i sub sq div', 'Divide a cube by a square.'],
  ],
  [
    ['Difference of squares', 'X sq 1 sub', 'Use two linear factors or subtract from a square.'],
    ['Double root', 'X 2 sub sq', 'Complete the square.'],
    ['Translation', 'X 1 add cube', 'Use the binomial theorem.'],
    ['Odd symmetry', 'X cube X 3 mul sub', 'Factor out X.'],
    ['Tangent line', 'X sq 2 X mul add diff', 'Differentiate X² + 2X.'],
    ['Nested curve', 'X sq 1 add sq', 'Square an even polynomial.'],
    ['Composition', 'X cube 1 add X 2 sub comp', 'Compose X³ + 1 with X − 2.'],
    [
      'Triple contact',
      'X 2 sub cube',
      'Use a repeated linear factor.',
      'Monic cubic with P(2) = P′(2) = 0',
      (a) =>
        a.k === 'p' &&
        a.v.length === 4 &&
        a.v[3][0] === a.v[3][1] &&
        zero(op('comp', a, num(2))) &&
        zero(op('comp', op('diff', a), num(2))),
    ],
    ['Second derivative', 'X 1 add sq cube diff diff', 'Differentiate a translated sixth power twice.'],
    ['Even split', 'X sq 1 sub X sq 2 sub mul', 'Treat X² as one variable.'],
    ['Vandermonde', 'X X 1 sub mul X 2 sub mul', 'Use consecutive roots starting at zero.'],
    ['Chebyshev', '2 sq X cube mul 3 X mul sub', 'Recall the triple-angle identity.'],
    ['Cyclotomic', 'X sq X add 1 add', 'Look at the nontrivial cube roots of unity.'],
    ['Chain reaction', 'X sq 1 add cube diff', 'Differentiate a cube of a quadratic.'],
    [
      'Opposite roots',
      'X sq 2 sub',
      'Look for a polynomial with roots ±√2.',
      'Monic quadratic vanishing at √2',
      (a) =>
        a.k === 'p' &&
        a.v.length === 3 &&
        a.v[2][0] === a.v[2][1] &&
        !a.v[1][0] &&
        a.v[0][0] === -2n * a.v[0][1],
    ],
    ['Interpolation', 'X X 1 sub mul 2 div', 'Think of the second binomial polynomial.'],
    ['Fourth difference', 'X 1 add sq sq X sq sq sub', 'Subtract consecutive fourth powers.'],
    ['Iterate', 'X sq 1 sub X sq 1 sub comp X sq 1 sub comp', 'Compose X² − 1 with itself three times.'],
    [
      'Flat top',
      'X 1 sub cube X 1 add cube mul diff',
      'Differentiate a product with symmetric triple roots.',
    ],
  ],
  [
    ['Quarter rotation', 'E21 E12 sub', 'Subtract two off-diagonal matrix units.'],
    ['Shear', 'I E12 2 mul add', 'Use a scalar multiple of E₁₂.'],
    ['Weighted diagonal', '2 E11 mul 3 E22 mul add', 'Scale the two diagonal units independently.'],
    ['Fibonacci step', 'E12 E21 add E22 add', 'Start with the exchange matrix.'],
    ['Reflection', 'E11 E22 sub', 'Reflect across the first axis.'],
    ['Basis change', '1 2 row 2 3 row mat', 'Use two Row machines followed by Assemble.'],
    ['Inverse shear', 'I 3 E21 mul add inv', 'Invert a lower triangular shear.'],
    ['Two shears', 'I E12 add I E21 add mul', 'Matrix order matters.'],
    ['Half projection', 'I E12 add E21 add 2 div', 'Divide the all-ones matrix by 2.'],
    [
      'Zero square',
      '1 1 row 1 1 row mat 2 E21 mul sub 2 E22 mul sub',
      'Use opposite rows and equal columns.',
      'A² = 0, all four entries nonzero',
      (a) => a.k === 'm' && a.v.every((x) => !!x[0]) && zero(mul(a, a)),
    ],
    [
      'Rotation group',
      'E21 E12 sub',
      'Use the matrix for multiplication by i.',
      'A² = −I',
      (a) => a.k === 'm' && eq(mul(a, a), mul(num(-1), I)),
    ],
    [
      'Fifth step',
      'E12 E21 add E22 add sq E12 E21 add E22 add cube mul',
      'Raise the Fibonacci matrix to the fifth power.',
    ],
    [
      'Symmetric pair',
      '1 2 row 3 1 row mat 1 2 row 3 1 row mat trans mul',
      'Build A times its transpose with rows (1, 2) and (3, 1).',
    ],
    ['Rational inverse', '1 2 row 3 1 row mat inv', 'Invert a small matrix of determinant −5.'],
    ['Commutator', 'E12 E21 mul E21 E12 mul sub 2 mul', 'Scale the difference of the two opposite products.'],
    ['Project a line', '1 2 row 2 2 sq row mat 2 3 add div', 'Project onto the line spanned by (1, 2).'],
    [
      'Rigid motion',
      '3 2 sq 1 sub 3 sub 2 sq sub row 2 sq 3 row mat 2 3 add div',
      'Use a Pythagorean triple with hypotenuse 5.',
    ],
    [
      'Order three',
      'E21 E12 sub E22 sub',
      'Use a companion matrix with trace −1.',
      'A³ = I, A ≠ I',
      (a) => a.k === 'm' && !eq(a, I) && eq(op('cube', a), I),
    ],
    [
      'Pell engine',
      '1 2 row 1 1 row mat cube sq',
      'Take the sixth power of the matrix with rows (1, 2) and (1, 1).',
    ],
  ],
  [
    ['Counting', '1 sum', 'Send a constant 1 into Accumulator in Sum mode.'],
    ['Even flow', '2 sum', 'Accumulate twos.'],
    ['Odd flow', '2 sum 1 sub', 'Shift the sequence of even numbers.'],
    ['Triangle', '1 sum sum', 'Accumulate the counting sequence again.'],
    ['Squares', '1 sum sq', 'Square the counter output.'],
    ['Doubling', '2 prod', 'Set the accumulator to Product.'],
    ['Fibonacci', '1 1 rec', 'Use Recurrence with A and B both equal to 1.'],
    ['Slopes', '1 sum sq delta', 'Take forward differences of squares.'],
    ['Factorials', '1 sum prod', 'Multiply consecutive positive integers in an accumulator.'],
    ['Cubic growth', '1 sum cube', 'Cube the counting stream.'],
    ['Square sums', '1 sum sq sum', 'Accumulate consecutive squares.'],
    ['Tetrahedra', '1 sum sum sum', 'Use three successive accumulators.'],
    ['Alternation', '1 2 sub prod', 'Accumulate powers of −1.'],
    ['Geometric decay', '2 inv prod', 'Accumulate a ratio of one half in Product mode.'],
    ['Harmonic series', '1 sum inv sum', 'Add reciprocals of consecutive integers.'],
    ['Pell numbers', '2 1 rec', 'The new term is twice the last plus the previous term.'],
    ['Second differences', '1 sum cube delta delta', 'Differentiate the cubes twice with Difference.'],
    ['Oscillator', 'i prod', 'Build successive powers of i.'],
    ['Roots and turns', '1 i add prod', 'Use a Gaussian ratio with modulus √2.'],
    ['Partial waves', 'i prod sum', 'Accumulate the powers of i.'],
    ['Polynomial clock', 'X 1 add prod', 'Use a linear polynomial as a ratio.'],
    ['Pascal stream', 'X prod sum', 'Sum powers of X starting at X.'],
    ['Matrix powers', 'I E12 add prod', 'Use powers of a unipotent shear.'],
    ['Fibonacci matrices', 'E12 E21 add E22 add prod', 'Use successive powers of the Fibonacci matrix.'],
  ],
];

// Separate reference evaluator. Production is checked independently by Factory.
const unary = new Set([
  'sq',
  'cube',
  'inv',
  're',
  'im',
  'abs',
  'arg',
  'conj',
  'diff',
  'trans',
  'delta',
  'sum',
  'prod',
]);
export function reference(recipe: string, count = 1) {
  const stack: V[][] = [];
  for (const token of recipe.split(' ')) {
    if (['1', '2', '3', 'i', 'X', 'I', 'E11', 'E12', 'E21', 'E22'].includes(token)) {
      stack.push(Array(count).fill(source(token)));
      continue;
    }
    const b = stack.pop()!;
    if (token === 'delta') {
      stack.push(b.slice(1).map((v, i) => op('sub', v, b[i])));
      continue;
    }
    if (token === 'sum' || token === 'prod') {
      let last: V | undefined;
      stack.push(b.map((v) => (last = last ? (token === 'sum' ? add : mul)(last, v) : v)));
      continue;
    }
    if (unary.has(token)) {
      stack.push(b.map((v) => op(token, v)));
      continue;
    }
    const a = stack.pop()!;
    if (token === 'rec') {
      const seq = [num(0), num(1)];
      for (let j = 2; j < count; j++) seq.push(add(mul(a[j], seq[j - 1]), mul(b[j], seq[j - 2])));
      stack.push(seq);
      continue;
    }
    stack.push(a.slice(0, b.length).map((v, i) => op(token, v, b[i])));
  }
  if (stack.length !== 1) throw Error(recipe);
  return stack[0];
}
export const spacing = 48;
function freight(d: number, i: number): Mission {
  const t = (n: number, v: string) => Array(n).fill(v).join(' ') + ' mul'.repeat(n - 1);
  const three = t(i + 6, '3'),
    two = t(9 - i, '2');
  const a = ['2 3 add', '3 3 mul 1 sub', '2 3 mul 1 add', '3 sq 2 add', '3 sq 1 add', '2 sq 3 mul 1 add'][i];
  const b = ['3', '2 3 add', '3 sq', '2 cube', '3 2 mul 1 add', '3 sq 2 add'][i];
  const make = (base: string, power: number) =>
    base + [' sq', ' cube', ' sq sq', ' sq cube', ' cube cube', ' cube sq sq'][power];
  const power = [2, 3, 4, 6, 9, 12][i];
  const unit = a + ' ' + b + ' i mul add';
  const shift = 'X ' + b + ' sub';
  const left = 'I ' + a + ' E12 mul add',
    right = 'I ' + b + ' E21 mul add';
  const design = [
    [
      three + ' ' + two + ' add',
      three + ' ' + two + ' sub',
      three + ' ' + two + ' mul 1 sub',
      three + ' ' + two + ' 3 2 add mul add',
      three + ' ' + two + ' add 3 2 add mul',
      three + ' ' + two + ' mul 3 3 mul 1 add mul 1 add',
    ][i],
    make(a + ' ' + b + ' div', i) + ' ' + b + ' inv add',
    make(unit, i) + ' ' + unit + ' conj add',
    make(shift, i) + ' ' + a + ' X mul add',
    make(left + ' ' + right + ' mul', i),
  ][d];
  const hint = [
    'Use powers of 3 and 2. Try 3^' + (i + 6) + ' and 2^' + (9 - i) + ' as intermediate values.',
    'Start with (' +
      str(reference(a)[0]) +
      '/' +
      str(reference(b)[0]) +
      ')^' +
      power +
      ' and add a unit fraction.',
    'Add the conjugate of ' + str(reference(unit)[0]) + ' to its power of order ' + power + '.',
    'Add a multiple of X to (' + str(reference(shift)[0]) + ')^' + power + '.',
    'Multiply an upper shear of ' +
      str(reference(a)[0]) +
      ' by a lower shear of ' +
      str(reference(b)[0]) +
      ', then raise to power ' +
      power +
      '.',
  ][d];
  const target = reference(design)[0];
  return {
    d,
    recipe: design,
    name: 'Export ' + (i + 1),
    goal: str(target),
    hint,
    target,
    par: design.split(' ').length,
    count: 20,
    test: (v) => eq(v, target),
  };
}

const districts = ['Foundry', 'Refinery', 'Observatory', 'Mill', 'Assembly', 'Clockworks'];
const rounds = [2, 3, 4, 5, 6, 8, 10, 12];
export function expand(original: Mission[]): Mission[] {
  const all: Mission[] = [];
  designs.forEach((list, d) => {
    const branch = original.filter((m) => m.d === d);
    for (const [name, recipe, hint, goal, test] of list) {
      const isStream = d === 5;
      const count = isStream ? 12 : 8 + Math.floor(branch.length / 5) * 2;
      const expected = reference(recipe, isStream ? count + 2 : 1).slice(0, count);
      const target = expected[0];
      const desc = expected.slice(0, 4).map(str).join(', ') + ' …';
      branch.push({
        name,
        recipe,
        hint,
        d,
        count,
        par: recipe.split(' ').length,
        goal: goal ?? (isStream ? desc : str(target)),
        target: isStream || goal ? undefined : target,
        stream: isStream ? expected : undefined,
        test: test ?? ((v) => eq(v, target)),
      });
    }
    if (branch.length !== 24) throw Error('Missing orders ' + d);
    const queue = (
      d === 5 ? [0, 5, 6, 8, 9, 10, 14, 15, 16, 19, 21, 23] : [6, 8, 10, 11, 12, 13, 14, 15, 18, 20, 22, 23]
    ).map((i) => branch[i]);
    if (d < 5) for (let k = 0; k < 6; k++) queue[6 + k] = freight(d, k);
    rounds.forEach((n, j) => {
      const lanes = queue.slice(0, n);
      branch.push({
        name: districts[d] + ' ' + (j + 1),
        d,
        lanes,
        goal: n + ' production lines',
        count: d === 5 ? 12 : 12 + j * 4,
        par: lanes.reduce((sum, m) => sum + m.par, 0),
        hint: 'Each numbered depot needs its own line. Tap Depots to see the targets and jump between them. Expand your previous plant or import a saved layout into a free lane. Editing restarts all batches.',
        test: () => false,
      });
    });
    all.push(...branch);
  });
  return all;
}
export function legacyIndex(i: number) {
  if (i < 0) return i;
  return i < 160 && i % 32 < 5 ? Math.floor(i / 32) * 5 + (i % 32) : -99;
}
export function orderKey(i: number) {
  const old = legacyIndex(i);
  return old === -99 ? 'contract' + i : 'map' + old;
}
export function grade(best: number | undefined, par: number) {
  return !best ? 0 : best <= par ? 3 : best <= Math.ceil(par * 1.25) ? 2 : 1;
}
export function progressOf(records: (number | undefined)[], legacy = 0) {
  const totals = designs.map((_, d) => records.slice(d * 32, d * 32 + 32).filter(Boolean).length);
  const total = totals.reduce((a, b) => a + b, 0);
  const open = totals.map((_, d) => d <= legacy || d === 0 || totals[d] > 0 || totals[d - 1] >= 8);
  return { total, totals, open, cadence: total >= 24 ? 1 : total >= 8 ? 2 : 3 };
}
