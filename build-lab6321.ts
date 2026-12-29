// Offline algorithmic reference search; never imported by the game.
import {labSlotIndex,levels,type Cell} from './src/game';
import {preLab6321Mission} from './src/campaign5';
import {lab6321Targets} from './src/lab6321';
import {terminals} from './src/inputs';
import {Certification} from './src/certification';
import {costOf} from './src/plans';
import {wire,merge,node,raw,type Wire,usage,cost,type Link} from './wiring';
import {compact,compactGraph} from './compact';
import {writeFileSync} from 'node:fs';
const x=node('X'),y=node('Y'),c=(n:number):Wire=>{if(n<0)return sub(c(0),c(-n));if(n===0)return sub(raw('1'),raw('1'));if(n<=3)return raw(String(n));if(n===5)return add(c(2),c(3));if(n===7)return add(c(3),c(4));if(n===10)return add(c(1),c(9));if(n===15)return mul(c(3),c(5));if(n===17)return add(c(1),c(16));if(n===99)return mul(c(9),c(11));if(n%3===0)return mul(c(3),c(n/3));if(n%2===0)return mul(c(2),c(n/2));return add(c(1),c(n-1));};
const add=(a:Wire,b:Wire)=>node('add',a,b),sub=(a:Wire,b:Wire)=>node('sub',a,b),mul=(a:Wire,b:Wire)=>node('mul',a,b),quo=(a:Wire,b:Wire)=>node('quo',a,b),mod=(a:Wire,b:Wire)=>node('mod',a,b),eq=(a:Wire,b:Wire)=>node('test',a,b);
const cmp=(mode:number,a:Wire,b:Wire):Wire=>({...node('compare',a,b),mode});
const choose=(g:Wire,yes:Wire,no:Wire)=>node('selector',yes,no,g);
const min=(a:Wire,b:Wire)=>choose(cmp(3,a,b),a,b),max=(a:Wire,b:Wire)=>choose(cmp(5,a,b),a,b);
const sq=(a:Wire)=>mul(a,a);
const bits=(w:Wire,width:number)=>{const a:Wire[]=[];for(let i=1;i<width;i++){a.push(mod(w,c(2)));w=quo(w,c(2));}return [...a,w];};
const pack=(a:Wire[],base=2)=>a.slice().reverse().reduce((s,b)=>add(mul(c(base),s),b));
const sum=(a:Wire[])=>a.reduce(add);
const cumulative=(p:Wire[],f:'min'|'max')=>p.reduce(f==='min'?min:max);
const missions=(slot:number)=>preLab6321Mission(labSlotIndex(slot),levels[labSlotIndex(slot)]);
function graphs(slot:number):Wire[][]{
 let out:Wire[][]=[];
 switch(slot){
 case 13:case 14:{
   for(const form of [0,1]){
    let a=y,b=mod(x,y);
    for(let i=0;i<3;i++){const d=form?choose(eq(b,c(0)),a,b):choose(cmp(4,b,c(0)),b,a);[a,b]=[d,mod(a,d)];}
    out.push(slot===13?[a]:[quo(x,a),quo(y,a)]);
   }break;
 }
 case 17:{
  for(const direct of [true,false]){
   const val=(p:number,powers:number)=>sum(Array.from({length:powers},(_,i)=>cmp(2,mod(x,c(p**(i+1))),mod(y,c(p**(i+1))))));
   const a=val(2,5),b=val(5,2);
   out.push([direct?min(a,b):sub(b,mul(sub(a,b),quo(sub(a,b),c(9))))]);
  }break;
 }
 case 18:{const g=cmp(3,x,y);out.push([choose(g,x,y),choose(g,y,x)]);break;}
 case 20:{
  for(const alt of [false,true]){
   let w=x;
   for(let j=0;j<4;j++){const h=quo(w,c(2)),b=mod(w,c(2));w=alt?add(h,mul(b,add(mul(c(5),h),c(4)))):choose(b,add(mul(c(3),w),c(1)),h);}
   out.push([w]);
  }break;
 }
 case 21:{
   const seven=c(7),a=mod(mul(c(2),x),seven),b=quo(sub(x,mul(c(4),a)),seven);
   out.push([choose(cmp(5,b,c(0)),add(a,b),c(-1))]);break;
 }
 case 22:{
  for(const direct of [true,false]){
   let q=x;const terms=[c(1)];
   for(let j=0;j<5;j++){q=quo(q,c(2));terms.push(mul(c(2**j),direct?cmp(5,x,c(2**(j+1))):cmp(4,q,c(0))));}
   out.push([add(mul(c(2),sub(x,sum(terms))),c(1))]);
  }break;
 }
 case 25:{
  const digits=[quo(x,c(100)),mod(quo(x,c(10)),c(10)),mod(x,c(10))];
  const [a,b,d]=digits,g=cmp(3,a,b),lo=choose(g,a,b),hi=choose(g,b,a);
  out.push([mul(c(99),sub(max(hi,d),min(lo,d)))]);
  out.push([mul(c(99),sub(cumulative(digits,'max'),cumulative(digits,'min')))]);
  break;
 }
 case 26:case 27:{
   // Two variants: update trial root with an exact comparator; alternatively
   // use the residual to test each increment, reusing current root.
   const triangular=slot===27;
   const mark=(n:Wire)=>triangular?quo(mul(n,add(n,c(1))),c(2)):sq(n);
   let r=c(0);
   for(const d of [8,4,2,1]){const u=add(r,c(d)),test=cmp(5,x,mark(u));r=choose(test,u,r);}
   const rem=sub(x,mark(r));out.push([triangular?sub(r,rem):r,rem]);
   r=mul(c(8),cmp(5,x,c(triangular?36:64)));
   for(const d of [4,2,1]){const u=add(r,c(d)),test=cmp(5,x,mark(u));r=add(r,d===1?test:mul(c(d),test));}
   const rem2=sub(x,mark(r));out.push([triangular?sub(r,rem2):r,rem2]);
   // Trial increments without repeatedly squaring or recomputing triangular numbers.
   let b=cmp(5,x,c(triangular?36:64));r=mul(c(8),b);let s=sub(x,mul(c(triangular?36:64),b));
   for(const d of [4,2,1]){
    const delta=add(mul(c(triangular?d:2*d),r),c(triangular?d*(d+1)/2:d*d));
    b=cmp(5,s,delta);r=add(r,d===1?b:mul(c(d),b));s=sub(s,mul(b,delta));
   }
   out.push([triangular?sub(r,s):r,s]);
   // Invert the convex curve by the lower envelope of two tangent
   // estimates. Both estimates are upper bounds; on this finite domain
   // their minimum overestimates the integer answer by at most one.
   const [D,K,E,L,T]=triangular?[4,6,12,66,24]:[7,12,23,132,40];
   const u=choose(cmp(3,x,c(T)),quo(add(x,c(K)),c(D)),quo(add(x,c(L)),c(E)));
   r=sub(u,cmp(4,mark(u),x));s=sub(x,mark(r));
   out.push([triangular?sub(r,s):r,s]);
   // Integer Newton iterations from a power-of-two upper bound.
   const v=triangular?add(mul(c(8),x),c(1)):x;
   r=c(triangular?32:16);
   for(let j=0;j<4;j++)r=quo(add(r,quo(v,r)),c(2));
   r=sub(r,cmp(4,sq(r),v));if(triangular)r=quo(sub(r,c(1)),c(2));
   s=sub(x,mark(r));out.push([triangular?sub(r,s):r,s]);break;
 }
 case 33:{out.push([choose(eq(x,c(0)),c(0),add(c(1),mod(sub(x,c(1)),c(9))))]);break;}
 case 34:{
   // Partition into coarse and fine factors. Use a selector to halve search.
   let w=x;let k:Wire=c(0);
   for(const d of [16,4,2]){const b=eq(mod(w,c(d)),c(0));k=add(k,mul(c(Math.log2(d)),b));w=choose(b,quo(w,c(d)),w);}
   out.push([k]);break;
 }
 case 39:{let w=x;for(const d of [16,4,2])w=choose(eq(mod(w,c(d)),c(0)),quo(w,c(d)),w);out.push([w]);break;}
 case 41:case 42:case 43:case 46:{
  const width=slot===41||slot===42?3:4,a=bits(x,width),b=bits(y,width),common=pack(a.map((v,i)=>mul(v,b[i])));
  if(slot===41)out.push([common]);
  if(slot===42)out.push([sub(add(x,y),common)],[pack(a.map((v,i)=>cmp(4,add(v,b[i]),c(0))))]);
  if(slot===43)out.push([sub(add(x,y),mul(c(2),common))],[pack(a.map((v,i)=>mod(add(v,b[i]),c(2))))]);
  if(slot===46)out.push([sub(c(width),sum(a.map((v,i)=>eq(v,b[i]))))],[sum(a.map((v,i)=>cmp(1,v,b[i])))]);
  break;
 }
 case 47:{
   let q=x;const a:Wire[]=[];
   for(let j=0;j<4;j++){a.push(mod(quo(add(q,c(1)),c(2)),c(2)));q=quo(q,c(2));}
   out.push([pack([...a,q])]);
   const b=bits(x,5);out.push([pack(b.map((v,i)=>i===4?v:cmp(1,v,b[i+1])))]);
   break;
 }
 case 48:{const b=bits(x,5).reverse(),a=[b[0]];for(let j=1;j<5;j++)a.push(cmp(1,b[j],a[j-1]));out.push([pack(a.reverse())]);break;}
 case 50:{const spread=(v:Wire)=>pack(bits(v,3),4);out.push([add(mul(c(2),spread(x)),spread(y))]);break;}
 case 51:{const a=mod(sub(x,y),c(12)),b=sub(c(12),a);out.push([min(a,b)]);break;}
 case 53:{const p=quo(x,c(10)),a=quo(p,c(10));out.push([eq(mod(x,c(10)),choose(cmp(4,a,c(0)),a,choose(cmp(4,p,c(0)),p,x)))]);break;}
 case 54:{const p=node('lag',x),q=node('lag',p);out.push([mul(mul(cmp(4,p,x),cmp(4,p,q)),node('lag',node('lag',c(1))))]);break;}
 case 55:{const p=node('lag',x),q=node('lag',p);out.push([sum([sq(sub(x,p)),sq(sub(p,q)),sq(sub(q,x))])]);break;}
 case 58:{const b=bits(x,5);out.push([sum(b.map((v,i)=>i===4?v:cmp(4,v,b[i+1])))]);break;}
 case 65:{
  // Number of carries in an addition = popcount(n)+popcount(m)-popcount(n+m).
  // Or the carry after each position is a comparison on truncated residues.
  const a=add(x,y);out.push([sum([2,4,8].map(d=>cmp(5,add(mod(x,c(d)),mod(y,c(d))),c(d))))]);
  out.push([sum([2,4,8].map(d=>cmp(2,mod(a,c(d)),mod(x,c(d)))))]);break;
 }
 }return out;
}
function certify(cells:Cell[],slot:number,cadence:number,seed=6321){
 const cert=new Certification(cells,missions(slot),cadence,seed);
 for(let tick=0;tick<2000000&&!cert.complete&&!cert.issue;tick++)cert.step();
 return cert;
}
// A single arithmetic decomposition pipeline alternates the two stations.
function sharedBitFactory(slot:number, variant=0):Cell[]|undefined{
 const m=missions(slot),width=slot===41||slot===42||slot===50?3:4;
 const made=compactGraph(()=>{
  const hubs=terminals(m.task!).filter(p=>p.id==='hub'),cells:Cell[]=[...hubs],edges:Link[]=[];
  type Port={source:Cell,side:number};
  const port=(source:Cell,side=0):Port=>({source,side});
  const link=(p:Port,dest:Cell,inlet=2)=>edges.push({...p,dest,top:inlet===3,inlet});
  const op=(id:string,args:Port[],res?:string,mode?:number)=>{
   const source:Cell={id,x:0,y:0,dir:0,...(res?{res}:{}),...(mode!==undefined?{mode}:{})};cells.push(source);
   args.forEach((v,j)=>link(v,source,args.length===1?2:[3,2,1][j]));return port(source);
  };
  const sharedInput=op('split',[],'shared-input'),fork=(v:Port,n=2,id='split')=>{
   const p=op(id,[v]);return [p,port(p.source,2),port(p.source,1)].slice(0,n);
  };
  const two=()=>op('src',[],'2'),one=()=>op('src',[],'1');
  let stream=sharedInput;let total:Port|undefined;
  if(slot===42&&variant===2){const [data,addition]=fork(stream);stream=data;const [a,b]=fork(addition,2,'distributor');total=op('add',[a,b]);}
  const terms:Port[]=[];
  // Shared arithmetic: each station's bit is paired after routing by
  // position, not by value. No distinguished row is fabricated.
  for(let j=0;j<width;j++){
   let bit:Port;
   if(j===width-1)bit=stream;
   else {const [a,b]=fork(stream);bit=op('mod',[a,two()]);stream=op('quo',[b,two()]);}
   if(slot===50){terms.push(bit);continue;}
   const [a,b]=fork(bit,2,'distributor');
   if(slot===41||slot===42&&variant===2)terms.push(op('mul',[a,b]));
   else if(slot===42)terms.push(op('compare',[op('add',[a,b]),one()],undefined,5));
   else if(slot===43||slot===46)terms.push(op('compare',[a,b],undefined,1));
   
  }
  let result=terms.at(-1)!;
  for(let j=terms.length-2;j>=0;j--)result=slot===46?op('add',[result,terms[j]]):op('add',[op('mul',[slot===50?op('mul',[two(),two()]):two(),result]),terms[j]]);
  if(slot===50){const [a,b]=fork(result,2,'distributor');result=op('add',[op('mul',[two(),a]),b]);}
  if(total)result=op('sub',[total,result]);
  link(result,hubs[0]);
  // Use one complete constant subassembly for groups of same-rate
  // consumers. Do not mix the input-rate constants with the final packer.
  if(variant){
   const group=(users:Link[])=>{
     for(let i=0;i<users.length;i+=3){
      const triple=users.slice(i,i+3);if(triple.length<3)continue;
      const keep=triple[0].source, fan=op('split',[port(keep)]);
      for(const [j,e] of triple.entries()){
       const old=e.source;if(j)cells.splice(cells.indexOf(old),1);
       e.source=fan.source;e.side=[0,2,1][j];
      }
     }
   };
   group(edges.filter(e=>e.source.id==='src'&&e.source.res==='2'&&['mod','quo'].includes(e.dest.id)));
   group(edges.filter(e=>e.source.id==='src'&&e.source.res==='2'&&e.dest.id==='mul'));
  }return {cells,edges};
 });
 if(!made)return;
 const marker=made.find(t=>t.res==='shared-input')!;
 marker.id='merger';delete marker.res;
 const deltas=[[0,-1],[0,1],[-1,0]];
 // Both feed outputs reach the merger in the same tick; no variable
 // conveyor latency precedes arbitration. Merger's first inlet is top
 // when facing east, then rear, then bottom.
 const available=deltas.filter(([dx,dy])=>!made.some(t=>t.x===marker.x+dx&&t.y===marker.y+dy));
 if(available.length<2)return;
 const ports=available.slice(0,2).sort((a,b)=>{const rank=([dx,dy]:number[])=>dy===-1?0:dx===-1?1:2;return rank(a)-rank(b);});
 for(const [lane,[dx,dy]] of ports.entries()){
   const dir=dy===-1?1:dx===-1?0:3;
   made.push({id:'feed',dir,x:marker.x+dx,y:marker.y+dy,lane,res:lane?'Y':'X'});
 }
 return made;
}
function candidates(slot:number){
 const m=missions(slot),results:Cell[][]=[];
 for(const a of graphs(slot))for(const g of [a,merge(a),merge(a,false)]){
   for(const three of [false,true])try{const cells=wire(g,terminals(m.task!),three);if(cells?.length<=7000)results.push(cells);}catch{}
   try{const cells=compact(g,terminals(m.task!));if(cells&&cells.length<=7000)results.push(cells);}catch{}
 }
 if([41,42,43,46,50].includes(slot)){try{for(const v of slot===42?[0,1,2]:[0,1]){const p=sharedBitFactory(slot,v);if(p)results.push(p);}}catch(e){console.log(e);}}
 return results.sort((a,b)=>costOf(a)-costOf(b)||a.length-b.length);
}
const saved:Record<number,Cell[]>={};
// Build with esbuild and run with optional Lab slot numbers. Candidate
// files are separate from the committed, independently tested witnesses.
const slots=process.argv.slice(2).length?process.argv.slice(2).map(Number):Object.keys(lab6321Targets).map(Number);
for(const slot of slots){
 const m=missions(slot);let best:Cell[]|undefined;
 for(const plan of candidates(slot)){
  if(costOf(plan)>=m.par)break;
  const cert=certify(plan,slot,1);if(!cert.complete){console.log('FAIL',slot,costOf(plan),cert.issue?.reason);continue;}
  const slow=certify(plan,slot,3);if(slow.complete){best=plan;break;}
  console.log('SLOW FAIL',slot,costOf(plan),slow.issue?.reason);
 }
 console.log(slot,m.name,m.par,'->',best?costOf(best):'no improvement',best?.length);
 if(best&&(!saved[slot]||costOf(best)<costOf(saved[slot])))saved[slot]=best;
 writeFileSync('lab6321-candidates.json',JSON.stringify(saved));
}
