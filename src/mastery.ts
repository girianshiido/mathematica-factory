import type {Cell} from './game';
import {primitiveOperations} from './processors';
import {costOf} from './plans';
import {activeOrderKey} from './campaign5';

type MasteryRule='additive'|'limited-sources'|'no-modulus'|'no-multiply'|'no-inverse-or-assembly'|'only-ones'|'no-splitters'|'explicit-clock'|'no-calculus';
export type MasteryChallenge={index:number;name:string;title:string;description:string;rule:MasteryRule;budget?:number};
// Deliberately sparse. Each is a different mathematical production constraint,
// not a checklist that could be mechanically applied to every order.
export const masteryChallenges:MasteryChallenge[]=[
  {index:4,name:'Power junction',title:'Addition chains',description:'Deliver the original target using only addition and subtraction, sources and routing. No multiplication, other arithmetic or memory machines.',rule:'additive',budget:22},
  {index:15,name:'Integer reconstruction',title:'From unity',description:'Complete the original order using only 1 as a raw resource. Constant Processors may embed only 1; Registers and Counters are not allowed.',rule:'only-ones',budget:16},
  {index:42,name:'Egyptian exchange',title:'Single supply',description:'Deliver all three targets with at most one Source of each raw resource. No Constant Processor or Register; share the supply rather than duplicating it.',rule:'limited-sources',budget:26},
  {index:75,name:'Orthogonal signal pair',title:'Geometric construction',description:'Deliver both signals without Modulus, including equivalent operations inside other processors.',rule:'no-modulus',budget:29},
  {index:100,name:'Hermite construction',title:'Quartic without Multiply',description:'Construct the quartic without Multiply or an equivalent product processor. Square and Cube are permitted.',rule:'no-multiply',budget:11},
  {index:133,name:'Conjugated nilpotent',title:'Elementary construction',description:'Construct the nilpotent matrix without Inverse, Divide, Row or Assemble, including equivalent operations inside other processors.',rule:'no-inverse-or-assembly',budget:15},
  {index:175,name:'Telescoping fractions',title:'Closed-form totals',description:'Deliver both original sequences without accumulating any terms. No Accumulator, Recurrence, Register, Lag or Difference. Counter is allowed.',rule:'explicit-clock',budget:10},
  {index:180,name:'Noncommuting clock',title:'Explicit matrix powers',description:'Deliver all three original sequences without accumulating any terms. No Accumulator, Recurrence, Register, Lag or Difference. Counter is allowed.',rule:'explicit-clock',budget:15},
  {index:196,name:'Product rule',title:'Algebraic derivatives',description:'Deliver both original derivatives without Derivative or Integral, including operations inside other processors.',rule:'no-calculus',budget:14},
  {index:246,name:'Bit census',title:'No copies',description:'Complete independent validation without any Splitter. Other routing machines are allowed.',rule:'no-splitters',budget:25},
];
const transport=['belt','cross','split','tunnelIn','tunnelOut','merger','distributor','priorityMerger','overflow','hub','src'];
export const masteryChallenge=(key:string,name:string)=>masteryChallenges.find(c=>activeOrderKey(c.index)===key&&c.name===name);
export function masterySatisfied(ch:MasteryChallenge,cells:Cell[]){
  if(ch.budget!==undefined&&costOf(cells)>ch.budget)return false;
  const ops=cells.map(primitiveOperations);
  if(ops.some(o=>!o?.length))return false;
  const uses=(...ids:string[])=>ops.some(o=>o!.some(k=>ids.includes(k)));
  switch(ch.rule){
    case 'additive':return ops.every(o=>o!.every(k=>[...transport,'add','sub'].includes(k)));
    case 'only-ones':return cells.every(c=>c.id!=='src'||c.res==='1')&&!cells.some(c=>c.id==='register'||c.id==='counter'||c.id==='constant'&&(c.res??'1')!=='1');
    case 'no-splitters':return !cells.some(c=>c.id==='split');
    case 'limited-sources':{
      const sources=cells.filter(c=>c.id==='src').map(c=>c.res);
      return new Set(sources).size===sources.length&&!cells.some(c=>c.id==='constant'||c.id==='register');
    }
    case 'explicit-clock':return !uses('sum','rec','register','lag','delta');
    case 'no-calculus':return !uses('diff','integrate');
    case 'no-modulus':return !uses('abs');
    case 'no-multiply':return !uses('mul');
    case 'no-inverse-or-assembly':return !uses('inv','div','row','mat');
  }
}
