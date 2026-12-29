import type { Task } from './inputs';
import {lab628Pars} from './lab628-pars';

// Edition-specific objectives. Old slots remain available only to the save
// importer and the already dated calendar, never in the current Lab menu.
type Pair=[number,number];
const seq=(a:number,b:number)=>Array.from({length:b-a+1},(_,i)=>a+i);
const grid=(a:number,b:number,c?:number,d?:number):Pair[]=>seq(a,b).flatMap(x=>(c===undefined?[0]:seq(c,d!)).map(y=>[x,y] as Pair));
const mod=(a:number,b:number)=>((a%b)+b)%b;
const rows=(...xs:number[])=>xs.map(x=>[x,0] as Pair);
const make=(slot:number,t:Omit<Task,'par'>):[number,Task]=>[slot,{...t,par:lab628Pars[slot]??1}];
const mystery=(slot:number,domain:Pair[],range:string,examples:number[][],evaluate:Task['evaluate'],lead:string,hint:string,pair=false,history=false,symbols?:Task['symbols'])=>make(slot,{
  name:(history?'Silent stream ':'Black box ')+String(history?slot-68:slot-56).padStart(2,'0'),
  goal:history?'Infer the sequence':'Infer the rule',
  brief:history?'Each probe starts with empty memory. Reproduce the output at every position, including repeated values and changes of history.':'Infer the transformation and reproduce it for all '+domain.length+' admissible inputs.',
  box:examples,domain,range,pair,history,symbols,batchSize:history?24:12,evaluate,lead,hint,outputs:['Result']
});
const choose=(n:number,k:number)=>{let r=1;for(let i=1;i<=k;i++)r=r*(n-i+1)/i;return r;};
export const lab628Tasks=new Map<number,Task>([
  make(11,{
    name:'Balanced ternary',goal:'n = 3Q + R · R ∈ {−1,0,1}',pair:false,domain:grid(-40,40),range:'−40 ≤ n ≤ 40.',
    cases:rows(-40,-2,-1,0,1,2,40),outputs:['Balanced quotient','Balanced digit'],
    brief:'Decompose each signed input n uniquely as 3Q + R with R equal to −1, 0 or 1. Send Q to D1 and R to D2.',
    lead:'Shift the ordinary Euclidean interval by one unit.',
    hint:'Q = (n+1) div 3. Share Q between D1 and the product 3Q. Subtract this product from n for D2.',
    evaluate:x=>{for(const r of [-1,0,1])if((x-r)%3===0)return [(x-r)/3,r];throw Error('No balanced digit');},
  }),
  make(36,{
    name:'Square census',symbols:['a','b'],goal:'Count axis-aligned squares in an a × b grid',pair:true,domain:grid(0,15,0,15),range:'0 ≤ a,b ≤ 15.',
    cases:[[0,7],[1,1],[3,2],[2,3],[4,4],[15,15]],outputs:['Number of squares'],
    brief:'An a-by-b rectangular grid consists of unit squares. Count all axis-aligned squares of every positive integer side length, including overlapping ones. Neither input is necessarily larger.',
    lead:'For each size k, count its possible horizontal and vertical positions. Sum the resulting quadratic in k.',
    hint:'Let m=min(a,b), M=max(a,b). The sum of (m−k+1)(M−k+1) for k=1…m simplifies to m(m+1)(3M−m+1)/6. Handle the two input orders before applying the formula.',
    evaluate:(x,y)=>[seq(1,Math.min(x,y)).reduce((s,k)=>s+(x-k+1)*(y-k+1),0)],
  }),
  make(37,{
    name:'Modular locksmith',symbols:['a','m'],goal:'aU ≡ 1 (mod m) · 1 ≤ U < m',pair:true,domain:grid(1,11,2,12).filter(([x,y])=>x<y&&seq(1,y-1).some(u=>x*u%y===1)),range:'2 ≤ m ≤ 12; 1 ≤ a < m; gcd(a,m)=1.',
    cases:[[1,12],[5,8],[7,11],[11,12],[3,7],[7,12]],outputs:['Modular inverse'],
    brief:'Recover the unique positive modular inverse U of a modulo m. The modulus changes with every row. All inputs are coprime; divisions must remain safe after Euclid terminates.',
    lead:'Track the coefficient of a in the Euclidean remainder sequence. When a remainder equals 1, its coefficient is a modular inverse.',
    hint:'Start with r₀=m,r₁=a and coefficients s₀=0,s₁=1. Use q=r₀ div d and r₂=r₀ mod d, where d=r₁+Comparator[=](r₁,0). Set s₂=s₀−q·s₁ and iterate three times. Multiply each coefficient by Comparator[=](its remainder,1), add the four selected terms and reduce modulo m.',
    evaluate:(x,y)=>[seq(1,y-1).find(u=>x*u%y===1)!],
  }),
  make(44,{
    name:'Barrel rotator',symbols:['n','k'],goal:'Rotate n left by k bits · 4-bit word',pair:true,domain:grid(0,15,0,3),range:'0 ≤ n ≤ 15; 0 ≤ k ≤ 3.',
    cases:[[9,1],[9,2],[9,3],[15,0],[0,2],[8,1]],outputs:['Rotated word'],
    brief:'Rotate the four binary digits of n cyclically to the left by k positions. Leading zeros participate. For example, rotating 1001 by 1 gives 0011.',
    lead:'Rotate by one and by two in separate stages. The two bits of k control whether each stage is used.',
    hint:'For j=1,2, let R(W,j) = (2^j W) mod 16 + (W div 2^(4−j)). Start with W=n. Set W ← W + b(R(W,j)−W), with b the units bit of k for j=1 and the twos bit for j=2.',
    evaluate:(x,y)=>[parseInt((x.toString(2).padStart(4,'0')+x.toString(2).padStart(4,'0')).slice(y,y+4),2)],
  }),
  mystery(57,grid(0,8,0,8).filter(([x,y])=>y<=x),'0 ≤ k ≤ n ≤ 8.',
    [[0,0],[2,1],[3,1],[4,2],[5,2],[8,4]],(x,y)=>[choose(x,y)%3],
    'Think about the rows of Pascal’s triangle, but look for a repeating pattern rather than constructing the whole triangle.',
    'This is C(n,k) mod 3. Split each number into two ternary digits. Lucas’s theorem says to multiply the two small binomial residues modulo 3. For each digit pair a,b: return 1 if b=0 or a=b (count the overlap once); return 2 if a=2,b=1; otherwise return 0.',true,false,['n','k']),
  mystery(58,grid(0,31),'0 ≤ n ≤ 31.',[[0],[3],[5],[7],[10],[21]],x=>[x.toString(2).match(/1+/g)?.length??0],
    'The answer depends on the boundaries between groups of binary digits, not simply on the number of ones.',
    'Count runs of ones in the five-bit word. Starting with a leading 0, add b(1−p) for each bit b and its more significant neighbour p.'),
  mystery(59,grid(0,15),'0 ≤ n ≤ 15.',[[0],[1],[2],[3],[7],[15]],
    x=>[seq(0,31).find(w=>seq(0,4).reduce((s,j)=>s+((w>>j)&1)*(-2)**j,0)===x)!],
    'The output still consists of bits, but advancing a position reverses its sign.',
    'Encode n in base −2, with digits 0 and 1, and interpret those digits as an ordinary binary output word. Repeatedly take r=W mod 2 and replace W by −(W div 2). Five bits suffice.'),
  mystery(61,grid(0,3,0,5),'0 ≤ r < 4; 0 ≤ s < 6.',[[0,0],[1,1],[3,5],[2,3],[0,4],[3,0]],
    (x,y)=>[seq(0,11).find(n=>n%4===x&&n%6===y)??-1],
    'Look for two periodic clocks that cannot always show the requested readings simultaneously.',
    'Find the least nonnegative n satisfying n mod 4=r and n mod 6=s, or −1 if impossible. Let d=r−s, k=(d div 2) mod 3. Then n=r+4k whenever d is even. Gate n+1 by Comparator[=](d mod 2,0), then subtract 1.',true,false,['r','s']),
  mystery(63,grid(0,6,0,7),'0 ≤ n ≤ 6; 0 ≤ k ≤ 7.',[[0,0],[2,3],[3,2],[4,4],[5,5],[6,7]],
    (x,y)=>[Number(BigInt(x)**BigInt(y)%7n)],
    'The second input controls repeated multiplication. Identical outputs recur in cycles.',
    'Compute n^k mod 7 by repeated squaring. For each binary digit b of k use factor 1+b(A−1), where A is n, n² mod 7 or n⁴ mod 7. Multiply the factors and take the remainder modulo 7. The zeroth power is 1, including 0^0.',true,false,['n','k']),
  mystery(64,grid(0,7,0,7),'0 ≤ n, m ≤ 7.',[[0,7],[1,6],[2,3],[3,3],[5,7],[6,6]],
    (x,y)=>{let v=0;for(let j=0;j<3;j++)if(y&(1<<j))v^=x<<j;return [v];},
    'Try powers of two, then try values whose ordinary products would contain binary carries.',
    'Multiply the binary polynomials over F₂: use bit products, combine terms of equal degree modulo 2, and pack the five coefficients as binary digits. Never carry into the next position.',true),
  mystery(66,grid(1,16),'1 ≤ n ≤ 16.',[[1],[2],[3],[4],[8],[16]],
    x=>{let a=1,k=0;do{a=a*x%17;k++;}while(a!==1);return [k];},
    'Repeat multiplication modulo a prime. What is special about returning to 1?',
    'This is the multiplicative order of n modulo 17. Fermat implies it divides 16. Compute the residues of n², n⁴ and n⁸ by successive squaring. Send 16 − 8[n⁸=1] − 4[n⁴=1] − 2[n²=1] − [n=1].'),
  mystery(67,grid(0,999),'0 ≤ n ≤ 999.',[[0],[9],[18],[123],[567],[999]],
    x=>{const s=String(x).padStart(3,'0');for(let d=0;d<10;d++){const total=[...s+String(d)].reduce((a,c,i)=>{let n=Number(c)*(i%2?1:2);return a+(n>9?n-9:n);},0);if(total%10===0)return [d];}throw Error('No checksum');},
    'The decimal positions have alternating weights, and doubling a large digit folds its two decimal digits back together.',
    'This is the Luhn check digit for a three-digit number padded with zeros. Let a,b,c be the hundreds, tens and units. Define F(d)=2d−9(d div 5). The output is (−F(a)−b−F(c)) mod 10.'),
  mystery(69,grid(0,2),'0 ≤ u ≤ 2.',[[0,1,0,2,0,1],[2,2,1,2,1,0]],
    (x,_y,h)=>[h.filter(r=>r.input[0]===x).length],
    'Repeated symbols affect the result even when other symbols have appeared in between.',
    'Create three one-hot gates Comparator[=](u,0), Comparator[=](u,1), Comparator[=](u,2). Accumulate each flag separately. Multiply each running count by its current flag, then sum the three products.',false,true),
  make(110,{
    name:'Packet evaluator',goal:'(a,b,c,t) → (at² + bt + c) mod 5',history:true,domain:grid(-5,5),range:'−5 ≤ u ≤ 5. Each packet contains four consecutive items.',
    outputs:['Polynomial residue'],
    routing:{period:4,active:(row,lane)=>row%4===3&&lane===0,origins:row=>[row-3,row-2,row-1,row]},
    brief:'Read a stream as successive packets (a,b,c,t). Evaluate the quadratic at²+bt+c using the packet’s own argument t and deliver its nonnegative residue modulo 5. Exactly one result per packet.',
    lead:'Recover the four channels, then use Horner’s rule. The argument varies with every packet.',
    hint:'Use three Distributors to recover a,b,c,t. Copy t once. Evaluate (a·t+b)·t+c, then take Remainder by 5.',
    evaluate:(_x,_y,h)=>{if(h.length%4)return [0];const [a,b,c,t]=h.slice(-4).map(r=>r.input[0]);return [mod(a*t*t+b*t+c,5)];}
  }),
]);
