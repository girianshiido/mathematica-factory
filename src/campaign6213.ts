import type {Mission} from './game';
import {reference} from './contracts';
import {type V,add,mul,num,eq,op,zero,str,I} from './math';
import {campaign6213Pars} from './campaign6213-pars';

// Each replacement has a constructive ordinary-machine recipe, but the
// predicate recognizes every valid mathematical answer, not the recipe.
const v=(r:string)=>reference(r)[0];
const n=(x:number):string=>x===-1?'1 2 sub':x===-2?'1 3 sub':x===4?'2 2 add':x===5?'2 3 add':x===6?'2 3 mul':x===9?'3 3 mul':x<0?'1 1 sub '+n(-x)+' sub':x===0?'1 1 sub':x<=3?String(x):x%3?n(Math.floor(x/3))+' 3 mul '+n(x%3)+' add':n(x/3)+' 3 mul';
const bin=(a:string,b:string,id:string)=>a+' '+b+' '+id;
const plus=(a:string,b:string)=>bin(a,b,'add'),minus=(a:string,b:string)=>bin(a,b,'sub'),times=(a:string,b:string)=>bin(a,b,'mul'),div=(a:string,b:string)=>bin(a,b,'div');
const sq=(a:string)=>a+' sq',cube=(a:string)=>a+' cube',inv=(a:string)=>a+' inv',D=(a:string)=>a+' diff';
const frac=(a:number,b:number)=>div(n(a),n(b)),z=(a:number,b:number)=>b===0?n(a):a===0?(b===1?'i':times(n(b),'i')):plus(n(a),b===1?'i':times(n(b),'i'));
const shift=(a:number)=>minus('X',n(a)),E=(k:number):string=>k===1?'X exp':k<0?inv(E(-k)):times(n(k),'X')+' exp';
const int=(x:V)=>x.k==='n'&&x.v[0][1]===1n,positive=(x:V)=>x.k==='n'&&x.v[0][0]>0n;
const posInt=(x:V)=>int(x)&&positive(x);
const cmp=(a:V,b:V)=>a.k==='n'&&b.k==='n'&&a.v[0][0]*b.v[0][1]<b.v[0][0]*a.v[0][1];
const gcd=(a:bigint,b:bigint)=>{while(b){[a,b]=[b,a%b];}return a<0n?-a:a;};
const sub=(a:V,b:V)=>op('sub',a,b),square=(a:V)=>op('sq',a),cubed=(a:V)=>op('cube',a);
const coeff=(a:V,i:number,x:number)=>!!a.v[i]&&a.v[i][0]===BigInt(x)*a.v[i][1];
const deg=(a:V,k:number)=>a.k==='p'&&a.v.length===k+1;
const compose=(a:V,b:V)=>op('comp',a,b),at=(a:V,x:number)=>compose(a,num(x)),f0=(a:V)=>op('origin',a),deriv=(a:V)=>op('diff',a);
const gaussian=(a:V)=>(a.k==='n'||a.k==='c')&&a.v.every(q=>q[1]===1n);
const norm2=(a:V)=>square(op('abs',a));
const mat=(a:number,b:number,c:number,d:number)=>v(n(a)+' '+n(b)+' row '+n(c)+' '+n(d)+' row mat');
const M=(a:V)=>a.k==='m';
const fn=(a:V)=>a.k==='f';
const finiteDiff=(a:V)=>sub(compose(a,v('X 1 add')),a);
const plus2D=(a:V)=>add(deriv(a),mul(num(2),a));

export const campaign6213=new Map<number,Mission>();
export const campaign6213Key=(i:number)=>'v6213-order-'+i;
type Line=[name:string,recipe:string,lead:string,goal?:string];
function rule(i:number,name:string,goal:string,recipe:string,lead:string,test:(a:V,b:V)=>boolean,otherRecipe?:string){
 const d=Math.floor(i/32),count=i%32<8?8:12;
 campaign6213.set(i,{name,d,goal,recipe,otherRecipe,paired:!!otherRecipe,lead,hint:lead,count,par:campaign6213Pars[i]??1,test:(a,b)=>{try{return test(a,b);}catch{return false;}}});
}
function lines(i:number,name:string,...products:Line[]){
 const d=Math.floor(i/32),count=d===5?12:i%32<8?8:12,par=campaign6213Pars[i]??1;
 const lanes=products.map(([name,recipe,lead,goal]):Mission=>{
  const stream=d===5?reference(recipe,count+4).slice(0,count):undefined,target=stream?undefined:v(recipe);
  return {name,d,recipe,lead,hint:lead,par,count,stream,target,goal:goal??(stream?stream.slice(0,4).map(str).join(', ')+' …':str(target!)),test:a=>eq(a,stream?.[0]??target!)};
 });
 campaign6213.set(i,lanes.length===1?{...lanes[0],name}:{...lanes[0],name,goal:lanes.length+' distinct simultaneous shipments',lanes,target:undefined,stream:undefined,recipe:undefined});
}

// Integers: keep the addition and multiplication discovery and the special
// addition-chain/unity mastery challenges. Introduce subtraction, shared
// stock, and small but substantive number-theoretic certificates.
lines(2,'Signed cargo',['Negative shipment','2 3 sub','Subtract a larger integer from a smaller one.']);
const six='2 3 mul';
lines(3,'Shared stock',['Base stock',six,'Produce the common stock.'],['Finished stock',plus(six,'1'),'One output is also the input to the other finishing line.']);
rule(6,'Integer square-root certificate','A² + B = 117; A,B integers; A ≥ 0; 0 ≤ B < 2A + 1',n(10),'Locate 117 between consecutive squares. The remainder is the distance from the lower square.',(a,b)=>int(a)&&int(b)&&a.v[0][0]>=0n&&b.v[0][0]>=0n&&b.v[0][0]<2n*a.v[0][0]+1n&&eq(add(square(a),b),num(117)),n(17));
rule(10,'Primitive triangle','A² + B² = 65²; 0 < A < B; A,B integers; gcd(A,B)=1',n(16),'Factor the hypotenuse using a sum of two squares, then use a primitive Pythagorean triple.',(a,b)=>posInt(a)&&posInt(b)&&cmp(a,b)&&gcd(a.v[0][0],b.v[0][0])===1n&&eq(add(square(a),square(b)),num(4225)),n(63));
rule(13,'Square triangular certificate','A(A+1) = 2B²; A,B positive integers; 100 < B² < 5000',n(49),'Transform the condition into a Pell-type equation, or search for triangular numbers that are squares.',(a,b)=>posInt(a)&&posInt(b)&&cmp(num(100),square(b))&&cmp(square(b),num(5000))&&eq(mul(a,add(a,num(1))),mul(num(2),square(b))),n(35));
rule(14,'Common-factor allocation','gcd(A,B)=6; lcm(A,B)=210; 20 ≤ A < B ≤ 100; A,B integers',n(30),'Divide both values by the common factor. Their reduced factors must be coprime.',(a,b)=>posInt(a)&&posInt(b)&&a.v[0][0]>=20n&&b.v[0][0]<=100n&&cmp(a,b)&&gcd(a.v[0][0],b.v[0][0])===6n&&a.v[0][0]*b.v[0][0]===1260n,n(42));

// Rationals: remove a large fraction calculation and a second quadratic-roots
// exercise. The new constraints are powers, exact approximation and interpolation.
const base=frac(3,4);
rule(45,'Common rational power','A³ = B² = 729/4096; A,B > 0 rational',sq(base),'Factor the numerator and denominator into the sixth powers of a common rational base.',(a,b)=>positive(a)&&positive(b)&&eq(cubed(a),num(729,4096))&&eq(square(b),num(729,4096)),cube(base));
rule(46,'Rational brackets','0 < A < B; A² < 2 < B²; B − A < 1/30; both reduced denominators ≤ 12',frac(7,5),'Find two nearby small-denominator fractions on opposite sides of the square root of two.',(a,b)=>positive(a)&&positive(b)&&cmp(a,b)&&a.v[0][1]<=12n&&b.v[0][1]<=12n&&cmp(square(a),num(2))&&cmp(num(2),square(b))&&cmp(sub(b,a),num(1,30)),frac(10,7));
rule(47,'Geometric interpolation','3/7, A, B, 64/63 form a geometric progression; A,B > 0 rational',frac(4,7),'The common ratio is the cube root of the ratio of the two known endpoints.',(a,b)=>positive(a)&&positive(b)&&eq(square(a),mul(num(3,7),b))&&eq(square(b),mul(a,num(64,63))),frac(16,21));

// Complex: one real-linear equation, a Gaussian Euclidean certificate and
// an algebraic circle-to-line transformation. Preserve the useful inversion
// and geometric discovery contracts and existing mastery challenges.
rule(71,'Conjugate linear equation','(1+i)z + conj(z) = 8+3i; z complex',z(3,-2),'Write z=x+iy. The conjugate changes the linear system for the real and imaginary parts.',a=>a.k==='c'&&eq(add(mul(v('1 i add'),a),op('conj',a)),v(z(8,3))));
rule(76,'Gaussian division certificate','(4+i)A + B = 6+15i; A,B Gaussian integers; 4|B|² < 17',z(2,3),'Divide by 4+i and round the real and imaginary parts to nearby integers; the remainder is small.',(a,b)=>gaussian(a)&&gaussian(b)&&eq(add(mul(v(z(4,1)),a),b),v(z(6,15)))&&cmp(mul(num(4),norm2(b)),num(17)),z(1,1));
rule(78,'Circle-to-line transform','|A|=1; (A−1)B=A+1; B=−2i',div(z(3,4),n(5)),'Solve the fractional linear transformation for A. Points on the unit circle map to the imaginary axis.',(a,b)=>a.k==='c'&&eq(norm2(a),num(1))&&eq(mul(sub(a,num(1)),b),add(a,num(1)))&&eq(b,v(z(0,-2))),z(0,-2));

// Polynomials: evaluate authentic algebraic identities, not expanded
// coefficient lists. The final composition order uses commuting polynomials.
const quotient=plus(sq(shift(1)),'2'),remainder=minus(times('2','X'),'1');
rule(101,'Polynomial division certificate','(X²+1)A+B = X⁴−2X³+4X²+2; deg B < 2',quotient,'Divide by X²+1. The quotient and remainder must satisfy the polynomial identity exactly.',(a,b)=>(a.k==='p'||a.k==='n')&&(b.k==='n'||b.k==='p'&&b.v.length<=2)&&eq(add(mul(v('X sq 1 add'),a),b),v('X sq sq 2 X cube mul sub 2 2 mul X sq mul add 2 add')),remainder);
const discrete=minus(plus(times('2',times('X sq',shift(1))),times('3','X')),'1');
rule(105,'Discrete antiderivative','P(X+1)−P(X)=6X²+2X+3; P(0)=−1; deg P=3',discrete,'Write a general cubic, then equate coefficients in its forward difference.',a=>deg(a,3)&&eq(at(a,0),num(-1))&&eq(finiteDiff(a),v('2 3 mul X sq mul 2 X mul add 3 add')));
rule(110,'Composition square root','deg P=2; P∘P=X⁴−2X²',minus('X sq','1'),'Recover the leading coefficient and use the cubic and quadratic terms of P(P(X)).',a=>deg(a,2)&&eq(compose(a,a),v('X sq sq 2 X sq mul sub')));
const cheb2=minus(times('2','X sq'),'1'),cheb3=minus(times(n(4),'X cube'),times('3','X'));
rule(111,'Commuting polynomials','deg A=2; deg B=3; A∘B=B∘A; A(0)=−1; A(1)=1; B(0)=0; B(1)=1',cheb2,'The double- and triple-angle polynomial identities give commuting compositions.',(a,b)=>deg(a,2)&&deg(b,3)&&eq(at(a,0),num(-1))&&eq(at(a,1),num(1))&&zero(at(b,0))&&eq(at(b,1),num(1))&&eq(compose(a,b),compose(b,a)),cheb3);

// Matrices: avoid another projector or trace/determinant reconstruction.
const shearA='I E12 add I E21 add mul';
rule(132,'Matrix square root','A² = [5 3 ; 3 2]; det A=1; tr A>0',shearA,'For a two-by-two matrix use Cayley–Hamilton with determinant one; an integer square root may be much simpler than the target.',a=>M(a)&&eq(square(a),mat(5,3,3,2))&&eq(op('det',a),num(1))&&positive(op('tr',a)));
rule(136,'Eigenbasis alignment','MP=PD; det P=1; M=[0 2 ; −3 5]; D=[2 0 ; 0 3]','I E21 add I 2 E12 mul add mul','The columns of P must be eigenvectors of M for the two ordered eigenvalues. Normalize their determinant.',a=>M(a)&&eq(op('det',a),num(1))&&eq(mul(mat(0,2,-3,5),a),mul(a,mat(2,0,0,3))));
const diag='E11 E22 sub',antiA=minus(diag,'2 E12 mul'),antiB=plus(diag,'E21');
rule(142,'Anticommuting involutions','A²=B²=I; AB=−BA; A₁₂=−2; B₂₁=1',antiA,'A pair of anticommuting reflections remains anticommuting after a common change of basis.',(a,b)=>M(a)&&M(b)&&eq(square(a),I)&&eq(square(b),I)&&zero(add(mul(a,b),mul(b,a)))&&coeff(a,1,-2)&&coeff(b,2,1),antiB);
const order3='E12 E21 sub E22 sub';
rule(143,'Matrix roots of unity','A²+A+I=0; AB=I; A₁₂=1',order3,'Use the companion matrix of X²+X+1. Its inverse is its square, or −I−A.',(a,b)=>M(a)&&M(b)&&zero(add(add(square(a),a),I))&&eq(mul(a,b),I)&&coeff(a,1,1),inv(order3));

// Sequences: avoid repeating triangular/difference/partial-sum exercises.
// Formula descriptions are intentional, finite prefixes alone can be ambiguous.
const seq='1 sum',sqSeq=sq(seq),signed='1 2 sub prod',modulus=n(7);
lines(168,'Quadratic and cubic residues',
 ['Quadratic residues',bin(sqSeq,modulus,'mod'),'Square the running index before reducing modulo seven.','n² mod 7; n ≥ 1'],
 ['Cubic residues',bin(cube(seq),modulus,'mod'),'Use the same index to obtain a different periodic residue pattern.','n³ mod 7; n ≥ 1']);
const mid=plus(seq,sqSeq),swing=times(minus(sqSeq,seq),signed);
lines(173,'Interleaved clocks',
 ['Odd linear / even quadratic',div(plus(mid,swing),'2'),'Use parity to alternate between the linear and squared index.','n if n odd; n² if n even'],
 ['Odd quadratic / even linear',div(minus(mid,swing),'2'),'Reverse the parity choice while reusing the same two streams.','n² if n odd; n if n even']);
const telescope=inv(times(seq,plus(seq,'1')));
lines(175,'Telescoping fractions',
 ['Telescoping term',telescope,'Factor the denominator into two consecutive integers.','1/[n(n+1)]; n ≥ 1'],
 ['Telescoping total',telescope+' sum','Accumulate the original terms, or use the closed form of the telescoping sum.','Σ(k=1…n) 1/[k(k+1)]']);
const pell='2 1 rec',qPell=plus(pell,pell+' delta'),pPell=plus(qPell,pell);
lines(182,'Pell approximation',
 ['Approximants',div(pPell,qPell),'Use a Pell recurrence to build the successive ratios approaching the square root of two.','pₙ/qₙ; pₙ=qₙ+qₙ₋₁; q₀=0'],
 ['Denominators',qPell,'The same Pell denominator stream feeds the quotient.','q₁=1, q₂=2; qₙ₊₂=2qₙ₊₁+qₙ'],
 ['Exact square defect',signed,'An invariant of the recurrence gives the alternating defect without expanding the squares.','pₙ² − 2qₙ²; −1, 1, −1, 1, …']);

// Functions: retain first integration and product-rule discoveries; equations
// are differentiated exactly and enforce all initial data.
rule(194,'Cooling equilibrium','f′+f=1; f(0)=0',minus('1',E(-1)),'Find the constant equilibrium, then use the decaying exponential to meet the initial condition.',a=>fn(a)&&eq(add(deriv(a),a),num(1))&&zero(f0(a)));
rule(199,'Initial curvature','f″=f; f(0)=1; f′(0)=0',div(plus(E(1),E(-1)),'2'),'The two homogeneous exponential modes must have equal coefficients to cancel their initial slopes.',a=>fn(a)&&eq(deriv(deriv(a)),a)&&eq(f0(a),num(1))&&zero(f0(deriv(a))));
const solution=times(plus('X','1'),E(1));
rule(209,'Variable-coefficient balance','f′−Xf=(2−X²)eˣ; f(0)=1',solution,'Try a first-degree polynomial envelope multiplying exp(X); equate the residual exactly.',a=>fn(a)&&eq(f0(a),num(1))&&eq(sub(deriv(a),mul(v('X'),a)),v(times(minus('2','X sq'),E(1)))));
const jet=times(plus(cube('X'),plus(times('2','X'),'1')),E(-2));
rule(214,'Jet reconstruction','(D+2)⁴f=0; f(0)=1; f′(0)=0; f″(0)=−4; f‴(0)=22',jet,'The repeated differential operator determines a cubic polynomial envelope times exp(−2X). Recover its coefficients from the four initial derivatives.',a=>fn(a)&&zero(plus2D(plus2D(plus2D(plus2D(a)))))&&eq(f0(a),num(1))&&zero(f0(deriv(a)))&&eq(f0(deriv(deriv(a))),num(-4))&&eq(f0(deriv(deriv(deriv(a)))),num(22)));
