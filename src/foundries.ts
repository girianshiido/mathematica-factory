import {calibrateIndustry} from './industrial-balance';
import {timedQuota} from './timing';
import type { Cell, Mission } from './game';
import { reference } from './contracts';
import { eq, str, type V } from './math';
import { foundryPars } from './foundry-pars';

// Each domain has three groups of related products, released cumulatively.
// Aliases refer to actual intermediate products; no machine or recipe is prescribed.
type Design={name:string;formulas:Record<string,string>;products:[string,string,string][];briefs:string[]};
const designs:Design[]=[
  {
    name:'Foundry',formulas:{
      U:'3 3 mul 3 mul 3 mul 3 mul 3 mul 2 2 mul 2 mul 2 mul 2 mul 2 mul add',
      V:'3 3 mul 3 mul 2 2 mul 2 mul 2 mul add',W:'U V add',Q:'U V quo',R:'U V mod',
      H:'W V mul',J:'V 1 add',K:'W 2 2 mul 2 mul 2 mul 2 mul 2 mul 2 mul 2 mul mul R add',
    },products:[
      ['Forged cores','U','Look for a sum of two prime powers.'],
      ['Alloy billets','W','The core stream plus a common small alloy charge.'],
      ['Reduction gears','Q','Euclidean quotient of the core by the alloy charge.'],
      ['Trim inventory','R','The remainder of the same Euclidean division.'],
      ['Heavy bearings','H','Scale the alloy billets by the alloy charge.'],
      ['Oversize bearings','W J mul','Reuse the billets and vary the multiplier.'],
      ['Precision rings','H U sub','The heavy bearing stream also supplies this order.'],
      ['Square clearance','U W V add mul','Use a difference of two squares.'],
      ['Packed tags','K','Use a binary shift and the remainder stream.'],
      ['Packed quotient','K V quo','Carry the tagged parts through a reduction line.'],
      ['Packed residue','K V mod','Recover the remainder from the tagged parts.'],
      ['Reinforced frames','W U R sub mul R add','Combine the heavy bearings with the old quotient and residue.'],
    ],briefs:[
      'Establish a core-and-alloy supply.',
      'Start the Euclidean reduction line and increase core production.',
      'Recover leftover material while increasing the alloy supply.',
      'Introduce a new bearing line without abandoning reduction.',
      'Scale up core output and diversify the bearing line.',
      'Use existing intermediates for two distinct finishing processes.',
      'Introduce binary packing and reuse the reduction line.',
      'Complete the packing network and reinforce the original bearings.',
    ],
  },{
    name:'Refinery',formulas:{
      U:'3 cube 2 add 3 sq 2 add div',V:'3 sq 2 sub 3 cube 1 sub div',
      S:'U V add',D:'U V sub',P:'U V mul',Q:'U V div',H:'P 2 mul S div',K:'D S div',
    },products:[
      ['Pressure ratio','U','Factor the numerator and denominator independently.'],
      ['Mixed pressure','S','Blend the first ratio with a second, smaller fraction.'],
      ['Differential pressure','D','Share both fractions between the sum and difference.'],
      ['Reciprocal mixture','S inv','Invert the blended pressure stream.'],
      ['Compound pressure','P','Multiply the two base ratios.'],
      ['Ratio transfer','Q','Divide the two base ratios.'],
      ['Harmonic regulator','H','The harmonic mean uses the product and sum already in production.'],
      ['Quadratic regulator','S sq D sq sub','Exploit the difference of squares of the sum and difference.'],
      ['Cross-ratio','K','Divide the pressure difference by the mixture.'],
      ['Cross-ratio return','K inv','The previous regulator can be inverted.'],
      ['Cubic compensation','K cube P mul','Use the cross-ratio together with the old product.'],
      ['Final calibration','H K add inv','Combine the harmonic regulator with the cross-ratio.'],
    ],briefs:[
      'Build two related pressure products.',
      'Split the input ratios to make a differential line.',
      'Introduce inversion and raise the blend rate.',
      'Use both pressure streams in a compound product.',
      'Expand the pressure transfer network.',
      'Add harmonic and quadratic regulators without duplicating all ratios.',
      'Build a shared cross-ratio and its inverse.',
      'Finish the precision calibration network.',
    ],
  },{
    name:'Signal works',formulas:{
      U:'3 i sub inv i add',V:'1 2 sq i mul add 2 i add div',
      S:'U V add',D:'U V sub',P:'U V mul',Q:'U V div',Z:'S S abs div',
    },products:[
      ['Optical amplitude','U','Form a single Gaussian quotient.'],
      ['Squared amplitude','U sq','Share the amplitude before squaring it.'],
      ['Mirrored amplitude','U conj','Conjugate the same optical stream.'],
      ['Reciprocal amplitude','U inv','Invert the amplitude.'],
      ['Interference sum','S','Mix the original amplitude with another Gaussian quotient.'],
      ['Interference difference','D','Share the two amplitudes between add and subtract.'],
      ['Modulated signal','P','Multiply the two amplitudes.'],
      ['Phase compensation','Q','Divide the two amplitudes.'],
      ['In-phase component','S sq re','Square the interference sum; extract its real component.'],
      ['Quadrature component','S sq im','The same square supplies the imaginary component.'],
      ['Signal intensity','S abs sq','The squared modulus is the signal intensity.'],
      ['Unit direction','Z','Normalize the shared interference sum by its exact modulus.'],
    ],briefs:[
      'Establish an amplitude and a transformed stream.',
      'Add conjugation and increase the original amplitude output.',
      'Supply reciprocals at the same time as the existing signals.',
      'Introduce a second amplitude and mix both signals.',
      'Use the same inputs to produce a differential signal.',
      'Build modulation and phase compensation on shared streams.',
      'Extract Cartesian components from the same nonlinear signal.',
      'Measure intensity and normalize the direction.',
    ],
  },{
    name:'Profile mill',formulas:{
      U:'X 2 sub sq X 3 add mul',V:'X 1 add X 2 sub mul',
      W:'U V mul',T:'W X 2 add comp',R:'W X 2 mul comp',
    },products:[
      ['Machined profile','U','Factor the cubic with a double root.'],
      ['Profile slope','U diff','Use a shared upstream polynomial.'],
      ['Profile curvature','U diff diff','Differentiate the slope once more.'],
      ['Translated profile','U X 1 add comp','Compose the original profile with a translation.'],
      ['Composite profile','W','Share the profile and a new quadratic factor.'],
      ['Composite slope','W diff','Derive the composite profile once.'],
      ['Offset tooling','T','Translate the composite profile.'],
      ['Scaled tooling','R','Compose with a scaling rather than a translation.'],
      ['Even profile','W W 1 2 sub X mul comp add 2 div','Separate the even part of the composite profile.'],
      ['Odd profile','W W 1 2 sub X mul comp sub 2 div','Share the reflected polynomial with the even-part line.'],
      ['Offset curvature','T diff diff','Derive an existing offset product twice.'],
      ['Final contour','T R sub diff','Differentiate the difference of two previous profiles.'],
    ],briefs:[
      'Build a profile and its first derivative.',
      'Extract curvature and raise the base profile rate.',
      'Add translation without duplicating all upstream operations.',
      'Introduce a new factor and a composite profile.',
      'Supply the composite slope while increasing the base output.',
      'Reuse the composite product for two different compositions.',
      'Separate the even and odd parts using a shared reflection.',
      'Complete the finishing network with higher-order derivatives.',
    ],
  },{
    name:'Matrix works',formulas:{
      U:'I 2 E12 mul add I 3 E21 mul add mul',V:'2 1 row 1 1 row mat',
      W:'U V mul',Z:'V U mul',P:'W E11 mul W inv mul',
    },products:[
      ['Transmission matrix','U','Compose an upper and a lower shear.'],
      ['Reverse transmission','U inv','Invert the original transmission.'],
      ['Transposed transmission','U trans','A common matrix feeds both branches.'],
      ['Squared transmission','U sq','Reuse the original matrix before squaring.'],
      ['Forward assembly','W','Multiply the transmission by a second matrix.'],
      ['Reverse assembly','Z','Use the same matrices in reversed order.'],
      ['Commutator','W Z sub','Subtract the forward and reverse products.'],
      ['Change of basis','W U inv mul','Conjugate the second matrix by the first.'],
      ['Assembly inverse','W inv','Invert the forward assembly.'],
      ['Gram matrix','W trans W mul','Share the forward assembly with a transpose-and-product branch.'],
      ['Oblique projection','P','Conjugate an elementary projection by the forward assembly.'],
      ['Complementary projection','I P sub','Reuse the projection and subtract it from the identity.'],
    ],briefs:[
      'Build an invertible transmission and its inverse.',
      'Add transposition and raise transmission output.',
      'Supply powers of the same transmission at a different rate.',
      'Introduce a second matrix and an ordered product.',
      'Supply the reverse product while scaling up the transmission.',
      'Use noncommutativity in two new assembly lines.',
      'Add matrix inversion and a Gram matrix.',
      'Build complementary projectors from one change of basis.',
    ],
  },
];
export const foundrySizes=[2,3,4,5,6,8,10,12] as const;
const raisesByWorld:[number,number][][][]=[
  [[],[[0,40]],[[1,40]],[[2,40]],[[0,60]],[[4,40],[6,40]],[[1,60],[5,40]],[[2,60],[8,40]]],
  [[],[[1,40]],[[0,40]],[[3,40]],[[1,60]],[[4,40]],[[2,40],[5,40]],[[0,60],[3,60],[6,40],[9,40]]],
  [[],[[1,40]],[[2,40]],[[0,40]],[[1,60]],[[4,40],[7,40]],[[0,60],[5,40]],[[2,60],[6,40],[9,40],[11,40]]],
  [[],[[1,40]],[[0,40]],[[2,40]],[[1,60]],[[4,40],[5,40]],[[3,40],[6,40]],[[4,60],[7,40],[8,40],[11,40]]],
  [[],[[1,40]],[[0,40]],[[2,40]],[[1,60]],[[4,40],[5,40]],[[0,60],[3,40]],[[4,60],[6,40],[8,40],[9,40]]],
];
function expand(recipe:string,formulas:Record<string,string>):string{
  return recipe.split(' ').map(t=>Object.hasOwn(formulas,t)?expand(formulas[t],formulas):t).join(' ');
}
export function foundryLegacyRecipe(name:string){
  const formula=name==='Square clearance'?'W W mul V V mul sub':name==='Reinforced frames'?'H Q mul R add':undefined;
  return formula?expand(formula,designs[0].formulas):undefined;
}
export function foundryIndex(d:number,stage:number){return d*32+24+stage;}
export const foundries:Mission[][]=designs.map((design,d)=>{
  const quotas:number[]=[];
  const products=design.products.map(([name,formula,lead]):Mission=>{
    const recipe=expand(formula,design.formulas),target=reference(recipe)[0];
    return {name,d,goal:str(target),test:(v:V)=>eq(v,target),target,recipe,lead,hint:lead,par:0,count:20};
  });
  return foundrySizes.map((n,stage)=>{
    const previous=quotas.length;
    while(quotas.length<n)quotas.push(20);
    for(const [lane,rate] of raisesByWorld[d][stage])quotas[lane]=rate;
    const par=foundryPars[foundryIndex(d,stage)]?.machines??1;
    return calibrateIndustry({name:design.name+' '+(stage+1),d,goal:n+' continuous depots',lanes:products.slice(0,n),count:20,par,
      processing:stage<3?1:2,industrial:{index:-1,quotas:quotas.map(timedQuota)},foundry:{stage,previous,brief:design.briefs[stage]},hint:design.briefs[stage],test:()=>false},d*8+stage);
  });
});
export function foundryFloor(m:Mission):Cell[]{
  return m.lanes!.map((_,lane)=>{
    const district=Math.floor(lane/4);
    return {id:'hub',dir:0,lane,x:5+(district%2)*18,y:Math.floor(district/2)*28+(lane%4)*6};
  });
}
