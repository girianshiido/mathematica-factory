import {type V,type Q,make,q,num,vec,op,eq,zero,I,str} from './math';
import type {Task} from './inputs';
import {objectSymbols,type InputSymbols} from './input-symbols';
import type {Formula} from './object-lab';
import {object629Pars} from './object629-pars';

const f=(id:string,...args:Formula[]):Formula=>({id,args});
const raw=(res:string):Formula=>({id:'src',args:[],res});
const x=f('X'),y=f('Y'),t=raw('X'),i=raw('i'),one=raw('1'),two=raw('2'),three=raw('3'),id=raw('I');
const add=(a:Formula,b:Formula)=>f('add',a,b),sub=(a:Formula,b:Formula)=>f('sub',a,b),mul=(a:Formula,b:Formula)=>f('mul',a,b),div=(a:Formula,b:Formula)=>f('div',a,b),sq=(a:Formula)=>f('sq',a),cube=(a:Formula)=>f('cube',a),quo=(a:Formula,b:Formula)=>f('quo',a,b),conj=(a:Formula)=>f('conj',a),re=(a:Formula)=>f('re',a),im=(a:Formula)=>f('im',a),tr=(a:Formula)=>f('tr',a),det=(a:Formula)=>f('det',a),test=(a:Formula,b:Formula)=>f('test',a,b),diff=(a:Formula)=>f('diff',a),comp=(a:Formula,b:Formula)=>f('comp',a,b),trans=(a:Formula)=>f('trans',a);
const z=sub(one,one),four=sq(two),six=mul(two,three),twelve=mul(three,four),twentyFour=mul(two,twelve);
const neg=(a:Formula)=>sub(z,a);
const norm=(a:Formula)=>sq(f('abs',a));
const cmp=(mode:number,a:Formula,b:Formula):Formula=>({...f('compare',a,b),mode});
const at0=(a:Formula)=>comp(a,z);
const coefficients=(a:Formula)=>{const d=diff(a),dd=diff(d);return [at0(a),at0(d),div(at0(dd),two),div(at0(diff(dd)),six)];};
const horner=(c:Formula[],a:Formula)=>c.slice().reverse().reduce((s,v)=>add(mul(s,a),v));
const seq=(a:number,b:number)=>Array.from({length:b-a+1},(_,j)=>a+j);
const unique=(v:V[])=>[...new Map(v.map(w=>[str(w),w])).values()];
const pos=unique(seq(1,5).flatMap(n=>[1,2,3].map(d=>num(n,d))));
const twelfths=seq(-24,24).map(n=>num(n,12));
const gaussian=seq(-2,2).flatMap(a=>seq(-2,2).map(b=>vec('c',a,b)));
const nonzero=gaussian.filter(a=>!zero(a));
const polys=unique([...seq(-2,2).flatMap(a=>[vec('p',a,1),vec('p',a,-1,1),vec('p',a,0,1),vec('p',a,1,-1,1)]),vec('p',0),vec('p',1),vec('p',1,-2,1),vec('p',4,4,1),vec('p',0,0,0,1),vec('p',-1,3,-3,1),vec('p',2,-3,0,2),make('p',q(1,2),q(-2,3),q(0),q(1,3)),...seq(-2,2).flatMap(a=>[-2,2].flatMap(b=>[vec('p',a,b,1,-1),vec('p',a,b,-2,2)])),make('p',q(-1,3),q(3,2),q(-1,2),q(2,3)),make('p',q(2),q(0),q(-2,3),q(0))]);
const monic=seq(-2,2).flatMap(b=>seq(-2,2).map(c=>vec('p',c,b,1)));
const mats=unique([...seq(-1,1).flatMap(a=>seq(-1,1).flatMap(b=>seq(-1,1).flatMap(c=>seq(-1,1).map(d=>vec('m',a,b,c,d))))),vec('m',2,1,0,1),vec('m',1,-2,3,0),vec('m',3,2,2,1),vec('m',1,2,2,4),vec('m',3,1,-2,2),vec('m',3,2,0,-1),vec('m',0,2,0,2),vec('m',2,0,3,-1),make('m',q(1,2),q(2,3),q(0),q(3,2)),make('m',q(1,2),q(1),q(3,2),q(3))]);
const mixedMatrices=unique([vec('m',0,0,0,0),I,vec('m',0,1,0,0),vec('m',0,-1,1,0),vec('m',1,1,1,1),vec('m',1,2,2,4),vec('m',1,-2,3,0),vec('m',3,2,2,1),vec('m',3,1,-2,2),vec('m',-1,0,0,1),vec('m',0,0,1,0),vec('m',-1,-1,1,0),vec('m',2,1,0,1),vec('m',3,2,0,-1),vec('m',0,2,0,2),vec('m',2,0,3,-1),...mats.slice(-2)]);
const scalar=(v:Q)=>make('n',v);
const A=(a:V,b:V)=>op('add',a,b),S=(a:V,b:V)=>op('sub',a,b),M=(a:V,b:V)=>op('mul',a,b),D=(a:V,b:V)=>op('div',a,b);
const N=(n:number)=>num(n),Z=N(0),O=N(1);
const entry=(a:V,j:number)=>scalar(a.v[j]??q(0));
const floorNumber=(a:V)=>{const [n,d]=a.v[0];return Number(n/d-(n<0n&&n%d!==0n?1n:0n));};
const int=(a:V,j=0)=>Number(a.v[j]?.[0]??0n);
const coords=(a:V)=>[int(a),a.k==='c'?int(a,1):0];
const cross=(a:V,b:V)=>{const [u,v]=coords(a),[r,s]=coords(b);return u*s-v*r;};
const complex=(r:V,s:V)=>make('c',r.v[0],s.v[0]);
const rationalNorm=(a:V)=>a.v.reduce((s,v)=>A(s,M(scalar(v),scalar(v))),Z);
const poly=(c:V[])=>make('p',...c.map(v=>v.v[0]));
const rawT=vec('p',0,1);
type Spec={slot:number;d:number;symbols?:InputSymbols;name:string;goal:string;brief:string;range:string;lead:string;hint:string;xs:V[];ys?:V[];outputs:string[];expected:(a:V,b:V)=>V[];reference:Formula[];admit?:(a:V,b:V)=>boolean};
const specs:Spec[]=[];
export const object629Alternatives=new Map<number,Formula[][]>();
function order(s:Spec){specs.push(s);}

// Two Newton steps provide a certified two-sided enclosure, even for an
// initial seed smaller than the square root.
{
 const step=(u:Formula)=>div(add(u,div(y,u)),two);
 const upper=step(step(x));
 order({slot:74,d:1,name:'Newton enclosure',goal:'Two Newton steps · lower and upper bounds',brief:'q is a positive starting value and r a positive radicand. After two Newton iterations for √r, send the resulting upper bound to D2 and the reciprocal bound r/U to D1. Both must be exact.',range:'q,r are positive rational numbers; the starting seed can lie on either side of the root.',lead:'A Newton iterate is at least the positive square root. Sharing the second iterate provides both bounds.',hint:'Set U₁=(q+r/q)/2 and U₂=(U₁+r/U₁)/2. D1 receives r/U₂; D2 receives U₂.',xs:pos,ys:pos,outputs:['Lower bound','Upper bound'],reference:[div(y,upper),upper],
 expected:(a,b)=>{const a2=M(a,a),top=A(A(M(a2,a2),M(N(6),M(a2,b))),M(b,b)),u=D(top,M(N(4),M(a,A(a2,b))));return [D(b,u),u];}});
}
// The denominators 1,2,3,4 reduce to two overlapping rational lattices.
{
 const n=mul(x,twelve),a=mul(three,quo(add(n,one),three)),b=mul(four,quo(add(n,one),four));
 const score=(c:Formula)=>add(mul(add(two,three),sq(sub(c,n))),sub(c,n));
 const result=add(b,mul(sub(a,b),cmp(2,score(a),score(b))));
 const r=f('mod',n,twelve),five=add(two,three),eight=mul(two,four);
 const corrected=add(a,sub(sub(test(r,four),mul(two,test(r,five))),test(r,eight)));
 object629Alternatives.set(77,[[div(corrected,twelve)],[div(f('selector',a,b,cmp(2,score(a),score(b))),twelve)]]);
 order({slot:77,d:1,name:'Rational quantizer',goal:'Closest fraction · denominator ≤ 4',brief:'Replace q by the closest rational number whose reduced positive denominator is at most 4. In a tie, deliver the smaller rational number. Do not restrict the numerator.',range:'−2 ≤ q ≤ 2 and 12q is an integer.',lead:'After scaling by 12, the candidate set is the union of the multiples of 3 and the multiples of 4.',hint:'N=12q. The nearest grid candidates, ties downward, are a=3·((N+1) div 3), b=4·((N+1) div 4). Compare 5(a−N)²+a−N and 5(b−N)²+b−N, or use periodicity: correct a by +1, −2, −1 when N mod 12 is respectively 4, 5, 8. Divide the selected integer by 12.',xs:twelfths,outputs:['Nearest rational'],reference:[div(result,twelve)],
 expected:a=>{const n=Number(a.v[0][0]*12n/a.v[0][1]);const values=seq(-36,36).filter(k=>k%3===0||k%4===0).sort((u,v)=>Math.abs(n-u)-Math.abs(n-v)||u-v);return [num(values[0],12)];}});
}
{
 const n=mul(x,twelve),a=quo(n,twelve),r=sub(n,mul(twelve,a)),b=quo(twelve,r);
 order({slot:79,d:1,name:'Continued fraction mill',goal:'q = a + 1/(b + r) · 0 ≤ r < 1',brief:'Extract the first two simple continued-fraction digits of q. D1 takes the integer a; D2 takes the next integer b; D3 takes the exact fractional tail r. A terminating second digit has tail zero.',range:'−3 ≤ q ≤ 4; 12q is an integer, but q is not an integer.',lead:'Clear the denominator and use two Euclidean divisions. The remainder of the first division is strictly positive.',hint:'N=12q; a=N div 12, R=N−12a, b=12 div R; r=(12−bR)/R. Share R across the second division and the tail.',xs:seq(-36,48).filter(n=>n%12!==0).map(n=>num(n,12)),outputs:['First digit a','Second digit b','Fractional tail r'],reference:[a,b,div(sub(twelve,mul(b,r)),r)],
 expected:a=>{const k=floorNumber(a),w=op('inv',S(a,N(k))),l=floorNumber(w);return [N(k),N(l),S(w,N(l))];}});
}
// Complex real-linear inverse: solve rather than prescribe the expression.
{
 order({slot:85,d:2,symbols:['a','b'],name:'Conjugate equation',goal:'Solve z + a·z̄ = b',brief:'For each pair of complex coefficients a and b, deliver the unique complex solution z of z+a·conj(z)=b. The coefficient is not necessarily real.',range:'a,b are Gaussian integers; |a| ≠ 1.',lead:'Conjugate the equation and eliminate the conjugated unknown.',hint:'Subtract a·conj(b) from b, then divide by 1−a·conj(a). Extract the real part of the denominator if needed.',xs:gaussian,ys:gaussian,admit:a=>!eq(rationalNorm(a),O),outputs:['Solution z'],reference:[div(sub(y,mul(x,conj(y))),sub(one,norm(x)))],
 expected:(a,b)=>{const [u,v]=coords(a),[r,s]=coords(b),d=1-u*u-v*v;return [complex(num((1-u)*r-v*s,d),num((1+u)*s-v*r,d))];}});
}
{
 const area=im(mul(conj(x),y));
 const center=div(mul(i,sub(mul(norm(y),x),mul(norm(x),y))),mul(two,area));
 order({slot:86,d:2,name:'Circumcentre works',goal:'Circumcentre of triangle (0,z,w) · radius²',brief:'The origin and the two complex inputs form a nondegenerate triangle. Deliver the centre of its circumcircle to D1 and the squared radius to D2. Exact fractions are required.',range:'Gaussian integers z,w; the two vectors are linearly independent over ℝ.',lead:'The circumcentre has equal distance from all three vertices. Subtract the squared-distance equations to obtain two linear equations.',hint:'Let d=Im(conj(z)w). C=i(|w|²z−|z|²w)/(2d). Share C between the centre output and C·conj(C) for radius².',xs:nonzero,ys:nonzero,admit:(a,b)=>cross(a,b)!==0,outputs:['Circumcentre','Squared radius'],reference:[center,norm(center)],
 expected:(a,b)=>{const [u,v]=coords(a),[r,s]=coords(b),d=2*(u*s-v*r),a2=u*u+v*v,b2=r*r+s*s,cx=num(a2*s-b2*v,d),cy=num(u*b2-r*a2,d);return [complex(cx,cy),A(M(cx,cx),M(cy,cy))];}});
}
{
 const prod=mul(x,conj(y)),den=norm(y),den2=mul(two,den),round=(a:Formula)=>quo(add(mul(two,a),den),den2);
 const quotient=add(round(re(prod)),mul(i,round(im(prod))));
 order({slot:87,d:2,name:'Gaussian Euclid',goal:'z = wQ + R · nearest Gaussian Q',brief:'Divide z by nonzero w in the Gaussian integers. Round the real and imaginary parts of z/w separately to their nearest integers, resolving exact half-integer ties toward +∞. Deliver Q and R=z−wQ.',range:'z,w are Gaussian integers; w≠0. R must have smaller modulus than w.',lead:'Multiply by the conjugate of w to obtain integer numerators and the positive integer denominator |w|².',hint:'For numerator n and denominator d use (2n+d) div (2d). Apply it to both Cartesian components, assemble Q, and share it with z−wQ.',xs:gaussian,ys:nonzero,outputs:['Gaussian quotient','Gaussian remainder'],reference:[quotient,sub(x,mul(y,quotient))],
 expected:(a,b)=>{const [u,v]=coords(a),[r,s]=coords(b),d=r*r+s*s,qr=Math.floor((u*r+v*s)/d+0.5),qi=Math.floor((v*r-u*s)/d+0.5);return [vec('c',qr,qi),vec('c',u-(r*qr-s*qi),v-(r*qi+s*qr))];}});
}
// Formal power-series inversion with coefficients extracted by derivatives.
{
 const [a0,a1,a2,a3]=coefficients(x),u=f('inv',a0),b1=mul(a1,u),b2=mul(a2,u),b3=mul(a3,u);
 const v1=neg(b1),v2=neg(add(b2,mul(b1,v1))),v3=neg(add(add(b3,mul(b1,v2)),mul(b2,v1)));
 const [,n1,n2,n3]=coefficients(mul(u,x)),w1=neg(n1),w2=neg(add(n2,mul(n1,w1))),w3=neg(add(add(n3,mul(n1,w2)),mul(n2,w1)));
 object629Alternatives.set(90,[[mul(u,horner([one,w1,w2,w3],t))]]);
 order({slot:90,d:3,name:'Formal inverse',goal:'P(X)Q(X) ≡ 1 mod X⁴ · deg Q ≤ 3',brief:'Produce the unique polynomial Q of degree at most three such that all four lowest coefficients of P·Q equal those of 1. This is a truncated formal reciprocal, not an ordinary numerical inverse.',range:'deg P≤3 and P(0)≠0; rational coefficients allowed.',lead:'Compare coefficients of equal powers. The nonzero constant coefficient determines each new reciprocal coefficient from the ones before it.',hint:'Extract a₀=P(0), a₁=P′(0), a₂=P″(0)/2, a₃=P‴(0)/6. Starting q₀=1/a₀, use qₖ=−(Σ aⱼqₖ₋ⱼ)/a₀ for k=1,2,3. Assemble with Horner’s rule.',xs:polys.filter(a=>a.v[0][0]!==0n),outputs:['Truncated reciprocal'],reference:[mul(u,horner([one,v1,v2,v3],t))],
 expected:a=>{const cs=[D(O,entry(a,0))];for(let k=1;k<=3;k++){let s=Z;for(let j=1;j<=k;j++)s=A(s,M(entry(a,j),cs[k-j]));cs.push(D(S(Z,s),entry(a,0)));}return [poly(cs)];}});
}
// Newton's forward-difference basis gives a polynomial antidifference.
{
 const p0=comp(x,z),p1=comp(x,one),p2=comp(x,two),p3=comp(x,three);
 const d0=sub(p1,p0),d1=sub(p2,p1),d2=sub(p3,p2),dd0=sub(d1,d0),dd1=sub(d2,d1),ddd=sub(dd1,dd0);
 const b2=mul(t,sub(t,one)),b3=mul(b2,sub(t,two)),b4=mul(b3,sub(t,three));
 const [c0,c1,c2,c3]=coefficients(x),h=div(b2,two);
 const factored=add(mul(c0,t),mul(h,add(add(c1,mul(c2,div(sub(mul(two,t),one),three))),mul(c3,h))));
 object629Alternatives.set(92,[[factored]]);
 order({slot:92,d:3,name:'Discrete primitive',goal:'Q(X+1) − Q(X) = P(X) · Q(0)=0',brief:'Construct the unique polynomial Q that has forward difference P and vanishes at zero. The result is a whole polynomial; for positive integers n it equals the sum of P(k) for 0≤k<n.',range:'deg P≤3, including constants, zero and rational coefficients.',lead:'Use the falling-factorial basis. Taking a forward difference lowers the binomial-polynomial index by one.',hint:'Extract coefficients c₀…c₃ using derivatives at zero and factorials. Set h=X(X−1)/2. Sum powers using Q=c₀X+h[c₁+c₂(2X−1)/3+c₃h]. Alternatively use the falling-factorial Newton basis.',xs:polys,outputs:['Discrete primitive'],reference:[add(add(mul(p0,t),mul(d0,div(b2,two))),add(mul(dd0,div(b3,six)),mul(ddd,div(b4,twentyFour))))],
 expected:a=>{const u=rawT,v=S(u,O),uv=M(u,v),basis=[u,D(uv,N(2)),D(M(uv,S(M(N(2),u),O)),N(6)),D(M(uv,uv),N(4))];return [basis.reduce((s,b,j)=>A(s,M(b,entry(a,j))),Z)];}});
}
{
 const r=sub(y,x),u=at0(diff(r)),v=at0(r),b=at0(diff(x)),c=at0(x);
 const result=add(sub(mul(sq(u),c),mul(mul(u,v),b)),sq(v));
 order({slot:94,d:3,name:'Resultant forge',goal:'Resultant of P,Q · degree of gcd(P,Q)',brief:'Both inputs are monic quadratics. Deliver their resultant to D1 and the degree of their monic greatest common divisor to D2. Include identical polynomials, a shared root and completely coprime pairs.',range:'Monic quadratics X²+bX+c with b,c integers between −2 and 2.',lead:'Subtract the two quadratics. The difference is at most linear. Evaluate that difference at the two roots of P without explicitly solving for them.',hint:'Write Q−P=uX+v and P=X²+bX+c. The resultant is u²c−uvb+v². The gcd degree is Comparator[=](resultant,0)+Comparator[=](P,Q).',xs:monic,ys:monic,outputs:['Resultant','GCD degree'],reference:[result,add(test(result,z),test(x,y))],
 expected:(a,b)=>{const [c,h]=[int(a,0),int(a,1)],[e,j]=[int(b,0),int(b,1)],mat=[[1,h,c,0],[0,1,h,c],[1,j,e,0],[0,1,j,e]];
 const determinant=(m:number[][]):number=>m.length===1?m[0][0]:m[0].reduce((s,n,k)=>s+(-1)**k*n*determinant(m.slice(1).map(r=>r.filter((_,l)=>l!==k))),0);
 const d=determinant(mat);return [N(d),N(d===0?(eq(a,b)?2:1):0)];}});
}
{
 const mu=sub(tr(x),y),p=div(sub(x,mu),sub(y,mu));
 const eigenvalues=unique([...seq(-3,4).map(n=>num(n)),num(1,2),num(3,2)]);
 const other=(a:V,l:V)=>S(op('tr',a),l);
 order({slot:100,d:4,symbols:['A','λ'],name:'Spectral separators',goal:'Complementary spectral projectors for λ and μ',brief:'Blue A supplies a matrix and blue λ one of its two distinct real rational eigenvalues. Construct the projector onto its λ-eigenspace along the other eigenspace; D2 receives the complementary projector. A need not be symmetric.',range:'Exact 2×2 matrices with two distinct eigenvalues, both rational; λ is an eigenvalue of A.',lead:'A linear polynomial in A can take the values 1 and 0 on the two eigenspaces.',hint:'The other eigenvalue is μ=tr(A)−λ. D1 receives (A−μI)/(λ−μ); D2 receives I minus that projector.',xs:mats,ys:eigenvalues,admit:(a,b)=>zero(op('det',S(a,b)))&&!eq(b,other(a,b)),outputs:['λ-projector','Complementary projector'],reference:[p,sub(id,p)],
 expected:(a,l)=>{const m=other(a,l),col=(n:V)=>{const a0=entry(n,0),a1=entry(n,1),a2=entry(n,2),a3=entry(n,3);return !zero(a0)||!zero(a2)?[a0,a2]:[a1,a3];};const [u,v]=col(S(a,m)),[r,s]=col(S(a,l)),basis=make('m',u.v[0],r.v[0],v.v[0],s.v[0]);const p=M(M(basis,vec('m',1,0,0,0)),op('inv',basis));return [p,S(I,p)];}});
}
{
 const determinant=det(x),g=test(determinant,z),transpose=trans(x),n=tr(mul(x,transpose));
 const denominator=add(determinant,mul(g,add(n,test(n,z))));
 const numerator=add(mul(sub(tr(x),x),sub(one,g)),mul(transpose,g));
 const safe=add(add(determinant,mul(g,n)),test(n,z));
 object629Alternatives.set(101,[[div(f('selector',transpose,sub(tr(x),x),g),safe)]]);
 order({slot:101,d:4,name:'Pseudoinverse plant',goal:'Moore–Penrose pseudoinverse A⁺',brief:'Produce the unique real Moore–Penrose pseudoinverse for every supplied matrix: it must work for rank two, rank one, and the zero matrix. Never divide by zero.',range:'Arbitrary 2×2 rational matrices from the bank, including every rank.',lead:'An invertible matrix uses its ordinary inverse; a rank-one matrix uses its transpose divided by its squared Frobenius norm. Handle rank zero separately.',hint:'Let d=det A, h=[d=0], n=tr(AAᵀ). Select Aᵀ for h=1 or tr(A)I−A for h=0. Divide by d+hn+[n=0]. The denominator is safe in every rank, including zero.',xs:mats,outputs:['Pseudoinverse'],reference:[div(numerator,denominator)],
 expected:a=>[!zero(op('det',a))?op('inv',a):zero(a)?a:D(op('trans',a),rationalNorm(a))]});
}
{
 const [c0,c1,c2,c3]=coefficients(y),trace=tr(x),determinant=det(x),u=add(mul(c3,trace),c2),v=sub(c1,mul(c3,determinant));
 const a=add(mul(u,trace),v),b=sub(c0,mul(u,determinant));
 order({slot:103,d:4,symbols:['A','P'],name:'Cayley–Hamilton relay',goal:'P(A) and remainder of P modulo χ_A',brief:'Blue A supplies a matrix and blue P a polynomial of degree at most 3. Deliver P(A) to D1 and the scalar polynomial remainder when P is divided by the characteristic polynomial of A to D2.',range:'All supplied matrices, including singular matrices, paired with constant, linear, quadratic or cubic polynomials.',lead:'Cayley–Hamilton reduces every polynomial of a 2×2 matrix to an affine expression in that matrix. Compute the affine coefficients once.',hint:'Extract c₀…c₃ from P by derivatives at zero (divide by factorials). If T=tr A, D=det A, set U=c₃T+c₂, V=c₁−c₃D. Then a=UT+V, b=c₀−UD. D1=aA+bI; D2=aX+b.',xs:mixedMatrices,ys:polys,outputs:['Matrix P(A)','Polynomial remainder'],reference:[add(mul(a,x),b),add(mul(a,t),b)],
 expected:(matrix,p)=>{let value=M(Z,I);for(const v of p.v.slice().reverse())value=A(M(value,matrix),scalar(v));const cs=p.v.map(scalar),T=op('tr',matrix),determinant=op('det',matrix);for(let k=cs.length-1;k>=2;k--){cs[k-1]=A(cs[k-1],M(cs[k],T));cs[k-2]=S(cs[k-2],M(cs[k],determinant));}return [value,poly(cs.slice(0,2))];}});
}
{
 const a2=sq(x),a4=sq(a2),a8=sq(a4);
 order({slot:104,d:4,name:'Geometric power plant',goal:'D1: I+A+⋯+A⁷ · D2: A⁸',brief:'Deliver the matrix geometric sum of eight terms and the eighth power together. The input may be singular, nilpotent, the identity, or have eigenvalue 1. No assumptions about invertibility are allowed.',range:'Arbitrary 2×2 matrices from the bank.',lead:'Double the length of a geometric sum by multiplying by the appropriate factor. Share the powers between the two exports.',hint:'I+A+⋯+A⁷=(I+A)(I+A²)(I+A⁴). Reuse A² and A⁴ to obtain A⁸ by squaring.',xs:mats,outputs:['Eight-term sum','Eighth power'],reference:[mul(mul(add(id,x),add(id,a2)),add(id,a4)),a8],
 expected:a=>{let s=M(Z,I),power=I;for(let j=0;j<8;j++){s=A(s,power);power=M(power,a);}return [s,power];}});
}
// The visible practice batch is still seed-dependent, but deliberately
// includes representative boundary cases before the random draws. No
// hidden case is exempted from the exhaustive independent certificate.
type Predicate=(a:V,b:V)=>boolean;
const is=(a:V,b:V):Predicate=>(x,y)=>eq(x,a)&&eq(y,b);
const rank=(a:V)=>zero(a)?0:zero(op('det',a))?1:2;
const fractional=(a:V)=>a.v.some(v=>v[1]!==1n);
const degree=(a:V)=>a.v.length-1;
function preview(slot:number):Predicate[]{
 switch(slot){
 case 74:return [(a,b)=>eq(M(a,a),b),(a,b)=>op('sub',M(a,a),b).v[0][0]<0n,(a,b)=>op('sub',M(a,a),b).v[0][0]>0n,(a,b)=>fractional(a)&&fractional(b)];
 case 77:return [-20,-19,8,5,0].map(n=>a=>eq(a,num(n,12)));
 case 79:return [num(-5,4),num(-1,12),num(1,2),num(5,12),num(19,12)].map(v=>a=>eq(a,v));
 case 85:return [is(Z,vec('c',1,2)),is(vec('c',1,1),O),is(N(2),vec('c',1,-1)),is(vec('c',-1,2),Z)];
 case 86:return [is(O,vec('c',0,1)),is(N(2),vec('c',1,1)),is(vec('c',-1,1),vec('c',1,1)),is(vec('c',1,-2),vec('c',2,-1))];
 case 87:return [is(O,N(2)),is(N(-1),N(2)),is(vec('c',1,1),N(2)),is(vec('c',2,1),vec('c',1,1)),is(Z,vec('c',1,-1))];
 case 90:return [a=>a.k==='n',a=>degree(a)===1,a=>degree(a)===2,a=>degree(a)===3&&fractional(a),a=>a.v[0][0]<0n&&degree(a)===3];
 case 92:return [zero,a=>degree(a)===1,a=>degree(a)===2,a=>degree(a)===3&&fractional(a),a=>degree(a)===3&&!fractional(a)];
 case 94:return [is(vec('p',1,-2,1),vec('p',1,-2,1)),is(vec('p',0,-1,1),vec('p',-1,0,1)),is(vec('p',1,0,1),vec('p',2,0,1)),is(vec('p',1,1,1),vec('p',1,-1,1))];
 case 100:return [(a,b)=>!eq(a,op('trans',a))&&eq(b,N(1)),(a,b)=>eq(a,op('trans',a)),(a,b)=>fractional(a)&&fractional(b),(a,b)=>b.v[0][0]<0n];
 case 101:return [a=>rank(a)===0,a=>rank(a)===1&&!eq(a,op('trans',a)),a=>rank(a)===2,a=>fractional(a)&&rank(a)===1,a=>fractional(a)&&rank(a)===2];
 case 103:return [(a,b)=>zero(a)&&degree(b)===3,(a,b)=>eq(a,I)&&degree(b)===3,(a,b)=>!zero(a)&&zero(M(a,a))&&degree(b)===3,(a,b)=>rank(a)===1&&degree(b)===2,(a,b)=>rank(a)===2&&fractional(b)];
 case 104:return [a=>zero(a),a=>eq(a,I),a=>!zero(a)&&zero(M(a,a)),a=>eq(a,vec('m',0,-1,1,0)),a=>eq(a,vec('m',2,1,0,1))];
 default:return [];
 }
}
export const object629References=new Map(specs.map(s=>[s.slot,s.reference]));
export const object629Tasks=new Map<number,Task>(specs.map(s=>{
 const domain=s.xs.flatMap((a,u)=>(s.ys??[Z]).map((b,v)=>({a,b,u,v}))).filter(({a,b})=>s.admit?.(a,b)??true).map(({u,v}):[number,number]=>[u,v]);
 if(domain.length<10)throw Error('Insufficient object cases: '+s.name);
 const cases:[number,number][]=[];
 for(const test of preview(s.slot)){const p=domain.find(([u,v])=>!cases.some(c=>c[0]===u&&c[1]===v)&&test(s.xs[u],s.ys?.[v]??Z));if(p)cases.push(p);}
 return [s.slot,{name:s.name,goal:s.goal,brief:s.brief,range:s.range+' · '+domain.length+' admissible '+(s.ys?'pairs':'values')+'.',lead:s.lead,hint:s.hint,outputs:s.outputs,par:object629Pars[s.slot]??1,pair:!!s.ys,symbols:s.symbols??objectSymbols(s.d,!!s.ys),domain,cases,object:{d:s.d,banks:s.ys?[s.xs,s.ys]:[s.xs],expected:s.expected},evaluate:()=>{throw Error('Object task requires object evaluation');}}];
}));
