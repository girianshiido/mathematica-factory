import {pilot6214,pilot6214Key} from './pilot6214';
import {campaign6213,campaign6213Key} from './campaign6213';
import {foundationCampaign,foundationKey} from './foundations';
import { logistics6320Orders,logistics6320Key,logistics6212Orders,logistics6212Key,type Mission, baseOrders, catalog,lab628Orders,lab628Key,lab629Orders,lab629Key,lab6210Orders,lab6210Key } from './game';
import { inputOrders } from './inputs';
import {optimizedHints} from './optimization-hints';
import {campaign5, campaign5Key} from './campaign5';
import type { progressOf } from './contracts';

// A wallet holds only permanent purchases. Grants follow the actual records,
// so reopening a profile or replaying a solved order never awards a second grant.
export type Purchases = Record<string, number>;
export type Tier = 1 | 2;
export function legacyEarnings(tree: ReturnType<typeof progressOf>, stars: number, days: number) {
  const orders = Math.floor(tree.total / 5),
    medals = Math.floor(stars / 10);
  const unlocks = 2 * tree.open.slice(1).filter(Boolean).length;
  const worlds = 5 * tree.totals.filter((n) => n === 32).length;
  return {
    start: 5,
    orders,
    medals,
    days,
    unlocks,
    worlds,
    total: 5 + orders + medals + days + unlocks + worlds,
  };
}
export function balance(earned: number, owned: Purchases) {
  // Tier values are both bit flags and costs. Owning both costs three.
  return earned - Object.values(owned).reduce((a, b) => a + b, 0);
}
export function buy(earned: number, owned: Purchases, slot: string, tier: Tier) {
  const v5 = /^v5-order-(\d+)$/.exec(slot);
  const currentOrder = v5 && campaign5.has(Number(v5[1])) && campaign5Key(Number(v5[1])) === slot;
  const f=/^v623-order-(\d+)$/.exec(slot),foundationOrder=f&&foundationCampaign.has(Number(f[1]))&&foundationKey(Number(f[1]))===slot;
  const l=/^v628-order-(\d+)$/.exec(slot),labOrder=l&&lab628Orders.has(Number(l[1]))&&lab628Key(Number(l[1]))===slot;
  const o=/^v629-order-(\d+)$/.exec(slot),objectOrder=o&&lab629Orders.has(Number(o[1]))&&lab629Key(Number(o[1]))===slot;
  const r=/^v6210-order-(\d+)$/.exec(slot),routingOrder=r&&lab6210Orders.has(Number(r[1]))&&lab6210Key(Number(r[1]))===slot;
  const q=/^v6212-order-(\d+)$/.exec(slot),logisticsOrder=q&&logistics6212Orders.has(Number(q[1]))&&logistics6212Key(Number(q[1]))===slot;
  const z=/^v6320-order-(\d+)$/.exec(slot),logisticsNew=z&&logistics6320Orders.has(Number(z[1]))&&logistics6320Key(Number(z[1]))===slot;
  const u=/^v6213-order-(\d+)$/.exec(slot),campaignOrder=u&&campaign6213.has(Number(u[1]))&&campaign6213Key(Number(u[1]))===slot;
  const p=/^v6214-order-(\d+)$/.exec(slot),pilotOrder=p&&pilot6214.has(Number(p[1]))&&pilot6214Key(Number(p[1]))===slot;
  if (!pilotOrder && !campaignOrder && !logisticsNew && !logisticsOrder && !routingOrder && !objectOrder && !labOrder && !currentOrder && !foundationOrder && !/^(map\d+|contract\d+|rev\d+|growth-phase-\d+|(?:day|daily)\d{4}-\d{2}-\d{2})$/.test(slot)) return;
  const mask = owned[slot] ?? 0;
  if (mask & tier || balance(earned, owned) < tier) return;
  return { ...owned, [slot]: mask | tier };
}
export function dailyWins(store: Pick<Storage,'getItem'>, prefix: string, keys=Object.keys(store)) {
  const wins = new Set<string>();
  for (const key of keys) {
    if (!key.startsWith(prefix)) continue;
    const slot = key.slice(prefix.length);
    if (!/^(?:day|daily)\d{4}-\d{2}-\d{2}$/.test(slot)) continue;
    try {
      const s = JSON.parse(store.getItem(key) ?? 'null');
      if (s?.done || s?.cleared || s?.best > 0 || s?.finishedCost > 0) wins.add('day' + slot.slice(-10));
    } catch {
      /* Ignore an unreadable day without discarding other records. */
    }
  }
  return wins;
}

// One mathematical lead per order. A lane references its original order.
const leads = [
  [
    'Follow the route from the two sources. Where does the stream stop?',
    'Keep the inputs and change how they are combined.',
    'The two sources need not produce different values.',
    'Look at the number immediately below the target.',
    'It costs less to build a nearby multiple than to build this prime directly.',
    'Which input must be larger to obtain a negative difference?',
    'Look for a square whose root can be built with a single operation.',
    'Write the target in binary. What happens when you add one?',
    'Several factors occur twice. Could two branches share a single stream?',
    'The square root is a small prime you have built before.',
    'Look for a repeated prime factor.',
    'Subtract a small source value to reveal a power of three.',
    'The target is just short of a square.',
    'The nearest square lies one unit above the target.',
    'Use repeated doubling. A splitter can supply both sides of a multiplier.',
    'Remove a factor of two before tackling the odd part.',
    'All the prime factors are identical.',
    'Shift the interval by one and look for a multiple of twelve.',
    'The binary representation has only two nonzero digits.',
    'Count the factors of two in the product of the first six positive integers.',
    'Adding one leaves a number whose only prime factors are two and three.',
    'Think of three identical factors just before the last subtraction.',
    'Factor out a negative two. A previous order supplies the remaining factor.',
    'Two familiar perfect cubes add up to this number.',
  ],
  [
    'Which input of Divide determines the denominator?',
    'Start with the reciprocal of the target.',
    'Can you split this into two fractions with numerator one?',
    'Both the numerator and the denominator are perfect squares.',
    'Look at the prime exponents above and below the fraction bar.',
    'The sign can be built before the ratio.',
    'Separate the whole number from the fractional part.',
    'Look for two consecutive denominators whose product is six.',
    'The reciprocal has a small integer part.',
    'Remove one eighth. What familiar ratio remains?',
    'The last operation can turn a large integer into a tiny fraction.',
    'How far is the target from unity?',
    'Can a power machine simplify both sides of the fraction at once?',
    'Look for equal exponents in the numerator and denominator.',
    'Remove the integer part and invert. Repeat on the new fraction.',
    'The reciprocal is the average of two small unit fractions.',
    'Try forming a fraction by combining the two numerators and the two denominators separately.',
    'Double the numerator and denominator. Which integer lies halfway between them?',
    'Take the cube root before trying to build either large integer.',
    'Repeated powers reveal a base only slightly larger than one.',
    'Invert the fractional part repeatedly. The same small integer keeps appearing.',
    'Factor the denominator into distinct primes and look for unit fractions.',
    'The gap to one is a negative power of two.',
    'Reduce the exponents until a small ratio and its reciprocal become visible.',
  ],
  [
    'The real and imaginary parts can come from independent sources.',
    'Reflection across the real axis reverses one sign.',
    'Look for a Gaussian integer whose square has modulus five.',
    'Find a point on the correct diagonal before extracting its angle.',
    'Dividing by a positive length changes scale without changing direction.',
    'A quarter turn exchanges the coordinates and reverses one sign.',
    'Invert the target on paper. Its coordinates simplify.',
    'The real part of a complex cube can be negative even with two positive coordinates.',
    'Factor the squared modulus into two smaller sums of squares.',
    'Start with equal positive coordinates and preserve the angle.',
    'Reflect a familiar direction across the real axis.',
    'Look for a diagonal below the real axis.',
    'The square of a length is the sum of two squares.',
    'Clear the common denominator and examine the length of the resulting vector.',
    'Write thirteen as a sum of two integer squares.',
    'Which angle becomes a half turn after four repetitions?',
    'The imaginary part of a square contains twice the product of its coordinates.',
    'Look for two successive square roots with small integer coordinates.',
    'A quotient of two numbers of the same length has modulus one.',
    'Invert the target and look for a small Gaussian power.',
    'The signs of the coordinates tell you which quadrant to use.',
    'Move the constant after completing the square.',
    'The squared modulus has only one prime factor.',
    'Clear the denominator with a Gaussian square and look for a perfect cube.',
  ],
  [
    'The variable itself is available at the source.',
    'Recognize the middle coefficient of a binomial square.',
    'The leading coefficient suggests differentiation.',
    'Remove the common factor first, then factor the quadratic.',
    'An odd polynomial already has a root at zero.',
    'Look for two roots symmetric about zero.',
    'The discriminant vanishes. Which linear factor repeats?',
    'The coefficients form a row of Pascal’s triangle.',
    'All terms are odd powers. Extract their common factor.',
    'Look for a quadratic whose slope matches this expression.',
    'Think of the expression as a quadratic in the square of the variable.',
    'Translate the variable before applying a cubic.',
    'A zero of both a polynomial and its derivative is repeated.',
    'Divide by the leading coefficient. The binomial coefficients suggest a translation.',
    'Substitute a single variable for every occurrence of X².',
    'Try small nonnegative integers as roots.',
    'Recognize the polynomial in the cosine triple-angle formula.',
    'The roots are the nonreal cube roots of unity.',
    'The odd powers are consistent with differentiating an even polynomial.',
    'A polynomial with rational coefficients must also vanish at the conjugate root.',
    'The values at consecutive integers count pairs.',
    'The missing fourth-degree term can come from cancellation.',
    'Look for the same quadratic transformation at several scales.',
    'Identify the repeated roots of an antiderivative.',
  ],
  [
    'Start with the two positions away from the diagonal.',
    'In a triangular matrix the diagonal alone determines the determinant.',
    'Map one basis vector into the kernel and scale its image.',
    'Try projecting onto a coordinate axis along an oblique direction.',
    'Think about two transformations that slide along different axes.',
    'Where does a quarter turn send the two basis vectors?',
    'The diagonal is already correct in the identity.',
    'Each basis vector must be stretched by its own factor.',
    'Look for a permutation matrix with one extra nonzero entry.',
    'One basis vector stays fixed and the other changes sign.',
    'The two horizontal pairs share a coefficient.',
    'Inverting a shear reverses its direction.',
    'Compose two elementary transformations in the order that changes the top left entry.',
    'The output should replace both coordinates by their average.',
    'The image and kernel of a nonzero square-zero matrix coincide.',
    'What planar rotation gives a half turn when applied twice?',
    'The entries are consecutive Fibonacci numbers.',
    'Interpret the entries as dot products of two short vectors.',
    'Calculate the inverse of the target before building any fractions.',
    'Changing the order of two matrix units moves the nonzero diagonal entry.',
    'The two columns lie on the same line. Find a direction vector.',
    'Recognize an orthogonal matrix with determinant one.',
    'Look for a matrix satisfying the cyclotomic polynomial of degree two.',
    'Look for a small matrix whose powers keep the same ratio between the off-diagonal entries.',
  ],
  [
    'The difference between consecutive terms is constant.',
    'Each delivery adds the same even quantity to the previous one.',
    'Shift a simpler arithmetic progression by one unit.',
    'Look at the first differences.',
    'Apply the same nonlinear operation to each counting number.',
    'Successive terms have a constant ratio.',
    'Each new term depends on two earlier terms.',
    'The gaps between consecutive squares form an arithmetic progression.',
    'Look at the ratio between each term and its predecessor.',
    'Take cube roots and inspect the resulting progression.',
    'The first differences form a sequence of perfect squares.',
    'Repeated differences eventually produce a constant stream.',
    'The stream has period two and constant magnitude.',
    'The numerator stays fixed while the denominator doubles.',
    'The next increment is the reciprocal of a counting number.',
    'Fit the first four terms to a second-order linear recurrence.',
    'A difference lowers polynomial degree by one.',
    'Each term rotates its predecessor through a quarter turn.',
    'The complex ratio both stretches and rotates.',
    'The increments repeat after four steps.',
    'Each successive row contains binomial coefficients.',
    'Only the highest power is new at every step.',
    'Look for a matrix whose nilpotent part squares to zero.',
    'The entries satisfy the same recurrence along successive diagonals.',
  ],
  [
    'Start with the variable itself and look in the Functions section.',
    'Changing the rate can also be done by multiplying two copies of a function.',
    'Growth and decay at opposite rates have constant product.',
    'One factor vanishes at zero and the other is its own derivative.',
    'The two terms resemble the expansion of a product rule.',
    'Which antiderivative of the exponential vanishes at zero?',
    'The second derivative at zero recovers twice the quadratic Taylor coefficient.',
    'Multiplying an eigenfunction by a scalar preserves its differential equation.',
    'The signs of both occurrences of the variable change together.',
    'This function is unchanged by replacing X with −X.',
    'The even part must cancel.',
    'The linear term suggests a derivative of a quadratic times a decay.',
    'The function vanishes at zero. Its derivative has fewer terms.',
    'Both the function and its first derivative vanish at zero.',
    'Differentiation removes the offset and clears the fraction.',
    'The forcing term already solves the homogeneous equation.',
    'The coefficient of the square and the exponential rate are related.',
    'Read the coefficients as a binomial expansion in a new variable.',
    'Each differentiation of a polynomial times an exponential preserves its exponential factor.',
    'Differentiating eliminates the constant and both denominators.',
    'Divide the unknown by the growing exponential before differentiating.',
    'The initial slope selects the even solution.',
    'A repeated characteristic root adds a second independent solution.',
    'Factor the characteristic polynomial, then use the two initial conditions.',
  ],
];
const labLeads = [
  'What remains after removing every complete group of ten?',
  'Every pair contributes an even amount.',
  'The leftover items cannot fill a crate.',
  'Discard the rightmost digit before extracting the next one.',
  'The two blue stations already provide all the operands.',
  'Changing the sign of a difference does not change its square.',
  'The result must lie between zero and m − 1 even when n is negative.',
  'An incomplete final crate still needs its own space.',
  'The low two bits are the last two digits in base two.',
  'Both depots need different information from the same decimal representation.',
  'An hour is a complete group of sixty minutes.',
  'The two results satisfy a = qb + r with 0 ≤ r < b.',
  'Euclid’s algorithm preserves the GCD. Once the second value reaches zero, keep the first one unchanged.',
];
const labBuilds = [
  'Build 10 as 3 × 3 + 1. Send n to A and 10 to B of Remainder.',
  'Feed n to A of Remainder and a constant 2 to B.',
  'Use Quotient with n on A and a 3 source on B.',
  'Split a stream of 10s. Divide n by 10 with Quotient, then take the remainder of that result modulo 10.',
  'Feed n and m to different sides of Add. Route its outlet directly to depot 1.',
  'Subtract m from n. Feed the difference into a Splitter and connect two outputs to Multiply.',
  'Use Remainder with n on A and m on B. Swap the inputs if the divisor is negative.',
  'Subtract 1 from n. Send the result to A of Quotient and m to B. Add 1 to the output.',
  'Split n. Send n mod 2 to depot 1 and (n div 2) mod 2 to depot 2. Use Quotient for div.',
  'Split n and a stream of 10s. Send (n div 10) mod 10 to depot 1 and n mod 10 to depot 2.',
  'Build 60 as (3 × 2) × (3 × 3 + 1). Split both n and 60. Send the quotient to depot 1 and the remainder to depot 2.',
  'Split both streams. Feed a to A and b to B of both Quotient and Remainder. Route the quotient to depot 1 and the remainder to depot 2.',
  inputOrders[12].hint,
];
const exportLeads = [
  'Look for two independent streams built from powers of small primes.',
  'Separate a power of a rational number from a small unit fraction.',
  'Look for a Gaussian integer and a reflected copy that corrects one of its powers.',
  'A translation explains the high-degree coefficients. Correct the linear term last.',
  'Try taking a matrix root before decomposing the result into elementary transformations.',
];
const symbols: Record<string, string> = { add: '+', sub: '−', mul: '×', div: '÷', comp: '∘' };
const names: Record<string, string> = {
  sum: 'Running sum',
  prod: 'Running product',
  rec: 'Recurrence',
  mat: 'Assemble',
};
function construction(recipe: string) {
  const stack: string[] = [];
  for (const token of recipe.split(' ')) {
    const info = catalog[token];
    if (!info && token !== 'prod') {
      stack.push(token);
      continue;
    }
    const binary = info?.[2] === 2;
    const args = stack.splice(-1 - Number(binary));
    const symbol = symbols[token];
    const label = names[token] ?? info?.[0];
    stack.push(symbol ? '(' + args.join(' ' + symbol + ' ') + ')' : label + '(' + args.join(', ') + ')');
  }
  const route = stack[0];
  return route.startsWith('(') ? route.slice(1, -1) : route;
}
const freightLeads = [
  'Each shipment has a unique ID. Two copies of the same ID cannot satisfy two customers.',
  'A press can finish only 30 pieces per window. Compare that capacity with the total demand.',
  'Write out the first six shipment indices. What repeats every two arrivals?',
  'There are only 15 free slots per window after premium cargo. An equal split would waste premium slots.',
  'A fixed split of the reserve will be wrong as soon as the two premium rates swap.',
  'The scarce resource is a free processing slot. Decide who deserves it before starting the work.',
  'The primary customer sets the pace. Its ability to accept the next shipment is a useful signal.',
  'Calculate the freight left after each customer in each regime. The remaining fraction changes.',
  'The press can accept 20 items per window before the upgrade and 30 afterwards. No single fixed ratio fits both.',
  'Look for two free tiles on the same row or column on opposite sides of the protected strip.',
  'Trace one crate from its source. Count transfers along the shortest surface path before considering throughput.',
  'Identify which decisions depend on cargo origin, which depend on capacity and which always use equal shares.',
];
const freight6212Leads=[
  'Each item is unique. Compare the three customer quotas with the source capacity.',
  'A processor can accept only 20 pieces per window. How many processing slots are required for each stage?',
  'Write out the first eight shipment indices. One customer needs half the arrivals, the others a quarter each.',
  'Check the number of pieces each preferred source emits in both shifts and compare it with the customer requirements.',
  'The common reserve must follow the missing capacity in each premium line, not a fixed fraction.',
  'In the second shift D1 needs no reserve freight at all. D2 has to absorb up to 60 pieces per window.',
  'The manufacturing bottleneck changes from 20 to 30 pieces per window; the surplus changes with it.',
  'Compute the surplus after the first customer, then after the second, for all three schedules.',
  'The surplus of S1 is 30, 40 or 20 depending on the regime. Preserve it and all of S2 before accepting S3.',
  'The two sources have distinct destinations. Trace their shortest routes and count transfers, including processing.',
  'The urgent product requires two processing stages and 40 pieces per window; time spent moving cargo also counts.',
  'Separate supplier priority, changing processing capacity, and equal distribution of the remaining pieces.',
];
export function hintsFor(m: Mission): [string, string] {
  if(m.logistics?.workshop!==undefined)return [
    ['Look for a common factor of both ordered values.','Compare the arrival cadence of S1 with one square processor’s maximum throughput.','Premium freight must never wait behind reserve freight; compare the two arrival schedules.'][m.logistics.workshop],m.hint];
  if(m.logistics?.revision===3)return [m.logistics.lead??freight6212Leads[m.logistics.index]??m.logistics.brief,m.hint];
  if(m.logistics?.revision)return [freightLeads[m.logistics.index]??m.logistics.brief,m.hint];
  if(m.logistics)return [[
    'Original crates must be divided, not copied. Work backward from each customer’s quota.',
    'The preferred cargo must win arbitration when both inputs are ready.',
    'A saturated customer must not stall the remaining freight.',
    'Protected surface tiles cannot carry belts; consider an aligned underground path.',
  ][Math.floor(m.logistics.index/(m.logistics.revision?3:8))],m.hint];
  if(m.optimizationKey&&optimizedHints[m.optimizationKey])return optimizedHints[m.optimizationKey];
  if(m.cycle&&m.lead&&!m.recipe)return [m.lead,m.hint];
  if (m.lead && m.recipe) {
    const route = m.otherRecipe
      ? 'Feed two sides of the depot. A = ' +
        construction(m.recipe) +
        '. B = ' +
        construction(m.otherRecipe) +
        '.'
      : 'One construction is ' + construction(m.recipe) + '.';
    return [m.lead, route];
  }
  if (m.task) {
    if (m.task.lead) return [m.task.lead, m.task.hint];
    const j = inputOrders.findIndex((order) => order.task === m.task);
    return [labLeads[j], labBuilds[j]];
  }
  if (m.name === 'Daily challenge') {
    return [
      [
        'Subtract seven and factor the remaining integer.',
        'Before reducing the fraction, look for a numerator just above a square.',
        'Make the real and imaginary parts on separate lines.',
        'Look for two linear factors with positive integer constants.',
        'The determinant is one. Try composing an upper shear with a lower shear.',
      ][m.d],
      m.hint,
    ];
  }
  if (m.name.startsWith('Export ')) {
    const j = Number(m.name.slice(7)) - 1;
    const extra = [
      'Add the two powers.',
      'Subtract the power of 2 from the power of 3.',
      'Multiply the powers, then subtract 1.',
      'Multiply the power of 2 by 5 before adding.',
      'Add the powers, then multiply by 5.',
      'Multiply the two powers and 10 together, then add 1.',
    ];
    return [
      exportLeads[m.d],
      m.hint +
        (m.d === 0
          ? ' ' + extra[j]
          : m.d === 1
            ? ' Use the reciprocal of the base denominator.'
            : m.d === 3
              ? ' The linear multiplier is ' + [5, 8, 7, 11, 10, 13][j] + '.'
              : ''),
    ];
  }
  const i = baseOrders.indexOf(m);
  const basic = leads[m.d][i % 32];
  if (i === 99)
    return [
      basic,
      'Build U = 2X + 2. Split U and add X to one copy. Multiply the two streams to get U(U + X).',
    ];
  if (i === 100) return [basic, 'Cube X and subtract a separate X. The roots are −1, 0 and 1.'];
  if (i === 65) return [basic, 'Multiply 2 by i, then subtract that result from 3. Put 3 on A.'];
  if (!m.recipe) return [basic, m.hint];
  const note = m.recipe.includes('prod')
    ? ' Set Accumulator to Product for running products.'
    : m.recipe.includes('sum')
      ? ' Use Accumulator in Sum mode.'
      : m.recipe.includes('rec')
        ? ' Set the recurrence inputs in the order shown.'
        : m.recipe.includes('comp')
          ? ' Connect the outer function to A of Compose.'
          : '';
  return [basic, 'Build from the inside out.\n' + construction(m.recipe) + note];
}
