import assert from 'node:assert/strict';
import {lab6210Tasks} from './src/lab6210';
import {lab6210Orders,lab6210Key,labSlotIndex,levels,Factory,type Cell} from './src/game';
import {terminals,Batch,type Task} from './src/inputs';
import {Certification,validationSuite} from './src/certification';
import {wire,merge,node,raw,usage,type Wire,type Link} from './wiring';
import {compact,compactGraph} from './compact';
import {costOf} from './src/plans';
import {campaignScores,currentScores} from './src/scoring';
import {activeMission,activeOrderKey} from './src/campaign5';
import {orderKey} from './src/contracts';
import {technologyAllowed} from './src/research';
import {buy} from './src/hints';
import {makeBackup,parseBackup} from './src/backups';
import {labIds} from './src/laboratory';
import {num} from './src/math';
const x=node('X'),y=node('Y'),a=node('a'),b=node('b'),c=node('c'),d=node('d');
const add=(a:Wire,b:Wire)=>node('add',a,b),sub=(a:Wire,b:Wire)=>node('sub',a,b),mul=(a:Wire,b:Wire)=>node('mul',a,b),quo=(a:Wire,b:Wire)=>node('quo',a,b),mod=(a:Wire,b:Wire)=>node('mod',a,b),eq=(a:Wire,b:Wire)=>node('test',a,b);
const cmp=(mode:number,a:Wire,b:Wire):Wire=>({...node('compare',a,b),mode});
const choose=(g:Wire,yes:Wire,no:Wire)=>node('selector',yes,no,g);
const k=(n:number):Wire=>n<0?sub(k(0),k(-n)):n===0?sub(raw('1'),raw('1')):n<=3?raw(String(n)):n%3===0?mul(k(3),k(n/3)):n%2===0?mul(k(2),k(n/2)):add(k(n-1),k(1));
function expressions(slot:number,alternate=false):Wire[]{
 switch(slot){
 case 109:{
  const g=cmp(3,a,b),L=choose(g,a,b),H=choose(g,b,a);
  const gl=cmp(3,L,c),gh=cmp(5,H,c),low=choose(gl,L,c),high=choose(gh,H,c);
  return [alternate?choose(gl,choose(gh,c,H),L):sub(add(add(a,b),c),add(low,high)),sub(high,low)];
 }
 case 111:{
  const op=a,p=b,q=c,check=d;
  const valid=eq(mod(add(add(op,p),q),k(4)),check);
  const lo=mod(op,k(2)),hi=quo(op,k(2));
  const result=choose(hi,choose(lo,quo(p,add(q,k(1))),mul(p,q)),choose(lo,sub(p,q),add(p,q)));
  return [choose(valid,result,k(-9)),valid];
 }
 case 112:return [node('sum',mul(a,b)),node('sum',mul(a,node('lag',b)))];
 case 114:{
  if(alternate){
   const p=mul(mod(node('sq',x),k(5)),mod(node('cube',x),k(7)));
   return [x,eq(p,k(0)),cmp(2,mod({...node('filter',p),mode:0},k(8)),k(2))];
  }
  const chi=(p:number,power:string)=>{const r=mod(node(power,x),k(p));return sub(r,mul(k(p),cmp(4,r,k(1))));};
  const character=mul(chi(5,'sq'),chi(7,'cube'));
  return [x,eq(character,k(0)),cmp(4,{...node('filter',character),mode:0},k(0))];
 }
 case 116:{
  const z=k(0),one=k(1),two=k(2),four=k(4),eight=k(8);
  const g=add(add(one,eq(mod(x,two),z)),add(mul(two,eq(mod(x,four),z)),mul(four,eq(x,z))));
  const root=mod(mul(quo(x,g),quo(y,g)),quo(eight,g)),valid=eq(mod(y,g),z);
  return [sub(mul(valid,add(root,one)),one),mul(valid,g)];
 }
 case 117:{
  const three=k(3),five=k(5),u=mod(mul(mod(x,three),mod(y,three)),three),v=mod(mul(quo(x,three),quo(y,three)),five);
  return [add(u,mul(three,v)),alternate?add(u,mul(three,mod(mul(k(2),sub(v,u)),five))):mod(add(mul(k(10),u),mul(k(6),v)),k(15))];
 }
 case 119:{
  const f=k(15),a=quo(sub(x,k(8)),f),b=quo(sub(y,k(7)),f),count=sub(b,a);
  return [count,quo(mul(count,add(k(14),mul(f,add(add(a,b),k(1))))),k(2))];
 }
 default:throw Error('Missing expressions '+slot);
 }
}
type Port={source:Cell;side:number};
function explicit(task:Task,expr:Wire[],sort=false){
 return compactGraph(()=>{
  const cells=terminals(task),edges:Link[]=[],feeds=cells.filter(c=>c.id==='feed'),hubs=cells.filter(c=>c.id==='hub');
  const port=(source:Cell,side=0):Port=>({source,side});
  const link=(p:Port,dest:Cell,inlet=2)=>edges.push({...p,dest,top:inlet===3,inlet});
  const machine=(id:string,args:Port[],res?:string,mode?:number)=>{
   const m:Cell={id,x:0,y:0,dir:0,...(res?{res}:{}),...(mode!==undefined?{mode}:{})};cells.push(m);
   args.forEach((v,j)=>link(v,m,args.length===1?2:[3,2,1][j]));return port(m);
  };
  const dis=(p:Port,n=2)=>{const m=machine('distributor',[p]);return [m,port(m.source,2),port(m.source,1)].slice(0,n);};
  const fork=(p:Port,n:number):Port[]=>{
   if(n===1)return [p];if(n===0)return [];
   const m=machine('split',[p]),branches=[m,port(m.source,2),port(m.source,1)];
   return n<=3?branches.slice(0,n):[...fork(branches[0],Math.ceil(n/3)),...fork(branches[1],Math.ceil((n-1)/3)),...fork(branches[2],Math.floor(n/3))];
  };
  const inputs=new Map<string,Port>();
  if(task.routing){
   let channels:Port[];
   if(task.routing.period===4){const [ac,bd]=dis(port(feeds[0])),[a,c]=dis(ac),[b,d]=dis(bd);channels=[a,b,c,d];}
   else channels=dis(port(feeds[0]),task.routing.period);
   channels.forEach((p,i)=>inputs.set('abcd'[i],p));
  }else feeds.forEach((p,i)=>inputs.set('XY'[i],port(p)));
  const uses=usage(expr),used=new Map<Wire,Port[]>();
  function fetch(w:Wire):Port{
   if(!used.has(w)){
    const input=inputs.get(w.id),p=input??machine(w.id,w.args.map(fetch),w.res,w.mode);
    used.set(w,fork(p,uses.get(w)!));
   }
   const p=used.get(w)!.shift();assert(p, 'Missing physical outlet '+w.id);return p;
  }
  const ends=expr.map(fetch);
  if(sort){
   // χ=0 branches directly to D1. Nonzero χ flags arrive only for the
   // remaining data; both streams preserve the original order.
   const route=(data:Port,flag:Port)=>{const s=machine('switch',[flag,data]);return [s,port(s.source,2)];};
   const [zero,other]=route(ends[0],ends[1]),[positive,negative]=route(other,ends[2]);
   [zero,positive,negative].forEach((p,i)=>link(p,hubs[i]));
  }else ends.forEach((p,i)=>link(p,hubs[i]));
  return {cells,edges};
 });
}
const cached=new Map<number,Cell[]>();
function verify(cells:Cell[],slot:number,cadence:number,seed=6210){
 const m=lab6210Orders.get(labSlotIndex(slot))!;
 const cert=new Certification(cells,m,cadence,seed);
 for(let i=0;i<2000000&&!cert.complete&&!cert.issue;i++)cert.step();
 return cert;
}
export function lab6210Witness(slot:number){
 const old=cached.get(slot);if(old)return old;
 const t=lab6210Tasks.get(slot)!,expr=expressions(slot),candidates:Cell[][]=[];
 for(const e of [expr,...([109,114,117].includes(slot)?[expressions(slot,true)]:[])])for(const g of [merge(e,false),merge(e),e]){
  if(t.routing||slot===114){
   const layout=explicit(t,g,slot===114);if(layout)candidates.push(layout);
  }else{
   for(const three of [false,true])try{const layout=wire(g,terminals(t),three);if(layout.length<=7000)candidates.push(layout);}catch{}
   try{const layout=compact(g,terminals(t));if(layout&&layout.length<=7000)candidates.push(layout);}catch{}
  }
 }
 for(const cells of candidates.sort((a,b)=>costOf(a)-costOf(b)||a.length-b.length)){
  const cert=verify(cells,slot,3);
  if(cert.complete){cached.set(slot,cells);return cells;}
  console.log('Candidate rejected',slot,costOf(cells),JSON.stringify(cert.issue));
 }
 throw Error('No certified layout for '+slot);
}
export function runLab6210Tests(generate=false){
 const pars:Record<number,number>={};let validated=0;
 for(const [slot,t] of lab6210Tasks){
  const i=labSlotIndex(slot),m=lab6210Orders.get(i)!;
  assert.equal(activeMission(i,levels[i]),m);assert.equal(activeOrderKey(i),lab6210Key(i));assert(labIds.includes(slot));
  const cells=lab6210Witness(slot);pars[slot]=costOf(cells);if(!generate)assert.equal(pars[slot],m.par);
  console.log('6.2.10',slot,t.name,pars[slot],'machines',cells.length,'tiles');
  assert(cells.every(c=>technologyAllowed(c.id,[],t.routing?'daily-routing':'standard')));
  for(const cadence of [1,3]){
   const f=new Factory(cells,m,()=>{},cadence,624);
   for(let j=0;j<200000&&!f.batch!.complete&&!f.batch!.failure;j++)f.step();
   assert(f.batch!.complete,slot+' practice '+JSON.stringify(f.batch!.failure));
   const cert=verify(cells,slot,cadence,728);assert(cert.complete,slot+' '+cadence+' '+JSON.stringify(cert.issue));validated+=cert.suite.total;
  }
  const old=orderKey(i),edition=lab6210Key(i),prefix='mf:test:';
  const saves=new Map([[prefix+old,JSON.stringify({done:true,best:levels[i].par})]]);
  const store={getItem:(k:string)=>saves.get(k)??null};
  assert.notEqual(campaignScores(store,prefix).records[i],undefined);assert.equal(currentScores(store,prefix).records[i],undefined);
  saves.set(prefix+edition,JSON.stringify({done:true,best:pars[slot]}));assert.equal(currentScores(store,prefix).records[i],pars[slot]);
  const hints=buy(5,{},edition,2);assert.equal(hints?.[edition],2);
  const backup=makeBackup({name:'Routing migration',last:1,completed:0,active:i,legacy:0,stars:0},[[old,JSON.stringify({cells:terminals(levels[i].task!),count:0,done:false})],[edition,JSON.stringify({cells,count:0,done:false})],['hints',JSON.stringify({[old]:1,[edition]:2})],['achievements',JSON.stringify({[old]:1})]]);
  assert.deepEqual(parseBackup(JSON.stringify(backup)).entries,backup.entries);
 }
 // Every packet result must carry all its positions, even if an input
 // happens to have no effect on a particular arithmetic result.
 const t=lab6210Tasks.get(111)!,sample=new Batch(t,1,[[0,0],[1,0],[2,0],[3,0]]);
 assert(!sample.receive(1,sample.trace(num(1),[sample.emit(0,0),sample.emit(0,1),sample.emit(0,2)])));
 const median=lab6210Tasks.get(109)!,s=new Batch(median,1,[[2,0],[2,0],[2,0]]);
 const trace=s.trace(num(2),[s.emit(0,0),s.emit(0,1),s.emit(0,2)]);assert(s.receive(0,trace));assert(!s.receive(0,trace));
 if(generate)console.log('PARS',JSON.stringify(pars));
 console.log('6.2.10: '+lab6210Tasks.size+' new routing/modular contracts; '+validated+' independently validated input rows at two cadences.');
}
if(process.argv.includes('--lab6210'))runLab6210Tests(process.argv.includes('--generate'));
