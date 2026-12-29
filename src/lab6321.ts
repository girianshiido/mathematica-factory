// Constructive budgets for the active Input Lab only. Archived versions and
// the date-fixed daily deck continue to use their original budgets and hints.
import type {Mission} from './game';
type Target={par:number;lead:string;hint:string};
const target=(par:number,lead:string,hint:string):Target=>({par,lead,hint});
export const lab6321Targets:Readonly<Record<number,Target>>={
 13:target(19,'Euclid can continue after the remainder first reaches zero if you preserve the last nonzero divisor.','Start with a=m, b=n mod m. Select d=b when b>0, otherwise d=a. Replace (a,b) by (d,a mod d), three times. Deliver a. The divisor never vanishes.'),
 14:target(24,'The two reduced terms must share exactly the same nonzero divisor.','Start with a=m, b=n mod m. Select d=a if b=0, otherwise d=b. Repeat (a,b) ← (d,a mod d) three times. Divide both original inputs by the final a.'),
 17:target(58,'Count carries in base 2 and base 5 instead of calculating three separate factorial valuations.','For p=2,5, a carry at place p^j occurs exactly when n mod p^j < k mod p^j. Sum these flags for 2,4,8,16,32 and for 5,25 separately. The smaller total is the number of trailing zeros.'),
 18:target(6,'One comparison determines both output positions.','Compare n≤m once. Use that flag in two Selectors with opposite data order: one sends the smaller value, the other the larger.'),
 20:target(35,'The parity flag selects between two simple arithmetic outputs.','In each stage, calculate n mod 2, 3n+1 and n div 2. A Selector chooses the first arithmetic result for odd n and the quotient otherwise. Chain four identical stages.'),
 21:target(23,'Use the least nonnegative solution of the stamp congruence, then check whether the other count is possible.','Set a=(2n) mod 7 and b=(n−4a) div 7. A Comparator checks b≥0. Select a+b when feasible, otherwise −1.'),
 22:target(35,'Only the largest power of two not exceeding n matters.','Let P=1+[n≥2]+2[n≥4]+4[n≥8]+8[n≥16]+16[n≥32]. Build the flags with Comparators. Output 2(n−P)+1.'),
 25:target(41,'The middle digit cancels from the Kaprekar difference.','Extract the three digits. Compare the first two once and use two Selectors to obtain their minimum and maximum. Incorporate the third digit with two more comparisons and selections. Multiply the overall max−min by 99.'),
 26:target(34,'Use integer Newton iteration from a fixed upper bound, then make one exact correction.','Start r=16. Four times, set r=(r+n div r) div 2. For 0≤n≤255 this r is floor(√n) or one larger. Subtract the flag [r²>n]. Deliver the corrected root and n−r².'),
 27:target(43,'The triangular numbers form a convex quadratic. Two linear upper estimates locate the diagonal to within one.','Let u=(n+6) div 4 for n≤24, otherwise u=(n+66) div 12. On this domain u is t or t+1, where t is the required diagonal. Set t=u−[u(u+1)/2>n]. Then b=n−t(t+1)/2, a=t−b.'),
 33:target(14,'Use the residue class modulo nine, taking care of zero.','Output 0 when n=0; otherwise output 1+((n−1) mod 9). Use a Comparator in = mode and Selector for the exceptional case.'),
 39:target(28,'Select the divided value only when a whole block of factors of two can be removed.','For d=16,4,2 in turn, compare n mod d with zero. Select n div d when the test succeeds, otherwise keep n. This also handles n=0.'),
 41:target(22,'Both inputs need the same decomposition. Consider alternating them through one arithmetic line.','Use a regular Merger with synchronized feeds; do not use Priority merger. At each bit stage, split the combined stream into Remainder and Quotient by 2. Use a two-outlet Distributor on each bit stream to recover matching pairs, multiply the bits and pack the result.'),
 42:target(26,'The common bits account for precisely the overcount in n+m. Can the two decompositions share a line?','Merge n,m in alternating order. Copy the combined stream and use a Distributor then Add on one branch to produce n+m. Decompose the other branch through shared quotient/remainder stages, distribute each bit pair, multiply and pack the AND. Subtract it from the sum.'),
 43:target(30,'A single binary decomposition line can process both inputs if their rows stay synchronized.','Merge n,m in alternating order and extract bit streams with shared Quotient and Remainder by 2. Distribute each bit stream into matching pairs. A Comparator in ≠ mode produces each XOR bit directly; pack the four bits.'),
 46:target(25,'Only a disagreement flag is needed at each position; the digits all have weight one.','Use one interleaved quotient/remainder line for the two inputs. A Distributor separates the two bits at each position. Compare them with ≠ and add the four flags.'),
 47:target(35,'A Gray digit is the inequality flag of adjacent binary digits.','Keep the highest bit. For each lower position use a Comparator in ≠ mode on that bit and its more significant neighbor. Repack the five bits.'),
 48:target(35,'Each incoming Gray digit toggles the previous decoded digit if it is one.','Copy the top bit. Progress downward, using a Comparator in ≠ mode on each Gray bit and the previous decoded bit. Repack the five decoded bits.'),
 50:target(23,'Weaving is the sum of two identical bit-spreading transformations, with one result shifted by one bit.','Alternate n and m through a Merger. Extract each bit with shared quotient/remainder stages; assemble each separate word as b₀+4b₁+16b₂. Use a Distributor to separate the two spread words. Double the spread of n, then add the spread of m.'),
 51:target(13,'The two directed distances sum to twelve.','Compute a=(n−m) mod 12 and b=12−a. Compare them and choose the smaller with a Selector.'),
 53:target(20,'The outer digit depends on whether the input has one, two or three digits.','Let p=n div 10 and a=p div 10. Select a when a>0, otherwise p if p>0, otherwise n. Compare that digit with n mod 10.'),
 54:target(11,'Only two strict comparisons and a start-of-stream guard are needed.','Let p=Lag(u), q=Lag(p). Multiply the flags [p>u] and [p>q]. Multiply by a stream of ones passed through two Lag machines to suppress the first two outputs.'),
 55:target(16,'Use the pairwise-difference form of variance.','Let p=Lag(u) and q=Lag(p). Send (u−p)²+(p−q)²+(q−u)². Lag starts at zero as required.'),
 58:target(29,'Look at where one binary digit is greater than its more significant neighbor.','Count runs of ones in the five-bit word. Add the highest bit and use a Comparator in > mode on each lower bit and its more significant neighbor. Sum these four flags and the highest bit.'),
 65:target(22,'A carry across a bit boundary can be detected without simulating a ripple adder.','The rule counts binary carries in n+m. Form S=n+m once. For d=2,4,8, a carry crosses that boundary exactly when S mod d < n mod d. Sum the three comparison flags.'),
};
const cache=new WeakMap<Mission,Mission>();
export function calibratedLab6321(slot:number,m:Mission):Mission{
 const t=lab6321Targets[slot];
 if(!m.task||!t)return m;
 if(t.par>=m.par)return m;
 let result=cache.get(m);
 if(!result){result={...m,par:t.par,hint:t.hint,task:{...m.task,par:t.par,lead:t.lead,hint:t.hint}};cache.set(m,result);}
 return result;
}
