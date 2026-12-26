import type {Mission} from './game';
import {reference} from './contracts';
import {eq,op,str} from './math';
import {foundationPars} from './foundation-pars';

const sequence='1 sum', sign='1 2 sub prod', square=sequence+' sq', geometric='2 prod', harmonic=sequence+' inv';
const growth='X exp', pulse='2 X mul exp X mul', second=pulse+' diff diff';
const secondValue=reference(second)[0];
type Line=[name:string,recipe:string,lead:string];
function lines(i:number,name:string,...products:Line[]):Mission{
  const d=Math.floor(i/32),count=d===5?12:8,par=foundationPars[i]??1;
  const lanes=products.map(([name,recipe,lead]):Mission=>{
    const stream=d===5?reference(recipe,count+2).slice(0,count):undefined;
    const target=stream?undefined:reference(recipe)[0];
    return {name,d,recipe,lead,hint:lead,par,count,stream,target,
      goal:stream?stream.slice(0,4).map(str).join(', ')+' …':str(target!),
      test:a=>eq(a,stream?.[0]??target!)};
  });
  return {...lanes[0],name,goal:lanes.length+' simultaneous shipments',lanes,target:undefined,stream:undefined,recipe:undefined};
}

// Discovery orders for individual operations remain short. These replacements
// require related outputs, not artificially large coefficients.
export const foundationCampaign=new Map<number,Mission>([
  [161,lines(161,'Binary clock',
    ['Pair index',sequence+' 2 quo','Divide the counting stream by two using the Euclidean quotient.'],
    ['Parity',sequence+' 2 mod','Use the same counting stream for the remainder.'])],
  [162,lines(162,'Signed clock',
    ['Alternating sign',sign,'Build a product accumulator with ratio −1.'],
    ['Signed index',sequence+' '+sign+' mul','Multiply the nth sign by the nth positive integer.'])],
  [164,lines(164,'Quadratic clock',
    ['Square terms',square,'Square the counting stream.'],
    ['Square increments',square+' delta','Share the square sequence before taking differences. The first difference is 4−1.'])],
  [165,lines(165,'Geometric totals',
    ['Doubling',geometric,'A product accumulator multiplies by two.'],
    ['Running total',geometric+' sum','Accumulate the very same geometric sequence.'])],
  [167,lines(167,'Harmonic dispatch',
    ['Reciprocal terms',harmonic,'Invert successive positive integers.'],
    ['Harmonic totals',harmonic+' sum','Add consecutive reciprocals, rather than inverting their sum.'])],
  [193,lines(193,'Growth rates',
    ['Double rate',growth+' sq','A power of exp(X) changes its exponential rate.'],
    ['Triple rate',growth+' cube','Share exp(X) before taking another power.'])],
  [196,lines(196,'Product rule',
    ['First derivative',pulse+' diff','Differentiate the product X exp(2X).'],
    ['Second derivative',second,'Branch after the first derivative, then differentiate again.'])],
  [198,{
    name:'Back to zero',d:6,count:8,par:foundationPars[198]??1,paired:true,
    goal:'A = (X exp(2X))″; B = A(0)',
    recipe:second,otherRecipe:second+' origin',
    hint:'Construct the second derivative as a function, and evaluate that same function at zero.',
    lead:'Construct the second derivative as a function, and evaluate that same function at zero.',
    test:(a,b)=>a.k==='f'&&eq(a,secondValue)&&eq(b,op('origin',a))
  }],
]);
export const foundationKey=(i:number)=>'v623-order-'+i;
