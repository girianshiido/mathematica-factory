import {lateFoundries} from './late-foundries';
import { reference } from './contracts';
import { eq, str } from './math';
import type { Mission, Cell } from './game';
import { foundries, foundryFloor, foundryIndex } from './foundries';
import { revisedPars } from './revised-pars';
import {calibrated} from './optimization';

// Each entry replaces one repetitive contract, without changing its original
// save slot. Recipes are witnesses, not restrictions on the player's design.
type Design = [order:number, name:string, lead:string, ...recipes:string[]];
const c = (a:string,b:string)=>a+' '+b+' i mul add';
const shear = (a:string, upper=true)=>'I '+a+' '+(upper?'E12':'E21')+' mul add';
const matrix = (a:string,b:string,c:string,d:string)=>a+' '+b+' row '+c+' '+d+' row mat';
const z = c('2','3'), w=c('3','2 2 mul'), u=c('2 3 add','3 2 mul 2 mul');
const a = '3 3 mul 2 mul', b='3 2 add', q='3 2 add 3 2 mul div', r='3 2 mul 1 sub 3 sq div';
const g='X 2 sub', h='X 3 add', t=g+' '+h+' mul';
const m=matrix('2','3','1','2'), n=shear('3 2 add')+' '+shear('2',false)+' mul';
const plans: Design[][] = [
  [
    [5,'Power station','Use a common intermediate power to supply two different orders.',a+' 1 sub',a+' 3 mul 1 add'],
    [6,'Steel ratios','Two nearby multiples share a factor.',a+' '+b+' mul',a+' '+b+' 1 add mul'],
    [7,'Square yard','Look for a difference of squares and reuse the larger factor.','3 3 mul 2 mul 1 sub 3 3 mul add','3 3 mul 2 mul 1 sub 3 3 mul sub','3 3 mul 2 mul 1 sub 3 3 mul add 3 3 mul 2 mul 1 sub 3 3 mul sub mul'],
    [8,'Three-way distribution','Reuse the square of a common intermediate across the three lines.','3 2 add 3 2 add mul','3 2 add 3 2 add mul 3 mul 1 sub','3 2 add 3 2 add mul 2 mul 1 add'],
    [9,'Factor constellation','Factor all three orders before building separate lines.','3 3 mul 1 add 3 2 add mul','3 3 mul 1 add 3 2 mul 1 add mul','3 2 add 3 2 mul 1 add mul'],
    [10,'Kilo plant','The two large targets share a power of three.','3 3 mul 3 mul 3 mul 3 mul 1 add','3 3 mul 3 mul 3 mul 3 mul 2 mul 1 sub'],
    [11,'Double export','Look for a common large factor and a small adjustment.','3 3 mul 3 mul 3 mul 3 mul 2 mul 1 add','3 3 mul 3 mul 3 mul 3 mul 3 mul 1 sub'],
    [12,'Packing split','Find the shared difference of two powers.','3 3 mul 3 mul 3 mul 2 2 mul 2 mul 2 mul sub','3 3 mul 3 mul 3 mul 2 2 mul 2 mul 2 mul sub 3 mul 1 add'],
    [13,'Single large dispatch','Look for an integer power with a small correction.','3 3 mul 3 mul 3 mul 3 mul 3 mul 2 2 mul 2 mul 1 add mul 1 sub'],
    [14,'Bifurcation','A common cubic product sits between the two exports.','3 2 add 3 2 add mul 3 2 add mul 3 3 mul 1 add mul 1 sub','3 2 add 3 2 add mul 3 2 add mul 3 3 mul 1 add mul 2 add'],
    [17,'Near perfect square','Find a square of a number you can build cheaply.','3 3 mul 3 mul 2 mul 1 add 3 3 mul 3 mul 2 mul 1 add mul 2 sub'],
    [18,'Balanced shipment','Can all three exports reuse a single large common factor?','3 3 mul 3 mul 3 mul 3 mul 2 mul','3 3 mul 3 mul 3 mul 3 mul 2 3 add mul 1 sub','3 3 mul 3 mul 3 mul 3 mul 3 3 mul mul 2 add'],
  ],
  [
    [3,'Reciprocal pair','Build one ratio and send its reciprocal to the other depot.',q,q+' inv'],
    [4,'Compound and reverse','Find a common base; the requested exports are inverse powers.',r+' sq',r+' cube inv'],
    [5,'Harmonic workshop','A sum and difference share two rational inputs.',q+' '+r+' add',q+' '+r+' sub'],
    [6,'Common denominator','Look for a single rational denominator across all three targets.',q+' '+r+' mul',q+' '+r+' div',q+' '+r+' add'],
    [7,'Continued fraction','Reverse the nesting and look for a short continued fraction.','1 2 3 2 add inv add inv add inv'],
    [8,'Ratio network','Generate one ratio; branch it into three distinct algebraic transformations.',q+' cube',q+' sq inv',q+' inv 1 add inv'],
    [9,'Fractional balance','The outputs are related by inversion and a translation.',r+' 1 add inv',r+' 1 sub inv'],
    [10,'Fractional difference','Use one common difference for both an inverse and a cube.',q+' '+r+' sub inv',q+' '+r+' sub cube'],
    [11,'Power exchange','A common nontrivial fraction underlies both exports.','3 2 add 3 sq div sq cube','3 2 add 3 sq div cube inv'],
    [12,'Cross-ratio','Look for two shared rational expressions and their cross-ratio.',q+' '+r+' add',q+' '+r+' sub',q+' '+r+' add '+q+' '+r+' sub div'],
    [14,'Difference of reciprocals','A reciprocal difference is easier to factor before expanding.',q+' inv '+r+' inv sub sq',q+' inv '+r+' inv add sq'],
    [17,'Reciprocal cascade','Try three successive inversions with a translation between each.','1 3 2 add inv add inv 2 add inv 3 add inv','1 3 2 add inv add inv 2 add inv 3 add'],
    [23,'Egyptian network','Share three prime denominators across an inverse and a sum.','2 inv 3 inv add 3 2 add inv add','2 inv 3 inv add 3 2 add inv add inv','2 inv 3 inv add 3 2 add inv sub'],
    [19,'Small denominator','A single squared ratio can supply every branch.',q+' sq '+r+' add inv',q+' sq '+r+' sub inv',q+' sq '+r+' mul'],
  ],
  [
    [2,'Mirror works','Make one complex number and use its reflection for the second output.',c('3','2'),c('3','2')+' conj'],
    [3,'Complex furnace','Square one complex number, then recover both Cartesian components.',z+' sq',z+' sq re',z+' sq im'],
    [4,'Phase analyser','A rotation leaves the modulus unchanged. Use a common complex stream.',z+' arg',z+' i mul arg',z+' abs'],
    [5,'Unit vector works','Find the integer vector with length thirteen; use its modulus for normalization.',u,u+' abs',u+' '+u+' abs div'],
    [6,'Rotation workshop','Use the same complex intermediate for a rotation and a reflection of its square.',z+' '+w+' mul i mul',z+' '+w+' mul sq conj'],
    // Order 7 (inverse of 1+i) is a useful discovery in optimization.
    [8,'Cartesian workshop','One cube supplies the real part, the imaginary part and its squared length.',z+' cube re',z+' cube im',z+' cube abs sq'],
    [9,'Reciprocal offset','Subtract i mentally, then invert the resulting complex number.','3 i sub inv i add'],
    [10,'Power and phase','A shared complex power can be used to obtain distinct outputs.',w+' cube',w+' cube inv',w+' cube arg'],
    [11,'Conjugate ratios','Dividing by a complex number or its conjugate gives quotients of equal modulus.',z+' '+w+' div',z+' '+w+' conj div',z+' '+w+' div abs sq'],
    [12,'Complex decomposition','Recombine two ratios further downstream instead of building each coordinate separately.',z+' '+w+' div re',z+' '+w+' div im',z+' '+w+' div i add inv'],
    [13,'Direction and distance','Use a shared point and its inverse to provide independent measurements.',u+' inv arg',u+' inv abs',u+' inv'],
    [14,'Gaussian reciprocal','Find a complex number whose reciprocal yields both output coordinates.','3 sq 2 i mul add inv','3 sq 2 i mul add inv sq'],
    [15,'Unit quotient','The quotient of a number by its conjugate has unit modulus.',z+' '+z+' conj div',z+' '+z+' conj div sq'],
    [16,'Roots and angles','Extract the angle before and after squaring a common normalized stream.',z+' '+z+' abs div',z+' sq arg',z+' cube arg'],
    [17,'Mixed coordinates','Use a shared complex product and separate its real and imaginary parts.',z+' '+w+' mul re',z+' '+w+' mul im',z+' '+w+' mul inv'],
    [18,'Fourth power works','A shared fourth power feeds an inverse and a phase analyser.',z+' sq sq',z+' sq sq inv',z+' sq sq arg'],
    [19,'Double mirror','Use the reciprocal of a conjugate and compare it with the original ratio.',z+' '+w+' conj div',z+' '+w+' conj div inv',z+' '+w+' conj div conj'],
    [20,'Complex cancellation','The sums and differences of two Gaussian ratios share both inputs.',z+' inv '+w+' inv add',z+' inv '+w+' inv sub',z+' inv '+w+' inv mul'],
    [21,'Orthogonal exports','Scale a unit vector by a rational factor and rotate a second branch.',u+' '+u+' abs div 2 3 div mul',u+' '+u+' abs div i mul 3 2 div mul'],
    [22,'Quadratic identity','Use conjugation to factor a quadratic evaluated at a Gaussian point.',z+' sq '+z+' 3 mul sub 2 add',z+' sq '+z+' 3 mul sub 2 add inv'],
    [23,'Long orbit works','Reuse a sixth power, then derive two other exports from it.',z+' cube sq',z+' cube sq inv',z+' cube sq re'],
    [24,'Interference plant','Two nontrivial complex powers meet at a shared central stage.',z+' cube '+w+' sq div',z+' cube '+w+' sq div conj',z+' cube '+w+' sq div inv',z+' cube '+w+' sq div abs sq'],
  ],
  [
    [3,'Derivative workshop','Use a single shifted cubic as an intermediate for both outputs.',h+' cube',h+' cube diff'],
    [4,'Factor floor II','Factor the two polynomials and reuse the common linear factor.',g+' '+h+' mul',g+' '+g+' sq 1 add mul'],
    [5,'Root catalogue','Use a polynomial with three distinct roots and its derivatives.','X '+g+' mul '+h+' mul','X '+g+' mul '+h+' mul diff','X '+g+' mul '+h+' mul diff diff'],
    [6,'Symmetric curve','A shared quadratic supports two different translations.',t+' sq',t+' sq diff'],
    [7,'Composition workshop','Notice the common inner polynomial.',t+' sq 1 add',t+' cube 2 sub'],
    [8,'Hermite works','A repeated factor produces a polynomial and two successive derivatives.',g+' cube '+h+' sq mul',g+' cube '+h+' sq mul diff',g+' cube '+h+' sq mul diff diff'],
    [9,'Shift register','Compose a common polynomial with two different linear arguments.',t+' cube X 1 add comp',t+' cube X 1 sub comp'],
    [10,'Even and odd','Share a translated power across the sum and difference.',g+' cube '+h+' cube add',g+' cube '+h+' cube sub'],
    [11,'Tangent network','Build the polynomial once and evaluate the derivative at two points.',t+' cube',t+' cube diff 1 comp',t+' cube diff 3 comp'],
    [12,'Nested composition','Reuse a shared composition as a base for its derivative and square.',t+' '+t+' comp',t+' '+t+' comp diff',t+' '+t+' comp sq'],
    [13,'Double contact','Build a polynomial with repeated roots and a translated copy.',g+' sq '+h+' sq mul',g+' sq '+h+' sq mul X 1 add comp'],
    [14,'Stationary points','Start with a polynomial with repeated linear factors; differentiate before multiplying.',g+' cube '+h+' sq mul diff '+g+' mul',g+' cube '+h+' sq mul diff '+h+' mul'],
    [18,'Factor and differentiate','All orders share two repeated linear factors.',g+' cube '+h+' cube mul',g+' cube '+h+' cube mul diff',g+' cube '+h+' cube mul diff diff'],
    [19,'Interpolation plant','Construct a polynomial with known zeros and evaluate its translate at a nonzero argument.',t+' X mul 2 div',t+' X mul 2 div X 1 add comp',t+' X mul 2 div diff'],
  ],
  [
    [3,'Nilpotent workshop','Build a nonzero nilpotent matrix by conjugating a matrix unit.',shear('2')+' E21 mul '+shear('2')+' inv mul',shear('2')+' E21 mul '+shear('2')+' inv mul trans'],
    [4,'Projection works','Conjugate E11 by an invertible shear to obtain an oblique projection.',shear('3 2 add',false)+' E11 mul '+shear('3 2 add',false)+' inv mul','I '+shear('3 2 add',false)+' E11 mul '+shear('3 2 add',false)+' inv mul sub'],
    [5,'Noncommuting products','Make the same two shears available in both multiplication orders.',shear('3')+' '+shear('2',false)+' mul',shear('2',false)+' '+shear('3')+' mul'],
    [6,'Adjugate workshop','Use one common matrix and its inverse.',m,m+' inv',m+' trans'],
    [7,'Power line','A single matrix supplies its inverse and square.',n,n+' inv',n+' sq'],
    [8,'Change of basis','Conjugate a diagonal matrix by a nontrivial change of basis.',n+' E11 E22 2 mul add mul '+n+' inv mul',n+' E11 E22 2 mul add mul '+n+' inv mul sq'],
    [9,'Matrix powers','Reuse a matrix square as an intermediate in another export.',n+' sq',n+' cube',n+' sq inv'],
    [10,'Gram plant','Build a matrix and use its transpose in two distinct products.',m+' '+m+' trans mul',m+' trans '+m+' mul',m+' sq'],
    [11,'Commutator works','Two products share the same matrices in reversed order.',n+' '+m+' mul',m+' '+n+' mul',n+' '+m+' mul '+m+' '+n+' mul sub'],
    [12,'Similarity network','Reuse one conjugation for further matrix exports.',n+' '+m+' mul '+n+' inv mul',n+' '+m+' mul '+n+' inv mul trans',n+' '+m+' mul '+n+' inv mul sq'],
    [16,'Shear refinery','A common shear product feeds the upper and lower branches.',n+' sq '+shear('2')+' mul',n+' sq '+shear('2')+' trans mul',n+' sq inv'],
    [18,'Matrix refinery','The inverse and fourth power share a common underlying matrix.',n+' sq sq',n+' sq sq inv',n+' sq sq trans'],
    [23,'Cayley plant','Use the same matrix to generate a polynomial in that matrix and its inverse.',n+' sq '+n+' 3 mul sub I add',n+' sq '+n+' 3 mul sub I add inv'],
  ],
];
export const revisionKey = (i:number)=>'rev'+i;
export const revised = new Map<number,Mission>();
for (const [d,world] of plans.entries()) for (const [order,name,lead,...recipes] of world) {
  const index=d*32+order-1, par=revisedPars[index]??1, count=order<=4?8:order<=12?10:12;
  const lanes=recipes.map((recipe,j):Mission=>{
    const target=reference(recipe)[0];
    return {name:recipes.length===1?name:'Shipment '+(j+1),d,goal:str(target),target,test:a=>eq(a,target),hint:lead,lead,recipe,par,count};
  });
  const first=lanes[0];
  revised.set(index,calibrated(lanes.length===1?first:{...first,name,goal:lanes.length+' simultaneous shipments',target:undefined,recipe:undefined,lanes},'rev'+index));
}
for(const [d,world] of foundries.entries()) for(const [stage,m] of world.entries()) revised.set(foundryIndex(d,stage),m);
for(const [d,world] of lateFoundries.entries()) for(const [stage,m] of world.entries()) revised.set(foundryIndex(d+5,stage),m);
export function revisionFloor(m:Mission):Cell[]{
  if(m.foundry)return foundryFloor(m);
  return Array.from({length:m.lanes?.length??1},(_,lane)=>({id:'hub',dir:0,x:5,y:lane*7,lane}));
}
