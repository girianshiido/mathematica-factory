import {qualityDays} from './quality-contracts';
import {structuralMission,structuralPosition,structuralLab} from './daily-structure';
import { budgets } from './budgets';
import type { Mission } from './game';
import { reference } from './contracts';
import { inputOrders,inputMission } from './inputs';
import {lab628Tasks} from './lab628';

import { type V, I, vec, add, eq, mul, num, op, str, zero } from './math';
import { deck } from './daily-index';
import {calibrated} from './optimization';

// Civil dates are converted to UTC only for arithmetic. Local midnight decides
// availability, including on 23- and 25-hour days.
export const firstDay = '2026-01-01';
export const lastClassic = '2026-12-24';
export const todayISO = () => new Date().toLocaleDateString('sv-SE');
export const validDate = (s: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(s) &&
  Number.isFinite(Date.parse(s)) &&
  new Date(s).toISOString().slice(0, 10) === s;
export const dayOffset = (date: string) => Math.round((Date.parse(date) - Date.parse(firstDay)) / 86400000);
export function shiftMonth(date: string, step: number) {
  const d = new Date(date);
  d.setUTCMonth(d.getUTCMonth() + step, 1);
  return d.toISOString().slice(0, 10);
}
export function monthGrid(date: string) {
  const first = shiftMonth(date, 0),
    next = shiftMonth(first, 1);
  return { start: (new Date(first).getUTCDay() + 6) % 7, days: dayOffset(next) - dayOffset(first) };
}
export type DailyMission = Mission & {
  difficulty: number;
  lead?: string;
  otherRecipe?: string;
  labSlot?: number;
};
const cost = (s: string) => s.split(' ').length;
// Keep the identity of each lab day even if the campaign menu is reordered.
const labs = [
  33,
  34,
  35,
  36,
  13,
  14,
  37,
  15,
  16,
  38,
  39,
  17,
  40,
  49,
  23,
  41,
  42,
  43,
  44,
  45,
  46,
  47,
  48,
  50,
  18,
  19,
  51,
  52,
  53,
  20,
  21,
  22,
  24,
  25,
  26,
  27,
  56,
  28,
  54,
  55,
  29,
  30,
  31,
  32,
  ...Array.from({ length: 16 }, (_, i) => 57 + i),
];
const literals = ['1 1 sub', '1', '2', '3'];
const sizes = [3, 1, 1, 1];
const compact = [
  '1 1 sub',
  '1',
  '2',
  '3',
  '2 sq',
  '2 3 add',
  '2 3 mul',
  '2 cube 1 sub',
  '2 cube',
  '3 sq',
  '3 sq 1 add',
  '3 sq 2 add',
  '3 sq 3 add',
  '3 sq 2 sq add',
  '3 sq 2 3 add add',
];
function small(n: number): string {
  return n < 0 ? '1 ' + small(1 - n) + ' sub' : (compact[n] ?? integer(n));
}
function integer(n: number): string {
  if (n < 0) return '1 ' + integer(1 - n) + ' sub';
  for (let i = literals.length; i <= n; i++) {
    let best = literals[i - 1] + ' 1 add',
      size = sizes[i - 1] + 2;
    for (let k = 2; k <= i / 2; k++) {
      if (sizes[i - k] + sizes[k] + 1 < size) {
        best = literals[i - k] + ' ' + literals[k] + ' add';
        size = sizes[i - k] + sizes[k] + 1;
      }
      if (i % k === 0 && sizes[i / k] + sizes[k] + 1 < size) {
        best = literals[i / k] + ' ' + literals[k] + ' mul';
        size = sizes[i / k] + sizes[k] + 1;
      }
    }
    literals.push(best);
    sizes.push(size);
  }
  return literals[n];
}
type Rule = { goal: string; test: Mission['test']; otherRecipe?: string };
type Spec = [string, string, string, Rule?];
const size = (n: number) => (n <= 7 ? 1 : n <= 10 ? 2 : n <= 14 ? 3 : n <= 21 ? 4 : 5);
const entry = (v: V, i: number, x: number) => v.v[i][0] === BigInt(x) * v.v[i][1];
const scalar = (v: V) => entry(v, 1, 0) && entry(v, 2, 0) && v.v[0][0] * v.v[3][1] === v.v[3][0] * v.v[0][1];
const mat = (f: (v: V) => boolean) => (v: V) => v.k === 'm' && f(v);
function matrix(f: number, a: number, b: number, j: number): Spec {
  const A = small(a),
    B = small(b),
    C = small(-b);
  const shear = (n: number, upper: boolean) =>
    'I ' +
    (Math.abs(n) === 1 ? '' : small(Math.abs(n)) + ' ') +
    (upper ? 'E12' : 'E21') +
    (Math.abs(n) === 1 ? '' : ' mul') +
    (n < 0 ? ' sub' : ' add');
  const u = shear(a, true),
    v = shear(b, false);
  const rotation = (sign: string) => A + ' I mul ' + B + ' E21 E12 sub mul ' + sign;
  switch (f) {
    case 0:
    case 8:
    case 9:
    case 10: {
      const length = f === 0 ? 3 : f - 4;
      const factors = [a, b, 1 + (j % 3), 1 + (j % 2), 2, 1];
      const recipe = factors
        .slice(0, length)
        .map((k, i) => shear(k, (i + j) % 2 === 0) + (i ? ' mul' : ''))
        .join(' ');
      return [
        'Shear chain ' + length,
        'Use integer row or column subtraction to undo alternating shears. Each quotient gives a shear coefficient.',
        recipe,
      ];
    }
    case 1:
      return [
        'Signed volume',
        'Look for a diagonal scaling between two elementary shears.',
        u + ' ' + (j % 2 ? C : B) + ' E11 mul E22 add mul ' + v + ' mul',
      ];
    case 2:
      return [
        'Mirror plane',
        'A symmetric matrix can come from a matrix times its transpose. Look for an outer product.',
        A + ' E11 mul ' + B + ' E21 mul add ' + A + ' E11 mul ' + B + ' E21 mul add trans mul',
      ];
    case 3:
      return [
        'Turntable',
        'Model a rational rotation with the matrix J = E₂₁ − E₁₂, where J² = −I. Divide conjugate expressions.',
        rotation('add') + ' ' + rotation('sub') + ' div',
      ];
    case 4:
      return [
        'Vanishing square',
        'Conjugation preserves nilpotence. Start with a multiple of E₂₁.',
        u + ' ' + B + ' E21 mul mul ' + shear(-a, true) + ' mul',
        {
          goal: 'A² = 0, A₁₁ = ' + a * b + ', A₂₁ = ' + b,
          test: mat((x) => zero(mul(x, x)) && entry(x, 0, a * b) && entry(x, 2, b)),
        },
      ];
    case 5:
      return [
        'Oblique projection',
        'Choose a rank-one outer product with trace one. One row can be zero.',
        'E11 ' + A + ' ' + B + ' div E12 mul add',
        {
          goal: 'P² = P, rank P = 1, P₁₂ = ' + str(num(a, b)),
          test: mat(
            (x) => eq(mul(x, x), x) && eq(op('tr', x), num(1)) && eq({ k: 'n', v: [x.v[1]] }, num(a, b)),
          ),
        },
      ];
    case 6:
      return [
        'Spectral data',
        'Factor the characteristic polynomial to find a triangular or diagonal solution.',
        A + ' E11 mul ' + B + ' E22 mul sub',
        {
          goal: 'tr A = ' + (a - b) + ', det A = −' + a * b,
          test: mat((x) => eq(op('tr', x), num(a - b)) && eq(op('det', x), num(-a * b))),
        },
      ];
    case 7:
      return [
        'Quadratic law',
        'Use the roots of the scalar polynomial as eigenvalues. A repeated root needs a nonzero nilpotent part.',
        A + ' E11 mul ' + B + ' E22 mul add E12 add',
        {
          goal: 'A² − ' + (a + b) + 'A + ' + a * b + 'I = 0, A non-scalar',
          test: mat((x) => !scalar(x) && zero(add(add(mul(x, x), mul(num(-a - b), x)), mul(num(a * b), I)))),
        },
      ];
    case 11:
      return [
        'Two-way traffic',
        'Feed two sides of the depot. Use opposite off-diagonal matrix units to make the two products diagonal.',
        A + ' E12 mul',
        {
          otherRecipe: B + ' E21 mul',
          goal: 'A² = B² = 0, AB − BA = diag(' + a * b + ', −' + a * b + ')',
          test: (x, y) =>
            x.k === 'm' &&
            y.k === 'm' &&
            zero(mul(x, x)) &&
            zero(mul(y, y)) &&
            eq(op('sub', mul(x, y), mul(y, x)), vec('m', a * b, 0, 0, -a * b)),
        },
      ];
    default:
      return [
        'Matrix power',
        'Try factoring a square or a cube of a matrix with a simple off-diagonal entry.',
        u + ' ' + v + ' mul ' + (j % 2 ? 'sq' : 'cube'),
      ];
  }
}
function spec(d: number, f: number, j: number): Spec {
  const a = 2 + (d === 0 ? j % 23 : j % 13),
    b = 1 + (d === 0 ? Math.floor(j / 23) % 23 : Math.floor(j / 13) % 13),
    c = 2 + ((j * 7 + Math.floor(j / 13)) % 5);
  const constant = d === 0 ? integer : small;
  const A = constant(a),
    B = constant(b),
    C = constant(c);
  const z = A + ' ' + B + ' i mul add',
    x = 'X ' + A + ' add',
    y = 'X ' + B + ' sub',
    exp = A + ' X mul exp';
  switch (d) {
    case 0: {
      if (f === 4 || f === 5) {
        const value = a * b + 3 * c + 24,
          low = 100 * Math.floor(value / 100),
          divisor = 7 + c;
        const goal =
          f === 4
            ? low +
              ' ≤ n < ' +
              (low + 100) +
              ', n ≡ ' +
              (value % 11) +
              ' mod 11, n ≡ ' +
              (value % 13) +
              ' mod 13'
            : 'n div ' + divisor + ' = ' + Math.floor(value / divisor) + ', n mod 17 = ' + (value % 17);
        // Both conditions specify a unique integer (interval shorter than the period).
        return [
          f === 4 ? 'Residue hunt' : 'Quotient line',
          f === 4
            ? 'Start at the first allowed residue modulo 11. Adding 11 subtracts 2 modulo 13.'
            : 'The quotient gives a short interval. Only one number there has the required remainder.',
          integer(value),
          { goal, test: (x) => eq(x, num(value)) },
        ];
      }
      return [
        [
          'Near a power',
          'Try a small correction to a perfect power.',
          A + ' ' + A + ' mul ' + A + ' mul ' + B + ' add',
        ],
        [
          'Difference engine',
          'Look for two squares with the prescribed difference.',
          A + ' ' + A + ' mul ' + B + ' ' + B + ' mul sub',
        ],
        [
          'Nested crates',
          'Work backwards from the last multiplication. A small remainder may reveal a useful factor.',
          A + ' ' + B + ' mul ' + C + ' add ' + B + ' mul',
        ],
        [
          'Below the floor',
          'Build a large positive factor before the final subtraction.',
          B + ' ' + A + ' ' + A + ' mul ' + C + ' mul sub',
        ],
        [
          'Parity split',
          'Check whether halving repeatedly reveals a small odd factor.',
          A + ' ' + B + ' mul 2 mul 2 mul 2 mul',
        ],
        [
          'Offset product',
          'Try a product of two small factors followed by a single correction.',
          A + ' ' + B + ' mul ' + C + ' sub',
        ],
      ][f < 4 ? f : f - 2] as Spec;
    }
    case 1:
      return [
        [
          'Reciprocal sum',
          'Undo a common denominator by separating unit fractions.',
          A + ' inv ' + B + ' inv add',
        ],
        [
          'Mixed ratio',
          'Separate the integer part and invert the remaining fraction.',
          A + ' ' + B + ' inv add',
        ],
        [
          'Continued fraction',
          'Invert the target and peel away an integer at each step.',
          A + ' ' + B + ' ' + C + ' inv add inv add inv',
        ],
        [
          'Negative slope',
          'The sign can be made with subtraction before dividing.',
          '1 ' + A + ' sq ' + B + ' add sub ' + C + ' div',
        ],
        [
          'Ratio squared',
          'Check if the reduced numerator and denominator are both squares.',
          A + ' ' + B + ' div sq',
        ],
        [
          'Reciprocal gap',
          'Consider the difference of two reciprocal squares.',
          A + ' sq inv ' + B + ' sq inv sub',
        ],
        [
          'Shifted cube',
          'Look for a cube close to a multiple of the numerator.',
          A + ' cube 1 add ' + B + ' div',
        ],
        [
          'Harmonic workshop',
          'Invert first, then look for a sum of reciprocals.',
          A + ' inv ' + B + ' inv add inv',
        ],
      ][f] as Spec;
    case 2:
      return [
        ['Gaussian square', 'Look at the norm and a double angle.', z + ' sq'],
        ['Third turn', 'Look for a Gaussian integer whose cube is the target.', z + ' cube'],
        [
          'Unit circle',
          'Divide a complex number by its modulus. The ratio of coordinates gives its direction.',
          z + ' ' + z + ' abs div',
        ],
        [
          'Conjugate ratio',
          'A complex number divided by its conjugate has unit modulus.',
          z + ' ' + z + ' conj div',
        ],
        ['Reciprocal plane', 'What happens to the denominator when you invert the result?', z + ' inv'],
        ['Quarter turn', 'Multiplication by i swaps coordinates and changes one sign.', z + ' i mul'],
        [
          'Gaussian product',
          'Factor the squared modulus. A small factor may correspond to a Gaussian divisor.',
          z + ' ' + C + ' i sub mul',
        ],
        [
          'Complex quotient',
          'Clear the rational denominator by multiplying by a small complex number.',
          z + ' ' + C + ' i add div',
        ],
      ][f] as Spec;
    case 3:
      return [
        ['Repeated root', 'A repeated root is shared with the derivative.', x + ' sq ' + y + ' mul'],
        [
          'Chain press',
          'Read the result as a shifted square inside another square.',
          x + ' sq ' + B + ' sub sq',
        ],
        [
          'Slope factory',
          'Build a product first. Differentiate only at the end.',
          x + ' cube ' + y + ' sq mul diff',
        ],
        [
          'Change of variable',
          'Look for a polynomial in a simpler expression.',
          x + ' cube X sq ' + B + ' X mul sub comp',
        ],
        [
          'Three crossings',
          'Use integer roots of opposite signs. Divide out one linear factor at a time.',
          x + ' ' + y + ' mul X ' + C + ' add mul',
        ],
        [
          'Even symmetry',
          'Replace X² by a new variable and factor the result.',
          'X sq ' + A + ' add X sq ' + B + ' sub mul',
        ],
        [
          'Difference of cubes',
          'Subtract two monic cubics so that the leading terms cancel.',
          x + ' cube ' + y + ' cube sub',
        ],
        [
          'Scaled roots',
          'The rational root theorem helps when the leading coefficient is not one.',
          A + ' X mul 1 sub ' + y + ' sq mul',
        ],
      ][f] as Spec;
    case 4:
      return matrix(f, a, b, j);
    case 5:
      return [
        ['Memory line', 'Use a second-order linear recurrence starting at 0, 1.', A + ' ' + B + ' rec'],
        [
          'Cumulative pulse',
          'Undo a prefix sum by inspecting consecutive differences.',
          A + ' ' + B + ' rec sum',
        ],
        [
          'Geometric drift',
          'Separate exponential growth from a constant increment per tick.',
          A + ' prod ' + B + ' sum add',
        ],
        ['Rising factorial', 'Look at the ratios of consecutive terms.', A + ' sum ' + B + ' add prod'],
        [
          'Curved staircase',
          'Finite differences reduce polynomial growth by one degree.',
          A + ' sum ' + B + ' add sq sum',
        ],
        [
          'Alternating signal',
          'Try a recurrence with a negative coefficient on the older term.',
          A + ' ' + small(-b) + ' rec',
        ],
        [
          'Difference signal',
          'A forward difference consumes one extra term at the start.',
          A + ' ' + B + ' rec delta',
        ],
        ['Two clocks', 'Check for a sum of two geometric progressions.', A + ' prod ' + B + ' prod add'],
      ][f] as Spec;
    default: {
      const k = 1 + (j % 7),
        h = 1 + (Math.floor(j / 13) % 10),
        K = small(k),
        H = small(h),
        e = K + ' X mul exp',
        p = H + ' X mul exp';
      const solution = A + ' ' + p + ' mul';
      return [
        [
          'Initial value',
          'A constant logarithmic derivative suggests a single exponential.',
          solution,
          {
            goal: 'f′ = ' + h + 'f, f(0) = ' + a,
            test: (v: V) => v.k === 'f' && eq(op('origin', v), num(a)) && eq(op('diff', v), mul(num(h), v)),
          },
        ],
        [
          'Product rule',
          'Differentiate a polynomial times an exponential in one step.',
          x + ' sq ' + p + ' mul diff',
        ],
        [
          'Zero constant',
          'Find a simple derivative of the target, then integrate from zero.',
          p + ' X ' + A + ' add mul integrate',
        ],
        ['Two frequencies', 'Separate the two exponential terms before adding.', exp + ' ' + p + ' sub'],
        [
          'Resonance',
          'Try X times an exponential before differentiating twice.',
          'X ' + A + ' add ' + p + ' mul diff diff',
        ],
        [
          'Rescaling',
          'Compose an exponential polynomial with a linear inner function.',
          x + ' ' + e + ' mul ' + small(1 + (h % 4)) + ' X mul comp',
        ],
        ['Square pulse', 'Look for a perfect square in exponential form.', p + ' ' + A + ' sub sq'],
        [
          'Repeated integral',
          'Differentiate twice to remove the two integration constants.',
          p + ' ' + A + ' mul integrate integrate',
        ],
      ][f] as Spec;
    }
  }
}
export function candidate(d: number, f: number, j: number): DailyMission {
  const [name, lead, witness, rule] = spec(d, f, j);
  let recipe = witness;
  // Use a shorter feasible construction where the integer simplifies.
  if (d === 0 && !rule) {
    const n = Number(str(reference(recipe)[0]));
    const scaled = (n: number): string => {
      if (Math.abs(n) <= 600) return integer(n);
      if (n < 0) return '1 ' + scaled(1 - n) + ' sub';
      let best = '';
      for (let v = 2; v <= 9; v++) {
        const r = n % v,
          t = scaled((n - r) / v) + ' ' + integer(v) + ' mul' + (r ? ' ' + integer(r) + ' add' : '');
        if (!best || cost(t) < cost(best)) best = t;
      }
      return best;
    };
    const short = scaled(n);
    if (cost(short) < cost(recipe)) recipe = short;
  }
  const count = 10;
  const stream = d === 5 ? reference(recipe, count + 1).slice(0, count) : undefined;
  const target = stream || rule ? undefined : reference(recipe)[0];
  const par = cost(recipe) + (rule?.otherRecipe ? cost(rule.otherRecipe) : 0);
  return {
    name,
    d,
    lead,
    recipe,
    par,
    count,
    stream,
    target,
    hint: lead,
    difficulty: size(par),
    goal: rule?.goal ?? (stream ? stream.slice(0, 4).map(str).join(', ') + ' …' : str(target!)),
    paired: !!rule?.otherRecipe,
    otherRecipe: rule?.otherRecipe,
    test: rule?.test ?? ((x) => !!target && eq(x, target)),
  };
}

// Every eight dates cover all eight domains. Rotate the first one so that
// the same weekday does not always have the same kind of order.
export function position(date: string) {
  const day = dayOffset(date),
    round = Math.floor(day / 8);
  return { domain: ((day % 8) + 3 * round + 3) % 8, index: round % 480 };
}
export function legacyDaily(date: string): DailyMission {
  if (!validDate(date) || date < firstDay) throw Error('Invalid calendar date');
  const { domain: d, index: i } = position(date);
  if (d === 7) {
    // Stable permutation of the 60 non-tutorial lab orders.
    const labSlot = labs[(i * 37 + 17) % 60],
      order = inputOrders[labSlot - 1];
    return {
      ...order,
      labSlot,
      difficulty: order.par <= 10 ? 1 : order.par <= 20 ? 2 : order.par <= 35 ? 3 : order.par <= 50 ? 4 : 5,
    };
  }
  const order=calibrated({ ...candidate(d, i % (d === 4 ? 13 : 8), deck[d][i]), par: budgets.days[d][i] },'day'+d+':'+i);
  return {...order,difficulty:size(order.par)};
}

// The commissioned winter calendar begins at a full domain cycle. Past dates
// keep their exact objectives; later dates use the structural calendar.
export const qualityDayStart='2026-12-27';
export const lab628DayStart='2026-12-28';
export const structuralDayStart='2027-03-01';
export function daily(date:string):DailyMission{
  if(!validDate(date)||date<firstDay)throw Error('Invalid calendar date');
  const {domain}=position(date);
  if(date>=structuralDayStart){
    const round=Math.floor((dayOffset(date)-dayOffset(structuralDayStart))/8);
    if(domain===7)return structuralLab(round);
    const {f,j}=structuralPosition(domain,round),mission=structuralMission(domain,f,j);
    return {...mission,difficulty:size(mission.par)};
  }
  const round=Math.floor((dayOffset(date)-dayOffset(qualityDayStart))/8);
  const selected=domain<7&&round>=0?qualityDays[domain]?.[round]:undefined;
  if(selected)return {...selected,difficulty:size(selected.par)};
  const original=legacyDaily(date);
  // Never change a date that was already available at release.
  const replacement=date>=lab628DayStart&&original.labSlot?lab628Tasks.get(original.labSlot):undefined;
  return replacement?{...inputMission(replacement),labSlot:original.labSlot,difficulty:size(replacement.par)}:original;
}
