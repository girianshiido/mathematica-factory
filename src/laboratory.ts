import { routingSlots } from './routing-lab';
import { congruenceSlots } from './congruence-lab';
import type { Task } from './inputs';
type Pair = [number, number];
const seq = (lo: number, hi: number) => Array.from({ length: hi - lo + 1 }, (_, i) => i + lo);
function scope(hi: number, pair = false, lo = 0) {
  const xs = seq(lo, hi);
  const domain = xs.flatMap((x) => (pair ? xs : [0]).map((y): Pair => [x, y]));
  return { domain, pair, range: lo + ' ≤ ' + (pair ? 'n, m' : 'n') + ' ≤ ' + hi + '.' };
}
const one = (xs: number[]) => xs.map((x): Pair => [x, 0]);
const wt = (x: number) => x.toString(2).split('1').length - 1;
function valuation(x: number) {
  let n = 0;
  while (x % 2 === 0) {
    n++;
    x /= 2;
  }
  return n;
}
function factors(x: number) {
  return seq(1, x).filter((d) => x % d === 0).length;
}
const stream = { ...scope(9), history: true, range: '0 ≤ u ≤ 9.' };
const word = scope(15, true),
  short = scope(7, true);
const pairs: Pair[] = [
  [0, 0],
  [7, 7],
  [5, 2],
  [4, 6],
];
const words: Pair[] = [
  [3, 5],
  [7, 8],
  [13, 9],
  [15, 0],
  [8, 8],
];
function task(
  s: ReturnType<typeof scope> & { history?: boolean },
  name: string,
  goal: string,
  par: number,
  brief: string,
  lead: string,
  hint: string,
  evaluate: Task['evaluate'],
  cases: Pair[],
  outputs = ['Result'],
): Task {
  return { ...s, name, goal, par, brief, lead, hint, evaluate, cases, outputs };
}
const gray = (x: number) => x ^ (x >> 1);
const binaryLead = 'Isolate each bit with a remainder by 2, then pass the quotient by 2 to the next stage.';
const bitHint =
  'Read bits from high to low. Rebuild the word by doubling the running result and adding the next bit.';
const weighted = 'A source of 1s feeding an Accumulator gives the row number, starting at 1.';
const bitInput = scope(31);
const ordered = { ...scope(12, true, 1), range: '1 ≤ m ≤ n ≤ 12.' };
ordered.domain = ordered.domain.filter(([x, y]) => y <= x);
const easy: Task[] = [
  task(
    scope(999),
    'Digital root',
    'Repeat digit sums',
    18,
    'Keep summing the decimal digits of n until one digit remains. Zero stays zero.',
    'Digit sums preserve one residue class modulo 9.',
    'Use 1 + ((n − 1) mod 9) for positive inputs. Subtract 9 × Comparator[=](n,0) to fix zero.',
    (x) => {
      while (x > 9) x = [...String(x)].reduce((s, d) => s + Number(d), 0);
      return [x];
    },
    one([0, 9, 10, 99, 999]),
  ),
  task(
    scope(63, false, 1),
    'Power of two',
    'Largest k with 2ᵏ | n',
    38,
    'Count the factors of 2 in n, including multiplicity. For example, 40 gives 3.',
    'Count the successive powers of 2 that divide n.',
    'Sum Comparator[=](n mod d, 0) for d = 2, 4, 8, 16, 32. Split the stream of divisors before doubling each one.',
    (x) => [valuation(x)],
    one([1, 3, 8, 32, 48]),
  ),
  task(
    scope(199),
    'Factorial press',
    'Trailing zeros of n!',
    12,
    'Find the number of trailing decimal zeros of n factorial. Include 0! = 1.',
    'The factors of 5 are scarcer than the factors of 2.',
    'Chain three quotients by 5. Add all three outputs to count the multiples of 5, 25 and 125.',
    (x) => {
      let n = 1n;
      for (let i = 2; i <= x; i++) n *= BigInt(i);
      return [String(n).match(/0*$/)![0].length];
    },
    one([0, 5, 24, 25, 125]),
  ),
  task(
    scope(12, false, 1),
    'Divisor register',
    'Count positive divisors',
    52,
    'Count all positive divisors of n, including 1 and n once each if they coincide.',
    'Every positive divisor except n is at most n/2.',
    'Count divisors 1 to 6 using zero remainders. Add 1 for n itself only when n ≥ 7, using (n + 6) div 13.',
    (x) => [factors(x)],
    one([1, 2, 4, 9, 12]),
  ),
  task(
    ordered,
    'Common cycle',
    'LCM of n and m',
    29,
    'Send the smallest positive multiple shared by both inputs.',
    'Relate the common multiple to the common divisor.',
    'Branch both inputs before Euclid’s workshop. Divide the product nm by the GCD using Quotient.',
    (x, y) => {
      let n = x;
      while (n % y) n += x;
      return [n];
    },
    [
      [8, 5],
      [10, 6],
      [9, 9],
      [12, 4],
    ],
  ),
  task(
    scope(99),
    'Combined payroll',
    'Sum multiples of 3 or 5',
    38,
    'Sum all positive integers at most n that are divisible by 3 or 5. Count each integer only once.',
    'Whole arithmetic progressions can be summed in a few operations. Which terms overlap?',
    'For d = 3, 5 and 15 set k = n div d and S(d) = dk(k+1) div 2. Send S(3) + S(5) − S(15).',
    (x) => [seq(1, x).reduce((s, k) => s + (k % 3 && k % 5 ? 0 : k), 0)],
    one([0, 3, 5, 15, 30]),
  ),
  task(
    scope(63),
    'Odd core',
    'Largest odd divisor',
    48,
    'Strip every factor of two from n. Send 0 for n = 0.',
    'Remove factors of 16, 4 and 2 in descending order when possible.',
    'For d = 16, 4, 2 use n div (1 + (d − 1) × Comparator[=](n mod d,0)). Chain the stages.',
    (x) => {
      while (x && x % 2 === 0) x /= 2;
      return [x];
    },
    one([0, 1, 16, 32, 48]),
  ),
];
const bits: Task[] = [
  task(
    scope(15),
    'Complement',
    'NOT n · 4 bits',
    6,
    'Flip all four bits, including leading zeros. Send the resulting unsigned integer.',
    'Which four-bit word has every bit set?',
    'Subtract n from 15. Build 15 as 3 × (2 + 3).',
    (x) => [15 ^ x],
    one([0, 1, 7, 8, 15]),
  ),
  task(
    short,
    'Intersection',
    'n AND m · 3 bits',
    29,
    'Set a bit precisely when both corresponding input bits are 1.',
    binaryLead,
    'Multiply each matching bit pair. ' + bitHint,
    (x, y) => [x & y],
    pairs,
  ),
  task(
    short,
    'Union',
    'n OR m · 3 bits',
    33,
    'Set a bit if either input has it set, including when both do.',
    'An ordinary sum overcounts the common bits.',
    'Compute W = n AND m by multiplying corresponding bits and recombining. Deliver n + m − W.',
    (x, y) => [x | y],
    pairs,
  ),
  task(
    word,
    'Exclusive choice',
    'n XOR m · 4 bits',
    51,
    'Set a bit exactly when the two input bits differ.',
    'What is the parity of the sum of two bits?',
    'Use (a+b) mod 2 at each bit. ' + bitHint,
    (x, y) => [x ^ y],
    words,
  ),
  task(
    word,
    'Rejection',
    'n NAND m · 4 bits',
    49,
    'Flip the four bits of the bitwise AND. Keep leading zeros before flipping.',
    'First find which positions must be zero.',
    'Build n AND m by multiplying bit pairs. Subtract this four-bit word from 15.',
    (x, y) => [15 ^ (x & y)],
    words,
  ),
  task(
    scope(15),
    'Mirror bus',
    'Reverse 4 bits',
    24,
    'Read the four-bit word backwards. For example, 3 is 0011 and gives 1100, or 12.',
    binaryLead,
    'Start with the low bit. Double the result and add the next bit, three times.',
    (x) => [parseInt(x.toString(2).padStart(4, '0').split('').reverse().join(''), 2)],
    one([0, 1, 3, 8, 15]),
  ),
  task(
    word,
    'Mismatch',
    'Hamming distance',
    45,
    'Count positions where the four-bit representations differ.',
    'Give each disagreement the same weight.',
    'Add the four values (a+b) mod 2 for matching pairs of bits.',
    (x, y) => [wt(x ^ y)],
    words,
  ),
  task(
    bitInput,
    'Gray encoder',
    'Binary → Gray · 5 bits',
    48,
    'Produce the reflected Gray code of n. Start with 0,1. To add a bit, prefix the list with 0 and its reverse with 1, then concatenate. Index from zero.',
    'Adjacent binary digits determine a Gray digit.',
    'The top bit stays unchanged. For each lower bit, use the parity of that bit plus its immediate higher neighbour. ' +
      bitHint,
    (x) => [gray(x)],
    one([0, 1, 2, 7, 16, 31]),
  ),
  task(
    bitInput,
    'Gray decoder',
    'Gray → binary · 5 bits',
    48,
    'Treat n as a reflected Gray word. Recover its zero-based index in the sequence from Gray encoder.',
    'Start from the most significant bit. Each 1 in the Gray word toggles the decoded bit.',
    'Copy the first bit. Each next decoded bit is the sum of the preceding decoded bit and the incoming Gray bit modulo 2. ' +
      bitHint,
    (x) => [seq(0, 31).find((n) => gray(n) === x)!],
    one([0, 1, 3, 7, 16, 31]),
  ),
  task(
    word,
    'Overflow',
    '4-bit sum and carry',
    10,
    'Send the low four bits of n + m to depot 1 and the carry out of the word to depot 2.',
    'Which modulus discards the overflow?',
    'Split n + m. Use Remainder and Quotient with a shared 16.',
    (x, y) => [(x + y) & 15, (x + y) >> 4],
    [
      [0, 0],
      [7, 8],
      [9, 7],
      [15, 15],
    ],
    ['Sum', 'Carry'],
  ),
  task(
    short,
    'Interleave',
    'Weave n and m · 3 bits',
    35,
    'Build a six-bit word. From most significant to least significant, use n₂ m₂ n₁ m₁ n₀ m₀.',
    'Each pair of digits forms one base-four digit.',
    'Extract three bits per input. Read from the top, doubling before appending each successive bit, alternating n and m.',
    (x, y) => [seq(0, 2).reduce((s, i) => s + (((x >> i) & 1) * 2 + ((y >> i) & 1)) * 4 ** i, 0)],
    pairs,
  ),
];
const others: Task[] = [
  task(
    scope(11, true),
    'Clockwise race',
    'Shortest clock distance',
    21,
    'Return the smaller number of steps between n and m around a twelve-position dial. Either direction is allowed.',
    'Compute both directed distances, then take the minimum.',
    'Use a = (n−m) mod 12, b = 12−a and d = a−b. Send b − d × (d div 16).',
    (x, y) => [Math.min(Math.abs(x - y), 12 - Math.abs(x - y))],
    [
      [11, 0],
      [0, 11],
      [1, 7],
      [5, 5],
    ],
  ),
  task(
    scope(99),
    'Change machine',
    'Fewest 1, 3 and 4 coins',
    10,
    'Pay n with the fewest coins of values 1, 3 and 4. Unlimited supplies.',
    'For 6, two threes beat a four and two ones. Which totals cannot be paid with the theoretical minimum?',
    'Start from (n + 3) div 4. Add Comparator[=](n,2) for the single exception.',
    (x) => {
      const dp = [0];
      for (let i = 1; i <= x; i++)
        dp.push(1 + Math.min(...[1, 3, 4].filter((d) => d <= i).map((d) => dp[i - d])));
      return [dp[x]];
    },
    one([0, 2, 5, 6, 9, 10]),
  ),
  task(
    scope(999),
    'Decimal lock',
    'Palindrome within 3 digits',
    26,
    'Send 1 if the decimal writing of n is a palindrome, otherwise 0. No leading zeros.',
    'The matching test depends on the number of digits.',
    'Let p = n div 10 and a = p div 10. Compare the units digit with a when a > 0, otherwise p when p > 0, otherwise n. Switch with equality flags.',
    (x) => [Number(String(x) === String(x).split('').reverse().join(''))],
    one([0, 7, 10, 11, 101, 110, 999]),
  ),
  task(
    stream,
    'Peak watch',
    'Strict local peaks',
    20,
    'For each new value, send 1 if the preceding value is strictly higher than both neighbours. Send 0 for the first two rows.',
    'Delay a copy twice to compare three consecutive values.',
    'Use Lag for the previous value p and another Lag for q. Multiply the quotients (u−p) div 10 and (q−p) div 10. Suppress row two with a delayed stream of ones delayed twice.',
    (x, y, r) => [Number(r.length > 2 && r.at(-2)!.input[0] > Math.max(x, r.at(-3)!.input[0]))],
    one([6, 1, 7, 7, 2, 8, 0]),
  ),
  task(
    stream,
    'Moving window',
    'Last three · variance × 9',
    22,
    'Send nine times the population variance of the last three values, padding missing values with zero on the left.',
    'Three times the sum of squares differs from the square of the sum.',
    'Use u, Lag(u), Lag(Lag(u)). Send 3 times their sum of squares minus the square of their sum.',
    (x, y, r) => {
      const a = [0, 0, ...r.map((v) => v.input[0])].slice(-3);
      return [a.reduce((s, n, j) => s + (n - a[(j + 1) % 3]) ** 2, 0)];
    },
    one([3, 3, 3, 0, 9]),
  ),
  task(
    stream,
    'Convoy',
    'Weighted prefixes',
    2,
    'After n rows, send nu₁ + (n−1)u₂ + … + uₙ. The oldest value has the largest weight.',
    'How much does the answer increase when the next value arrives?',
    'Chain two Sum accumulators. The second keeps adding each prefix sum.',
    (x, y, r) => [r.reduce((s, a, i) => s + (r.length - i) * a.input[0], 0)],
    one([2, 0, 1, 3]),
  ),
];
export const PROBES = 5;
export function query(task: Task, values: number[]) {
  const rows: { input: number[] }[] = [];
  const samples = task.history ? values.map((x) => [x]) : [values];
  return samples.map((input) => {
    rows.push({ input });
    return task.evaluate(input[0], input[1] ?? 0, rows)[0];
  });
}
export function probeError(task: Task, history: number[][], values: number[]) {
  if (!task.box) return 'Choose a black box.';
  if (task.history ? values.length < 1 || values.length > 6 : values.length !== (task.pair ? 2 : 1))
    return task.history ? 'Enter one to six values.' : 'Enter each input.';
  if (
    !values.every(Number.isSafeInteger) ||
    !values.every((x, i) =>
      task.history || i === 0
        ? task.domain!.some((d) => d[0] === x)
        : task.domain!.some((d) => d[0] === values[0] && d[1] === x),
    )
  )
    return 'Use whole numbers in the range shown.';
  if (history.concat(task.box).some((row) => row.join(',') === values.join(',')))
    return 'Already tested. Choose another input.';
  if (history.length >= PROBES) return 'All five probes used.';
  return '';
}
const boxes: Task[] = [];
function box(
  spec: ReturnType<typeof scope> & { history?: boolean },
  examples: number[][],
  par: number,
  lead: string,
  hint: string,
  fn: Task['evaluate'],
) {
  const number = boxes.length + 1;
  boxes.push({
    ...spec,
    box: examples,
    par,
    lead,
    hint,
    evaluate: fn,
    outputs: ['Result'],
    name:
      (spec.history ? 'Silent stream ' : 'Black box ') +
      String(spec.history ? number - 12 : number).padStart(2, '0'),
    goal: spec.history ? 'Infer the sequence' : 'Infer the rule',
    brief: spec.history
      ? 'Build a line that reproduces every output in order. Each probe starts with empty memory. The factory must pass a hidden sequence of 24 values and additional independent 24-row histories.'
      : 'Reproduce this rule for all ' + spec.domain.length + ' possible inputs. Each row is independent.',
  });
}
const single = (...xs: number[]) => xs.map((n) => [n]);
box(
  scope(99),
  single(7, 15, 20, 46, 73, 99),
  10,
  'Pay attention to decimal positions.',
  'Add n div 10 to n mod 10.',
  (x) => [Math.floor(x / 10) + (x % 10)],
);
box(
  scope(63, false, 1),
  single(3, 6, 12, 16, 24, 40),
  38,
  'All odd inputs produce zero.',
  'Count the powers 2,4,8,16,32 dividing n. Use Comparator in = mode on each remainder.',
  (x) => [valuation(x)],
);
box(
  scope(9, true),
  [
    [1, 4],
    [5, 2],
    [3, 3],
    [8, 7],
    [0, 9],
    [9, 9],
  ],
  13,
  'The order of the two inputs matters more than their size.',
  'Return the sign of n−m using ((n−m) div 10) − ((m−n) div 10).',
  (x, y) => [Math.sign(x - y)],
);
box(
  scope(99),
  single(3, 10, 12, 34, 43, 99),
  14,
  'Exchanging digits changes nothing. Look at one-digit examples.',
  'Split the tens and units streams. Square each digit and add.',
  (x) => [Math.floor(x / 10) ** 2 + (x % 10) ** 2],
);
box(
  scope(11, true),
  [
    [1, 8],
    [11, 1],
    [9, 9],
    [0, 6],
    [3, 11],
    [2, 1],
  ],
  7,
  'Lay the inputs out on a dial. Direction matters.',
  'Send (m − n) mod 12. Use a positive divisor.',
  (x, y) => [(y - x + 12) % 12],
);
box(
  scope(36, false, 1),
  single(1, 8, 10, 18, 25, 30),
  24,
  'Some composites pass and some fail. Look for repeated prime factors.',
  'The answer is 1 for square-free integers. Multiply the remainders modulo 4, 9 and 25. Subtract Comparator[=](product,0) from 1.',
  (x) => [Number(![4, 9, 25].some((d) => x % d === 0))],
);
box(
  scope(12, true, 1),
  [
    [2, 8],
    [8, 5],
    [12, 9],
    [6, 9],
    [8, 12],
    [7, 7],
  ],
  33,
  'The output divides both inputs.',
  'Use Euclid’s workshop with four protected stages after the initial remainder, since either input may be larger.',
  (x, y) => {
    while (y) [x, y] = [y, x % y];
    return [x];
  },
);
box(
  word,
  [
    [3, 5],
    [7, 8],
    [13, 9],
    [15, 0],
    [10, 5],
    [6, 6],
  ],
  45,
  'Compare the corresponding positions of four-bit words.',
  'Count the differing bits. Sum (a + b) mod 2 for the four bit pairs.',
  (x, y) => [wt(x ^ y)],
);
box(
  short,
  [
    [1, 1],
    [3, 1],
    [7, 1],
    [5, 2],
    [4, 4],
    [6, 5],
  ],
  35,
  'Write out a column addition in base two. Watch what passes to the next column.',
  'Count the carries. Start with (n₀ + m₀) div 2. Add each carry to the next pair of bits before dividing by 2. Sum all three carries.',
  (x, y) => [wt(x) + wt(y) - wt(x + y)],
);
box(
  scope(20, false, 1),
  single(1, 2, 4, 7, 12, 16),
  92,
  'Primes have the same output. Squares have an odd output.',
  'Count positive divisors. Test 1 through 10, and add (n + 10) div 21 to count n itself when it exceeds 10.',
  (x) => [factors(x)],
);
box(
  scope(63),
  single(1, 2, 5, 8, 11, 18),
  14,
  'Separate the even and odd inputs before fitting the two patterns.',
  'Set h = n div 2. Send h + (n mod 2) × (2n + h + 2).',
  (x) => [x % 2 ? 3 * x + 1 : x / 2],
);
box(
  word,
  [
    [1, 0],
    [0, 2],
    [3, 4],
    [4, 3],
    [7, 7],
    [9, 10],
  ],
  11,
  'The inputs are interchangeable. Increasing either by 7 preserves the output.',
  'Square both inputs, add the results and take the remainder modulo 7.',
  (x, y) => [(x * x + y * y) % 7],
);
box(
  stream,
  [[4, 7, 2, 8, 3, 6]],
  3,
  'Only one earlier value is needed.',
  'Add u and Lag(u). Each sequence starts with a previous value of zero.',
  (x, y, r) => [x + (r.at(-2)?.input[0] ?? 0)],
);
box(
  stream,
  [[2, 5, 5, 1, 3, 6]],
  6,
  'Repeated inputs leave the total unchanged. Compare successive outputs.',
  'Subtract Lag(u) from u. Square the difference and accumulate. The previous value starts at zero.',
  (x, y, r) => [r.reduce((s, v, i) => s + (v.input[0] - (r[i - 1]?.input[0] ?? 0)) ** 2, 0)],
);
box(
  stream,
  [[2, 0, 1, 4, 1, 2]],
  4,
  'The change in output depends on the position of the new input.',
  weighted + ' Multiply by u and accumulate.',
  (x, y, r) => [r.reduce((s, v, i) => s + (i + 1) * v.input[0], 0)],
);
box(
  stream,
  [[2, 3, 1, 0, 4, 2]],
  5,
  'Each new value interacts with every earlier value once.',
  'Sum all pair products. Multiply u by the previous prefix sum using Lag(Sum(u)), then accumulate the products.',
  (x, y, r) => {
    let s = 0;
    for (let i = 1; i < r.length; i++) for (let j = 0; j < i; j++) s += r[i].input[0] * r[j].input[0];
    return [s];
  },
);
export const additions = [...easy, ...bits, ...others, ...boxes];
// IDs are stable storage slots, independent of the order shown in the menu.
export const sections = [
  {
    name: 'Foundations',
    ids: [1, 8, 12, 11],
    intro: 'Start with remainder, shipment rounding, Euclidean division and balanced digits. Inputs use n, m or the symbols in the order. Choose any section to skip ahead.',
  },
  {
    name: 'Number theory',
    ids: [33, 34, 35, 36, 13, 14, 37, 15, 16, 38, 39, 17],
    intro: 'Build one circuit for every input. Check bounds and edge cases in the batch log.',
  },
  {
    name: 'Bit algorithms',
    ids: [40, 49, 23, 41, 42, 43, 44, 45, 46, 47, 48, 50],
    intro: 'Use integer machines to process bits. All words are unsigned, including leading zeros.',
  },
  {
    name: 'Algorithms',
    ids: [18, 19, 51, 52, 53, 20, 21, 22, 24, 25, 26, 27],
    intro: 'Test extreme cases and build reusable stages. Crossings are free.',
  },
  {
    name: 'State & memory',
    ids: [56, 28, 54, 55, 29, 30, 31, 32],
    intro: 'Input streams u and v carry successive terms. Each answer depends on earlier rows. Lag returns the previous value, starting at zero.',
  },
  {
    name: 'Mystery Lab',
    ids: seq(57, 68),
    intro:
      'Study six examples. Choose five more inputs yourself. Your factory must pass every possible case.',
  },
  {
    name: 'Mystery Streams',
    ids: seq(69, 72),
    intro: 'Probe with a sequence of up to six values. Reproduce the rule on independent longer hidden streams.',
  },
];
// New typed sections append immutable slot IDs. The historical 64 order
// numbers, archive IDs and calendar permutation are unchanged.
export const integerSectionCount=sections.length;
sections.push(
  {name:'Rationals',ids:seq(73,80),intro:'Exact rational inputs q and r. Handle signs, fractions, inequalities and nonlinear maps.'},
  {name:'Complex numbers',ids:seq(81,88),intro:'Gaussian inputs z and w, exact radicals and complex geometry. In equation tasks, coefficients may be a and b.'},
  {name:'Polynomials',ids:seq(89,96),intro:'Blue P and Q supply whole polynomials; blue a supplies an evaluation point. Green X is the formal indeterminate. Process the entire object.'},
  {name:'Matrices',ids:seq(97,104),intro:'Matrix inputs A and B vary across rows. Mixed inputs use their own symbols, such as P or λ. Preserve multiplication order and handle singular cases.'},
);
export const routingSection=sections.length;
sections.push({name:'Stream routing',ids:routingSlots.filter(s=>s!==107),intro:'Demultiplex interleaved streams, combine consecutive inputs into blocks and deliver only the required outputs. Distributor is available without research.'});
export const congruenceSection=sections.length;
sections.push({name:'Congruences',ids:congruenceSlots,intro:'Check simultaneous congruences, route or sieve variable inputs, and reconstruct residues using the Chinese remainder theorem. Every admissible input is independently validated.'});
export const labIds = sections.flatMap((s) => s.ids);
export const archive = [2, 3, 4, 5, 6, 7, 9, 10, 107];
