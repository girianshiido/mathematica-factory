import type {Cell} from './game';
import {costOf} from './plans';
import {activeOrderKey} from './campaign5';

type MasteryRule='additive'|'limited-sources'|'no-modulus'|'no-multiply'|'no-inverse-or-assembly'|'only-ones'|'no-splitters';
export type MasteryChallenge={index:number;name:string;title:string;description:string;rule:MasteryRule;budget?:number};
// Deliberately sparse. Each is a different mathematical production constraint,
// not a checklist that could be mechanically applied to every order.
export const masteryChallenges:MasteryChallenge[]=[
  {index:4,name:'Power junction',title:'Addition chains',description:'Deliver the original target using only addition and subtraction, sources and routing. No multiplication, other arithmetic or memory machines.',rule:'additive',budget:22},
  {index:15,name:'Integer reconstruction',title:'From unity',description:'Complete the original order using only 1 as a raw resource. Constant Processors may embed only 1; Registers and Counters are not allowed.',rule:'only-ones',budget:16},
  {index:42,name:'Egyptian exchange',title:'Single supply',description:'Deliver all three targets with at most one Source of each raw resource. No Constant Processor or Register; share the supply rather than duplicating it.',rule:'limited-sources',budget:26},
  {index:75,name:'Orthogonal signal pair',title:'Geometric construction',description:'Deliver both signals without Modulus, either as a standalone machine or inside a Program.',rule:'no-modulus',budget:29},
  {index:100,name:'Hermite construction',title:'Quartic without Multiply',description:'Construct the quartic without Multiply or an equivalent product processor. Square and Cube are permitted.',rule:'no-multiply',budget:11},
  {index:246,name:'Bit census',title:'No copies',description:'Complete independent validation without any Splitter. Other routing machines are allowed.',rule:'no-splitters',budget:25},
  {index:133,name:'Conjugated nilpotent',title:'Elementary construction',description:'Construct the nilpotent matrix without Inverse, Divide, Row or Assemble, including equivalent operations inside other processors.',rule:'no-inverse-or-assembly',budget:15},
];
const transport=['belt','cross','split','tunnelIn','tunnelOut','merger','distributor','priorityMerger','overflow','hub','src'];
const programs=(c:Cell)=>c.id==='program'?c.program??['sq']:[];
const multiply=(c:Cell)=>c.id==='mul'||c.id==='sum'&&c.mode===1||c.id==='constant'&&c.mode===2||c.id==='dual'&&c.mode===2||programs(c).includes('mul');
const inverseOrAssembly=(c:Cell)=>['inv','div','row','mat'].includes(c.id)||c.id==='constant'&&c.mode===5||c.id==='dual'&&c.mode===2||
  programs(c).some(k=>['inv','div','row','mat'].includes(k));
export const masteryChallenge=(key:string,name:string)=>masteryChallenges.find(c=>activeOrderKey(c.index)===key&&c.name===name);
export function masterySatisfied(ch:MasteryChallenge,cells:Cell[]){
  if(ch.budget!==undefined&&costOf(cells)>ch.budget)return false;
  switch(ch.rule){
    case 'additive':return cells.every(c=>[...transport,'add','sub'].includes(c.id)||c.id==='constant'&&(c.mode??0)<=1||c.id==='dual'&&c.mode===1);
    case 'only-ones':return cells.every(c=>c.id!=='src'||c.res==='1')&&!cells.some(c=>c.id==='register'||c.id==='counter'||c.id==='constant'&&(c.res??'1')!=='1');
    case 'no-splitters':return !cells.some(c=>c.id==='split');
    case 'limited-sources':{
      const sources=cells.filter(c=>c.id==='src').map(c=>c.res);
      return new Set(sources).size===sources.length&&!cells.some(c=>c.id==='constant'||c.id==='register');
    }
    case 'no-modulus':return !cells.some(c=>c.id==='abs'||programs(c).includes('abs'));
    case 'no-multiply':return !cells.some(multiply);
    case 'no-inverse-or-assembly':return !cells.some(inverseOrAssembly);
  }
}
