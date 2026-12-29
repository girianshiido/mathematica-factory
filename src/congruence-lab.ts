import type {Task} from './inputs';
type Pair=[number,number];
const mod=(x:number,m:number)=>((x%m)+m)%m;
const is=(x:number,m:number,r:number)=>mod(x,m)===r;
const one=(xs:number[]):Pair[]=>xs.map(x=>[x,0]);
const domain=(lo:number,hi:number)=>one(Array.from({length:hi-lo+1},(_,i)=>lo+i));
const pairs=(lo:number,hi:number):Pair[]=>domain(lo,hi).flatMap(([x])=>domain(lo,hi).map(([y]):Pair=>[x,y]));
const route=(name:string,goal:string,par:number,brief:string,lead:string,hint:string,outputs:string[],
 dispatch:(x:number,y:number)=>number,range:string,admissible:Pair[],cases:Pair[],pair=false):Task=>({
 name,goal,par,brief,lead,hint,outputs,dispatch,range,domain:admissible,cases,pair,batchSize:outputs.length===1?20:16,evaluate:x=>outputs.map(()=>x),
});
const yesNo=['Matches','Does not match'];
export const congruenceTasks:Task[]=[
 route('Double lock','n ≡ 1 (mod 3) and n ≡ 2 (mod 4)',14,
  'Send the unchanged input n to D1 if both congruences hold, and to D2 otherwise. Do not lose or duplicate any item.',
  'Combine two Boolean equality tests, or use the Chinese remainder theorem to reduce the tests to one.',
  'The conditions are equivalent to n mod 12 = 10. Split n, test the remainder on one branch, feed the original n and the Boolean result into Switch. True goes forward, false clockwise.',
  yesNo,x=>is(x,3,1)&&is(x,4,2)?0:1,'−24 ≤ n ≤ 47.',domain(-24,47),one([10,-2,22,9,13,14,0,-1])),
 route('Triple lock','n ≡ 2 (mod 7); 4 (mod 11); 3 (mod 13)',33,
  'Send n to D1 only when all three congruences hold. All other inputs must go to D2. Negative inputs use Euclidean remainders.',
  'Each Comparator in = mode returns 0 or 1. Their product is 1 exactly when all three congruences hold. The three moduli are coprime.',
  'Split the input into three tests and a data line. Test each remainder against its required residue, multiply the three flags, then route the untouched n with Switch. Alternatively reduce the three conditions to one CRT class.',
  yesNo,x=>is(x,7,2)&&is(x,11,4)&&is(x,13,3)?0:1,'−360 ≤ n ≤ 660.',domain(-360,660),one([653,-348,652,654,0])),
 route('Exclusive windows','Exactly one: n ≡ 1 (mod 6), n ≡ 5 (mod 8)',21,
  'D1 receives n if exactly one congruence holds. D2 receives n if both hold or neither holds. An item must never reach both depots.',
  'The conditions can overlap. A sum of two Boolean flags equals 1 precisely when one condition holds.',
  'Test n mod 6 = 1 and n mod 8 = 5. Add the flags, compare that sum to 1, and send the original input through a Switch controlled by this result.',
  yesNo,x=>Number(is(x,6,1))+Number(is(x,8,5))===1?0:1,'−48 ≤ n ≤ 71.',domain(-48,71),one([1,5,13,0,-11,-7,7,21,37])),
 route('Phase agreement','n ≡ m (mod 4) and n ≡ m (mod 6)',11,
  'Send n unchanged to D1 when its phase agrees with m modulo both 4 and 6. Otherwise send n to D2. Use both input streams for every decision.',
  'Translate congruence between two numbers into divisibility of their difference. The moduli need not be coprime.',
  'Subtract m from a copy of n. The condition is (n−m) mod lcm(4,6) = 0. Use the resulting flag to route the original n.',
  yesNo,(x,y)=>is(x-y,4,0)&&is(x-y,6,0)?0:1,'−18 ≤ n,m ≤ 18.',pairs(-18,18),[[0,0],[12,0],[-18,6],[1,5],[6,0],[7,1],[-12,0],[18,-18]],true),
 route('Three-way inspection','Both · exactly one · neither',22,
  'Test C1: n ≡ 1 (mod 3) and C2: n ≡ 2 (mod 5). D1 receives n when both are true, D2 when exactly one is true, D3 when neither is true. Preserve n and deliver once.',
  'Use the two flags to build both the intersection and union; the same intersection flag can split two synchronized streams.',
  'Compute AND and OR from copies of the flags. Split AND to route n and OR in two synchronized Switches. n on the true branch goes to D1; discard the corresponding OR flag (always 1) with an Even filter. On the false branches, use OR to route n to D2 or D3.',
  ['Both','Exactly one','Neither'],x=>2-Number(is(x,3,1))-Number(is(x,5,2)),'−30 ≤ n ≤ 59.',domain(-30,59),one([7,1,2,0,-8,-3,-2,22,11])),
 route('Four-way sorter','Both · C1 only · C2 only · neither',16,
  'Test C1: n ≡ 1 (mod 3) and C2: n ≡ 2 (mod 4). Route n to D1 if both are true, D2 if only C1 is true, D3 if only C2 is true, D4 if neither is true.',
  'Use a decision tree. A second test must stay synchronized with its branch of the original stream.',
  'Compute both flags. Split C1 to drive two Switches: one routes n, the other routes the C2 flag. Each resulting data branch receives its own synchronized C2 stream; use two more Switches for all four destinations.',
  ['Both','C1 only','C2 only','Neither'],x=> (is(x,3,1)?0:2)+(is(x,4,2)?0:1),'−36 ≤ n ≤ 47.',domain(-36,47),one([10,1,2,0,-2,-5,-6,-1,22])),
 route('Paired congruence gate','n+m ≡ 2 (mod 5); n−m ≡ 1 (mod 4)',18,
  'Route n unchanged to D1 if both the sum and the difference satisfy their specified congruences. Send n to D2 otherwise. Every decision must use the matching row of m.',
  'The sum and difference provide independent tests. Copy the two input streams before computing them.',
  'Build n+m and n−m on separate branches. Use Remainder and Comparator in = mode to get two flags. Multiply them, then route an untouched copy of n with Switch.',
  yesNo,(x,y)=>is(x+y,5,2)&&is(x-y,4,1)?0:1,'−10 ≤ n,m ≤ 10.',pairs(-10,10),[[4,3],[2,0],[1,1],[0,0],[-4,-5],[6,1],[4,-1],[9,8],[-1,-6]],true),
 {
  name:'Residue reconstruction',symbols:['r','s'],goal:'0 ≤ N < 35; N ≡ r (mod 5); N ≡ s (mod 7)',
  par:15,batchSize:12,pair:true,range:'0 ≤ r ≤ 4; 0 ≤ s ≤ 6.',
  brief:'For each pair of input residues, manufacture the unique simultaneous solution N between 0 and 34. Send it to D1.',
  lead:'Find two coefficients that are 1 modulo one modulus and 0 modulo the other.',
  hint:'Write N = r + 5k. Since 5⁻¹ ≡ 3 (mod 7), choose k = 3(s−r) mod 7. Then N lies between 0 and 34 and meets both conditions.',
  outputs:['Reconstructed integer'],domain:Array.from({length:5},(_,x)=>Array.from({length:7},(_,y):Pair=>[x,y])).flat(),
  cases:[[0,0],[4,6],[4,0],[0,6],[1,1],[2,3],[3,5]],
  evaluate:(x,y)=>[mod(21*x+15*y,35)],
 },
 route('Triple residue sieve','n ≡ 2 (mod 3); 1 (mod 5); 4 (mod 7)',21,
  'Deliver only the inputs satisfying all three congruences to D1, in their original order. Discard every other input. Several different solutions occur in a batch.',
  'Reduce the three conditions to one CRT class. Multiplying n by a Boolean flag makes unwanted inputs zero.',
  'The conditions are equivalent to n mod 105 = 11. Multiply the original n by an equality flag, then use a Filter set to Nonzero to remove the rejected items. Zero never satisfies these conditions.',
  ['Solutions'],x=>is(x,3,2)&&is(x,5,1)&&is(x,7,4)?0:-1,'−220 ≤ n ≤ 230.',domain(-220,230),one([11,-94,116,12,0])),
 route('Zero-safe sieve','n ≡ 0 (mod 4) and n ≡ 0 (mod 6)',15,
  'Deliver only inputs divisible by both 4 and 6. Preserve every solution, including zero and negative multiples. Reject all other items without delivering them.',
  'A Nonzero filter would discard a valid zero. Encode solutions so that the discarded sentinel cannot collide with any of them.',
  'Compute the flag for n mod 12 = 0. Multiply (n+1) by the flag; filter nonzero items, then subtract 1. This preserves even the valid input zero.',
  ['Solutions'],x=>is(x,4,0)&&is(x,6,0)?0:-1,'−36 ≤ n ≤ 36.',domain(-36,36),one([0,12,-12,1,-1])),
];
export const congruenceSlots=congruenceTasks.map((_,i)=>113+i);
