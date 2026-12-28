import type {Task} from './inputs';
import type {Cell,Mission} from './game';
import {PROBES,probeError,query} from './laboratory';
import {Certification,type Suite} from './certification';

export type Observation={id:string;input:number[];output:number[];example:boolean};

// Only public examples and previously purchased-free probes belong here.
// Never enumerate the domain or inspect the hidden batch or its certificate.
export function mysteryJournal(task:Task,probes:readonly number[][]=[]):Observation[]{
  if(!task.box)return [];
  const observed:Observation[]=task.box.map((v,i)=>({id:'Example '+(i+1),input:[...v],output:query(task,v),example:true}));
  const accepted:number[][]=[];
  probes.slice(0,PROBES).forEach((v,i)=>{
    if(!Array.isArray(v)||probeError(task,accepted,v))return;
    accepted.push(v);
    observed.push({id:'Probe '+(i+1),input:[...v],output:query(task,v),example:false});
  });
  return observed;
}

export function compareObservations(a:Observation,b:Observation){
  const n=Math.min(a.input.length,b.input.length);
  let prefix=0;
  while(prefix<n&&a.input[prefix]===b.input[prefix])prefix++;
  const firstInput=prefix<n?prefix+1:undefined;
  const firstOutput=a.output.slice(0,b.output.length).findIndex((v,i)=>v!==b.output[i])+1||undefined;
  return {prefix,firstInput,firstOutput,ends:a.input.length!==b.input.length,
    rows:Array.from({length:Math.max(a.input.length,b.input.length)},(_,i)=>({
      position:i+1,aInput:a.input[i],bInput:b.input[i],aOutput:a.output[i],bOutput:b.output[i],
    }))};
}

export function comparisonPair(journal:readonly Observation[]):[number,number]{
  const b=journal.length-1;
  let a=0,best=-1;
  for(let i=0;i<b;i++){
    const p=compareObservations(journal[i],journal[b]).prefix;
    if(p>=best){a=i;best=p;}
  }
  return [a,Math.max(0,b)];
}

// A separate headless copy, exercising only facts already in the journal.
// No access to the active simulation or score, no hidden tests, and no new
// probes. Each observation is an independent experiment with fresh memory.
export function observedTest(cells:Cell[],mission:Mission,cadence:number,probes:readonly number[][]=[]){
  const task=mission.task;
  if(!task?.box)throw Error('Choose a black box.');
  const observations=mysteryJournal(task,probes);
  const scenarios:Suite['scenarios']=observations.map(o=>task.history?o.input.map(x=>[x,0]):[[o.input[0],o.input[1]??0]]);
  const suite:Suite={scenarios,description:'Observed experiments only',total:scenarios.reduce((n,r)=>n+r.length,0)};
  return {observations,test:new Certification(cells,mission,cadence,1,suite)};
}
