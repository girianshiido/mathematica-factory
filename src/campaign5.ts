import {calibratedLab6321} from './lab6321';
import {calibrated639} from './foundry-distinction639';
import {capacityPilot637} from './pilot-capacity637';
import {calibrated634} from './reference634';
import {calibrated632} from './reference632';
import {createPilot6214,pilot6214,pilot6214Key} from './pilot6214';
import {campaign6213,campaign6213Key} from './campaign6213';
import {pilotReserves} from './pilot-reserves';
import {foundationCampaign,foundationKey} from './foundations';
import {qualityCampaign} from './quality-contracts';
import {labSlotNumber,logistics6320Orders,logistics6320Key,logistics6212Orders,logistics6212Key,lab628Orders,lab628Key,lab629Orders,lab629Key,lab6210Orders,lab6210Key,type Mission,type Cell} from './game';
import { reference, orderKey } from './contracts';
import { type V, num, make, eq, op, add, mul, str, zero, I } from './math';
import { revised, revisionKey, revisionFloor } from './revisions';
import { campaign5Pars } from './campaign5-pars';

const val=(r:string)=>reference(r)[0];
// Constructive witness expressions. Players are free to choose other values
// satisfying a predicate, alternate factorizations and alternative machinery.
const n=(x:number):string=>x<0?'1 1 sub '+n(-x)+' sub':x<=3&&x>=1?String(x):x===0?'1 1 sub':x%3?n(Math.floor(x/3))+' 3 mul '+n(x%3)+' add':n(x/3)+' 3 mul';
const pow=(base:string,k:number):string=>k===1?base:k%2?pow(base,k-1)+' '+base+' mul':pow(base,k/2)+' '+pow(base,k/2)+' mul';
const frac=(a:number,b:number)=>n(a)+' '+n(b)+' div';
const z=(a:number,b:number)=>n(a)+' '+n(b)+' i mul add';
const shift=(a:number)=>'X '+n(a)+' sub';
const sh=(a:number,upper=true)=>'I '+n(a)+' '+(upper?'E12':'E21')+' mul add';
const mat=(a:number,b:number,c:number,d:number)=>n(a)+' '+n(b)+' row '+n(c)+' '+n(d)+' row mat';
const bin=(a:string,b:string,op:string)=>a+' '+b+' '+op;
const sum=(a:string,b:string)=>bin(a,b,'add'),sub=(a:string,b:string)=>bin(a,b,'sub'),prod=(a:string,b:string)=>bin(a,b,'mul'),div=(a:string,b:string)=>bin(a,b,'div');
const sq=(a:string)=>a+' sq',cube=(a:string)=>a+' cube',inverse=(a:string)=>a+' inv',trans=(a:string)=>a+' trans';
const same=(a:V,b:V)=>eq(a,b);
const nonzero=(a:V)=>!zero(a);
const int=(v:V)=>v.k==='n'&&v.v[0][1]===1n;
const positive=(v:V)=>int(v)&&v.v[0][0]>0n;
const pairEq=(a:V,b:V,s:V,p:V)=>same(add(a,b),s)&&same(mul(a,b),p);
const safe=(f:(a:V,b:V)=>boolean)=>(a:V,b:V)=>{try{return f(a,b);}catch{return false;}};
const component=(a:V,i:number,x:number,y=1)=>{const q=a.v[i];return !!q&&q[0]*BigInt(y)===BigInt(x)*q[1];};
const peval=(p:V,x:number)=>op('comp',p,num(x));
const degree=(p:V,k:number)=>p.k==='p'&&p.v.length===k+1;
const rankOne=(m:V)=>m.k==='m'&&nonzero(m)&&zero(op('det',m));
const proj=(m:V)=>rankOne(m)&&same(op('sq',m),m);
type Challenge={name:string;lead:string;recipes:string[];goal?:string;test?:(a:V,b:V)=>boolean;paired?:boolean};
const exact=(name:string,lead:string,...recipes:string[]):Challenge=>({name,lead,recipes});
const property=(name:string,goal:string,lead:string,recipe:string,test:(a:V,b:V)=>boolean):Challenge=>({name,goal,lead,recipes:[recipe],test});
const pair=(name:string,goal:string,lead:string,a:string,b:string,test:(a:V,b:V)=>boolean):Challenge=>({name,goal,lead,recipes:[a,b],test,paired:true});
const quadraticPair=(name:string,lead:string,a:string,b:string,kind:'n'|'c'|'integer'):Challenge=>{
  const A=val(a),B=val(b),S=add(A,B),P=mul(A,B);
  return pair(name,'A + B = '+str(S)+'; AB = '+str(P),lead,a,b,(x,y)=>
    (kind==='integer'?positive(x)&&positive(y):x.k===kind&&y.k===kind)&&pairEq(x,y,S,P));
};
const p3=pow('3',5),p2=pow('2',7),u0=sum(p3,p2),v0=sub(p3,p2);
const q1=frac(7,12),q2=frac(5,18),q3=frac(11,17),q4=frac(13,19);
const c1=z(3,2),c2=z(2,-5),c3=z(4,3),c4=z(5,-2);
const P=prod(sq(shift(2)),shift(-3)),Q=prod(shift(-1),shift(4)),R=prod(shift(2),shift(-5));
const U=prod(sh(3),sh(2,false)),W=mat(2,3,1,2),T=prod(sh(5,false),sh(-2));
const N=prod(prod(sh(3),'E21'),inverse(sh(3))),J=prod(prod(U,'E11'),inverse(U));
const challenges:Challenge[][]=[
  [
    exact('Power junction','Factor the difference of two squares rather than expanding it.',prod(sum(pow('3',3),pow('2',3)),sub(pow('3',3),pow('2',3)))),
    quadraticPair('Packing dimensions','The two positive dimensions are the roots of the same quadratic.',n(21),n(40),'integer'),
    exact('Mixed radix','Pack two independent quantities into one larger base.',sum(prod(n(73),n(64)),n(29))),
    property('Residue specification','500 < n < 800; n ≡ 2 (mod 7); n ≡ 4 (mod 11); n ≡ 3 (mod 13)','First solve two congruences, then adjust by their common period.',n(653),a=>positive(a)&&a.v[0][0]>500n&&a.v[0][0]<800n&&a.v[0][0]%7n===2n&&a.v[0][0]%11n===4n&&a.v[0][0]%13n===3n),
    pair('Difference of squares','A + B = 77; A² − B² = 1155; A,B > 0','Factor A² − B². The other factor gives the difference.',n(46),n(31),(a,b)=>positive(a)&&positive(b)&&same(add(a,b),num(77))&&same(op('sub',op('sq',a),op('sq',b)),num(1155))),
    exact('Euclidean warehouse','The dividend and divisor share a useful intermediate; send a packed value and both reduction products.',u0,prod(u0,n(19)),bin(prod(u0,n(19)),n(23),'quo'),bin(prod(u0,n(19)),n(23),'mod')),
    exact('Nested factorization','A sum of cubes can be manufactured from its factors.',sum(pow(n(17),3),pow(n(23),3))),
    pair('Bezout coefficients','137A + 241B = 1; |A| ≤ 120; A,B ∈ ℤ','Use the extended Euclidean algorithm. The bound selects one representative.',n(95),n(-54),(a,b)=>int(a)&&int(b)&&a.v[0][0]>=-120n&&a.v[0][0]<=120n&&same(add(mul(num(137),a),mul(num(241),b)),num(1))),
    exact('Three prime powers','A common outer factor connects three different exports.',prod(n(31),sum(p3,p2)),prod(n(31),sub(p3,p2)),prod(n(31),sum(p3,pow('2',5)))),
    property('Consecutive factors','n = k(k+1)(k+2), 9000 < n < 12000; k ∈ ℕ','Bound k using the cube, then exploit the three consecutive terms.',prod(prod(n(21),n(22)),n(23)),a=>positive(a)&&a.v[0][0]>9000n&&a.v[0][0]<12000n&&[20n,21n,22n].some(k=>a.v[0][0]===k*(k+1n)*(k+2n))),
    exact('Large-scale packing','Recognize a binary place-value expansion with a signed correction.',sub(prod(sum(pow('3',7),n(41)),pow('2',9)),n(53))),
    pair('Integer reconstruction','A + B = 186; A ≡ 5 (mod 17); B ≡ 5 (mod 19); 30 < A,B < 150','Translate the second congruence using the sum. Solve the resulting congruences for A.',n(124),n(62),(a,b)=>positive(a)&&positive(b)&&same(add(a,b),num(186))&&a.v[0][0]>30n&&a.v[0][0]<150n&&b.v[0][0]>30n&&b.v[0][0]<150n&&a.v[0][0]%17n===5n&&b.v[0][0]%19n===5n),
  ],
  [
    exact('Harmonic bridge','Use the product and sum of two base fractions.',div(prod(prod('2',q1),q2),sum(q1,q2))),
    quadraticPair('Rational roots','Use the sum and product to solve a quadratic with rational roots.',q1,q2,'n'),
    exact('Bilinear balance','A common numerator and denominator may cancel before constructing either.',div(sub(sq(q3),sq(q4)),sum(q3,q4)),div(sum(q3,q4),sub(q3,q4))),
    property('Farey neighbours','7/13 < x < 6/11; denominator ≤ 24','The mediant is the first fraction between these neighbours.',frac(13,24),a=>a.k==='n'&&a.v[0][1]<=24n&&13n*a.v[0][0]>7n*a.v[0][1]&&11n*a.v[0][0]<6n*a.v[0][1]),
    exact('Continued fraction tower','Work from the bottom of the continued fraction.',sum('2',inverse(sum('3',inverse(sum('2',inverse(sum('1',inverse('3'))))))))),
    pair('Reciprocal constraints','A − B = 11/30; 1/A − 1/B = −33/8; A,B > 0','The reciprocal difference determines the product. Solve a quadratic.',frac(8,15),frac(1,6),(a,b)=>a.k==='n'&&b.k==='n'&&a.v[0][0]>0n&&b.v[0][0]>0n&&same(op('sub',a,b),num(11,30))&&same(op('sub',op('inv',a),op('inv',b)),num(-33,8))),
    exact('Egyptian exchange','Use three distinct denominators and a shared partial sum.',sum(sum(inverse(n(7)),inverse(n(11))),inverse(n(13))),sub(sum(inverse(n(7)),inverse(n(11))),inverse(n(13))),inverse(sum(sum(inverse(n(7)),inverse(n(11))),inverse(n(13))))),
    exact('Mobius cascade','Repeated translation and inversion transform the same ratio. Construct the two iterates.',inverse(sum('2',inverse(sum('3',q3)))),inverse(sum('2',inverse(sum('3',inverse(sum('2',inverse(sum('3',q3))))))))),
    pair('Linear mixing system','3A + 5B = −562/437; 7A − 2B = 1545/437','Solve the two simultaneous linear equations; reuse denominators when constructing the two fractions.',frac(7,19),frac(-11,23),(a,b)=>a.k==='n'&&b.k==='n'&&same(add(mul(num(3),a),mul(num(5),b)),num(-562,437))&&same(op('sub',mul(num(7),a),mul(num(2),b)),num(1545,437))),
    exact('Difference of cubes','Factor before building long numerator and denominator streams.',div(sub(cube(q3),cube(q4)),sub(q3,q4))),
    quadraticPair('Signed rational roots','The roots have opposite signs. The discriminant is a rational square.',frac(-11,14),frac(17,15),'n'),
    exact('Reciprocal network','The first two exports combine into the third; look for a common denominator.',div(sum(q3,q4),prod(q3,q4)),div(sub(q3,q4),prod(q3,q4)),div(sum(q3,q4),sub(q3,q4))),
  ],
  [
    property('Oblique unit vector','|z| = 1; Re(z) = 5/13; Im(z) > 0','Use a Pythagorean triple or the quotient of conjugate Gaussian integers.',div(z(5,12),n(13)),a=>a.k==='c'&&component(a,0,5,13)&&a.v[1][0]>0n&&same(op('abs',a),num(1))),
    exact('Gaussian division','Multiply by the conjugate, or build the quotient directly.',div(cube(c1),c2)),
    // The short inversion discovery at order 7 is deliberately retained.
    exact('Inverse discovery placeholder','Invert 1 + i.',inverse(z(1,1))),
    exact('Cartesian recovery','A single compound complex stream supplies two real coordinates and its norm.',sq(prod(c1,c3))+' re',sq(prod(c1,c3))+' im',prod(c1,c3)+' abs sq'),
    // The reciprocal offset (3/10 + 11/10 i) at order 9 is retained.
    exact('Reciprocal offset placeholder','Invert 3 − i and add i.',sum(inverse(z(3,-1)),'i')),
    quadraticPair('Gaussian quadratic','Find the two Gaussian integer roots from their sum and product.',c1,c4,'c'),
    property('Gaussian square root','z² = −48 + 286i; Re(z) > 0','Use the equations for both Cartesian coordinates and the modulus.',z(11,13),a=>a.k==='c'&&a.v[0][0]>0n&&same(op('sq',a),val(z(-48,286)))),
    exact('Orthogonal signal pair','Normalize a Gaussian vector, rotate it by π/2 and scale the two streams differently.',prod(div(c3,c3+' abs'),frac(7,11)),prod(prod(div(c3,c3+' abs'),'i'),frac(11,7))),
    property('Circle with offset','|z − (11 + 3i)| = 17; Re(z) = 19; Im(z) < 0','Find the second coordinate using the circle equation and a Pythagorean triple.',z(19,-12),a=>a.k==='c'&&component(a,0,19)&&a.v[1][0]<0n&&same(op('abs',op('sub',a,val(z(11,3)))),num(17))),
    pair('Orthogonal Gaussian basis','A + B = 7 + 9i; B = 2iA; A,B ∈ ℂ','Treat the second constraint as a linear relation in the first.',div(z(7,9),z(1,2)),prod(div(z(7,9),z(1,2)),z(0,2)),(a,b)=>a.k==='c'&&b.k==='c'&&same(add(a,b),val(z(7,9)))&&same(b,mul(val(z(0,2)),a))),
    exact('Norm and phase decomposition','A common quotient supplies two nonlinear exports and its argument.',cube(div(prod(c1,c4),c3)),inverse(cube(div(prod(c1,c4),c3))),div(prod(c1,c4),c3)+' arg'),
    exact('Complex interference network','Factor the difference of two Gaussian squares and share both base signals.',sub(sq(c1),sq(c4)),prod(sum(c1,c4),sum(c1,c4)),div(sub(c1,c4),sum(c1,c4))),
  ],
  [
    property('Hermite construction','Monic quartic; double roots at 2 and −3','Use each linear factor twice.',prod(sq(shift(2)),sq(shift(-3))),a=>degree(a,4)&&component(a,4,1)&&[2,-3].every(r=>zero(peval(a,r))&&zero(peval(op('diff',a),r)))),
    exact('Polynomial division by design','Build the exact quotient polynomial before multiplying by the divisor.',prod(P,Q),P+' diff',Q+' diff'),
    property('Interpolation from a slope','deg P = 3; P(1)=P(4)=0; P′(1)=−9; P(0)=8','Write P as (X−1)(X−4) times an affine factor.',prod(prod(shift(1),shift(4)),sum('X','2')),a=>degree(a,3)&&zero(peval(a,1))&&zero(peval(a,4))&&same(peval(op('diff',a),1),num(-9))&&same(peval(a,0),num(8))),
    exact('Composition in reverse','Identify the quadratic inner polynomial from the coefficient pattern.',sum(cube(Q),prod(n(3),Q)),prod(Q,Q+' diff')),
    property('Symmetric antiderivative','Monic quintic, odd; P′(1)=P′(−1)=0; P(1)=−2','Use the odd monomials and solve the two linear conditions.',sub(sub('X sq sq X mul','X cube'),prod('2','X')),a=>degree(a,5)&&component(a,5,1)&&[0,2,4].every(i=>component(a,i,0))&&zero(peval(op('diff',a),1))&&zero(peval(op('diff',a),-1))&&same(peval(a,1),num(-2))),
    exact('Finite difference calculus','Shift the common polynomial by one and subtract; also export the second difference.',sub(bin(cube(Q),sum('X','1'),'comp'),cube(Q)),sum(sub(bin(cube(Q),sum('X','2'),'comp'),prod('2',bin(cube(Q),sum('X','1'),'comp'))),cube(Q))),
    property('Prescribed stationary points','Monic quartic; P′(−1)=P′(2)=P′(3)=0; P(0)=7','Factor the derivative and match coefficients of the antiderivative.',sum(sum(sub('X sq sq',prod(frac(16,3),'X cube')),prod(n(2),'X sq')),sum(prod(n(24),'X'),n(7))),a=>degree(a,4)&&component(a,4,1)&&[ -1,2,3].every(r=>zero(peval(op('diff',a),r)))&&same(peval(a,0),num(7))),
    exact('Shifted factor identity','A common factor must survive a translation; build both sides together.',prod(P,R),bin(prod(P,R),shift(1),'comp'),bin(P,R,'comp')),
    pair('Bezout pair','A(X)(X−2) + B(X)(X−5) = 1; deg A = deg B = 1; A(0)=1','Use a constant Bezout identity, then add a multiple of X−5 to A and subtract a multiple of X−2 from B.',sum(frac(1,3),prod(frac(-2,15),shift(5))),sub(frac(-1,3),prod(frac(-2,15),shift(2))),(a,b)=>degree(a,1)&&degree(b,1)&&same(peval(a,0),num(1))&&same(add(mul(a,val(shift(2))),mul(b,val(shift(5)))),num(1))),
    exact('Even–odd decomposition','Reflect a non-even polynomial in X, then combine the original and reflected streams.',div(sum(prod(P,Q),bin(prod(P,Q),prod(n(-1),'X'),'comp')),'2'),div(sub(prod(P,Q),bin(prod(P,Q),prod(n(-1),'X'),'comp')),'2')),
    property('Double contact interpolation','Monic quartic; P(1)=P′(1)=0; P(−1)=12; P′(−1)=−20','Factor out (X−1)² and solve for the remaining monic quadratic.',prod(sq(shift(1)),sum('X sq','2')),a=>degree(a,4)&&component(a,4,1)&&zero(peval(a,1))&&zero(peval(op('diff',a),1))&&same(peval(a,-1),num(12))&&same(peval(op('diff',a),-1),num(-20))),
    exact('Composite tooling','Compose two different polynomials in both orders and export their derivative difference.',bin(P,Q,'comp'),bin(Q,P,'comp'),sub(bin(P,Q,'comp'),bin(Q,P,'comp'))+' diff'),
  ],
  [
    property('Oblique projector','P² = P; rank P = 1; P₁₂ = 6/13; P₂₂ = 9/13','Use a rank-one outer product with a normalized scalar product.',div(mat(4,6,6,9),n(13)),a=>proj(a)&&component(a,1,6,13)&&component(a,3,9,13)),
    property('Conjugated nilpotent','N² = 0; N₂₁ = 2; N₁₁ = 6','Conjugate a multiple of an elementary nilpotent by a shear.',prod(n(2),N),a=>a.k==='m'&&same(op('sq',a),mul(num(0),I))&&component(a,2,2)&&component(a,0,6)),
    exact('Noncommuting transmission','Produce two matrix products and the commutator; retain the order of factors.',prod(U,W),prod(W,U),sub(prod(U,W),prod(W,U))),
    property('Trace and determinant','tr A = 7; det A = 5; A₁₂ = 5; A₂₁ ≠ 0','Use the two diagonal roots after choosing a nonzero off-diagonal entry.',mat(2,5,1,5),a=>a.k==='m'&&same(op('tr',a),num(7))&&same(op('det',a),num(5))&&component(a,1,5)&&a.v[2][0]!==0n),
    exact('Inverse conjugation','Conjugate a nontrivial matrix and export the conjugate and inverse.',prod(prod(U,T),inverse(U)),inverse(prod(prod(U,T),inverse(U)))),
    pair('Two-component inverse','AB = I; A₁₂ = 7; A₂₁ = 4; tr A = 12; det A = 7','Use determinant and trace to recover the diagonal, then form the adjugate.',mat(5,7,4,7),inverse(mat(5,7,4,7)),(a,b)=>a.k==='m'&&b.k==='m'&&component(a,1,7)&&component(a,2,4)&&same(op('tr',a),num(12))&&same(op('det',a),num(7))&&same(mul(a,b),I)),
    exact('Gram decomposition','Transpose the shared matrix product; build both Gram matrices and their difference.',prod(trans(T),T),prod(T,trans(T)),sub(prod(trans(T),T),prod(T,trans(T)))),
    property('Nonorthogonal reflection','A² = I; tr A = 0; A₁₂ = 12/5; A₂₁ = 4/15','For a trace-zero matrix use a²+bc=1.',frac(3,5)+' '+frac(12,5)+' row '+frac(4,15)+' '+frac(-3,5)+' row mat',a=>a.k==='m'&&same(op('sq',a),I)&&zero(op('tr',a))&&component(a,1,12,5)&&component(a,2,4,15)),
    pair('Complementary projections','P+Q=I; PQ=0; rank P=rank Q=1; P₁₂=−7/9; P₂₁=−2/9','Construct one oblique projector from an outer product and subtract it from I.',div(mat(7,-7,-2,2),n(9)),sub('I',div(mat(7,-7,-2,2),n(9))),(a,b)=>proj(a)&&proj(b)&&same(add(a,b),I)&&zero(mul(a,b))&&component(a,1,-7,9)&&component(a,2,-2,9)),
    exact('Cayley–Hamilton network','Use trace and determinant to reduce the polynomial in the same matrix.',cube(U),sub(sq(U),prod(n(7),U)),inverse(sub(cube(U),prod('2',U)))),
    property('Unimodular exchange','det A = 1; A₁₂ = 13; A₂₁ = 8; tr A = 22','Recover the two diagonal entries from their sum and product.',mat(7,13,8,15),a=>a.k==='m'&&same(op('det',a),num(1))&&same(op('tr',a),num(22))&&component(a,1,13)&&component(a,2,8)),
    exact('Projector algebra','Conjugate one rank-one projector, then build a complementary projection and an involution.',J,sub('I',J),sub(prod('2',J),'I')),
  ],
];

// Pilot plants are deliberately smaller than Foundries, but introduce
// real sustained rates, mixed customer demand and expansions on a continuous site.
type Product=[name:string,recipe:string,lead:string];
const product=(name:string,recipe:string,lead:string):Product=>[name,recipe,lead];
const g0=sum(pow('3',6),pow('2',5)), g1=sum(pow('3',3),n(10)), pack0=sum(prod(g0,n(64)),g1);
const r0=frac(17,23),r1=frac(11,29),rS=sum(r0,r1),rD=sub(r0,r1),rP=prod(r0,r1);
const o0=div(z(3,2),z(2,-1)),o1=z(1,-2),oS=sum(o0,o1),oD=sub(o0,o1);
const p0=prod(sq(shift(1)),shift(-2)),p1=prod(shift(3),shift(-4)),p2p=bin(p0,p1,'comp');
const m0=prod(sh(4),sh(3,false)),m1=mat(3,1,2,1),mP=prod(m0,m1),mQ=prod(m1,m0),mJ=prod(prod(mP,'E11'),inverse(mP));
const plants:{name:string;products:Product[]}[]=[
 {name:'Gearworks',products:[
  product('Core stock',g0,'Share the sum of two prime powers.'),
  product('Machined stock',prod(g0,g1),'Use the same stock and a common gear ratio.'),
  product('Trim parts',sub(g0,g1),'Reuse the core and reduction charge.'),
  product('Encoded batches',pack0,'Pack a base-64 block and a small tag.'),
  product('Batch quotient',bin(pack0,n(64),'quo'),'Recover the block through Euclidean division.'),
  product('Batch residue',bin(pack0,n(64),'mod'),'Recover the tag from the packing line.'),
  product('Reduced stock',bin(prod(g0,g1),n(19),'quo'),'Use the earlier machining line before reduction.'),
  product('Reinforced stock',sum(prod(g0,g1),prod(g0,g0)),'Factor out the shared core stock.'),
 ]},
 {name:'Precision hydraulics',products:[
  product('Base pressure',r0,'Factor the two prime ratios.'),
  product('Mixed pressure',rS,'Share the first ratio with a second pressure input.'),
  product('Pressure gap',rD,'Both original ratios also supply the difference.'),
  product('Contact pressure',rP,'Produce a product from the same two lines.'),
  product('Harmonic pressure',div(prod('2',rP),rS),'Combine the pressure product and sum.'),
  product('Return valve',inverse(rD),'Invert the differential pressure.'),
  product('Compensation ratio',div(rD,rS),'Use the shared sum and difference.'),
  product('Calibrated return',inverse(sum(rP,div(rD,rS))),'Combine the product and compensation ratio before inversion.'),
 ]},
 {name:'Optical workshop',products:[
  product('Reference beam',o0,'Produce an exact Gaussian quotient.'),
  product('Interference beam',oS,'Mix the reference beam with a second quotient.'),
  product('Difference beam',oD,'Use both quotients at the subtractor.'),
  product('Quadratic signal',sq(oS),'Duplicate the interference beam before squaring.'),
  product('Real channel',sq(oS)+' re','Extract the real part from the quadratic signal.'),
  product('Imaginary channel',sq(oS)+' im','Use the same quadratic signal.'),
  product('Intensity',oS+' abs sq','Squared modulus of the interference beam.'),
  product('Phase compensation',div(oD,oS),'Divide the difference by the sum.'),
 ]},
 {name:'Tooling workshop',products:[
  product('Base contour',p0,'Use a repeated linear factor.'),
  product('Finish slope',p0+' diff','Differentiate the base contour.'),
  product('Finish curvature',p0+' diff diff','The slope can also feed a second derivative.'),
  product('Gear contour',p2p,'Compose the base contour with the new inner profile.'),
  product('Gear slope',p2p+' diff','Share the composed contour before differentiation.'),
  product('Shifted contour',bin(p2p,shift(2),'comp'),'Translate the composite profile.'),
  product('Even tooling',div(sum(p2p,bin(p2p,prod(n(-1),'X'),'comp')),'2'),'Reflect the gear contour and average the two streams.'),
  product('Odd tooling',div(sub(p2p,bin(p2p,prod(n(-1),'X'),'comp')),'2'),'Reuse the same reflection and subtract.'),
 ]},
 {name:'Transmission workshop',products:[
  product('Transmission',m0,'Compose two elementary shears.'),
  product('Inverse transmission',inverse(m0),'Use the same transmission through inversion.'),
  product('Transposed transmission',trans(m0),'Supply the transpose from the original stream.'),
  product('Forward gearing',mP,'Introduce a second transmission.'),
  product('Reverse gearing',mQ,'Use both matrices in the opposite order.'),
  product('Commutator',sub(mP,mQ),'Subtract two existing gearing streams.'),
  product('Oblique filter',mJ,'Conjugate E11 by the forward transmission.'),
  product('Complementary filter',sub('I',mJ),'Subtract the same rank-one filter from the identity.'),
 ]},
];
// Different domains develop different industrial priorities, not just
// the same sequence of quota increases with renamed cargo.
export const pilotSizes=[
  [2,3,3,4,5,5,7,8],
  [2,3,4,4,5,6,6,8],
  [2,2,3,4,4,6,7,8],
  [2,3,3,4,5,6,6,8],
  [2,3,4,5,5,6,7,8],
] as const;
const raises:[number,number][][][]=[
  [[],[],[[0,40],[1,40]],[],[[2,40]],[[0,60],[3,40],[4,40]],[],[[1,60],[5,40],[6,40]]],
  [[],[[0,40]],[],[[1,40],[2,40]],[[3,40]],[],[[0,60],[4,40],[5,40]],[[1,60]]],
  [[],[[0,40],[1,40]],[],[[2,40]],[[0,60],[3,40]],[],[[3,60]],[[4,40],[5,40]]],
  [[],[[1,40]],[[0,40],[2,40]],[],[[3,40]],[[0,60]],[[3,60],[4,40],[5,40]],[]],
  [[],[[0,40]],[[1,40]],[],[[0,60],[3,40],[4,40]],[[2,40]],[[1,60]],[[5,40],[6,40]]],
];
const phaseBriefs=[
 [
  'Establish a core stock line and a machining branch.',
  'Add a trim customer without duplicating all core equipment.',
  'No new customer: double the two original rates. Parallelize sources and remove bottlenecks.',
  'Connect a base-64 packing branch to the existing stock.',
  'Supply packed quotients and scale trim production.',
  'No new customer: rebalance the three high-demand lines.',
  'Recover packed residues and connect the stock reduction line.',
  'Add reinforced stock while increasing three established quotas.',
 ],[
  'Produce a reference ratio and a blended pressure.',
  'Use both pressure streams to supply the differential line and raise base output.',
  'Supply the product of the same two input ratios.',
  'No new customer: increase the blended and differential pressure rates.',
  'Use the product and sum to supply a harmonic regulator.',
  'Add a reciprocal return line without losing existing supply.',
  'No new customer: scale the base and both finishing lines.',
  'Complete compensation and calibration using shared upstream streams.',
 ],[
  'Establish a Gaussian reference and an interference signal.',
  'No new customer: double both optical rates before adding processing branches.',
  'Create a differential signal from the same two input beams.',
  'Add a quadratic signal while scaling the difference beam.',
  'No new customer: increase reference and nonlinear signal capacity.',
  'Extract both Cartesian channels from the shared quadratic signal.',
  'Add intensity measurement and bring the quadratic branch to full rate.',
  'Produce phase compensation while doubling both Cartesian deliveries.',
 ],[
  'Produce a profile and its slope from a common contour.',
  'Extract curvature and increase slope supply.',
  'No new customer: double contour and curvature capacity.',
  'Introduce a new inner polynomial and compose the two profiles.',
  'Differentiate the composite contour, increasing its upstream quota.',
  'Add a shifted contour and bring base production to full rate.',
  'No new customer: scale all three composite processing branches.',
  'Separate even and odd tooling via a shared reflection.',
 ],[
  'Establish an invertible transmission and its inverse.',
  'Share the transmission with a transpose branch while doubling base output.',
  'Introduce a second matrix and raise inverse production.',
  'Build the reverse product without altering the forward multiplication order.',
  'No new customer: scale both ordered assemblies and the main transmission.',
  'Use the two assembly products to build the commutator.',
  'Conjugate a rank-one projector and bring inverse production to full rate.',
  'Deliver complementary projectors while increasing the finishing quotas.',
 ],
];
export const campaign5=new Map<number,Mission>();
export const pilotIndex=(d:number,phase:number)=>d*32+16+phase;
export const campaign5Key=(i:number)=>'v5-order-'+i;
export const retiredCampaignKey=(i:number)=>foundationCampaign.has(i)?foundationKey(i):campaign5.has(i)?campaign5Key(i):revised.has(i)?revisionKey(i):orderKey(i);
export const retiredCampaignMission=(i:number,base:Mission)=>foundationCampaign.get(i)??campaign5.get(i)??revised.get(i)??base;
export const activeOrderKey=(i:number)=>pilot6214.has(i)?pilot6214Key(i):campaign6213.has(i)?campaign6213Key(i):logistics6320Orders.has(i)?logistics6320Key(i):logistics6212Orders.has(i)?logistics6212Key(i):lab6210Orders.has(i)?lab6210Key(i):lab629Orders.has(i)?lab629Key(i):lab628Orders.has(i)?lab628Key(i):foundationCampaign.has(i)?foundationKey(i):campaign5.has(i)?campaign5Key(i):revised.has(i)?revisionKey(i):orderKey(i);
export const preCapacityMission=(i:number,base:Mission)=>calibrated634(i,calibrated632(i,pilot6214.get(i)??campaign6213.get(i)??logistics6320Orders.get(i)??logistics6212Orders.get(i)??lab6210Orders.get(i)??lab629Orders.get(i)??lab628Orders.get(i)??foundationCampaign.get(i)??campaign5.get(i)??revised.get(i)??base));
export const preDistinctionMission=(i:number,base:Mission)=>capacityPilot637(i,preCapacityMission(i,base));
export const preLab6321Mission=(i:number,base:Mission)=>calibrated639(i,preDistinctionMission(i,base));
export const activeMission=(i:number,base:Mission)=>{const m=preLab6321Mission(i,base);return m.task?calibratedLab6321(labSlotNumber(i),m):m;};
function challengeMission(d:number,i:number,ch:Challenge):Mission{
  const budget=campaign5Pars[i]?.machines??1,count=i%32<8?8:12;
  if(ch.paired||ch.test){
    return {name:ch.name,d,goal:ch.goal!,hint:ch.lead,lead:ch.lead,recipe:ch.recipes[0],otherRecipe:ch.paired?ch.recipes[1]:undefined,paired:ch.paired,
      test:safe(ch.test!),par:budget,count};
  }
  const lanes=ch.recipes.map((recipe,j):Mission=>{
    const target=val(recipe);
    return {name:ch.recipes.length===1?ch.name:'Shipment '+(j+1),d,recipe,target,goal:str(target),test:a=>eq(a,target),hint:ch.lead,lead:ch.lead,par:budget,count};
  });
  return lanes.length===1?lanes[0]:{...lanes[0],name:ch.name,goal:lanes.length+' distinct simultaneous shipments',target:undefined,recipe:undefined,lanes};
}
for(const [d,world] of challenges.entries()){
  if(world.length!==12)throw Error('Missing campaign challenges '+d);
  for(const [j,ch] of world.entries()){
    if(d===2&&(j===2||j===4))continue; // keep the two particularly useful inversion puzzles
    const i=d*32+4+j;campaign5.set(i,challengeMission(d,i,ch));
  }
}
export const pilots:Mission[][]=plants.map((plant,d)=>{
  const products=plant.products.map(([name,recipe,lead]):Mission=>{
    const target=val(recipe);return {name,d,recipe,lead,hint:lead,target,goal:str(target),test:a=>eq(a,target),par:0,count:20};
  });
  const quota:number[]=[];
  return pilotSizes[d].map((size,stage)=>{
    const previous=quota.length;
    while(quota.length<size)quota.push(20);
    for(const [i,rate] of raises[d][stage])quota[i]=rate;
    const i=pilotIndex(d,stage),par=campaign5Pars[i]?.machines??1;
    const m:Mission={name:plant.name+' '+(stage+1),d,goal:size+' continuous depots',lanes:products.slice(0,size),count:20,par,
      industrial:{index:-1,quotas:[...quota],...(pilotReserves[i]?{reserve:[...pilotReserves[i]]}:{})},foundry:{stage,previous,brief:phaseBriefs[d][stage],pilot:true,raised:raises[d][stage].map(([i])=>i)},
      hint:phaseBriefs[d][stage],test:()=>false};
    campaign5.set(i,m);return m;
  });
});
createPilot6214(pilots);
for(const [i,m] of qualityCampaign)campaign5.set(i,m);
export function campaign5Floor(m:Mission):Cell[]{
  if(m.foundry)return revisionFloor(m);
  const c=revisionFloor(m);
  // A paired depot has two simultaneous input ports, not two delivery depots.
  if(m.paired)delete c[0].lane;
  return c;
}
