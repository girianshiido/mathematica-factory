import type {Task} from './inputs';
import {lab6210Pars} from './lab6210-pars';
type Pair=[number,number];
const seq=(a:number,b:number)=>Array.from({length:b-a+1},(_,i)=>a+i);
const one=(xs:number[]):Pair[]=>xs.map(x=>[x,0]);
const pairs=(xs:number[],ys=xs):Pair[]=>xs.flatMap(x=>ys.map(y=>[x,y] as Pair));
const mod=(a:number,m:number)=>((a%m)+m)%m;
const packet=(period:number,lanes:number):NonNullable<Task['routing']>=>({
 period,active:(row,lane)=>row%period===period-1&&lane<lanes,
 origins:row=>seq(row-period+1,row)
});
const last=(r:{input:number[]}[],n:number)=>r.slice(-n).map(v=>v.input[0]);
const tasks=new Map<number,Task>();
function put(slot:number,t:Omit<Task,'par'>){tasks.set(slot,{...t,par:lab6210Pars[slot]??1});}
put(109,{
 name:'Median and spread',goal:'(a,b,c) → median · max−min',
 brief:'Read triples from the serial input. Send the middle value (including ties) to D1 and the difference between the largest and smallest value to D2. Both outputs must use the same three items.',
 lead:'Compare two values first; the third can lie above, below or between them.',
 hint:'Find L=min(a,b) and H=max(a,b) with Comparators and Selectors. Then m=min(L,c), M=max(H,c). The median is L if c<L, H if c>H, or c otherwise; the spread is M−m. Reuse the comparison flags.',
 outputs:['Median','Spread'],history:true,routing:packet(3,2),domain:one(seq(-3,3)),
 range:'−3 ≤ each item ≤ 3. Consecutive triples; one delivery per depot per triple.',
 cases:one([3,-2,1,-1,-1,2,0,0,0]),
 evaluate:(_x,_y,r)=>{if(r.length%3)return [0,0];const [a,b,c]=last(r,3).sort((a,b)=>a-b);return [b,c-a];}
});
put(111,{
 name:'Instruction packets',goal:'(op,a,b,p) → checked result · validity',
 brief:'Each packet is four consecutive integers. The opcode 0 means a+b, 1 means a−b, 2 means ab, 3 means the Euclidean quotient of a by b+1. A packet is valid when p=(op+a+b) mod 4. D1 receives the result if valid, otherwise −9; D2 receives 1 if valid, 0 otherwise. Process every packet.',
 lead:'Separate instruction, operands and checksum. Decode the two opcode bits with Remainder and Euclidean quotient.',
 hint:'Build all four arithmetic results. Select within each pair using op mod 2, then select the pair using op div 2. Compare p against the calculated checksum. A final Selector outputs the result or −9; send a copy of the validity flag to D2.',
 outputs:['Checked result','Validity'],history:true,routing:packet(4,2),domain:one(seq(0,3)),batchSize:24,
 range:'All four fields are in 0…3. One result and one flag per four items; invalid packets still need both deliveries.',
 cases:one([0,1,2,3,1,3,2,2,2,3,2,3,3,3,1,3,0,0,3,2]),
 evaluate:(_x,_y,r)=>{if(r.length%4)return [0,0];const [op,a,b,p]=last(r,4),valid=Number(p===mod(op+a+b,4));return [valid?[a+b,a-b,a*b,Math.floor(a/(b+1))][op]:-9,valid];}
});
put(112,{
 name:'Streaming cross-correlation',goal:'D1: Σ aⱼbⱼ · D2: Σ aⱼbⱼ₋₁',
 brief:'Interpret consecutive pairs as two sampled signals aⱼ and bⱼ. After every pair, deliver the running sum of simultaneous products to D1 and the running sum of delayed products aⱼbⱼ₋₁ to D2. Set b₀=0. Keep both ledgers synchronized across the entire batch.',
 lead:'The delayed channel must remember the preceding b from the same demultiplexed stream, not the preceding raw item.',
 hint:'Separate a and b with a Distributor; duplicate both streams. Multiply one pair directly; send the other b stream through Lag before multiplying. Accumulate the two products independently.',
 outputs:['Zero-lag correlation','One-step correlation'],history:true,routing:packet(2,2),domain:one(seq(-5,5)),batchSize:16,
 range:'−5 ≤ each item ≤ 5. Consecutive pairs; output both running totals after each pair.',
 cases:one([2,3,-1,4,0,-2]),
 evaluate:(_x,_y,r)=>{let direct=0,delayed=0,prev=0;for(let j=1;j<r.length;j+=2){const a=r[j-1].input[0],b=r[j].input[0];direct+=a*b;delayed+=a*prev;prev=b;}return [direct,delayed];}
});
// Expected characters are computed by enumerating nonzero squares, not the
// Euler-criterion circuit proposed in the hint.
const character=(x:number,p:number)=>mod(x,p)===0?0:seq(1,p-1).some(a=>mod(a*a,p)===mod(x,p))?1:-1;
put(114,{
 name:'Quadratic character sorter',goal:'Jacobi (n/35): 0 · +1 · −1',
 brief:'Classify every integer n by the product of its quadratic characters modulo 5 and modulo 7 (the Jacobi symbol). For a prime p, the character is 0 for multiples of p, +1 for nonzero squares modulo p, and −1 otherwise. Route unchanged n to D1 for character 0, D2 for +1 and D3 for −1. No duplicates or missing items.',
 lead:'Euler’s criterion gives the two characters through modular powers. A product of characters is not the same as testing whether n is a square modulo 35.',
 hint:'Compute r=n² mod 5 and s=n³ mod 7. Their possible values are 0,1,4 and 0,1,6. Set P=rs: P=0 means zero character, P=1 or 24 means positive, P=4 or 6 means negative. Route by zero first. For the nonzero branch, P mod 8 < 2 identifies the positive character; filter out zero on that control stream to keep it aligned.',
 outputs:['Zero','Positive','Negative'],domain:one(seq(-35,35)),batchSize:18,
 range:'−35 ≤ n ≤ 35. Deliver each original item once, to its correct class.',
 cases:one([0,1,2,3,5,7,-1,-2,6,12,35,-35]),
 dispatch:x=>{const c=character(x,5)*character(x,7);return c===0?0:c===1?1:2;},evaluate:x=>[x,x,x]
});
put(116,{
 name:'Modular equation solver',symbols:['a','b'],goal:'ak ≡ b (mod 8) · least root & number of roots',
 brief:'For each row, solve ak ≡ b (mod 8) over k=0,…,7. D1 receives the least solution, or −1 if none exists. D2 receives the number of solutions, including 8 when every residue is a solution.',
 lead:'Let g=gcd(a,8). A solution exists precisely when g divides b. Odd residues are self-inverse modulo 8, 4 and 2.',
 hint:'Build g=1+[2 divides a]+2[4 divides a]+4[a=0]. Set m=8/g and k=((a div g)(b div g)) mod m. If b mod g=0, deliver k and g; otherwise deliver −1 and 0. This includes a=0.',
 outputs:['Least root','Root count'],pair:true,domain:pairs(seq(0,7)),batchSize:16,
 range:'0 ≤ a,b ≤ 7. One least-root result and one count per pair.',
 cases:[[0,0],[0,1],[2,5],[2,6],[4,4],[4,2],[6,2],[7,6],[1,0],[3,7],[6,0],[4,0]],
 evaluate:(x,y)=>{const roots=seq(0,7).filter(k=>mod(x*k-y,8)===0);return [roots[0]??-1,roots.length];}
});
put(117,{
 name:'Residue arithmetic',symbols:['c','d'],goal:'Multiply two residue codes · packed & reconstructed',
 brief:'The input codes c and d each have the form C=a+3b and store residues a modulo 3 and b modulo 5 of one integer in 0…14. Multiply the two represented integers modulo 15. D1 receives the resulting packed code; D2 receives its unique representative in 0…14.',
 lead:'Multiplication can be carried out independently in the two residue channels. Reconstruct only after multiplying.',
 hint:'Extract a=C mod 3 and b=C div 3 for each input (C=c or C=d). Denote the two pairs by (a₁,b₁) and (a₂,b₂). Compute u=(a₁a₂) mod 3 and v=(b₁b₂) mod 5. D1 receives u+3v; D2 receives u+3(2(v−u) mod 5), or equivalently (10u+6v) mod 15.',
 outputs:['Residue code','Representative'],pair:true,domain:pairs(seq(0,14)),batchSize:16,
 range:'0 ≤ c,d ≤ 14. Codes are a+3b with 0 ≤ a < 3 and 0 ≤ b < 5.',
 cases:[[0,0],[1,3],[14,14],[2,6],[5,11],[10,7],[4,4],[3,12],[13,2]],
 evaluate:(x,y)=>{const unpack=(c:number)=>seq(0,14).find(n=>mod(n,3)+3*mod(n,5)===c)!;const n=mod(unpack(x)*unpack(y),15);return [mod(n,3)+3*mod(n,5),n];}
});
put(119,{
 name:'Congruence interval census',symbols:['L','U'],goal:'L ≤ n ≤ U; n ≡ 2 (mod 5), n ≡ 1 (mod 3)',
 brief:'For each interval [L,U], D1 receives the number of integers satisfying both congruences, D2 their sum. Report 0 and 0 for an empty solution set. Negative intervals and boundary solutions count.',
 lead:'Reduce the simultaneous congruences to one arithmetic progression, then count its indices between the two bounds.',
 hint:'All solutions are 7+15k. Let a=(L−8) div 15 and b=(U−7) div 15. Count N=b−a. Sum N(14+15(a+b+1))/2. Euclidean quotient handles negative endpoints.',
 outputs:['Number of solutions','Sum of solutions'],pair:true,domain:pairs(seq(-16,21)).filter(([x,y])=>x<=y),batchSize:16,
 range:'−16 ≤ L ≤ U ≤ 21, inclusive. Use both matching inputs; one count and sum per interval.',
 cases:[[-16,21],[-8,-8],[7,7],[8,21],[-16,-9],[-8,7],[-7,6],[0,0],[-16,-16],[21,21],[-9,-7]],
 evaluate:(x,y)=>{const a=seq(x,y).filter(n=>mod(n,5)===2&&mod(n,3)===1);return [a.length,a.reduce((s,n)=>s+n,0)];}
});
export const lab6210Tasks=tasks;
