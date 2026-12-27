import type {Mission} from './game';
import {reference} from './contracts';
import {eq,str} from './math';
import {pilot6214Pars} from './pilot6214-pars';

// Five independent industrial architectures rather than smaller copies of the
// corresponding large foundries. Aliases refer to common mathematical stock.
type Product=[name:string,recipe:string,lead:string];
type Plant={name:string;formulas:Record<string,string>;products:Product[];briefs:string[]};
const plants:Plant[]=[
 {name:'Modular exchange',formulas:{
  P:'2 2 mul 2 mul 1 add 2 mul 1 sub', // 17
  Q:'3 3 mul 2 mul 2 3 add add', // 23
  M:'P Q mul',A:'3 Q mul',B:'M 1 add A sub',
  L:'A 3 3 mul 2 add mul',R:'B 3 3 mul 2 2 mul add mul',S:'L R add',
 },products:[
  ['Combined modulus','M','Multiply the two coprime moduli 17 and 23.'],
  ['First CRT projector','A','A is 1 modulo 17 and 0 modulo 23. A small multiple of 23 works.'],
  ['Complementary CRT projector','B','The two projectors sum to one modulo the combined modulus.'],
  ['Weighted first residue','L','Multiply the first projector by 11.'],
  ['Weighted second residue','R','Multiply the complementary projector by 13.'],
  ['Unreduced reconstruction','S','Add the two weighted channels.'],
  ['Canonical reconstruction','S M mod','Reduce the common reconstruction modulo 391.'],
  ['Reconstruction carry','S M quo','The same reduction also has an integer quotient.'],
 ],briefs:[
  'Commission the combined modulus and the first CRT projector.',
  'Export the complementary projector using the same modular stock.',
  'Double the modulus and projector capacity before weighting the channels.',
  'Connect the first weighted customer to the projector network.',
  'Start the second weighted channel and increase complementary supply.',
  'Rebalance projector and weighted output before reconstruction.',
  'Combine and reduce the two residue channels while retaining upstream customers.',
  'Export the Euclidean carry and expand the established reconstruction network.',
 ]},
 {name:'Continued-fraction cascade',formulas:{
  U:'2 3 add 3 sq 2 sub div',V:'2 U add inv',W:'3 V add inv',T:'1 W add inv',
  A:'V W mul',B:'W T mul',C:'U A mul T mul',
 },products:[
  ['Initial fraction','U','Begin with the reduced rational 5/7.'],
  ['First reciprocal stage','V','Apply x ↦ 1/(2+x) to the initial fraction.'],
  ['Second reciprocal stage','W','Apply x ↦ 1/(3+x) to the previous stage.'],
  ['Third reciprocal stage','T','Apply x ↦ 1/(1+x) to the second reciprocal.'],
  ['First telescoping product','A','Adjacent convergents cancel their shared numerator and denominator.'],
  ['Second telescoping product','B','Reuse the two final reciprocal stages.'],
  ['Cascade transfer','C','Multiply all four successive fractions; the middle terms cancel.'],
  ['Cascade differential','T W sub','Use the last two stages in a signed finishing operation.'],
 ],briefs:[
  'Establish a reciprocal cascade, with customers both before and after the first stage.',
  'Extend the cascade and increase upstream supply.',
  'Add the third reciprocal stage; keep every earlier fraction available.',
  'Increase all three downstream stages without adding customers.',
  'Tap consecutive stages for a telescoping product.',
  'Start the second telescoping branch, preserving the cascade.',
  'Increase capacity at the raw fraction and both product branches.',
  'Export the full telescoping transfer and the terminal difference.',
 ]},
 {name:'Rotation exchange',formulas:{
  U:'2 i add 2 i sub div',V:'3 2 i mul add 3 2 i mul sub div',W:'U V mul',S:'W sq',
  T:'W W inv add',R:'W W inv sub i div',
 },products:[
  ['First unit rotation','U','A Gaussian integer divided by its conjugate has unit modulus.'],
  ['Second unit rotation','V','Use a different Gaussian conjugate quotient.'],
  ['Combined rotation','W','The product combines both rotation angles.'],
  ['Double rotation','S','Square the combined unit rotation.'],
  ['Cosine channel','T','For a unit complex number, its inverse equals its conjugate. Sum them.'],
  ['Sine channel','R','Divide the difference between the rotation and its inverse by i.'],
  ['Double-angle cosine','T sq R sq sub','The double-angle identity links both Cartesian channels.'],
  ['Double-angle sine','T R mul','Multiply the two channels to recover the scaled double-angle sine.'],
 ],briefs:[
  'Commission two independent unit rotations.',
  'Double both rotor rates; neither customer may lose supply.',
  'Combine the two rotations without abandoning either original unit stream.',
  'Add a double-angle branch and increase combined rotation capacity.',
  'Increase input and nonlinear output capacity before the Cartesian split.',
  'Extract complementary Cartesian channels from the same unit rotation.',
  'Build the second-order cosine channel and scale the double rotation.',
  'Complete the second-order sine channel and increase both Cartesian rates.',
 ]},
 {name:'Interpolation works',formulas:{
  F:'X sq',L:'F X sub 2 div',M:'1 F sub',N:'F X add 2 div',
  A:'2 L mul 3 M mul add',B:'A 2 3 add N mul add',
  C:'L 2 N mul sub',D:'3 L mul 2 M mul sub N add',
 },products:[
  ['Left interpolation basis','L','Use the factors vanishing at 0 and 1, normalized at −1. All three basis polynomials share X².'],
  ['Middle interpolation basis','M','Subtract the common square from 1, normalized at 0.'],
  ['Right interpolation basis','N','Add X to the common square, then normalize at 1.'],
  ['Partial interpolant','A','Weight the first two basis polynomials by 2 and 3.'],
  ['Complete interpolant','B','Add five times the third basis polynomial.'],
  ['Basis contrast','C','Subtract twice the right basis from the left basis.'],
  ['Second interpolant','D','Reuse all three basis streams with weights 3, −2 and 1.'],
  ['Coupled interpolants','B D mul','Multiply the two complete interpolants.'],
 ],briefs:[
  'Commission two normalized interpolation basis polynomials.',
  'Complete the basis at nodes −1, 0 and 1 and increase middle-basis supply.',
  'Scale both endpoint basis streams without adding customers.',
  'Build a partial interpolant by weighting two existing basis streams.',
  'Complete the first interpolant and increase partial output.',
  'Extract the endpoint contrast while keeping the square bus in service.',
  'Scale the complete interpolant and contrast before the second assembly.',
  'Supply a second weighted interpolant and the product of both complete interpolants.',
 ]},
 {name:'Matrix-unit assembly',formulas:{
  U:'I E12 add I E21 add mul',V:'U inv',A:'U E12 mul V mul',B:'U E21 mul V mul',
  P:'A B mul',Q:'B A mul',S:'2 P mul 3 Q mul add',T:'3 A mul 2 B mul add',
 },products:[
  ['Upper matrix unit','A','Conjugate E₁₂ by the same invertible change of basis used for the lower unit.'],
  ['Lower matrix unit','B','Conjugate E₂₁ by that common basis. Both units square to zero.'],
  ['First diagonal unit','P','Multiply the upper and lower units in this order.'],
  ['Second diagonal unit','Q','Reverse the multiplication order to obtain the complementary unit.'],
  ['Spectral assembly','S','Combine the two diagonal units with weights 2 and 3.'],
  ['Off-diagonal assembly','T','Combine the nilpotent units with weights 3 and 2.'],
  ['Basis-scaled assembly','S T mul','Multiply the two assembled matrices in this order.'],
  ['Shifted inverse assembly','S inv T add','Invert the spectral assembly and add the off-diagonal assembly.'],
 ],briefs:[
  'Build two nilpotent matrix units in a common nonstandard basis.',
  'Recover the first diagonal unit while increasing upper-unit supply.',
  'Complete the matrix-unit system and raise lower-unit output.',
  'Build a weighted spectral assembly from both diagonal units.',
  'Increase capacity at the upper and diagonal finishing streams before adding new customers.',
  'Construct a weighted off-diagonal assembly while raising the first diagonal quota.',
  'Add the ordered product and expand lower-unit capacity.',
  'Finish the shifted inverse assembly while increasing the two previous finishing rates.',
 ]},
];
export const pilot6214Key=(i:number)=>'v6214-order-'+i;
export const pilot6214=new Map<number,Mission>();
function expand(r:string,f:Record<string,string>):string{return r.split(' ').map(t=>Object.hasOwn(f,t)?expand(f[t],f):t).join(' ');}
export function createPilot6214(previous:Mission[][]){
 for(const [d,world] of previous.entries()){
  const p=plants[d];
  const products=p.products.map(([name,formula,lead]):Mission=>{
    const recipe=expand(formula,p.formulas),target=reference(recipe)[0];
    return {name,d,recipe,lead,hint:lead,target,goal:str(target),test:v=>eq(v,target),par:0,count:20};
  });
  let priorQuotas:number[]=[];
  for(const [stage,old] of world.entries()){
    const i=d*32+16+stage,brief=p.briefs[stage],q=old.industrial!.quotas.map((n,j)=>d===3?Math.min(n,40):d===1&&stage===3&&j===3?40:n),n=q.length;
    const reserve=pilot6214Pars[i]?.reserve;
    pilot6214.set(i,{...old,name:p.name+' '+(stage+1),lanes:products.slice(0,n),par:pilot6214Pars[i]?.machines??old.par,
      industrial:{index:-1,quotas:q,...(reserve?{reserve}:{})},
      foundry:{...old.foundry!,brief,raised:q.flatMap((n,j)=>j<priorQuotas.length&&n>priorQuotas[j]?[j]:[]),edition:6214},hint:brief,lead:brief});
    priorQuotas=q;
  }
 }
}
