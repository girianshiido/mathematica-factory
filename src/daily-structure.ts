// Structural calendar: immutable, named mathematical/industrial families.
// Each family has five commissioned instances, spaced a full family cycle apart.
import {make59,s,job,rule,v,n,B,plus,minus,times,div,sq,cube,inv,D,J,frac,z,shift,E,shear,M,int,positive,cmp,coeff,at,deg,rank1,subtract,f0,deriv,ode,first,coupled,seq,alt,S,P,delta,diag} from './quality-contracts';
import {type V,add,mul,num,eq,op,zero,str,I} from './math';
import {structuralPars} from './daily-structure-pars';
import {inputOrders,routingOrders,congruenceOrders,inputMission} from './inputs';
import {lab628Tasks} from './lab628';
import {object629Tasks} from './object629';
import {lab6210Tasks} from './lab6210';
export const familyCount=12,variantCount=5;
const mod=(a:string,b:string)=>B(a,b,'mod'),quo=(a:string,b:string)=>B(a,b,'quo'),C=(a:string,b:string)=>B(a,b,'comp');
const T=(a:string)=>a+' trans', tr=(a:string)=>a+' tr', det=(a:string)=>a+' det', conj=(a:string)=>a+' conj', abs=(a:string)=>a+' abs';
const real=(x:V)=>x.k==='n', isC=(x:V)=>x.k==='c';
const same=(a:V,r:string)=>eq(a,v(r));
const goal=(r:string)=>str(v(r));
const gcd=(a:bigint,b:bigint):bigint=>{while(b)[a,b]=[b,a%b];return a<0n?-a:a;};
const integerValue=(x:V)=>x.v[0][0];
const p=(a:number,b:number)=>times(shift(a),shift(b));
const comp=(a:string)=>C(a,times(n(-1),'X'));
const sum3=(a:string,b:string,c:string)=>plus(plus(a,b),c);
const make=(d:number,t:number,j:number)=>{
 const k=3+j,a=k+2,b=k+4,h=2+j, L=n(a), R=n(b);
 const u=frac(a,2*k+1),w=frac(b,2*k+3),g=z(a,-k),f=z(k,b);
 const U=times(sq(shift(k)),shift(-2)),V=times(shift(-k),shift(3));
 const A=times(shear(k),shear(2,false)), Q=times(shear(h,false),shear(3));
 const envelope=times(plus('X',n(k)),E(2)), pulse=times(sq('X'),E(-h));
 const jobs=(name:string,...outputs:[string,string,string][])=>job(name,...outputs.map(([label,recipe,lead])=>s(label,recipe,lead)));
 const rr=(name:string,description:string,r:string,lead:string,check:(x:V,y:V)=>boolean,other?:string)=>rule(name,description,r,lead,check,other);
 switch(d){
 case 0:{
 const x=17+4*j,y=26+6*j, X=n(x),Y=n(y), q=11+2*j, r=5+j,N=q*(37+8*j)+r, target=n(N);
 switch(t){
 case 0:return rr('Bounded Diophantine freight',''+(x+2)+'A + '+(x+3)+'B = 1; |A| ≤ '+(x+3)+'; A > 0',n(x+2),'Back-substitute the Euclidean algorithm.',(a,b)=>positive(a)&&int(b)&&integerValue(a)<=BigInt(x+3)&&eq(add(mul(num(x+2),a),mul(num(x+3),b)),num(1)),n(-(x+1)));
 case 1:return jobs('Packet header',['Packed payload',target,'A block count and a remainder encode the word.'],['Block count',quo(target,n(q)),'Divide the common payload.'],['Checksum',mod(target,n(q)),'Take the remainder.']);
 case 2:{const m=2*k+1,nn=2*k+3,scale=k+1,aa=m*scale,bb=nn*scale;return rr('GCD–LCM pair','gcd(A,B)='+scale+'; lcm(A,B)='+m*nn*scale+'; A+B='+ (aa+bb)+'; 0<A<B',n(aa),'Remove the common divisor before factoring.',(a,b)=>positive(a)&&positive(b)&&cmp(a,b)&&gcd(integerValue(a),integerValue(b))===BigInt(scale)&&integerValue(a)*integerValue(b)===BigInt(m*nn*scale*scale)&&same(add(a,b),n(aa+bb)),n(bb));}
 case 3:{const m=k+4,nn=k+1,aa=m*m-nn*nn,bb=2*m*nn,cc=m*m+nn*nn;return jobs('Right-angle fabrication',['Hypotenuse',n(cc),'Parameterize a right triangle.'],['First leg',minus(times(n(m),n(m)),times(n(nn),n(nn))),'Use the difference of two squares.'],['Second leg',times(n(2*m),n(nn)),'The product gives the other leg.']);}
 case 4:{const m=500+73*j,lo=m-50,hi=m+50;return rr('Residue reconstruction',lo+' ≤ n < '+hi+'; n ≡ '+m%7+' (mod 7); '+m%11+' (mod 11); '+m%13+' (mod 13)',n(m),'Use simultaneous congruences, not three unrelated numbers.',a=>positive(a)&&integerValue(a)>=BigInt(lo)&&integerValue(a)<BigInt(hi)&&[7,11,13].every(q=>integerValue(a)%BigInt(q)===BigInt(m%q)));}
 case 5:return jobs('Shared cube and square mill',['Difference of cubes',minus(times(times(X,X),X),times(times(Y,Y),Y)),'Factor the difference of cubes.'],['Difference of squares',minus(times(X,X),times(Y,Y)),'Reuse the difference.'],['Common factor',minus(Y,X),'Share the two bases.']);
 case 6:return coupled('Container dimensions',n(x),n(y),'n','Recover the two roots from their symmetric functions.',true);
 case 7:return jobs('Power exchange',['Power of two',n(2**(k+5)),'Use a small repeated power.'],['Power of three',n(3**(k+2)),'Construct the second exponential.'],['Offset product',minus(times(n(2**(k+5)),n(3**(k+2))),'1'),'Reuse both production lines.']);
 case 8:{const m=2*k+7;return jobs('Binomial freight',['Pairs',n(m*(m-1)/2),'Count unordered pairs.'],['Triples',n(m*(m-1)*(m-2)/6),'Choose three elements.'],['Ordered pair count',n(m*(m-1)),'Twice the pair count.']);}
 case 9:{const m=2*k+1,N=(k+1)*m*m+(k-1)*m+k;return jobs('Nested radix decoder',['Packed radix blocks',n(N),'Reconstruct the encoded word.'],['First digit',mod(n(N),n(m)),'Remainder in the chosen base.'],['Second digit',mod(quo(n(N),n(m)),n(m)),'Peel off one block.'],['Leading digit',quo(quo(n(N),n(m)),n(m)),'Peel off a second block.']);}
 case 10:{const m=5*k+2,nn=3*k+1;return rr('Difference of squares', 'A² − B² = '+(m*m-nn*nn)+'; A−B='+ (m-nn)+'; A,B positive integers',n(m),'Use the product of the sum and the difference.',(a,b)=>positive(a)&&positive(b)&&same(subtract(a,b),n(m-nn))&&same(subtract(op('sq',a),op('sq',b)),n(m*m-nn*nn)),n(nn));}
 default:return jobs('Balanced warehouse',['Total',plus(n(x*x),n(y*y)),'Combine the two areas.'],['Net area',minus(n(y*y),n(x*x)),'Reuse those two areas.'],['Cross product',times(X,Y),'The underlying dimensions also feed this depot.']);
 }}
 case 1:switch(t){
 case 0:return jobs('Harmonic distributor',['Arithmetic mean',div(plus(u,w),'2'),'Build both fractions.'],['Harmonic mean',div('2',plus(inv(u),inv(w))),'Average the reciprocals first.'],['Ratio',div(u,w),'Use the same inputs.']);
 case 1:return rr('Farey gap','1/'+(k+1)+' < x < 1/'+k+'; denominator ≤ '+(2*k+1),frac(2,2*k+1),'Use the mediant of neighbouring fractions.',x=>real(x)&&cmp(num(1,k+1),x)&&cmp(x,num(1,k))&&x.v[0][1]<=BigInt(2*k+1));
 case 2:{const c=plus(L,inv(R)),d=plus(n(k),inv(c));return jobs('Nested fraction train',['Inner fraction',c,'Work from the deepest denominator.'],['Outer convergent',inv(d),'Reuse the inner convergent.'],['Next convergent',inv(plus('2',inv(d))),'Continue one level outward.']);}
 case 3:return coupled('Fractional roots',u,w,'n','Solve the quadratic using its sum and product.');
 case 4:return jobs('Telescoping pressure',['First difference',minus(inv(L),inv(plus(L,'1'))),'Subtract consecutive reciprocals.'],['Second difference',minus(inv(plus(L,'1')),inv(R)),'Reuse the middle denominator.'],['Total',minus(inv(L),inv(R)),'The middle fraction cancels.']);
 case 5:{const sum=plus(u,w),diff=minus(u,w);return rr('Reciprocal constraints','A−B='+goal(diff)+'; 1/B−1/A='+goal(minus(inv(w),inv(u)))+'; A,B>0',u,'Use the reciprocal difference to recover the product.',(a,b)=>real(a)&&real(b)&&cmp(num(0),a)&&cmp(num(0),b)&&same(subtract(a,b),diff)&&same(subtract(op('inv',b),op('inv',a)),minus(inv(w),inv(u))),w);}
 case 6:return jobs('Egyptian fraction network',['Unit fraction sum',sum3(inv(L),inv(R),inv(n(k))),'Build three reciprocal streams.'],['Product',times(times(inv(L),inv(R)),inv(n(k))),'Reuse the reciprocals.'],['Difference',minus(inv(n(k)),plus(inv(L),inv(R))),'Subtract two branches from the third.']);
 case 7:{const a=plus(times('2',u),times('3',w)),b=minus(times('3',u),w);return rr('Rational linear system','2A+3B='+goal(a)+'; 3A−B='+goal(b),u,'Solve the two linear equations over the rationals.',(x,y)=>real(x)&&real(y)&&same(add(mul(num(2),x),mul(num(3),y)),a)&&same(subtract(mul(num(3),x),y),b),w);}
 case 8:return jobs('Möbius mixer',['Input ratio',u,'The same fraction feeds both transforms.'],['Forward transform',div(plus(u,'2'),minus(times('3',u),'1')),'Form the fractional linear transformation.'],['Inverse branch',div(minus('2',u),plus(times('3',u),'1')),'Change the signs before dividing.']);
 case 9:return jobs('Difference of fractional powers',['Cubic gap',minus(cube(u),cube(w)),'Factor the cubic gap.'],['Quadratic gap',minus(sq(u),sq(w)),'Reuse the first factor.'],['Ratio of gaps',div(minus(cube(u),cube(w)),minus(sq(u),sq(w))),'Cancel a common factor.']);
 case 10:{const x=frac(k,k+1);return rr('Rational square root','x²='+goal(sq(x))+'; x<0',times(n(-1),x),'Reduce the fraction and take the negative square root.',a=>real(a)&&cmp(a,num(0))&&same(op('sq',a),sq(x)));}
 default:return jobs('Reciprocal ladder',['Growth',div(R,L),'Begin with the base ratio.'],['Two periods',sq(div(R,L)),'Square the ratio.'],['Discounted difference',minus(inv(div(R,L)),inv(sq(div(R,L)))),'Invert both powers and subtract.']);
 }
 case 2:switch(t){
 case 0:return rr('Gaussian coordinate recovery','z²='+goal(sq(g))+'; Re(z)>0',g,'Use modulus and sign; factor common integers.',x=>isC(x)&&x.v[0][0]>0n&&same(op('sq',x),sq(g)));
 case 1:return jobs('Quadrature exports',['Quotient',div(g,f),'Divide the Gaussian inputs.'],['Quarter turn',times('i',div(g,f)),'Rotate the same signal.'],['Energy',sq(abs(div(g,f))),'Compute the squared modulus.']);
 case 2:return coupled('Gaussian quadratic roots',g,f,'c','Recover the roots using the sum and product.');
 case 3:{const m=k*k-1,nn=2*k,rad=k*k+1;return rr('Shifted circle','|z−('+goal(z(2,1))+')|='+rad+'; Re(z)='+ (m+2)+'; Im(z)>1',z(m+2,nn+1),'Select the correct branch of a Pythagorean triple.',x=>isC(x)&&coeff(x,0,m+2)&&x.v[1][0]>x.v[1][1]&&eq(op('abs',subtract(x,v(z(2,1)))),num(rad)));}
 case 4:return jobs('Conjugate bridge',['Product',times(g,conj(f)),'Conjugate one input.'],['Reflection',conj(times(g,conj(f))),'Reflect the product.'],['Real interference',times(g,conj(f))+' re','Extract the real part from the common product.']);
 case 5:{const c=k*k+1;return rr('Unit-circle rational point','|z|=1; Re(z)='+goal(frac(k*k-1,c))+'; Im(z)<0',div(z(k*k-1,-2*k),n(c)),'Rationally parameterize the unit circle.',x=>isC(x)&&coeff(x,0,k*k-1,c)&&x.v[1][0]<0n&&eq(op('abs',x),num(1)));}
 case 6:{const a=g,b=times(z(2,-1),g);return rr('Complex linear pair','A+B='+goal(plus(a,b))+'; B=(2−i)A',a,'Eliminate B to solve one complex division.',(x,y)=>isC(x)&&isC(y)&&same(add(x,y),plus(a,b))&&eq(y,mul(v(z(2,-1)),x)),b);}
 case 7:return jobs('Phase polynomial',['Third power',cube(g),'Build the Gaussian base.'],['Fourth power',sq(sq(g)),'Reuse the square.'],['Rotating ratio',div(cube(g),sq(sq(g))),'Simplify the common powers first.']);
 case 8:{const z0=z(k,b),z1=times('i',z0);return rr('Perpendicular signals','A='+goal(z0)+'; B=iA; Re(A·conj(B))=0',z0,'A quarter-turn makes the vectors orthogonal.',(a,b)=>isC(a)&&isC(b)&&same(a,z0)&&eq(b,mul(v('i'),a))&&zero(op('re',mul(a,op('conj',b)))),z1);}
 case 9:return jobs('Reciprocal interference',['Reciprocal sum',plus(inv(g),inv(f)),'Share the reciprocal inputs.'],['Reciprocal product',times(inv(g),inv(f)),'Reuse their product.'],['Normalized difference',div(minus(g,f),plus(g,f)),'Return to the original streams.']);
 case 10:{const r=div(g,n(k+1));return rr('Complex Möbius equation','(z+1)/(z−1)='+goal(div(plus(r,'1'),minus(r,'1'))),r,'Solve the fractional linear equation for z.',x=>isC(x)&&same(op('div',add(x,num(1)),subtract(x,num(1))),div(plus(r,'1'),minus(r,'1'))));}
 default:return jobs('Gaussian norm factorization',['Squared modulus A',sq(abs(g)),'A product with the conjugate removes the phase.'],['Squared modulus B',sq(abs(f)),'Use the other Gaussian base.'],['Squared modulus AB',sq(abs(times(g,f))),'Norm is multiplicative.']);
 }
 case 3:switch(t){
 case 0:return rr('Hermite contact','Monic quartic P; P('+k+')=P′('+k+')=P(−2)=P′(−2)=0',times(sq(shift(k)),sq(shift(-2))),'Both roots have multiplicity two.',x=>deg(x,4)&&coeff(x,4,1)&&[k,-2].every(q=>zero(at(x,q))&&zero(at(deriv(x),q))));
 case 1:return jobs('Composition order',['P∘Q',C(U,V),'Construct the two base polynomials.'],['Q∘P',C(V,U),'Reverse order.'],['Derivative',D(C(U,V)),'Differentiate the composite.']);
 case 2:{const r=times(p(k,-2),shift(-3));return rr('Slope interpolation','Monic cubic P; P('+k+')=P(−2)=0; P′(−2)='+goal(n(-(k+2))),r,'Use the two factors, then solve for the third.',x=>deg(x,3)&&coeff(x,3,1)&&zero(at(x,k))&&zero(at(x,-2))&&eq(at(deriv(x),-2),num(-(k+2))));}
 case 3:return jobs('Central difference',['Forward translation',C(U,shift(-h)),'Shift the original by h.'],['Backward translation',C(U,shift(h)),'Use the opposite shift.'],['Central gap',minus(C(U,shift(-h)),C(U,shift(h))),'Subtract the translated branches.']);
 case 4:{const r=plus(frac(1,k-1),times(frac(1,k+1),shift(k))),q=minus(frac(-1,k-1),times(frac(1,k+1),shift(1)));return rr('Linear Bézout certificates','(X−1)A+(X−'+k+')B=1; deg A=deg B=1; A(0)='+goal(C(r,n(0))),r,'Start from a constant Bézout identity and exchange a common multiple.',(a,b)=>deg(a,1)&&deg(b,1)&&same(at(a,0),C(r,n(0)))&&eq(add(mul(v(shift(1)),a),mul(v(shift(k)),b)),num(1)),q);}
 case 5:{const r=times(U,V);return jobs('Even and odd workshop',['Even part',div(plus(r,comp(r)),'2'),'Reflect the same polynomial.'],['Odd part',div(minus(r,comp(r)),'2'),'Subtract instead of adding.'],['Original',r,'Share the original branch.']);}
 case 6:{const r=plus(plus(cube('X'),times(frac(3*(2-k),2),sq('X'))),minus(n(b),times(n(6*k),'X')));return rr('Stationary points','Monic cubic P; P′('+k+')=P′(−2)=0; P(0)='+b,r,'Integrate a quadratic with the prescribed roots.',x=>deg(x,3)&&coeff(x,3,1)&&zero(at(deriv(x),k))&&zero(at(deriv(x),-2))&&eq(at(x,0),num(b)));}
 case 7:return jobs('Wronskian workshop',['Product',times(U,V),'Share the two originals.'],['Wronskian',minus(times(U,D(V)),times(D(U),V)),'Form the antisymmetric derivative combination.'],['Product derivative',D(times(U,V)),'Differentiate the product.']);
 case 8:{const r=plus(times(n(k),sq(shift(2))),plus('X','1'));return rr('Remainder and curvature','Quadratic P; leading coefficient '+k+'; P(2)=3; P′(2)=1',r,'Recenter the polynomial at X=2.',x=>deg(x,2)&&coeff(x,2,k)&&eq(at(x,2),num(3))&&eq(at(deriv(x),2),num(1)));}
 case 9:return jobs('Polynomial divisibility',['Dividend',times(U,V),'Form a factored polynomial.'],['First divisor',U,'Export one factor.'],['Second divisor',V,'Export the other factor.'],['Common slope',D(times(U,V)),'Use the original product.']);
 case 10:{const r=plus(times(n(k),cube('X')),times(n(b),'X'));return rr('Odd polynomial jet','Odd cubic P; P′(0)='+b+'; P(1)='+ (k+b),r,'An odd cubic has only two coefficients.',x=>deg(x,3)&&zero(add(x,op('comp',x,v(times(n(-1),'X')))))&&eq(at(deriv(x),0),num(b))&&eq(at(x,1),num(k+b)));}
 default:return jobs('Polynomial measurement',['Original curve',U,'Start with a factored polynomial.'],['At the origin',C(U,n(0)),'Evaluate the polynomial at zero.'],['At a second point',C(U,n(-k)),'Evaluate at a different point.'],['Slope at second point',C(D(U),n(-k)),'Differentiate before evaluating.']);
 }
 case 4:switch(t){
 case 0:{const r=div(M(1,k,2,2*k),n(1+2*k));return rr('Rank-one oblique projector','P²=P; rank P=1; P₁₂='+goal(frac(k,1+2*k))+'; P₂₂='+goal(frac(2*k,1+2*k)),r,'A rank-one outer product becomes a projector after normalization.',x=>rank1(x)&&eq(op('sq',x),x) &&coeff(x,1,k,1+2*k)&&coeff(x,3,2*k,1+2*k));}
 case 1:return jobs('Noncommuting transmission',['AB',times(A,Q),'Build two distinct shear products.'],['BA',times(Q,A),'Reverse the factor order.'],['Commutator',minus(times(A,Q),times(Q,A)),'Subtract the two products.']);
 case 2:{const r=M(k,1-k*k,1,-k);return rr('Trace-zero involution','A²=I; tr A=0; A₁₁='+k+'; A₂₁=1',r,'Solve a²+bc=1.',x=>x.k==='m'&&eq(op('sq',x),I)&&zero(op('tr',x))&&coeff(x,0,k)&&coeff(x,2,1));}
 case 3:return jobs('Gram fabrication',['AAᵀ',times(A,T(A)),'Transpose the common factor.'],['AᵀA',times(T(A),A),'Reverse the order.'],['Difference',minus(times(A,T(A)),times(T(A),A)),'Subtract both Gramians.']);
 case 4:{const r=times(times(shear(k),times('2','E21')),inv(shear(k)));return rr('Nilpotent calibration','N²=0; N₂₁=2; N₁₁='+2*k,r,'Conjugate an elementary nilpotent.',x=>x.k==='m'&&zero(op('sq',x))&&coeff(x,2,2)&&coeff(x,0,2*k));}
 case 5:return jobs('Spectral transformation',['Operator',times(times(A,diag(k,b)),inv(A)),'Conjugate a diagonal operator.'],['Squared operator',times(times(A,diag(k*k,b*b)),inv(A)),'Square the eigenvalues.'],['Inverse operator',inv(times(times(A,diag(k,b)),inv(A))),'Invert the common operator.']);
 case 6:return rr('Unimodular inverse pair','AB=I; A₁₂='+k+'; A₂₁=2; A₁₁='+ (1+2*k)+'; det A=1',A,'Use upper and lower shears.',(x,y)=>x.k==='m'&&y.k==='m'&&eq(mul(x,y),I)&&coeff(x,1,k)&&coeff(x,2,2)&&coeff(x,0,1+2*k)&&eq(op('det',x),num(1)),inv(A));
 case 7:return jobs('Cayley–Hamilton network',['Transmission matrix',A,'Build the unimodular matrix.'],['Trace',tr(A),'Find the trace from the same matrix.'],['Adjugate',minus(times(tr(A),'I'),A),'Use the 2×2 Cayley–Hamilton identity.']);
 case 8:{const r=times(times(A,diag(1,0)),inv(A));return rr('Complementary projections','P+Q=I; PQ=0; rank P=rank Q=1; P₁₂='+str(num(-k*(1+2*k))),r,'Conjugate the coordinate projection, then take its complement.',(x,y)=>rank1(x)&&rank1(y)&&eq(add(x,y),I)&&zero(mul(x,y))&&coeff(x,1,-k*(1+2*k)),minus('I',r));}
 case 9:return jobs('Matrix measurement',['Matrix',M(k,b,2,h),'Assemble rows or use units.'],['Trace',tr(M(k,b,2,h)),'Measure the diagonal sum.'],['Determinant',det(M(k,b,2,h)),'Measure the oriented area.']);
 case 10:{const r=times(T(A),A);return rr('Positive Gram specification','G=Gᵀ; det G=1; G₁₁='+str(v(r).k==='m'?{k:'n',v:[v(r).v[0]]}:v(r))+'; G₁₂='+str({k:'n',v:[v(r).v[1]]}),r,'Form a Gram matrix of a unimodular matrix.',x=>x.k==='m'&&eq(x,op('trans',x))&&eq(op('det',x),num(1))&&x.v[0][0]*v(r).v[0][1]===v(r).v[0][0]*x.v[0][1]&&x.v[1][0]*v(r).v[1][1]===v(r).v[1][0]*x.v[1][1]);}
 default:return jobs('Matrix polynomial response',['Operator',plus(sq(A),times(n(k),A)),'A single matrix supplies its square and linear term.'],['Inverse response',inv(plus(sq(A),times(n(k),A))),'Invert that response.'],['Trace response',tr(plus(sq(A),times(n(k),A))),'Measure the same response.']);
 }
 case 5:{
 const clock=plus(seq,n(k)),recur=n(k)+' '+n(h)+' rec', geom=P(frac(k+1,k)), osc=times(clock,P('i')), poly=P(shift(-h)), mat=P(shear(k));
 switch(t){
 case 0:return jobs('Figurate dispatch',['Triangular clock',S(clock),'Accumulate the shifted counter.'],['Tetrahedral clock',S(S(clock)),'Accumulate the first output.'],['Squares',sq(clock),'Square the same counter.']);
 case 1:return jobs('Higher finite differences',['Cube stream',cube(clock),'Cube a shifted clock.'],['First differences',delta(cube(clock)),'Compute consecutive differences.'],['Second differences',delta(delta(cube(clock))),'Differentiate the first differences.']);
 case 2:return jobs('Recurrence drift',['Recurrence',recur,'Infer the two recurrence coefficients.'],['Mixed drift',plus(recur,clock),'Synchronize the recurrence with a clock.'],['Accumulated drift',S(plus(recur,clock)),'Accumulate the combined stream.']);
 case 3:return jobs('Compound interest',['Growth',geom,'Use a fractional geometric progression.'],['Discount',inv(geom),'Invert each term.'],['Cumulative growth',S(geom),'Sum the original terms.']);
 case 4:return jobs('Signed charge',['Alternating clock',times(sq(clock),alt),'Multiply a square stream by alternating signs.'],['Integrated charge',S(times(sq(clock),alt)),'Accumulate the signed values.']);
 case 5:return jobs('Factorial gear',['Rising product',P(clock),'Multiply consecutive integers.'],['Product square',sq(P(clock)),'Square the product.']);
 case 6:return jobs('Telescopic stream',['Increment',inv(times(clock,plus(clock,'1'))),'Make a reciprocal product.'],['Partial telescope',S(inv(times(clock,plus(clock,'1')))),'Sum each increment.']);
 case 7:return jobs('Complex oscillator',['Rotating amplitude',osc,'Use powers of i and a growing amplitude.'],['Real channel',osc+' re','Extract the real part.'],['Imaginary channel',osc+' im','Extract the imaginary part.']);
 case 8:return jobs('Polynomial inventory',['Polynomial powers',poly,'Repeatedly multiply by a linear polynomial.'],['Slopes',D(poly),'Differentiate each polynomial.'],['Differences',delta(poly),'Subtract consecutive polynomials.']);
 case 9:return jobs('Matrix clock',['Shear power',mat,'Repeatedly multiply one shear.'],['Reverse shear',T(mat),'Transpose each power.'],['Ordered square',times(mat,T(mat)),'Combine matching terms.']);
 case 10:return jobs('Harmonic moments',['Harmonic increments',inv(clock),'Invert the shifted counter.'],['Harmonic moment',S(inv(clock)),'Accumulate reciprocals.'],['Second moment',S(sq(inv(clock))),'Square before accumulation.']);
 default:return jobs('Mixed-radix timing',['Remainder clock',mod(clock,n(k)),'Take the cyclic remainder of the counter.'],['Block clock',quo(clock,n(k)),'Use the Euclidean quotient.'],['Reconstructed clock',clock,'Export the unsplit counter too.']);
 }}
 default:switch(t){
 case 0:{const r=times(plus(sq('X'),n(k)),E(2));return rr('Resonant initial value','f′−2f=2Xe²ˣ; f(0)='+k,r,'Factor out the integrating factor.',first(2,times(times('2','X'),E(2)),k));}
 case 1:return jobs('Derivative and integral',['Response',envelope,'Construct an exponential polynomial.'],['Slope',D(envelope),'Differentiate the same response.'],['Area',J(envelope),'Integrate from zero.']);
 case 2:{const r=times(plus(sq('X'),n(k)),E(h));return rr('Repeated-root equation','f″−'+2*h+'f′+'+h*h+'f=2e^('+h+'X); f(0)='+k+'; f′(0)='+h*k,r,'The repeated characteristic root determines the exponential.',ode(-2*h,h*h,times('2',E(h)),k,h*k));}
 case 3:return jobs('Time reversal',['Even response',div(plus(envelope,comp(envelope)),'2'),'Reflect the response.'],['Odd response',div(minus(envelope,comp(envelope)),'2'),'Subtract the reflected copy.'],['Odd slope',D(div(minus(envelope,comp(envelope)),'2')),'Differentiate the odd response.']);
 case 4:{const r=plus(times(n(k),E(1)),times('2',E(-1)));return rr('Homogeneous boundary data','f″−f=0; f(0)='+(k+2)+'; f′(0)='+(k-2),r,'Use the two characteristic modes.',ode(0,-1,n(0),k+2,k-2));}
 case 5:return jobs('Time-scale network',['Fast response',C(pulse,times('3','X')),'Scale the time variable.'],['Slow response',C(pulse,times('2','X')),'Use another rate.'],['Fast slope',D(C(pulse,times('3','X'))),'Differentiate after composition.']);
 case 6:{const a=plus(E(1),times(n(k),E(2))),b=times(n(k),E(2));return rr('Coupled modes','A′=A+B; B′=2B; A(0)='+(k+1)+'; B(0)='+k,a,'Solve B before A.',(a,b)=>a.k==='f'&&b.k==='f'&&eq(f0(a),num(k+1))&&eq(f0(b),num(k))&&eq(deriv(a),add(a,b))&&eq(deriv(b),mul(num(2),b)),b);}
 case 7:return jobs('Exponential Wronskian',['Product',times(envelope,pulse),'Construct two different envelopes.'],['Wronskian',minus(times(envelope,D(pulse)),times(D(envelope),pulse)),'Use the two individual derivatives.'],['Product slope',D(times(envelope,pulse)),'Differentiate the product.']);
 case 8:{const r=times(plus(n(k),times('3','X')),E(-2));return rr('Repeated homogeneous mode','f″+4f′+4f=0; f(0)='+k+'; f′(0)='+(3-2*k),r,'Use a linear envelope with the repeated root.',ode(4,4,n(0),k,3-2*k));}
 case 9:return jobs('Weighted area',['Pulse',pulse,'A quadratic envelope modulates an exponential.'],['Pulse area',J(pulse),'Integrate from zero.'],['Moment area',J(times(sq('X'),pulse)),'Weight by X² before integrating.']);
 case 10:{const r=plus(times(n(k),E(2)),E(-1));return rr('Nonresonant forcing','f′−2f=−3e⁻ˣ; f(0)='+(k+1),r,'Find a particular solution, then adjust the homogeneous mode.',first(2,times(n(-3),E(-1)),k+1));}
 default:return jobs('Initial jet',['Response',envelope,'Construct a shared exponential polynomial.'],['Initial slope',D(envelope)+' origin','Evaluate the derivative at zero.'],['Curvature',D(D(envelope)),'Differentiate twice.'],['Primitive',J(envelope),'Integrate the original.']);
 }
 }
};
export const structuralKey=(d:number,f:number,j:number)=>d+':'+f+':'+j;
export function structuralMission(d:number,f:number,j:number){
 const key=structuralKey(d,f,j);
 return make59(d,make(d,f,j),key,structuralPars[key]??1);
}
// Twelve structural families per domain. A fixed coprime stride schedules each
// family once per 96-day cycle, and all five variants before any exact repeat.
export function structuralPosition(d:number,round:number){
 const f=(round*[1,5,7,11,5,7,11][d]+d*3)%familyCount;
 const j=(Math.floor(round/familyCount)*2+f*3+d)%variantCount;
 return {f,j};
}

// Rotate Lab categories rather than using a short repeated integer-only list.
// No warm-up exercises. IDs are immutable public contract identities.
export const dailyLabFamilies:readonly (readonly number[])[]=[
 [33,36,13,16,39], // arithmetic
 [40,49,44,47,50], // bit circuits
 [19,51,53,24,27], // algorithms
 [56,54,29,31,32], // history
 [57,60,63,66,68], // black boxes
 [69,70,71,72,65], // sequence inference
 [74,75,77,79,80],
 [82,84,85,86,87],
 [89,90,92,94,95],
 [97,100,101,103,104],
 [108,109,110,111,112], // serial routing, fixed Distributor roster
 [114,116,117,119,122], // independent congruence checks
];
export function structuralLab(round:number){
 const f=(round*7+4)%familyCount,j=(Math.floor(round/familyCount)*2+f*3)%variantCount;
 const labSlot=dailyLabFamilies[f][j];
 const replacement=lab6210Tasks.get(labSlot)??object629Tasks.get(labSlot)??lab628Tasks.get(labSlot);
 const order=replacement?inputMission(replacement):labSlot<=104?inputOrders[labSlot-1]:labSlot<=112?routingOrders[labSlot-105]:congruenceOrders[labSlot-113];
 return {...order,labSlot,difficulty:order.par<=10?1:order.par<=20?2:order.par<=35?3:order.par<=50?4:5};
}
