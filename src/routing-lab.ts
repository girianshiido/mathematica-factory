import type { Task } from './inputs';
type Pair=[number,number];
const domain=(lo:number,hi:number):Pair[]=>Array.from({length:hi-lo+1},(_,i)=>[lo+i,0]);
const last=(r:{input:number[]}[],n:number)=>r.slice(-n).map(x=>x.input[0]);
const every=(period:number,lanes:number)=>({period,active:(row:number,lane:number)=>row%period===period-1&&lane<lanes,origins:(row:number)=>Array.from({length:period},(_,i)=>row-period+1+i)});
const phased=(period:number)=>({period,active:(row:number,lane:number)=>row%period===lane,origins:(row:number)=>[row]});
const task=(name:string,goal:string,par:number,brief:string,lead:string,hint:string,outputs:string[],routing:NonNullable<Task['routing']>,evaluate:Task['evaluate'],lo=-9,hi=9):Task=>({
  name,goal,par,brief,lead,hint,outputs,routing,evaluate,history:true,domain:domain(lo,hi),range:lo+' ≤ X ≤ '+hi+'. Each block contains '+routing.period+' consecutive items.  No extra deliveries.'
});
export const routingTasks:Task[]=[
  task('Alternating dispatch','Odd → D1 · Even → D2',1,
    'Send items 1, 3, 5… to D1 and items 2, 4, 6… to D2. Preserve their order. Each input must reach exactly one depot.',
    'A Distributor sends one item at a time; a Splitter duplicates it.',
    'Feed the Distributor from behind. Facing right, connect the front outlet to D1 and the bottom outlet to D2. Leave the top outlet unconnected.',
    ['Odd positions','Even positions'],phased(2),x=>[x,x]),
  task('Parallel ledgers','Odd and even prefix sums',3,
    'Maintain two independent running sums: D1 receives the sum of odd-position items after each odd item; D2 receives the sum of even-position items after each even item.',
    'Separate by position before keeping running totals.',
    'Connect the front and clockwise outlets of one Distributor to two Accumulators configured for Sum. Send each accumulator to its own depot.',
    ['Odd prefix','Even prefix'],phased(2),(_x,_y,r)=>[0,1].map(k=>r.reduce((s,v,i)=>s+(i%2===k?v.input[0]:0),0))),
  task('Pair subtractor','(a,b) → a − b',2,
    'Group X into consecutive pairs (a,b). Send a−b once per pair. Do not send intermediate values; negative differences are valid.',
    'Two separate streams contain the first and second entries of each pair.',
    'Distributor: front carries a, clockwise carries b. Connect a to input A and b to input B of Subtract. Deliver once per pair.',
    ['Difference'],every(2,1),(_x,_y,r)=>{const [a,b]=last(r,2);return [r.length%2===0?a-b:0];}),
  task('Butterfly','(a,b) → a+b · a−b',5,
    'For each pair (a,b), send a+b to D1 and a−b to D2. Both outputs must come from the same pair.',
    'Separate the pair, then copy each of its components for two calculations.',
    'Use a Distributor, two Splitters, Add and Subtract. The two components feed both processors in matching order.',
    ['Sum','Difference'],every(2,2),(_x,_y,r)=>{const [a,b]=last(r,2);return r.length%2===0?[a+b,a-b]:[0,0];}),
  task('Triplet checksum','(a,b,c) → a+2b+3c',7,
    'Group consecutive values into triples. Send a+2b+3c once per complete triple.',
    'Use all three outlets of the Distributor. Their order is front, clockwise, counterclockwise.',
    'Send a directly to Add, multiply b by 2 and c by 3 (two raw sources). Add the three resulting streams.',
    ['Weighted sum'],every(3,1),(_x,_y,r)=>{const [a,b,c]=last(r,3);return [r.length%3===0?a+2*b+3*c:0];},-5,5),
  task('Serial determinant','(a,b,c,d) → ad − bc',6,
    'Treat each block of four consecutive numbers as a row-major 2×2 matrix. Send its determinant once per matrix.',
    'Cascading two-way Distributors produces four streams: a,c from the first branch and b,d from the second.',
    'Use three Distributors to recover a,b,c,d. Multiply a by d and b by c, then subtract the second product from the first.',
    ['Determinant'],every(4,1),(_x,_y,r)=>{const [a,b,c,d]=last(r,4);return [r.length%4===0?a*d-b*c:0];},-5,5),
  task('Nibble assembler','(a,b,c,d) → 8a+4b+2c+d',11,
    'Each block of four input bits is a four-bit word, most significant bit first. Deliver its unsigned decimal value exactly once per word.',
    'Demultiplex the four positions, then evaluate the binary word by Horner’s rule.',
    'Three Distributors separate the four channels. Use 2(2(2a+b)+c)+d. One Splitter can copy the source of 2 to the three Multipliers.',
    ['Unsigned word'],every(4,1),(_x,_y,r)=>{const [a,b,c,d]=last(r,4);return [r.length%4===0?8*a+4*b+2*c+d:0];},0,1),
  task('Matrix signature','(a,b,c,d) → det, trace',9,
    'Treat each four-item block as [[a,b],[c,d]]. D1 receives ad−bc; D2 receives a+d. Use each complete block for both outputs.',
    'Share the diagonal entries, not the entire input stream.',
    'Demultiplex with three Distributors. Copy a and d using two Splitters. Route one copy of each to Add for trace, the other to Multiply for ad. Subtract bc to get the determinant.',
    ['Determinant','Trace'],{...every(4,2),origins:(row,lane)=>lane===1?[row-3,row]:[row-3,row-2,row-1,row]},(_x,_y,r)=>{const [a,b,c,d]=last(r,4);return r.length%4===0?[a*d-b*c,a+d]:[0,0];},-5,5),
];
export const routingSlots=routingTasks.map((_,i)=>105+i);
