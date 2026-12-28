import { type V, num, vec, op, eq, zero, source, I, str } from './math';
import { compare } from './control';
import type { Task } from './inputs';
import {objectSymbols} from './input-symbols';
import { objectPars } from './object-pars';

// The mathematical target is evaluated independently of factory position,
// timing, inputs' provenance and routing. A reference expression supplies
// a constructive, testable machine budget.
export type Formula = {id:string;args:Formula[];res?:string;mode?:number;program?:string[]};
const f=(id:string,...args:Formula[]):Formula=>({id,args});
const raw=(res:string):Formula=>({id:'src',args:[],res});
const x=f('X'),y=f('Y'),t=raw('X'),one=raw('1'),two=raw('2'),three=raw('3'),i=raw('i'),identity=raw('I');
const add=(a:Formula,b:Formula)=>f('add',a,b), sub=(a:Formula,b:Formula)=>f('sub',a,b), mul=(a:Formula,b:Formula)=>f('mul',a,b), div=(a:Formula,b:Formula)=>f('div',a,b), inv=(a:Formula)=>f('inv',a), sq=(a:Formula)=>f('sq',a), diff=(a:Formula)=>f('diff',a), comp=(a:Formula,b:Formula)=>f('comp',a,b), conj=(a:Formula)=>f('conj',a), re=(a:Formula)=>f('re',a), im=(a:Formula)=>f('im',a), trans=(a:Formula)=>f('trans',a), det=(a:Formula)=>f('det',a), tr=(a:Formula)=>f('tr',a), quo=(a:Formula,b:Formula)=>f('quo',a,b);
const c0=sub(one,one), c4=sq(two), c12=mul(three,c4), minusOne=sub(one,two);
const cmp=(mode:number,a:Formula,b:Formula):Formula=>({...f('compare',a,b),mode});
const ev=(formula:Formula,a:V,b:V):V=>{
  const {id,args,res,mode}=formula;
  if(id==='X')return a;if(id==='Y')return b;if(id==='src')return source(res!);
  const [u,v]=args.map(w=>ev(w,a,b));
  return id==='compare'?compare(u,v,mode):id==='test'?num(+eq(u,v)):op(id,u,v);
};
const unique=(values:V[])=>[...new Map(values.map(v=>[str(v),v])).values()];
const range=(a:number,b:number)=>Array.from({length:b-a+1},(_,j)=>a+j);
const fractions=unique([-3,-2,-1,0,1,2,3,4,5].flatMap(n=>[1,2,3].map(d=>num(n,d))));
const positive=fractions.filter(v=>v.v[0][0]>0n);
const unit=fractions.filter(v=>{const [n,d]=v.v[0];return n>-d&&n<d;});
const twelfths=range(-24,24).map(n=>num(n,12));
const gaussian=range(-2,2).flatMap(a=>range(-2,2).map(b=>vec('c',a,b)));
const nonzero=gaussian.filter(v=>!zero(v));
const polys=unique([
  ...range(-2,2).flatMap(a=>[vec('p',a,1),vec('p',a,-1,1),vec('p',a,0,1),vec('p',a,1,-1,1)]),
  vec('p',0),vec('p',1),vec('p',1,-2,1),vec('p',4,4,1),vec('p',0,0,0,1),vec('p',-1,3,-3,1),vec('p',2,-3,0,2),
]);
const quadratic=polys.filter(p=>p.k==='p'&&p.v.length===3);
const points=range(-2,2).map(n=>num(n));
const mats=[
  ...[-1,0,1].flatMap(a=>[-1,0,1].flatMap(b=>[-1,0,1].flatMap(c=>[-1,0,1].map(d=>vec('m',a,b,c,d))))),
  vec('m',2,1,0,1),vec('m',1,-2,3,0),vec('m',3,2,2,1),vec('m',1,2,2,4),vec('m',3,1,-2,2),
];
const invertible=mats.filter(m=>!zero(op('det',m)));
const rankOne=mats.filter(m=>!zero(m)&&zero(op('det',m)));
const cayley=mats.filter(m=>!zero(op('det',op('add',m,I))));
const smallMatrices=[vec('m',0,1,0,0),vec('m',1,0,0,1),vec('m',1,2,0,1),vec('m',0,-1,1,0),vec('m',1,-1,2,0),vec('m',2,1,1,2),vec('m',0,0,0,0),vec('m',1,1,1,1),vec('m',-1,0,0,1),vec('m',0,0,1,0),vec('m',0,3,-2,1),vec('m',3,1,-2,2)];
const smallInvertible=smallMatrices.filter(m=>!zero(op('det',m)));
type ObjectSpec={d:number;name:string;goal:string;brief:string;range:string;lead:string;hint:string;xs:V[];ys?:V[];outputs?:string[];target:Formula[];reference?:Formula[];admit?:(a:V,b:V)=>boolean;expected?:(a:V,b:V)=>V[]};
const specs:ObjectSpec[]=[];
function order(s:ObjectSpec){specs.push(s);}
const R=1,C=2,P=3,M=4;
const addOrder=(d:number,name:string,goal:string,brief:string,rangeText:string,lead:string,hint:string,xs:V[],ys:V[]|undefined,target:Formula[],outputs?:string[],reference?:Formula[],admit?:ObjectSpec['admit'],expected?:ObjectSpec['expected'])=>
  order({d,name,goal,brief,range:rangeText,lead,hint,xs,ys,target,outputs,reference,admit,expected});

// Rationals: exact fractions, nonlinear transforms, conditional processing.
addOrder(R,'Harmonic workshop','2XY / (X + Y)','Send the harmonic mean of the two positive rational inputs.','Both inputs are positive rational numbers.','Average the reciprocals rather than the values.','Invert X and Y, add, invert again, then multiply by 2.',positive,positive,[div(mul(two,mul(x,y)),add(x,y))],undefined,[mul(two,inv(add(inv(x),inv(y))))]);
addOrder(R,'Newton workshop','(X + 2/X) / 2','Perform one Newton step for the positive square root of 2.','X is strictly positive.','Newton applies the tangent to t² − 2.','Divide 2 by X. Add X, divide the sum by 2.',positive,undefined,[div(add(x,div(two,x)),two)]);
const floor=quo(mul(x,c12),c12);
addOrder(R,'Fraction refinery','D1: ⌊X⌋ · D2: {X}','Split every rational into its floor and nonnegative fractional part, including negative inputs.','−2 ≤ X ≤ 2; 12X is always an integer.','Clear the denominator without rounding.','Multiply X by 12, use Euclidean Quotient by 12 for D1, subtract that floor from X for D2.',twelfths,undefined,[floor,sub(x,floor)],['Floor','Fractional part']);
const clipped=sub(mul(x,cmp(4,x,c0)),mul(sub(x,one),cmp(4,x,one)));
addOrder(R,'Saturation gate','min(1, max(0, X))','Clamp the rational input into the interval [0,1]. Do not drop out-of-range items.','X may be negative, zero, inside the interval or above one.','Turn two comparisons into numerical 0/1 masks.','Use X·[X>0] − (X−1)·[X>1]. Comparator modes produce the masks.',fractions,undefined,[clipped],undefined,undefined,undefined,a=>[a.v[0][0]<0n?num(0):a.v[0][0]>a.v[0][1]?num(1):a]);
addOrder(R,'Hyperbolic mixer','(X + Y) / (1 + XY)','Combine two inputs using the addition law of the hyperbolic tangent.','Both inputs lie strictly between −1 and 1.','Separate numerator and denominator.','Add the inputs in one branch. Multiply them, then add 1 in the other. Divide.',unit,unit,[div(add(x,y),add(one,mul(x,y)))]);
const gap=sub(x,y),sign=sub(one,mul(two,cmp(2,x,y)));
addOrder(R,'Relative error','|X − Y| / (X + Y)','Produce the normalized absolute difference between positive rational inputs.','X,Y > 0. Both orderings and equality occur.','The sign of the difference depends on a comparison.','Multiply X−Y by 1−2·[X<Y]. Divide by X+Y.',positive,positive,[div(mul(gap,sign),add(x,y))]);
addOrder(R,'Projective ratio','(X + Y) / (X − Y)','Produce the signed projective ratio, without losing the sign when X < Y.','Positive distinct inputs.','Use both ports of the noncommutative operations carefully.','Split X and Y; feed Add and Subtract, then Divide in that order.',positive,positive,[div(add(x,y),sub(x,y))],undefined,undefined,(a,b)=>!eq(a,b));
addOrder(R,'Reciprocal secant','Secant slope of t ↦ 1/t','Return the slope between two points on the reciprocal curve.','Positive distinct rational inputs.','Simplify the divided difference before building.','The slope simplifies to −1/(XY). Multiply, invert, multiply by −1.',positive,positive,[div(sub(inv(y),inv(x)),sub(y,x))],undefined,[mul(minusOne,inv(mul(x,y)))],(a,b)=>!eq(a,b));

// Complex numbers: geometry and exact radicals.
addOrder(C,'Unit direction','z / |z|','Normalize each nonzero complex input exactly to the unit circle.','Gaussian integers z ≠ 0, including all quadrants.','Keep the direction and remove only the magnitude.','Split z. Feed one branch into Modulus, then Divide z by |z|.',nonzero,undefined,[div(x,f('abs',x))]);
const herm=mul(conj(x),y);
addOrder(C,'Oriented frame','D1: Re(z̄w) · D2: Im(z̄w)','Send the scalar product and signed oriented area of two planar vectors.','Both z and w are Gaussian integers.','The real and imaginary parts of one Hermitian product encode the two quantities.','Conjugate z, multiply by w, split and extract Real part and Imaginary.',gaussian,gaussian,[re(herm),im(herm)],['Dot product','Signed area']);
addOrder(C,'Line mirror','w z̄ / w̄','Reflect the point z across the line through 0 with direction w.','z arbitrary Gaussian integer; w ≠ 0.','Rotate to the real axis, conjugate, rotate back.','Multiply w by Conjugate(z), divide by Conjugate(w).',gaussian,nonzero,[div(mul(y,conj(x)),conj(y))]);
const projection=div(mul(y,re(mul(x,conj(y)))),re(mul(y,conj(y))));
addOrder(C,'Orthogonal decomposition','D1: proj_w(z) · D2: z − proj_w(z)','Resolve z into the component parallel to w and the perpendicular remainder.','z arbitrary; w is nonzero.','The scalar projection coefficient is Re(zw̄)/|w|².','Build w̄; compute Re(zw̄) and Re(ww̄). Multiply their ratio by w; split and subtract from z.',gaussian,nonzero,[projection,sub(x,projection)],['Parallel','Perpendicular']);
addOrder(C,'Cayley gate','(z − i) / (z + i)','Transform the complex plane by a Möbius map; every real input lands on the unit circle.','Gaussian integer z, excluding −i.','Build the two translations in parallel.','Split z and i; subtract in one branch, add in the other. Divide.',gaussian,undefined,[div(sub(x,i),add(x,i))],undefined,undefined,a=>!eq(a,vec('c',0,-1)));
addOrder(C,'Cubic trace','z³ + z̄³','Produce the real cubic trace of each complex input.','All Gaussian integers in the bank.','Conjugation commutes with powers.','Cube z, extract the real part, multiply it by 2.',gaussian,undefined,[add(f('cube',x),f('cube',conj(x)))],undefined,[mul(two,re(f('cube',x)))]);
addOrder(C,'Gram area','Squared parallelogram area','Return the squared area of the parallelogram spanned by z and w.','Both inputs are Gaussian integers; collinear and zero cases occur.','The two components of zw̄ satisfy a Pythagorean identity.','Conjugate one input, multiply, extract the imaginary part, square it.',gaussian,gaussian,[sub(mul(re(mul(x,conj(x))),re(mul(y,conj(y)))),sq(re(mul(x,conj(y)))))],undefined,[sq(im(herm))]);
addOrder(C,'Circle inversion','4z / |z|²','Invert z in the circle of radius 2.','z is a nonzero Gaussian integer.','Use z·z̄ = |z|².','Conjugate z, invert, multiply by 4.',nonzero,undefined,[div(mul(c4,x),re(mul(x,conj(x))))],undefined,[mul(c4,inv(conj(x)))]);

// Polynomial inputs use P, Q or an evaluation point a; the raw X source is the indeterminate.
addOrder(P,'Wronskian','P Q′ − P′ Q','Compute the Wronskian of the polynomial inputs P and Q.','Blue P and Q supply the two polynomials. Both are of degree at most 3.','Differentiate each input only once.','Split P and Q. Build P·Q′ and P′·Q using Derivative and Multiply; subtract.',polys,polys,[sub(mul(x,diff(y)),mul(diff(x),y))]);
addOrder(P,'Taylor remainder','P(X) − P(0) − XP′(0)','Remove the constant and linear terms from P. The result vanishes to order two at zero.','Blue P supplies the polynomial; green X supplies the formal indeterminate.','Evaluate P and its derivative at zero.','Build zero as 1−1. Use Compose to evaluate P and P′ at zero; multiply P′(0) by the green indeterminate X and subtract both terms.',polys,undefined,[sub(sub(x,comp(x,c0)),mul(t,comp(diff(x),c0)))]);
const reflected=comp(x,mul(minusOne,t));
addOrder(P,'Parity decomposition','D1: even part · D2: odd part','Split P into its even and odd polynomials.','Blue P supplies the polynomial; green X supplies the formal indeterminate.','Reflect the argument.','Compose P with −X. Send (P(X)+P(−X))/2 to D1, (P(X)−P(−X))/2 to D2.',polys,undefined,[div(add(x,reflected),two),div(sub(x,reflected),two)],['Even part','Odd part']);
addOrder(P,'Centred difference','[P(X+1) − P(X−1)] / 2','Calculate the centred finite difference as a polynomial, not a sampled number.','P has degree at most 3.','Build two shifted copies using Compose.','Compose P with X+1 and X−1. Subtract, divide by 2.',polys,undefined,[div(sub(comp(x,add(t,one)),comp(x,sub(t,one))),two)]);
const derivative=diff(x);
addOrder(P,'Discriminant identity','P′² − 2PP″','For a quadratic polynomial P(X)=aX²+bX+c, return b²−4ac as a constant.','All supplied P have degree exactly 2.','The X-dependent terms cancel identically.','Split P and P′; square P′; differentiate P′ and multiply by 2P. Subtract.',quadratic,undefined,[sub(sq(derivative),mul(two,mul(x,diff(derivative))))],undefined,undefined,undefined,a=>{const [c,b,k]=a.v;return [op('sub',op('sq',{k:'n',v:[b]}),op('mul',num(4),op('mul',{k:'n',v:[k]},{k:'n',v:[c]})))];});
addOrder(P,'Composition commutator','P ∘ Q − Q ∘ P','Compose the two input polynomials in both possible orders and send their difference.','P and Q both have degree at most 3.','Composition need not be commutative.','Split both inputs into two Compose machines with reversed A/B ports; subtract.',polys,polys,[sub(comp(x,y),comp(y,x))]);
addOrder(P,'Multiple-root detector','P(a)=P′(a)=0 → 1; otherwise 0','For each supplied polynomial P and point a, send 1 if P(a)=P′(a)=0, otherwise 0. For nonzero P, this is equivalent to a root of multiplicity at least two. The zero polynomial satisfies both identities.','Blue P supplies the polynomial; blue a supplies the point a∈{−2,−1,0,1,2}.','Test the value and derivative at a.','Compose P and P′ with a. Test each against zero, multiply the two Boolean results.',polys,points,[mul(f('test',comp(x,y),c0),f('test',comp(diff(x),y),c0))],['Multiple-root flag']);
addOrder(P,'Tangent forge','P(a) + P′(a)(X−a)','Produce the full affine tangent polynomial at a.','Blue P supplies the polynomial, blue a the point; green X is the formal indeterminate.','The tangent has slope P′(a) and passes through (a,P(a)).','Evaluate P and P′ at a using Compose. Multiply the slope by X−a and add P(a).',polys,points,[add(comp(x,y),mul(comp(diff(x),y),sub(t,y)))]);

// Matrices: no entry-extraction or direct special-purpose shortcuts.
addOrder(M,'Adjugate press','adj(A)','Produce the adjugate even for singular matrices.','Blue A supplies a 2×2 matrix, including singular matrices.','For a 2×2 matrix, use its trace rather than its inverse.','Split A; compute Trace and subtract the original matrix from the scalar multiple of I. In this game scalar addition/subtraction with matrices uses I.',mats,undefined,[sub(tr(x),x)],undefined,undefined,undefined,a=>[vecAdj(a)]);
function vecAdj(a:V):V{const [w,b,c,d]=a.v;return {k:'m',v:[d,[-b[0],b[1]],[-c[0],c[1]],w]};}
addOrder(M,'Commutator press','AB − BA','Produce the matrix commutator. Commuting and noncommuting input pairs both occur.','Blue A and B supply 2×2 matrices.','Matrix multiplication is not commutative.','Split A and B. Build AB and BA using two Multiply machines with opposite input order; subtract.',smallMatrices,smallMatrices,[sub(mul(x,y),mul(y,x))]);
const xt=trans(x);
addOrder(M,'Symmetry separator','D1: (A+Aᵀ)/2 · D2: (A−Aᵀ)/2','Split every matrix into symmetric and skew-symmetric parts.','A is an arbitrary matrix in the bank.','Transpose once, share both A and Aᵀ.','Use Add and Subtract with A,Aᵀ. Divide both outputs by 2.',mats,undefined,[div(add(x,xt),two),div(sub(x,xt),two)],['Symmetric','Skew-symmetric']);
addOrder(M,'Spectral discriminant','Discriminant of χ_A','Determine the discriminant of the characteristic polynomial exactly.','A includes matrices with real, repeated and complex eigenvalues.','Use the coefficients of the characteristic polynomial.','Square Trace; multiply Determinant by 4; subtract.',mats,undefined,[sub(sq(tr(x)),mul(c4,det(x)))]);
addOrder(M,'Change of basis','B⁻¹AB','Express A in the basis encoded by B.','A arbitrary; B invertible.','Respect the order of the three factors.','Split B, invert one branch. Multiply B⁻¹ by A, then multiply on the right by B.',smallMatrices,smallInvertible,[mul(mul(inv(y),x),y)]);
const gram=mul(x,xt);
addOrder(M,'Projector forge','Orthogonal projector onto im(A)','Produce the orthogonal projector onto the image of a nonzero rank-one matrix.','Every A has rank exactly 1.','AAᵀ has one nonzero eigenvalue; its trace normalizes it.','Multiply A by its transpose, split the result, compute Trace, divide the matrix by that scalar.',rankOne,undefined,[div(gram,tr(gram))]);
addOrder(M,'Frobenius gauge','Frobenius inner product','Return the exact Frobenius inner product of two matrices, including negative values.','Blue A and B supply 2×2 matrices.','Apply the trace to an ordered product.','Transpose A, multiply by B, take Trace.',smallMatrices,smallMatrices,[tr(mul(xt,y))]);
addOrder(M,'Matrix Cayley map','(A−I)(A+I)⁻¹','Apply the rational Cayley transform to every admissible matrix.','A+I is invertible, though A itself need not be.','The two shifted matrices share A and I.','Split A and I. Build A−I and A+I; invert the sum and multiply in the displayed order.',cayley,undefined,[mul(sub(x,identity),inv(add(x,identity)))]);

export const objectReferences=specs.map(s=>s.reference??s.target);
export const objectTasks:Task[]=specs.map((s,index)=>{
  const banks:[V[],V[]?]=s.ys?[s.xs,s.ys]:[s.xs];
  const domain=s.xs.flatMap((a,u)=>(s.ys??[num(0)]).map((b,v)=>({a,b,u,v})))
    .filter(({a,b})=>s.admit?.(a,b)??true).map(({u,v}):[number,number]=>[u,v]);
  if(domain.length<10)throw Error('Insufficient object cases: '+s.name);
  return {name:s.name,goal:s.goal,brief:s.brief,range:s.range+' · '+domain.length+' admissible '+(s.ys?'pairs':'values')+'.',
    lead:s.lead,hint:s.hint,outputs:s.outputs??['Result'],par:objectPars[index]??99,
    pair:!!s.ys,symbols:objectSymbols(s.d,!!s.ys,s.d===P&&s.ys===points?'a':undefined),domain,object:{d:s.d,banks,expected:s.expected??((a,b)=>s.target.map(w=>ev(w,a,b)))},
    evaluate:()=>{throw Error('Object task requires object evaluation');}};
});
