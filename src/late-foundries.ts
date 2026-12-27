import {foundryReserves6214} from './foundry-reserves6214';
import {reference} from './contracts';
import {eq,str} from './math';
import type {Mission} from './game';
import {foundrySizes,foundryIndex} from './foundries';
import {lateFoundryPars} from './late-foundry-pars';

// A perpetual indexed stream (not a batch or a predicate on individual values).
// Define periodic products by their algebraic construction; certify their period.
type Product=[name:string,recipe:string,formula:string,period:number,lead:string];
const A='1 sum 3 sq 2 sub mod',B='1 sum 2 3 add mod';
const Q=A+' sq '+B+' add',W=A+' 2 3 add mul '+B+' add';
const Z=Q+' i prod mul',J='E21 E12 sub prod',C=W+' '+J+' mul';
const S='I '+A+' E12 mul add';
const sequences:Product[]=[
  ['Seven-phase clock',A,'n mod 7',7,'Number the terms before reducing them modulo seven.'],
  ['Phase energy',Q,'(n mod 7)² + (n mod 5)',35,'Both clocks can be shared with separate customers.'],
  ['Five-phase clock',B,'n mod 5',5,'Extract the other phase of the energy calculation.'],
  ['Phase difference',A+' '+B+' sub','(n mod 7) − (n mod 5)',35,'Reuse both phase streams; preserve the order of subtraction.'],
  ['Packed phase',W,'5(n mod 7) + (n mod 5)',35,'Encode two residues as one mixed-radix value.'],
  ['Rotating energy',Z,'[(n mod 7)² + (n mod 5)] iⁿ',140,'Multiply the energy by a repeating quarter-turn.'],
  ['In-phase signal',Z+' re','Re([(n mod 7)² + (n mod 5)] iⁿ)',140,'Extract one component of the rotating energy.'],
  ['Quadrature signal',Z+' im','Im([(n mod 7)² + (n mod 5)] iⁿ)',140,'Extract the complementary component without rebuilding the oscillator.'],
  ['Rotation gear',J,'Jⁿ, J = E₂₁ − E₁₂',4,'An accumulation in product mode can cycle through powers of a rotation.'],
  ['Encoded rotations',C,'[5(n mod 7) + (n mod 5)] Jⁿ, J = E₂₁ − E₁₂',140,'Combine the encoded phase and the matrix oscillator.'],
  ['Shear commutator',S+' '+J+' mul '+J+' '+S+' mul sub','SJⁿ − JⁿS, S = I + (n mod 7) E₁₂, J = E₂₁ − E₁₂',28,'The two multiplication orders share the same moving shear and rotation.'],
  ['Rotation energy',C+' det','det([5(n mod 7) + (n mod 5)] Jⁿ), J = E₂₁ − E₁₂',140,'Exploit the determinant of a scalar multiple of a rotation.'],
];
const F='X sq 1 add 2 X mul exp mul',G='X 2 sub X 1 2 sub mul exp mul';
const P=F+' '+G+' mul',R=P+' 1 2 sub X mul comp';
const E=P+' '+R+' add 2 div',O=P+' '+R+' sub 2 div';
const functions:Product[]=[
  ['Thermal response',F,'',0,'Produce a quadratic profile multiplied by an exponential.'],
  ['Response slope',F+' diff','',0,'Derive the shared response.'],
  ['Stored heat',F+' integrate','',0,'Integrate the response from zero.'],
  ['Return pulse',G,'',0,'Build a linear polynomial times a decaying exponential.'],
  ['Combined response',F+' '+G+' add','',0,'Combine the two original responses.'],
  ['Coupled response',P,'',0,'The product has a simpler exponential rate.'],
  ['Wronskian',F+' '+G+' diff mul '+F+' diff '+G+' mul sub','',0,'Combine the derivatives of both original signals in opposite products.'],
  ['Accumulated coupling',P+' integrate','',0,'Integrate the coupled response from zero.'],
  ['Symmetric response',E,'',0,'Reflect the coupled response across the vertical axis and average.'],
  ['Antisymmetric response',O,'',0,'Reuse the reflected response, but take a half-difference.'],
  ['Curvature of coupling',P+' diff diff','',0,'The coupled response supports higher derivatives.'],
  ['Balanced output',E+' diff '+O+' integrate add','',0,'Combine the derivative of the even part with the primitive of the odd part.'],
];
const seqBriefs=[
  'Commission two indexed streams. Each starts at n = 1, repeats indefinitely and must arrive in exact order.',
  'Export the second clock, and increase the capacity of the first clock.',
  'Add a signed phase difference using the synchronized clock streams.',
  'Encode both phases into a single mixed-radix stream.',
  'Introduce a complex oscillator while increasing the phase capacity.',
  'Extract both quadratures from the rotating energy without disturbing its order.',
  'Add a matrix rotation gear and combine it with the packed phase.',
  'Finish the synchronous factory with a moving matrix commutator and a determinant export.',
];
const funBriefs=[
  'Build a continuous exponential-polynomial response and its derivative.',
  'Add a zero-based primitive. Increase the response capacity.',
  'Introduce a second, decaying response with its own production line.',
  'Combine both responses while increasing the slope rate.',
  'Add their product. Reuse earlier processing or simplify the exponential algebra.',
  'Supply the Wronskian and an accumulated response at the same time.',
  'Reflect the coupled response and extract its even and odd parts.',
  'Finish with curvature and a balanced response, retaining every earlier customer.',
];
const products=(data:Product[],d:number)=>data.map(([name,recipe,formula,period,lead]):Mission=>{
  if(!period){
    const target=reference(recipe)[0];
    return {name,d,goal:str(target),target,recipe,lead,hint:lead,test:v=>eq(v,target),par:0,count:20};
  }
  const terms=reference(recipe,period*2);
  if(!terms.slice(period).every((v,i)=>eq(v,terms[i])))throw Error('Nonperiodic product: '+name);
  let length=period;
  for(let k=1;k<period;k++)if(period%k===0&&terms.every((v,i)=>eq(v,terms[i%k]))){length=k;break;}
  return {name,d,goal:formula,cycle:terms.slice(0,length),recipe,lead,hint:lead,test:()=>false,par:0,count:20};
});
export const lateFoundries=[sequences,functions].map((data,world)=>{
  const d=world+5,lanes=products(data,d),quotas:number[]=[];
  return foundrySizes.map((n,stage):Mission=>{
    const previous=quotas.length;
    while(quotas.length<n)quotas.push(15);
    // Capacity upgrades are independent of new customers. No existing quota falls.
    if(stage>=1)quotas[0]=25;
    if(stage>=2)quotas[1]=25;
    if(stage>=3)quotas[2]=20;
    if(stage>=4)quotas[3]=25;
    if(stage>=5)quotas[4]=25;
    if(stage>=6)quotas[5]=25;
    if(stage>=7)quotas[6]=25;
    const reserve=foundryReserves6214[foundryIndex(d,stage)]??quotas.map((q,i)=>i===previous?25:i>previous?20:q);
    const brief=(world?funBriefs:seqBriefs)[stage];
    return {name:(world?'Calculus refinery':'Sequence clockworks')+' '+(stage+1),d,goal:n+' continuous depots',
      lanes:lanes.slice(0,n),count:20,par:lateFoundryPars[foundryIndex(d,stage)]?.machines??1,
      processing:stage<3?1:2,industrial:{index:-1,quotas:[...quotas],reserve,balanceVersion:60},
      foundry:{stage,previous,brief},hint:brief,lead:brief,test:()=>false};
  });
});
export const lateFoundrySlots=lateFoundries.flatMap((w,j)=>w.map((_,stage)=>foundryIndex(j+5,stage)));
