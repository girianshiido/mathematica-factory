import type { Task } from './inputs';

type Pair = [number, number];
type RecordRow = { input: number[] };
function range(start: number, end: number) {
  return Array.from({ length: end - start + 1 }, (_, i) => start + i);
}
function grid(xs: number[], ys = [0], accept = (x: number, y: number) => true): Pair[] {
  return xs.flatMap((x) => ys.filter((y) => accept(x, y)).map((y): Pair => [x, y]));
}
function digits(n: number) {
  return [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10];
}
function twiceArea(a: number[], b: number[], c = [0, 0]) {
  return (a[0] - c[0]) * (b[1] - c[1]) - (a[1] - c[1]) * (b[0] - c[0]);
}
function pairs(rows: RecordRow[], f: (a: number[], b: number[]) => number) {
  let answer = 0;
  for (let j = 1; j < rows.length; j++) for (let i = 0; i < j; i++) answer += f(rows[i].input, rows[j].input);
  return answer;
}
const xy = grid(range(-3, 3), range(-3, 3));
const points = { pair: true, domain: xy, history: true, range: '−3 ≤ u, v ≤ 3.' };
const byte = { domain: grid(range(0, 255)), range: '0 ≤ n ≤ 255.' };
const decimal = { domain: grid(range(100, 999)), range: '100 ≤ n ≤ 999.' };
type Challenge = Task & Required<Pick<Task, 'range' | 'brief' | 'lead' | 'domain'>>;
// Expected outputs use direct definitions, independent of the factories tested in lab-tests.ts.
export const advanced: Challenge[] = [
  {
    name: 'Lowest terms',
    goal: 'Reduce n / m',
    par: 34,
    pair: true,
    range: '1 ≤ m ≤ n ≤ 12.',
    domain: grid(range(1, 12), range(1, 12), (x, y) => y <= x),
    cases: [
      [8, 5],
      [12, 4],
      [9, 9],
      [10, 6],
    ],
    outputs: ['Numerator', 'Denominator'],
    brief:
      'Write n/m in lowest terms. Send the numerator to depot 1 and the positive denominator to depot 2.',
    lead: 'What quantity can divide both streams and leave no further common factor?',
    hint: 'Copy n and m before Euclid’s workshop. Compute g = gcd(n,m) on one branch. Split g and feed the two copies to the divisors of n div g and m div g.',
    evaluate: (x, y) => {
      let g = y;
      while (x % g || y % g) g--;
      return [x / g, y / g];
    },
  },
  {
    name: 'Two clocks',
    symbols: ['r','s'],
    goal: 'N mod 7 = r, N mod 9 = s',
    par: 17,
    pair: true,
    range: '0 ≤ r < 7 and 0 ≤ s < 9.',
    domain: grid(range(0, 6), range(0, 8)),
    cases: [
      [6, 8],
      [0, 0],
      [1, 0],
      [0, 1],
    ],
    outputs: ['Least nonnegative N'],
    brief: 'Two clocks show r and s. Find the first tick N ≥ 0 giving both readings, starting from zero.',
    lead: 'Start with the nine-hour reading. Adding whole turns of that clock changes only the other reading.',
    hint: 'Write N = s + 9k. Since 9 × 4 leaves 1 modulo 7, take k = (4 × (r − s)) mod 7. Use the nonnegative remainder even for negative differences.',
    evaluate: (x, y) => {
      let n = x;
      while (n % 9 !== y) n += 7;
      return [n];
    },
  },
  {
    name: 'Prime inspection',
    goal: 'Prime → 1, composite → 0',
    par: 26,
    range: '11 ≤ n ≤ 120.',
    domain: grid(range(11, 120)),
    cases: [
      [11, 0],
      [49, 0],
      [77, 0],
      [119, 0],
      [113, 0],
    ],
    outputs: ['Prime indicator'],
    brief: 'Send 1 precisely when n has exactly two positive divisors. Send 0 otherwise.',
    lead: 'A composite number has a prime divisor at most its square root. How many primes can matter here?',
    hint: 'Multiply the four remainders of n modulo 2, 3, 5 and 7. Subtract Comparator[=](product, 0) from 1. No input is itself one of those four primes.',
    evaluate: (x) => [Number(!range(2, x - 1).some((d) => x % d === 0))],
  },
  {
    name: 'Vanishing digits',
    symbols: ['n','k'],
    goal: 'Trailing zeros of C(n,k)',
    par: 93,
    pair: true,
    range: '0 ≤ k ≤ n ≤ 49.',
    domain: grid(range(0, 49), range(0, 49), (x, y) => y <= x),
    cases: [
      [25, 2],
      [10, 3],
      [32, 1],
      [49, 24],
      [25, 0],
    ],
    outputs: ['Trailing zeros'],
    brief: 'Count the zeros at the end of the decimal expansion of the binomial coefficient C(n,k).',
    lead: 'Count factors of 2 and 5 separately. How many multiples of each prime power occur in a factorial?',
    hint: 'For p = 2 and 5, form F(t) = (t div p) + (t div p²) + … over prime powers up to 49 by chaining quotients. The exponent is F(n) − F(k) − F(n − k). Call these a and b. Set d = a − b and send b − d × (d div 9).',
    evaluate: (x, y) => {
      let c = 1;
      for (let i = 1; i <= y; i++) c = (c * (x - i + 1)) / i;
      let z = 0;
      while (c % 10 === 0) {
        z++;
        c /= 10;
      }
      return [z];
    },
  },
  {
    name: 'Sorting gate',
    goal: 'Min → 1, max → 2',
    par: 14,
    pair: true,
    range: '−12 ≤ n, m ≤ 12.',
    domain: grid(range(-12, 12), range(-12, 12)),
    cases: [
      [-12, 12],
      [12, -12],
      [-5, -5],
      [-5, -9],
    ],
    outputs: ['Smaller value', 'Larger value'],
    brief:
      'Sort each pair. The first depot takes the smaller value, the second the larger. Send equal inputs to both.',
    lead: 'A Euclidean quotient with a large positive divisor distinguishes negative values from nonnegative ones.',
    hint: 'Set d = n − m. Build a divisor 27. The quotient d div 27 is −1 or 0. Put t = d × (d div 27). Send m − t to the lower-value depot and n + t to the other.',
    evaluate: (x, y) => [Math.min(x, y), Math.max(x, y)],
  },
  {
    name: 'Halfway rule',
    goal: 'Round n / m · ties to even',
    par: 17,
    pair: true,
    range: '−24 ≤ n ≤ 24 and 1 ≤ m ≤ 8.',
    domain: grid(range(-24, 24), range(1, 8)),
    cases: [
      [-5, 2],
      [-3, 2],
      [5, 2],
      [7, 2],
      [-1, 3],
    ],
    outputs: ['Nearest integer'],
    brief:
      'Send the nearest integer to n/m. If two integers are equally close, choose the even one. For example, −2.5 gives −2.',
    lead: 'Separate the integer part and the remainder. Exactly halfway, the parity of the integer part matters.',
    hint: 'Use q = n div m and t = 2 × (n mod m). Form u = q + (t div m). Subtract Comparator[=](t,m) × (u mod 2) from u.',
    evaluate: (x, y) => {
      const a = x / y,
        l = Math.floor(a);
      return [a - l === 0.5 ? l + Math.abs(l % 2) : Math.round(a) || 0];
    },
  },
  {
    name: 'Hailstone relay',
    goal: 'Four Collatz steps',
    par: 56,
    range: '1 ≤ n ≤ 128.',
    domain: grid(range(1, 128)),
    cases: [
      [1, 0],
      [16, 0],
      [27, 0],
      [7, 0],
    ],
    outputs: ['Fourth iterate'],
    brief:
      'Start at n. Halve an even value or replace an odd value by three times the value plus one. Repeat for exactly four steps, even if you reach 1.',
    lead: 'Use the parity bit as a switch. Build a reusable block with a single input and a single output.',
    hint: 'For n, compute b = n mod 2. A stage can output n div 2 + b × (2n + n div 2 + 2). Copy the stage three times and connect them in series.',
    evaluate: (x) => {
      for (let i = 0; i < 4; i++) x = x % 2 ? 3 * x + 1 : x / 2;
      return [x];
    },
  },
  {
    name: 'Exact postage',
    goal: 'Fewest 4s and 7s',
    par: 32,
    range: '0 ≤ n ≤ 99.',
    domain: grid(range(0, 99)),
    cases: [
      [0, 0],
      [8, 0],
      [17, 0],
      [18, 0],
      [28, 0],
    ],
    outputs: ['Minimum count or −1'],
    brief:
      'Pay exactly n with stamps worth 4 or 7. Send the fewest stamps possible, or −1 if impossible. Zero costs zero stamps.',
    lead: 'Minimizing the total count means minimizing the number of 4s. Work modulo 7 before checking feasibility.',
    hint: 'The least candidate count of 4s is a = (2n) mod 7. Set b = (n − 4a) div 7. For negative b return −1. With s = b div 27, use (a + b + 1) × (1 + s) − 1.',
    evaluate: (x) => {
      let best = Infinity;
      for (let a = 0; 4 * a <= x; a++) if ((x - 4 * a) % 7 === 0) best = Math.min(best, a + (x - 4 * a) / 7);
      return [Number.isFinite(best) ? best : -1];
    },
  },
  {
    name: 'Last seat',
    goal: 'Josephus · step 2',
    par: 68,
    range: '1 ≤ n ≤ 63.',
    domain: grid(range(1, 63)),
    cases: [
      [1, 0],
      [16, 0],
      [31, 0],
      [32, 0],
      [33, 0],
    ],
    outputs: ['Surviving seat'],
    brief:
      'Number n seats from 1 to n around a circle. Remove seat 2 first, then skip one survivor and remove the next until one is left. For n = 1, send 1.',
    lead: 'Study what happens when the number of seats doubles. The answer resets at powers of two.',
    hint: 'Find the highest power p of 2 no greater than n. Start at 1 and add d/2 for each d = 2, 4, 8, 16, 32 with n div d nonzero. Deliver 2(n − p) + 1.',
    evaluate: (x) => {
      const a = range(1, x);
      let i = 0;
      while (a.length > 1) {
        i = (i + 1) % a.length;
        a.splice(i, 1);
      }
      return [a[0]];
    },
  },
  {
    name: 'Bit census',
    goal: 'Ones in binary n',
    par: 28,
    ...byte,
    cases: [
      [0, 0],
      [128, 0],
      [127, 0],
      [255, 0],
      [170, 0],
    ],
    outputs: ['Number of ones'],
    brief: 'Count the 1s in the binary representation of n. For example, 13 is 1101 in binary, so send 3.',
    lead: 'Each quotient by 2 discards exactly one bit. There is also a way to count the bits using only quotients and subtraction.',
    hint: 'Form q₁ = n div 2, q₂ = q₁ div 2 and so on through q₇. Send n − (q₁ + … + q₇). A bit of weight 2ᵏ contributes 2ᵏ − 1 to the sum.',
    evaluate: (x) => [x.toString(2).split('1').length - 1],
  },
  {
    name: 'Next mirror',
    goal: 'Next palindrome > n',
    par: 34,
    ...decimal,
    cases: [
      [100, 0],
      [101, 0],
      [199, 0],
      [999, 0],
      [990, 0],
    ],
    outputs: ['Next palindrome'],
    brief: 'Find the smallest decimal palindrome strictly greater than n. The answer may have four digits.',
    lead: 'Reflect the leftmost digit onto the right. When is it necessary to increment the two-digit prefix first?',
    hint: 'Let a = n div 100, c = n mod 10. Set p = n div 10 + 1 + ((c − a) div 10). The candidate is 10p + (p div 10). When p = 100, subtract 9 to get 1001.',
    evaluate: (x) => {
      do x++;
      while (String(x) !== String(x).split('').reverse().join(''));
      return [x];
    },
  },
  {
    name: 'Kaprekar mill',
    goal: 'Descending − ascending',
    par: 54,
    ...decimal,
    cases: [
      [100, 0],
      [909, 0],
      [555, 0],
      [352, 0],
      [495, 0],
    ],
    outputs: ['Digit rearrangement gap'],
    brief:
      'Rearrange the three digits of n in descending and ascending order. Subtract the smaller number from the larger. Keep leading zeros. Perform one step.',
    lead: 'The middle digit cancels. Only the gap between the largest and smallest digits matters.',
    hint: 'Extract a,b,c. The answer is 99 × (|a−b| + |b−c| + |c−a|) div 2. To make |d| for a digit difference, use d × (1 + 2 × (d div 10)).',
    evaluate: (x) => {
      let [a, b, c] = digits(x).sort((a, b) => a - b);
      return [100 * c + 10 * b + a - (100 * a + 10 * b + c)];
    },
  },
  {
    name: 'Square cutter',
    goal: 'n = r² + s · largest r',
    par: 67,
    ...byte,
    cases: [
      [0, 0],
      [1, 0],
      [143, 0],
      [144, 0],
      [255, 0],
    ],
    outputs: ['Integer square root', 'Remainder'],
    brief: 'Find the largest nonnegative r with r² ≤ n. Send r to depot 1 and n − r² to depot 2.',
    lead: 'Determine the four binary digits of the root from the largest to the smallest. A rejected digit must leave the partial root unchanged.',
    hint: 'Try adding 8, 4, 2 and 1 in turn. For a candidate t, 1 + ((n − t²) div 256) is the keep bit. Multiply it by the increment. Split the final root to compute the remainder.',
    evaluate: (x) => {
      const r = Math.floor(Math.sqrt(x));
      return [r, x - r * r];
    },
  },
  {
    name: 'Diagonal address',
    goal: 'Invert Cantor pairing',
    par: 91,
    range: '0 ≤ n ≤ 119.',
    domain: grid(range(0, 119)),
    cases: [
      [0, 0],
      [1, 0],
      [2, 0],
      [104, 0],
      [105, 0],
      [119, 0],
    ],
    outputs: ['First coordinate', 'Second coordinate'],
    brief:
      'Recover the unique nonnegative pair (a,b) with n = (a+b)(a+b+1)/2 + b. Send a to depot 1 and b to depot 2.',
    lead: 'Each diagonal a+b = t starts at a triangular number. Find which diagonal contains n.',
    hint: 'Find the greatest t with t(t+1)/2 ≤ n. Try the increments 8, 4, 2, 1. For a candidate u, the keep bit is 1 + ((n − u(u+1)/2) div 128). Send t − b and b, where b = n − t(t+1)/2.',
    evaluate: (x) => {
      let a = 0,
        b = 0;
      while (x--) {
        if (a) {
          a--;
          b++;
        } else {
          a = b + 1;
          b = 0;
        }
      }
      return [a, b];
    },
  },
  {
    name: 'Out of order',
    goal: 'Count inversions so far',
    par: 6,
    history: true,
    range: 'u is 0 or 1.',
    domain: grid([0, 1]),
    cases: [
      [1, 0],
      [0, 0],
      [0, 0],
      [1, 0],
    ],
    outputs: ['Running inversion count'],
    brief:
      'After each row, count all index pairs i < j seen so far with uᵢ = 1 and uⱼ = 0. Include the current row. Restart at zero for each batch.',
    lead: 'A new 1 never creates an inversion. How many new pairs does a 0 create?',
    hint: 'Split u. Use Accumulator in Sum mode to count the ones. Multiply that count by 1 − u, then accumulate this product on a second machine.',
    evaluate: (_x, _y, rows) => [pairs(rows, (a, b) => Number(a[0] > b[0]))],
  },
  {
    name: 'Spread meter',
    goal: 'Sum of squared gaps',
    par: 11,
    history: true,
    range: '−9 ≤ u ≤ 9.',
    domain: grid(range(-9, 9)),
    cases: [
      [3, 0],
      [3, 0],
      [-2, 0],
    ],
    outputs: ['Running sum of squared gaps'],
    brief:
      'After every row, sum (uᵢ − uⱼ)² over all pairs i < j seen so far. The first result is zero. Include repeated values as separate rows.',
    lead: 'Expand the squares and collect equal terms. Three running totals suffice.',
    hint: 'Use Sum accumulators for n = Σ1, S = Σu and Q = Σ(u²). Send nQ − S². The counter can come from an ordinary source of 1s.',
    evaluate: (_x, _y, rows) => [pairs(rows, (a, b) => (a[0] - b[0]) ** 2)],
  },
  {
    name: 'Surveyor',
    goal: 'Signed double area',
    par: 8,
    ...points,
    cases: [
      [2, 0],
      [0, 2],
      [-2, 0],
      [0, -2],
    ],
    outputs: ['Signed double area'],
    brief:
      'Each pair (u,v) is a displacement from your last position, starting at (0,0). After each step, close the path to the origin and send twice its signed area. Counterclockwise is positive. Keep walking from the last position.',
    lead: 'Each step contributes one oriented triangle. The closing edge to the origin contributes zero.',
    hint: 'Accumulate u and v as position coordinates A and B. At each row, form Av − Bu with the current displacement. Accumulate that difference. Using the updated position works since uv − vu cancels.',
    evaluate: (_x, _y, rows) => {
      let a = 0,
        b = 0,
        s = 0;
      for (const {
        input: [x, y],
      } of rows) {
        s += a * y - b * x;
        a += x;
        b += y;
      }
      return [s];
    },
  },
  {
    name: 'Vector fan',
    goal: 'Squared parallelogram areas',
    par: 14,
    ...points,
    cases: [
      [1, 2],
      [-1, -2],
      [2, 1],
      [0, 0],
    ],
    outputs: ['Running sum of squared areas'],
    brief:
      'Treat each row as a vector. For all pairs i < j received so far, sum the squares of the areas of their parallelograms. Send the new total after every row.',
    lead: 'Expand (uᵢvⱼ − uⱼvᵢ)². A determinant of order two collects all the pairs at once.',
    hint: 'Accumulate A = Σu², B = Σuv and C = Σv² on three lines. Send AC − B². Do not square a sum in place of summing the squares.',
    evaluate: (_x, _y, rows) => [pairs(rows, (a, b) => twiceArea(a, b) ** 2)],
  },
  {
    name: 'Triangle census',
    goal: 'Triples · Σ(2A)²',
    par: 39,
    ...points,
    cases: [
      [1, 1],
      [2, 2],
      [3, 3],
      [0, -1],
    ],
    outputs: ['Running sum over triangles'],
    brief:
      'Treat each row as a point. After every row, sum the squares of the doubled areas of all triangles formed by three distinct row indices i < j < k. Send zero for the first two rows. A unit right triangle contributes 1.',
    lead: 'Lift each point to the vector (1,u,v). The determinant of three such vectors is twice the signed area. Apply Cauchy–Binet.',
    hint: 'Use six running sums n = Σ1, A = Σu, B = Σv, C = Σu², D = Σuv, E = Σv². Expand the Gram determinant as n(CE − D²) − A(AE − BD) + B(AD − BC).',
    evaluate: (_x, _y, rows) => {
      let s = 0;
      for (let k = 2; k < rows.length; k++)
        s += pairs(rows.slice(0, k), (a, b) => twiceArea(a, b, rows[k].input) ** 2);
      return [s];
    },
  },
];
