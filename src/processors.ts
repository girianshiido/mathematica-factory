// Configuration is deliberately restricted to existing primitive operations and
// raw resources, not arbitrary constants or user-entered expressions.
import type {Cell} from './game';
import {op,source,type V} from './math';
export const dualModes=[
  {name:'Quotient & remainder',ops:['quo','mod'],marks:['q','r'],domain:0},
  {name:'Sum & difference',ops:['add','sub'],marks:['+','−'],domain:0},
  {name:'Product & quotient',ops:['mul','div'],marks:['×','÷'],domain:1},
] as const;
export const constantModes=[
  {name:'Add',op:'add',mark:'+',domain:0},
  {name:'Subtract',op:'sub',mark:'−',domain:0},
  {name:'Multiply',op:'mul',mark:'×',domain:0},
  {name:'Quotient',op:'quo',mark:'q',domain:0},
  {name:'Remainder',op:'mod',mark:'%',domain:0},
  {name:'Divide',op:'div',mark:'÷',domain:1},
] as const;
export const isProcessor=(id:string)=>id==='dual'||id==='constant';
export const processorModes=(id:string)=>id==='dual'?dualModes:constantModes;
export const processorConstants=(d:number)=>['1','2','3',...(d>=2?['i']:[]),...(d>=3?['X']:[]),...(d>=4?['I','E11','E12','E21','E22']:[])];
export const constantDefault='1';
export function processorProblem(c:Pick<Cell,'id'|'mode'|'res'>,d:number):string|undefined{
  if(!isProcessor(c.id))return;
  const mode=c.mode??0,m=processorModes(c.id)[mode];
  if(!Number.isInteger(mode)||!m||m.domain>d)return 'Processor operation is locked in this domain.';
  if(c.id==='constant'){
    const r=c.res??constantDefault;
    if(!processorConstants(d).includes(r))return 'Constant must be a raw resource available in this domain.';
    if((mode===3||mode===4)&&!['1','2','3'].includes(r))return 'Euclidean operations require an integer constant.';
  }
}
export function constantFormula(c:Pick<Cell,'mode'|'res'|'flip'>){
  const m=constantModes[c.mode??0]??constantModes[0],k=c.res??constantDefault;
  const [a,b]=c.flip?[k,'x']:['x',k];
  return m.op==='quo'?'quo('+a+', '+b+')':m.op==='mod'?a+' mod '+b:a+' '+m.mark+' '+b;
}
export function calculateConstant(c:Cell,v:V):V{
  const k=source(c.res??constantDefault);
  return op(constantModes[c.mode??0].op,c.flip?k:v,c.flip?v:k);
}
export function calculateDual(c:Cell,a:V,b:V):[V,V]{
  const m=dualModes[c.mode??0];return [op(m.ops[0],a,b),op(m.ops[1],a,b)];
}
