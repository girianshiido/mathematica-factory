import type {Mission} from './game';
import {reference} from './contracts';
import {type V,add,mul,num,eq,op,zero,str,I} from './math';
import {qualityPars} from './quality-pars';

type Shipment=[label:string,recipe:string,lead:string,goal?:string];
type Rule={goal:string;recipe:string;other?:string;test:(a:V,b:V)=>boolean;lead:string};
type Design={name:string;shipments?:Shipment[];rule?:Rule};
const s=(label:string,recipe:string,lead:string,goal?:string):Shipment=>[label,recipe,lead,goal];
const job=(name:string,...shipments:Shipment[]):Design=>({name,shipments});
const rule=(name:string,goal:string,recipe:string,lead:string,test:Rule['test'],other?:string):Design=>({name,rule:{goal,recipe,lead,test,other}});
const v=(recipe:string)=>reference(recipe)[0];
const n=(x:number):string=>x<0?'1 1 sub '+n(-x)+' sub':x===0?'1 1 sub':x<=3?String(x):x%3?n(Math.floor(x/3))+' 3 mul '+n(x%3)+' add':n(x/3)+' 3 mul';
const B=(a:string,b:string,id:string)=>a+' '+b+' '+id;
const plus=(a:string,b:string)=>B(a,b,'add'),minus=(a:string,b:string)=>B(a,b,'sub'),times=(a:string,b:string)=>B(a,b,'mul'),div=(a:string,b:string)=>B(a,b,'div');
const sq=(a:string)=>a+' sq',cube=(a:string)=>a+' cube',inv=(a:string)=>a+' inv',D=(a:string)=>a+' diff',J=(a:string)=>a+' integrate';
const frac=(a:number,b:number)=>div(n(a),n(b)),z=(a:number,b:number)=>plus(n(a),times(n(b),'i'));
const shift=(a:number)=>minus('X',n(a)),E=(k:number)=>times(n(k),'X')+' exp';
const shear=(a:number,upper=true)=>plus('I',times(n(a),upper?'E12':'E21'));
const M=(a:number,b:number,c:number,d:number)=>n(a)+' '+n(b)+' row '+n(c)+' '+n(d)+' row mat';
const int=(x:V)=>x.k==='n'&&x.v[0][1]===1n,positive=(x:V)=>int(x)&&x.v[0][0]>0n;
const cmp=(x:V,y:V)=>x.k==='n'&&y.k==='n'&&x.v[0][0]*y.v[0][1]<y.v[0][0]*x.v[0][1];
const coeff=(x:V,i:number,a:number,b=1)=>!!x.v[i]&&x.v[i][0]*BigInt(b)===BigInt(a)*x.v[i][1];
const at=(x:V,k:number)=>op('comp',x,num(k));
const deg=(x:V,k:number)=>x.k==='p'&&x.v.length===k+1;
const rank1=(x:V)=>x.k==='m'&&!zero(x)&&zero(op('det',x));
const subtract=(a:V,b:V)=>op('sub',a,b);
const f0=(x:V)=>op('origin',x);
const deriv=(x:V)=>op('diff',x);
const ode=(a:number,b:number,rhs:string,y0:number,y1:number)=>(x:V)=>
 x.k==='f'&&eq(f0(x),num(y0))&&eq(f0(deriv(x)),num(y1))&&eq(add(add(deriv(deriv(x)),mul(num(a),deriv(x))),mul(num(b),x)),v(rhs));
const first=(k:number,rhs:string,y0:number)=>(x:V)=>x.k==='f'&&eq(f0(x),num(y0))&&eq(subtract(deriv(x),mul(num(k),x)),v(rhs));
const pairSumProduct=(a:string,b:string,kind:'n'|'c',integer=false)=>{
 const S=add(v(a),v(b)),P=mul(v(a),v(b));
 return {goal:'A + B = '+str(S)+'; AB = '+str(P)+(integer?'; A,B positive integers':''),test:(x:V,y:V)=>x.k===kind&&y.k===kind&&(!integer||positive(x)&&positive(y))&&eq(add(x,y),S)&&eq(mul(x,y),P)};
};
const coupled=(name:string,a:string,b:string,kind:'n'|'c',lead:string,integer=false)=>{
 const p=pairSumProduct(a,b,kind,integer);return rule(name,p.goal,a,lead,p.test,b);
};
const seq='1 sum',rec='2 1 rec',fib='1 1 rec',alt='1 2 sub prod';
const S=(a:string)=>a+' sum',P=(a:string)=>a+' prod',delta=(a:string)=>a+' delta';
const q=plus(sq(seq),times('2',seq)),r=plus(rec,seq);
const F=times(plus('X','1'),E(2)),G=times(sq('X'),E(-1)),H=plus(E(2),E(-1)),L=times(plus(sq('X'),'1'),E(1));
const seqOrder:Design[]=[
 job('Triangular packing',s('Triangular stream',S(seq),'One counter can supply the triangular and square streams.','1, 3, 6, 10, …'),s('Square stream',sq(seq),'Square the same counting stream.'),s('Tetrahedral stream',S(S(seq)),'Accumulate the triangular output once more.')),
 job('Binomial tower',s('Cube sequence',cube(seq),'Use a common counter for both the cube and its increments.'),s('First differences',delta(cube(seq)),'Take differences of consecutive cubes.'),s('Second differences',delta(delta(cube(seq))),'Differentiate the previous stream once more.')),
 job('Pell transmission',s('Pell terms',rec,'Identify the second-order recurrence from the first terms.'),s('Pell partial sums',S(rec),'Branch before accumulating.'),s('Pell increments',delta(rec),'Use one recurrence to feed the original and the difference unit.')),
 job('Factorial gearbox',s('Factorial',P(seq),'Keep a monotonically increasing multiplicative input.'),s('Rising factorial',P(plus(seq,'1')),'Shift the factor stream by one before taking products.'),s('Factorial squares',sq(P(seq)),'The first exported product can supply the squared stream.')),
 job('Signed accumulator',s('Alternating squares',times(sq(seq),alt),'Multiply a quadratic stream by powers of −1.'),s('Cumulative alternating squares',S(times(sq(seq),alt)),'Accumulate the signed values, not the magnitudes.')),
 job('Finite-difference recovery',s('Quadratic signal',q,'A single counter provides both n² and 2n.'),s('Linear increments',delta(q),'The differences of the quadratic signal are linear.'),s('Cumulative increments',S(delta(q)),'A running sum recovers a translated copy of the original stream.')),
 job('Geometric bridge',s('Amplified clock',plus(P('2'),P('3')),'Two product accumulators provide two exponential signals.'),s('Interference clock',minus(P('3'),P('2')),'Reverse the sign of one combination.'),s('Compound clock',times(P('2'),P('3')),'The product is itself a geometric progression.')),
 job('Harmonic moment',s('Harmonic sum',S(inv(seq)),'Generate consecutive reciprocals before summing.'),s('Second moment',S(sq(inv(seq))),'Square the reciprocal stream before accumulating.'),s('Harmonic increment',inv(seq),'The same rational stream is exported directly.')),
 job('Coupled recurrence',s('Fibonacci signal',fib,'The recurrence machine begins at 0,1.'),s('Offset signal',plus(fib,seq),'Combine the nth terms of both streams, starting with n=1.'),s('Difference of offset',delta(plus(fib,seq)),'Take forward differences only after the two streams have combined.')),
 job('Complex oscillator',s('Rotating amplitude',times(seq,P('i')),'Use powers of i and a separate counting stream.'),s('Real channel',times(seq,P('i'))+' re','Split the complex result; the real channel has alternating zeros.'),s('Imaginary channel',times(seq,P('i'))+' im','Extract the imaginary coefficient of the same signal.')),
 job('Gaussian growth',s('Gaussian signal',P(plus('1','i')),'The modulus grows, while the phase advances by π/4.'),s('Energy',P(plus('1','i'))+' abs sq','Squared modulus is an integer geometric sequence.'),s('Conjugate signal',P(plus('1','i'))+' conj','Conjugate each original value.')),
 job('Polynomial inventory',s('Polynomial powers',P(shift(-2)),'Keep multiplying by the same shifted linear factor.'),s('Slopes',D(P(shift(-2))),'Differentiate each polynomial object, not the sequence index.'),s('Finite differences',delta(P(shift(-2))),'The other branch subtracts consecutive polynomial objects.')),
 job('Noncommuting clock',s('Forward clock',P(plus('I','E12')),'A unipotent matrix gives linear growth in its upper entry.'),s('Reverse clock',P(plus('I','E21')),'The lower shear is the transpose of the upper shear.'),s('Ordered assembly',times(P(plus('I','E12')),P(plus('I','E21'))),'The two ordered streams must combine at matching indices.')),
 job('Matrix recurrence',s('Fibonacci power',P(plus(plus('E12','E21'),'E22')),'A fixed matrix generates Fibonacci entries.'),s('Trace clock',P(plus(plus('E12','E21'),'E22'))+' tr','Trace gives the Lucas sequence with the corresponding offset.'),s('Determinant clock',P(plus(plus('E12','E21'),'E22'))+' det','The determinant alternates. A cheaper independent sequence may suffice.')),
 job('Cauchy sequence',s('Mixed recurrence',r,'Construct a linear drift and an independent recurrence.'),s('Running sum',S(r),'A common intermediate supplies the accumulating branch.'),s('Second difference',delta(delta(r)),'Two finite differences remove the linear drift.')),
 job('Clockworks dispatch',s('Integer clock',plus(S(sq(seq)),P('2')),'Join a sum of squares with a geometric clock.'),s('Rational clock',div(seq,plus(seq,'1')),'Pair n and n+1 without losing their first terms.'),s('Polynomial clock',times(seq,P('X')),'Scale each monomial by its degree.'),s('Complex clock',times(seq,P('i')),'Reuse the counter with a periodic signal.')),
];
const funcOrder:Design[]=[
 job('Response and slope',s('Response',F,'Build one exponential polynomial.'),s('First derivative',D(F),'Reuse the response before differentiation.'),s('Integral from zero',J(F),'A definite primitive is a different branch of the same function.')),
 rule('Driven initial value','f′ − 3f = 2Xe³ˣ; f(0)=1',times(plus(sq('X'),'1'),E(3)),'Remove the integrating factor e³ˣ; the residual is a polynomial derivative.',first(3,times(times('2','X'),E(3)),1)),
 job('Time-reversal symmetry',s('Even component',div(plus(L,B(L,times(n(-1),'X'),'comp')),'2'),'Reflect the same function in the origin, then average.'),s('Odd component',div(minus(L,B(L,times(n(-1),'X'),'comp')),'2'),'Subtract instead of adding.'),s('Original response',L,'One copy of the original function can supply both components.')),
 rule('Forced second order','f″ − 2f′ + f = 2eˣ; f(0)=0, f′(0)=0',times(sq('X'),E(1)),'The repeated characteristic root eliminates the first derivatives of the polynomial factor.',ode(-2,1,times('2',E(1)),0,0)),
 job('Scaled measurement',s('Fast response',B(G,times('3','X'),'comp'),'Compose the original response with 3X.'),s('Slow response',B(G,times('2','X'),'comp'),'Use the same original response at a different scale.'),s('Fast slope',D(B(G,times('3','X'),'comp')),'Differentiate after changing the time variable.')),
 rule('Boundary condition','f′ + 2f = 3eˣ; f(0)=4',plus(E(1),times('3',E(-2))),'A particular solution uses eˣ; adjust it with the homogeneous mode e⁻²ˣ.',first(-2,times('3',E(1)),4)),
 job('Transfer network',s('Kernel',H,'Two exponential rates make a common kernel.'),s('Impulse integral',J(H),'Integrate the kernel from zero.'),s('Double integral',J(J(H)),'Reuse the first antiderivative.'),s('Instant slope',D(H),'Differentiate the common kernel.')),
 rule('Three independent coefficients','f″ − 5f′ + 6f = 2; f(0)=3, f′(0)=2',plus(plus(times(frac(6,1),E(2)),times(frac(-10,3),E(3))),frac(1,3)),'Find the constant particular solution, then solve the two initial conditions.',ode(-5,6,n(2),3,2)),
 job('Exponential algebra',s('Square response',sq(minus(E(1),'2')),'A difference of an exponential and a constant is the common base.'),s('Cubic response',cube(minus(E(1),'2')),'Share the same base.'),s('Derivative of cubic',D(cube(minus(E(1),'2'))),'Differentiate the cubic output rather than expanding it.')),
 rule('Zero-order feedback','f′ − 2f = 3e⁻ˣ; f(0)=2',minus(times('3',E(2)),E(-1)),'The forcing exponential has a different rate; solve for a constant multiplier.',first(2,times('3',E(-1)),2)),
 job('Integration by parts',s('Weighted pulse',times(cube('X'),E(2)),'Use a cubic polynomial envelope.'),s('Pulse area',J(times(cube('X'),E(2))),'The integral removes the primitive at zero.'),s('Second moment area',J(times(sq('X'),times(cube('X'),E(2)))),'Multiply the original pulse by X² before integrating.')),
 rule('Repeated eigenmode','f″ + 4f′ + 4f = 0; f(0)=3, f′(0)=−1',times(plus('3',times(n(5),'X')),E(-2)),'Use the two solutions e⁻²ˣ and Xe⁻²ˣ, then recover the coefficients.',ode(4,4,n(0),3,-1)),
 job('Product and Wronskian',s('Product',times(F,G),'Multiply the two exponential-polynomial sources.'),s('Wronskian',minus(times(F,D(G)),times(D(F),G)),'Compute F·G′−F′·G; both derivatives also use the original sources.'),s('Product slope',D(times(F,G)),'The sum of product-rule terms can use a separate derivative machine.')),
 rule('Resonant ramp','f″ − 4f′ + 4f = 6Xe²ˣ; f(0)=2, f′(0)=7',times(plus(plus(cube('X'),times('3','X')),'2'),E(2)),'Factor e²ˣ. The second derivative of the remaining polynomial is 6X.',ode(-4,4,times(times(n(6),'X'),E(2)),2,7)),
 job('Jet factory',s('Response',times(plus(cube('X'),plus(times('2','X'),'1')),E(-2)),'A cubic envelope feeds all the measurements.'),s('Initial slope',D(times(plus(cube('X'),plus(times('2','X'),'1')),E(-2)))+' origin','Evaluate the derivative at zero.'),s('Curvature',D(D(times(plus(cube('X'),plus(times('2','X'),'1')),E(-2)))),'Apply two derivatives to the full product.'),s('Integrated response',J(times(plus(cube('X'),plus(times('2','X'),'1')),E(-2))),'Use the unmodified response for the integral.')),
 rule('Coupled modes','A′ = 2A + B; B′ = 3B; A(0)=2, B(0)=1',plus(E(2),E(3)),'Solve the second equation first, then use an integrating factor in the first.',(a,b)=>a.k==='f'&&b.k==='f'&&eq(f0(a),num(2))&&eq(f0(b),num(1))&&eq(deriv(a),add(mul(num(2),a),b))&&eq(deriv(b),mul(num(3),b)),E(3)),
];

export function make59(d:number,design:Design,key:string,par=qualityPars[key]??1):Mission{
 const count=d===5?12:10;
 if(design.rule){
  const r=design.rule;
  return {d,name:design.name,goal:r.goal,recipe:r.recipe,otherRecipe:r.other,paired:!!r.other,
   lead:r.lead,hint:r.lead,count,par,test:(a,b)=>{try{return r.test(a,b);}catch{return false;}}};
 }
 const lanes=design.shipments!.map(([name,recipe,lead,goal]):Mission=>{
  const stream=d===5?reference(recipe,count+2).slice(0,count):undefined;
  const target=stream?undefined:v(recipe);
  return {d,name,recipe,lead,hint:lead,stream,target,count,par,goal:goal??(stream?stream.slice(0,4).map(str).join(', ')+' …':str(target!)),test:a=>eq(a,stream?.[0]??target!)};
 });
 return lanes.length===1?{...lanes[0],name:design.name}:{...lanes[0],name:design.name,goal:lanes.length+' distinct simultaneous shipments',lanes,target:undefined,stream:undefined,recipe:undefined};
}
export const qualityCampaign=new Map<number,Mission>();
for(const [d,world] of [[5,seqOrder],[6,funcOrder]] as const)for(const [j,design] of world.entries()){
 const i=d*32+8+j;qualityCampaign.set(i,make59(d,design,'c'+i));
}

// Daily commissions: curated rather than coefficient substitutions. Eight rounds
// are frozen in calendar order, then the previously published deck resumes.
// Every day in this tranche has a separate witnessed machine target.
const a0=n(35),b0=n(27),k0=plus(a0,b0),k1=minus(a0,b0);
const p0=frac(13,17),p1=frac(7,19),c0=z(4,3),c1=z(2,-3);
const X0=times(sq(shift(2)),shift(-3)),X1=times(shift(4),shift(-1));
const A0=times(shear(4),shear(2,false)),A1=M(2,1,3,2);
const diag=(a:number,b:number)=>plus(times(n(a),'E11'),times(n(b),'E22'));
const dailyDesigns:Design[][]=[
 [
  coupled('Freight dimensions',n(29),n(46),'n','Find the two positive roots of the quadratic given by the sum and product.',true),
  job('Mixed-radix dispatch',s('Payload',plus(times(n(173),n(37)),n(29)),'Construct the packed integer from a block and a remainder.'),s('Block',B(plus(times(n(173),n(37)),n(29)),n(37),'quo'),'The divisor is the block size.'),s('Tag',B(plus(times(n(173),n(37)),n(29)),n(37),'mod'),'Use the remainder, not ordinary division.')),
  rule('Coprime certificates','89A + 144B = 1; |A| ≤ 72; A,B integers',n(-55),'Back-substitute the Euclidean algorithm. The bound fixes the representative.',(a,b)=>int(a)&&int(b)&&a.v[0][0]>=-72n&&a.v[0][0]<=72n&&eq(add(mul(num(89),a),mul(num(144),b)),num(1)),n(34)),
  job('Square difference works',s('Sum',k0,'The common factors of two squares are their sum and difference.'),s('Difference',k1,'Build the second factor.'),s('Area',times(k0,k1),'Multiply the two factors without calculating the squares.')),
  rule('Triple residue','1000 ≤ n < 1800; n ≡ 3 mod 11; n ≡ 2 mod 13; n ≡ 7 mod 17',n(1367),'Combine the first two congruences, then adjust by 143.',x=>positive(x)&&x.v[0][0]>=1000n&&x.v[0][0]<1800n&&x.v[0][0]%11n===3n&&x.v[0][0]%13n===2n&&x.v[0][0]%17n===7n),
  job('Radix conversion',s('Encoded word',n(2987),'Recognize the binary structure of a number near 3000.'),s('Upper byte',B(n(2987),n(256),'quo'),'Count complete 256 blocks.'),s('Lower byte',B(n(2987),n(256),'mod'),'Subtract those blocks, or use remainder.'),s('Low octal digit',B(n(2987),n(8),'mod'),'The last octal digit also follows from the lower byte.')),
  rule('Factor and sum','AB = 1763; A + B = 84; A,B positive integers; A < B',n(41),'Recover two integer factors with the given sum.',(a,b)=>positive(a)&&positive(b)&&cmp(a,b)&&eq(mul(a,b),num(1763))&&eq(add(a,b),num(84)),n(43)),
  rule('GCD and LCM specification','gcd(A,B)=18; lcm(A,B)=1386; A+B=324; 0<A<B',n(126),'Divide both values by the GCD. The reduced factors are coprime and their product is 77.',(a,b)=>{if(!positive(a)||!positive(b)||!cmp(a,b))return false;let x=a.v[0][0],y=b.v[0][0];while(y)[x,y]=[y,x%y];return x===18n&&a.v[0][0]*b.v[0][0]===18n*1386n&&eq(add(a,b),num(324));},n(198)),
 ],
 [
  coupled('Fractional dimensions',frac(8,21),frac(13,34),'n','Use the discriminant of the quadratic with rational roots.'),
  job('Pressure balance',s('Mixed pressure',plus(p0,p1),'Both prime denominators occur in all three orders.'),s('Pressure product',times(p0,p1),'Reuse the two fractions.'),s('Harmonic pressure',div(times('2',times(p0,p1)),plus(p0,p1)),'Express the harmonic mean using the other two outputs.')),
  rule('Narrow interval','11/19 < x < 7/12; denominator ≤ 31',frac(18,31),'The endpoints are Farey neighbours; test their mediant.',a=>a.k==='n'&&a.v[0][1]<=31n&&cmp(num(11,19),a)&&cmp(a,num(7,12))),
  job('Continued fraction exports',s('Inner ratio',plus('2',inv(plus('3',inv('2')))),'Work outward from the last denominator.'),s('Outer ratio',inv(plus('3',inv(plus('2',inv(plus('3',inv('2'))))))),'The same inner continued fraction appears in a longer chain.')),
  rule('Rational reciprocal pair','A − B = 5/12; 1/B − 1/A = 30/7; A,B > 0',frac(7,12),'Use the reciprocal difference to determine AB, then solve a quadratic.',(a,b)=>a.k==='n'&&b.k==='n'&&cmp(num(0),b)&&eq(subtract(a,b),num(5,12))&&eq(subtract(op('inv',b),op('inv',a)),num(30,7)),frac(1,6)),
  job('Reciprocal cube identity',s('Symmetric term',plus(plus(sq(p0),times(p0,p1)),sq(p1)),'Factor the difference of cubes.'),s('Difference of cubes',minus(cube(p0),cube(p1)),'Multiply the symmetric factor by the difference.'),s('Normalized difference',div(minus(p0,p1),plus(p0,p1)),'Share the initial two fractions.')),
  rule('Linear ratio mixer','2A + 3B = 17/21; 3A − B = 11/14',frac(19,66),'Solve the linear system exactly before building the fractions.',(a,b)=>a.k==='n'&&b.k==='n'&&eq(add(mul(num(2),a),mul(num(3),b)),num(17,21))&&eq(subtract(mul(num(3),a),b),num(11,14)),frac(6,77)),
  job('Fraction network',s('Sum of three',plus(plus(inv(n(7)),inv(n(13))),inv(n(17))),'Build the three unit fractions.'),s('Product of three',times(times(inv(n(7)),inv(n(13))),inv(n(17))),'Reuse the denominators.'),s('Normalized difference',div(minus(inv(n(7)),inv(n(13))),inv(n(17))),'Use the same base rational objects.')),
 ],
 [
  rule('Gaussian square constraint','z² = 45 − 108i; Re(z)>0',times('3',minus('3',times('2','i'))),'Recover the real and imaginary parts from the square and its modulus; look for a common factor.',x=>x.k==='c'&&x.v[0][0]>0n&&eq(op('sq',x),v(z(45,-108)))),
  job('Quadrature transmitter',s('Signal',div(c0,c1),'Use an exact complex quotient.'),s('Rotated signal',times(div(c0,c1),'i'),'Rotate the common signal by π/2.'),s('Energy',div(c0,c1)+' abs sq','Conjugate multiplication is another route to energy.')),
  coupled('Gaussian roots',z(7,2),z(-3,4),'c','Recover the two roots of the quadratic over the Gaussian integers.'),
  rule('Circle intersection','|z − (2 + 3i)| = 13; Re(z)=7; Im(z)<3',z(7,-9),'Solve the shifted circle equation and choose the negative branch.',x=>x.k==='c'&&coeff(x,0,7)&&x.v[1][0]<3n*x.v[1][1]&&eq(op('abs',subtract(x,v(z(2,3)))),num(13))),
  job('Conjugate cancellation',s('Sum',plus(inv(c0),inv(c1)),'Compute both reciprocal streams.'),s('Difference',minus(inv(c0),inv(c1)),'Subtract the same two streams.'),s('Product',times(inv(c0),inv(c1)),'A shared product can also supply both reciprocal denominators.')),
  rule('Unit vector angle','|z|=1; Re(z)=−7/25; Im(z)>0',div(z(-7,24),n(25)),'Use the 7–24–25 Pythagorean triple.',x=>x.k==='c'&&coeff(x,0,-7,25)&&x.v[1][0]>0n&&eq(op('abs',x),num(1))),
  rule('Complex linear pair','A+B=11−7i; B=(2−i)A',div(z(11,-7),z(3,-1)),'Substitute the second relation into the first to determine A.',(a,b)=>a.k==='c'&&b.k==='c'&&eq(add(a,b),v(z(11,-7)))&&eq(b,mul(v(z(2,-1)),a)),times(z(2,-1),div(z(11,-7),z(3,-1)))),
  job('Third-order interference',s('Cubic difference',minus(cube(c0),cube(c1)),'Use the factorization of a difference of cubes.'),s('Cross term',plus(plus(sq(c0),times(c0,c1)),sq(c1)),'The symmetric factor is a separate export.'),s('Phase ratio',div(minus(c0,c1),plus(c0,c1)),'Reuse the two original complex streams.')),
 ],
 [
  rule('Hermite contact','Monic quartic P; P(2)=P′(2)=P(−1)=P′(−1)=0',times(sq(shift(2)),sq(shift(-1))),'Use both linear factors twice.',x=>deg(x,4)&&coeff(x,4,1)&&[2,-1].every(k=>zero(at(x,k))&&zero(at(deriv(x),k)))),
  job('Composition and chain',s('Composite',B(X0,X1,'comp'),'Build two nontrivial polynomials.'),s('Reverse composite',B(X1,X0,'comp'),'Composition order matters.'),s('Composite derivative',D(B(X0,X1,'comp')),'Differentiate the first composite.')),
  rule('Slope interpolation','Monic cubic P; P(−2)=P(3)=0; P′(3)=20',times(times(shift(-2),shift(3)),shift(-1)),'Divide the polynomial by the two known linear factors; the derivative determines the last root.',x=>deg(x,3)&&coeff(x,3,1)&&zero(at(x,-2))&&zero(at(x,3))&&eq(at(deriv(x),3),num(20))),
  job('Translation station',s('Forward shift',B(X0,shift(-1),'comp'),'Compose with X+1.'),s('Backward shift',B(X0,shift(1),'comp'),'Compose the common original with X−1.'),s('Central difference',minus(B(X0,shift(-1),'comp'),B(X0,shift(1),'comp')),'Subtract the translated branches.')),
  rule('Polynomial Bezout','(X−1)A+(X−4)B=1; deg A=deg B=1; A(0)=1',plus(frac(1,3),times(frac(-1,6),shift(4))),'Start from the constant Bézout identity and transfer a common multiple.',(a,b)=>deg(a,1)&&deg(b,1)&&eq(at(a,0),num(1))&&eq(add(mul(v(shift(1)),a),mul(v(shift(4)),b)),num(1)),minus(frac(-1,3),times(frac(-1,6),shift(1)))),
  job('Symmetry decomposition',s('Even profile',div(plus(times(X0,X1),B(times(X0,X1),times(n(-1),'X'),'comp')),'2'),'Reflect the product and average.'),s('Odd profile',div(minus(times(X0,X1),B(times(X0,X1),times(n(-1),'X'),'comp')),'2'),'The two components reconstruct the original.'),s('Original profile',times(X0,X1),'Share the common original.')),
  rule('Prescribed stationary points','Monic cubic P; P′(−2)=P′(3)=0; P(0)=4',plus(minus(cube('X'),times(frac(3,2),sq('X'))),minus(n(4),times(n(18),'X'))),'Factor the derivative and choose its leading coefficient from monicity.',x=>deg(x,3)&&coeff(x,3,1)&&zero(at(deriv(x),-2))&&zero(at(deriv(x),3))&&eq(at(x,0),num(4))),
  job('Product-rule exports',s('Product',times(X0,X1),'Two factors feed all three outputs.'),s('Product slope',D(times(X0,X1)),'Differentiate the product.'),s('Cross slope',minus(times(D(X0),X1),times(X0,D(X1))),'The antisymmetric combination uses individual derivatives.')),
 ],
 [
  rule('Oblique projection pair','P+Q=I; PQ=0; rank P=rank Q=1; P₁₂=10/7; P₂₂=5/7',div(M(2,10,1,5),n(7)),'Make a rank-one projector, then subtract it from I.',(a,b)=>rank1(a)&&rank1(b)&&eq(add(a,b),I)&&zero(mul(a,b))&&coeff(a,1,10,7)&&coeff(a,3,5,7),minus('I',div(M(2,10,1,5),n(7)))),
  job('Commutator transmission',s('Forward product',times(A0,A1),'Use the two factor matrices.'),s('Reverse product',times(A1,A0),'Swap the order of the same factors.'),s('Commutator',minus(times(A0,A1),times(A1,A0)),'Subtract the ordered products.')),
  rule('Involution','A²=I; tr A=0; A₁₂=8/3; A₂₁=1/3',div(M(1,8,1,-1),'3'),'For a trace-zero matrix use a²+bc=1.',a=>a.k==='m'&&eq(op('sq',a),I)&&zero(op('tr',a))&&coeff(a,1,8,3)&&coeff(a,2,1,3)),
  job('Gram comparison',s('Left Gram',times(A1,A1+' trans'),'Transpose the common factor.'),s('Right Gram',times(A1+' trans',A1),'Reverse the multiplication order.'),s('Gram gap',minus(times(A1,A1+' trans'),times(A1+' trans',A1)),'Subtract the two products.')),
  rule('Nilpotent calibration','N²=0; N₂₁=3; N₁₁=12',times(times(shear(4),times('3','E21')),inv(shear(4))),'Conjugate a multiple of an elementary nilpotent.',a=>a.k==='m'&&zero(op('sq',a))&&coeff(a,0,12)&&coeff(a,2,3)),
  job('Spectral transformation',s('Conjugated diagonal',times(times(A0,diag(2,5)),inv(A0)),'Share the change-of-basis matrix and its inverse.'),s('Squared operator',times(times(A0,diag(4,25)),inv(A0)),'Square the diagonal before conjugation.'),s('Spectral inverse',inv(times(times(A0,diag(2,5)),inv(A0))),'Invert the same operator.')),
  rule('Unimodular inverse pair','AB=I; A₁₂=5; A₂₁=3; tr A=10; det A=1',M(2,5,3,8),'Find the two diagonal roots using trace and determinant.',(a,b)=>a.k==='m'&&b.k==='m'&&eq(mul(a,b),I)&&coeff(a,1,5)&&coeff(a,2,3)&&eq(op('tr',a),num(10))&&eq(op('det',a),num(1)),inv(M(2,5,3,8))),
  job('Matrix polynomial network',s('Second power',sq(A0),'Build a single transmission matrix.'),s('Shifted polynomial',plus(minus(sq(A0),times(n(7),A0)),'I'),'A polynomial in the same matrix can be reduced using Cayley–Hamilton.'),s('Inverse response',inv(plus(minus(sq(A0),times(n(7),A0)),'I')),'Invert the shifted operator.')),
 ],
 [
  job('Cumulative cubes',s('Cube clock',cube(plus(seq,'2')),'Start the counter at three.'),s('Cumulative clock',S(cube(plus(seq,'2'))),'Sum the cubic stream.'),s('Difference clock',delta(cube(plus(seq,'2'))),'Take finite differences on the same input.')),
  job('Recurrence bridge',s('Recurrence', '3 2 rec','Infer the coefficients from the initial terms.'),s('Running recurrence',S('3 2 rec'),'Reuse one recurrence.'),s('Second difference',delta(delta('3 2 rec')),'Differentiate the stream twice.')),
  job('Compound interest',s('Ratio growth',P(frac(3,2)),'Generate an exact geometric progression.'),s('Accumulated growth',S(P(frac(3,2))),'Sum each successive term.'),s('Discount clock',inv(P(frac(3,2))),'Use the reciprocal of each term.')),
  job('Alternating drift',s('Signed signal',times(plus(sq(seq),'3'),alt),'A quadratic envelope changes sign on each step.'),s('Partial charge',S(times(plus(sq(seq),'3'),alt)),'Accumulate the signed terms.'),s('Sign-free energy',sq(times(plus(sq(seq),'3'),alt)),'Squaring removes the alternating sign.')),
  job('Vector clock',s('Complex orbit',P(z(2,1)),'Multiply repeatedly by the same Gaussian number.'),s('Energy clock',P(z(2,1))+' abs sq','Squared norm grows geometrically.'),s('Cartesian drift',plus(P(z(2,1))+' re',seq),'Combine the real channel with a counter.')),
  job('Rational telescoping',s('Rational increment',inv(times(seq,plus(seq,'1'))),'Build 1/[n(n+1)] directly or as a difference of unit fractions.'),s('Partial telescope',S(inv(times(seq,plus(seq,'1')))),'The sum telescopes to a rational function of the index.')),
  job('Polynomial pulse train',s('Power stream',P(plus('X','3')),'Repeated polynomial multiplication raises the degree.'),s('Derivative stream',D(P(plus('X','3'))),'Differentiate each polynomial separately.'),s('Second difference stream',delta(delta(P(plus('X','3')))),'Compare objects two index steps apart.')),
  job('Ordered matrix clocks',s('Upper powers',P(shear(2)),'Use the powers of a fixed shear.'),s('Lower powers',P(shear(3,false)),'Use a second shear.'),s('Matrix commutators',minus(times(P(shear(2)),P(shear(3,false))),times(P(shear(3,false)),P(shear(2)))),'Combine both synchronized streams in both orders.')),
 ],
 [
  rule('First-order forcing','f′ − 2f = e⁻ˣ; f(0)=1',minus(times(frac(4,3),E(2)),times(frac(1,3),E(-1))),'A forcing term with a different exponent admits a scalar multiple as particular solution.',first(2,E(-1),1)),
  job('Integral and slope factory',s('Base function',times(shift(2),E(-1)),'Use a polynomial envelope.'),s('Integrated function',J(times(shift(2),E(-1))),'Integrate from zero.'),s('Slope',D(times(shift(2),E(-1))),'Differentiate the same base.')),
  rule('Second-order resonance','f″ − 6f′ + 9f = 2e³ˣ; f(0)=1, f′(0)=3',times(plus(sq('X'),'1'),E(3)),'Factor out e³ˣ; the remaining second derivative is constant.',ode(-6,9,times('2',E(3)),1,3)),
  job('Symmetric response',s('Even response',div(plus(times(shift(-3),E(2)),B(times(shift(-3),E(2)),times(n(-1),'X'),'comp')),'2'),'Reflect the original in X=0.'),s('Odd response',div(minus(times(shift(-3),E(2)),B(times(shift(-3),E(2)),times(n(-1),'X'),'comp')),'2'),'Subtract the reflected copy.'),s('Odd slope',D(div(minus(times(shift(-3),E(2)),B(times(shift(-3),E(2)),times(n(-1),'X'),'comp')),'2')),'Differentiate the odd response.')),
  rule('Gradient recovery','f″ − f = 0; f(0)=5, f′(0)=1',plus(times('3',E(1)),times('2',E(-1))),'Use both characteristic roots and solve the initial-value system.',ode(0,-1,n(0),5,1)),
  job('Composed response',s('Slow response',B(times(sq(shift(-1)),E(1)),times('2','X'),'comp'),'Compose the original with 2X.'),s('Fast response',B(times(sq(shift(-1)),E(1)),times('3','X'),'comp'),'Use a different time scale.'),s('Fast accumulated response',J(B(times(sq(shift(-1)),E(1)),times('3','X'),'comp')),'Integrate the fast copy.')),
  rule('Coupled initial conditions','A′=A+B; B′=2B; A(0)=3, B(0)=2',plus(E(1),times('2',E(2))),'Solve B first, then recover A using the integrating factor.',(a,b)=>a.k==='f'&&b.k==='f'&&eq(f0(a),num(3))&&eq(f0(b),num(2))&&eq(deriv(a),add(a,b))&&eq(deriv(b),mul(num(2),b)),times('2',E(2))),
  job('Exponential Wronskian',s('Product',times(times('X',E(-1)),times(shift(-2),E(2))),'Two distinct envelope functions are the base.'),s('Wronskian',minus(times(times('X',E(-1)),D(times(shift(-2),E(2)))),times(D(times('X',E(-1))),times(shift(-2),E(2)))),'Compute the antisymmetric derivative combination.'),s('Product integral',J(times(times('X',E(-1)),times(shift(-2),E(2)))),'Integrate the product directly.')),
 ],
];
export const qualityDays=dailyDesigns.map((world,d)=>world.map((design,i)=>make59(d,design,'d'+d+':'+i)));

export {s,job,rule,v,n,B,plus,minus,times,div,sq,cube,inv,D,J,frac,z,shift,E,shear,M,int,positive,cmp,coeff,at,deg,rank1,subtract,f0,deriv,ode,first,coupled,seq,rec,fib,alt,S,P,delta,diag};
