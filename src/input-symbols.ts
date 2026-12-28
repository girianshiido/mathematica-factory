import type {Task} from './inputs';
import type {Cell} from './game';

export type InputSymbols=readonly [string]|readonly [string,string];

/** Symbols describe the mathematical objects, not their transport identities.
 * Feed lane and the serialized X/Y resource keys are deliberately unchanged. */
export function inputSymbol(task:Task|undefined,lane:number):string{
  return task?.symbols?.[lane]??(task?.history||task?.routing?(lane===0?'u':'v'):(lane===0?'n':'m'));
}
export function inputSymbols(task:Task):string[]{
  return Array.from({length:task.pair?2:1},(_,i)=>inputSymbol(task,i));
}
export function stationSymbol(task:Task|undefined,station:Pick<Cell,'lane'|'res'>):string{
  return task?inputSymbol(task,station.lane??0):station.res==='X'?'n':station.res==='Y'?'m':station.res??'n';
}
export function objectSymbols(domain:number,paired:boolean,second?:string):InputSymbols{
  const [a,b]=domain===2?['z','w']:domain===3?['P','Q']:domain===4?['A','B']:domain===1?['q','r']:['n','m'];
  return paired?[a,second??b]:[a];
}
