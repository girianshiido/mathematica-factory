// Configuration is deliberately restricted to existing primitive operations and
// raw resources, not arbitrary constants or user-entered expressions.
import type {Cell} from './game';
import {op,source,type V} from './math';
export const dualModes=[
  {name:'Quotient & remainder',ops:['quo','mod'],marks:['q','r'],domain:0,arity:2},
  {name:'Sum & difference',ops:['add','sub'],marks:['+','−'],domain:0,arity:2},
  {name:'Product & quotient',ops:['mul','div'],marks:['×','÷'],domain:1,arity:2},
  {name:'Square & cube',ops:['sq','cube'],marks:['²','³'],domain:1,arity:1},
  {name:'Square & inverse',ops:['sq','inv'],marks:['²','1/a'],domain:1,arity:1},
  {name:'Real & imaginary',ops:['re','im'],marks:['Re','Im'],domain:2,arity:1},
  {name:'Conjugate & modulus',ops:['conj','abs'],marks:['z̄','|z|'],domain:2,arity:1},
  {name:'Transpose & inverse',ops:['trans','inv'],marks:['T','−1'],domain:4,arity:1},
  {name:'Trace & determinant',ops:['tr','det'],marks:['tr','det'],domain:4,arity:1},
  {name:'Derivative & integral',ops:['diff','integrate'],marks:['D','∫'],domain:6,arity:1},
] as const;
export const constantModes=[
  {name:'Add',op:'add',mark:'+',domain:0},
  {name:'Subtract',op:'sub',mark:'−',domain:0},
  {name:'Multiply',op:'mul',mark:'×',domain:0},
  {name:'Quotient',op:'quo',mark:'q',domain:0},
  {name:'Remainder',op:'mod',mark:'%',domain:0},
  {name:'Divide',op:'div',mark:'÷',domain:1},
] as const;
// The pipeline is deliberately limited to expensive, stateless mathematical operations.
export const pipelineModes=[
  {name:'Multiply',op:'mul',mark:'×',domain:0,arity:2},
  {name:'Euclidean quotient',op:'quo',mark:'q',domain:0,arity:2},
  {name:'Remainder',op:'mod',mark:'%',domain:0,arity:2},
  {name:'Divide',op:'div',mark:'÷',domain:1,arity:2},
  {name:'Square',op:'sq',mark:'²',domain:1,arity:1},
  {name:'Cube',op:'cube',mark:'³',domain:1,arity:1},
  {name:'Inverse',op:'inv',mark:'1/a',domain:1,arity:1},
  {name:'Modulus',op:'abs',mark:'|z|',domain:2,arity:1},
  {name:'Argument',op:'arg',mark:'arg',domain:2,arity:1},
  {name:'Derivative',op:'diff',mark:'D',domain:3,arity:1},
  {name:'Compose',op:'comp',mark:'∘',domain:3,arity:2},
  {name:'Determinant',op:'det',mark:'det',domain:4,arity:1},
  {name:'Exponential',op:'exp',mark:'exp',domain:6,arity:1},
  {name:'Integral',op:'integrate',mark:'∫',domain:6,arity:1},
] as const;
export const pipelineArity=(c:Pick<Cell,'mode'>)=>pipelineModes[c.mode??0]?.arity??2;
export const dualArity=(c:Pick<Cell,'mode'>)=>dualModes[c.mode??0]?.arity??2;
export const isProcessor=(id:string)=>id==='dual'||id==='constant'||id==='pipeline';
export const processorModes=(id:string)=>id==='dual'?dualModes:id==='pipeline'?pipelineModes:constantModes;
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
export function calculateDual(c:Cell,a:V,b?:V):[V,V]{
  const m=dualModes[c.mode??0];return [op(m.ops[0],a,b),op(m.ops[1],a,b)];
}

export const calculatePipeline=(c:Cell,a:V,b?:V)=>op(pipelineModes[c.mode??0].op,a,b);


// The same mode definitions drive execution and restrictions. Unknown
// configurations are not evidence of mastery.
export function primitiveOperations(c:Cell):readonly string[]|undefined{
  if(c.id==='dual')return dualModes[c.mode??0]?.ops;
  if(c.id==='constant'){const m=constantModes[c.mode??0];return m?[m.op]:undefined;}
  if(c.id==='pipeline'){const m=pipelineModes[c.mode??0];return m?[m.op]:undefined;}
  if(c.id==='program')return c.program??['sq'];
  if(c.id==='sum')return ['sum',c.mode?'mul':'add'];
  return [c.id];
}
