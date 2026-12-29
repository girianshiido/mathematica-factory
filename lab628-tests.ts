import assert from 'node:assert/strict';
import {lab628Orders,lab628Key,labSlotIndex,levels,Factory,type Cell} from './src/game';
import {terminals,Batch} from './src/inputs';
import {activeMission,preLab6321Mission,activeOrderKey} from './src/campaign5';
import {lab628Tasks} from './src/lab628';
import {Certification,validationSuite} from './src/certification';
import {wire,merge,node,raw,type Wire,type Link} from './wiring';
import {compact,compactGraph} from './compact';
import {costOf} from './src/plans';
import {campaignScores,currentScores} from './src/scoring';
import {orderKey} from './src/contracts';
import {makeBackup,parseBackup} from './src/backups';
import {buy} from './src/hints';
import {labIds,probeError,query} from './src/laboratory';
import {daily,legacyDaily,structuralDayStart,lab628DayStart,dayOffset} from './src/daily';
const x=node('X'),y=node('Y');
const add=(a:Wire,b:Wire)=>node('add',a,b),sub=(a:Wire,b:Wire)=>node('sub',a,b),mul=(a:Wire,b:Wire)=>node('mul',a,b),quo=(a:Wire,b:Wire)=>node('quo',a,b),mod=(a:Wire,b:Wire)=>node('mod',a,b),eq=(a:Wire,b:Wire)=>node('test',a,b);
const c=(n:number):Wire=>n===0?sub(raw('1'),raw('1')):n<=3?raw(String(n)):n%3===0?mul(c(3),c(n/3)):n%2===0?mul(c(2),c(n/2)):add(c(n-1),c(1));
const bits=(w:Wire,width:number)=>{const a:Wire[]=[];for(let i=1;i<width;i++){a.push(mod(w,c(2)));w=quo(w,c(2));}return [...a,w];};
const pack=(a:Wire[])=>a.slice().reverse().reduce((s,b)=>add(mul(c(2),s),b));
export function graph(slot:number):Wire[]{
  switch(slot){
    case 11:{const q=quo(add(x,c(1)),c(3));return [q,sub(x,mul(c(3),q))];}
    case 36:{
      const d=sub(x,y),m=sub(y,mul(d,quo(d,c(16)))),M=sub(add(x,y),m);
      return [quo(mul(mul(m,add(m,c(1))),add(sub(mul(c(3),M),m),c(1))),c(6))];
    }
    case 37:{
      let a=y,b=x,u=c(0),v=c(1);
      const terms=[eq(x,c(1))];
      for(let j=0;j<3;j++){
        const d=add(b,eq(b,c(0))),q=quo(a,d),r=mod(a,d),s=sub(u,mul(q,v));
        terms.push(mul(s,eq(r,c(1))));[a,b,u,v]=[d,r,v,s];
      }
      return [mod(terms.reduce(add),y)];
    }
    case 44:{
      const flags=bits(y,2);let w=x;
      for(let j=0;j<2;j++){const k=1<<j,r=add(mod(mul(c(2**k),w),c(16)),quo(w,c(2**(4-k))));w=add(w,mul(flags[j],sub(r,w)));}
      return [w];
    }
    case 57:{
      const digit=(a:Wire,b:Wire)=>add(add(c(1),quo(sub(a,b),c(3))),mul(eq(a,c(2)),eq(b,c(1))));
      return [mod(mul(digit(mod(x,c(3)),mod(y,c(3))),digit(quo(x,c(3)),quo(y,c(3)))),c(3))];
    }
    case 58:{const b=bits(x,5);return [b.map((v,i)=>i===4?v:mul(v,sub(c(1),b[i+1]))).reduce(add)];}
    case 59:{
      let w=x;const b:Wire[]=[];
      for(let j=0;j<4;j++){b.push(mod(w,c(2)));w=sub(c(0),quo(w,c(2)));}
      return [pack([...b,w])];
    }
    case 61:{const d=sub(x,y),k=mod(quo(d,c(2)),c(3)),ok=eq(mod(d,c(2)),c(0));return [sub(mul(ok,add(add(x,mul(c(4),k)),c(1))),c(1))];}
    case 63:{
      const b=bits(y,3),a=mod(x,c(7)),p=mod(mul(a,a),c(7)),q=mod(mul(p,p),c(7));
      return [mod([a,p,q].map((v,i)=>add(c(1),mul(b[i],sub(v,c(1))))).reduce(mul),c(7))];
    }
    case 64:{
      const a=bits(x,3),b=bits(y,3);const p=Array.from({length:5},(_,k)=>{
        const terms=a.flatMap((v,i)=>b[k-i]?[mul(v,b[k-i])]:[]);
        return terms.length===1?terms[0]:mod(terms.reduce(add),c(2));
      });return [pack(p)];
    }
    case 66:{
      const p=mod(mul(x,x),c(17)),q=mod(mul(p,p),c(17)),r=mod(mul(q,q),c(17));
      return [sub(sub(sub(sub(c(16),mul(c(8),eq(r,c(1)))),mul(c(4),eq(q,c(1)))),mul(c(2),eq(p,c(1)))),eq(x,c(1)))];
    }
    case 67:{
      const p=quo(x,c(10)),a=quo(p,c(10)),b=mod(p,c(10)),d=mod(x,c(10));
      const f=(v:Wire)=>sub(mul(c(2),v),mul(c(9),quo(v,c(5))));
      return [mod(sub(c(0),add(add(f(a),b),f(d))),c(10))];
    }
    case 69:{
      const gates=[0,1,2].map(n=>eq(x,c(n)));
      return [gates.map(g=>mul(g,node('sum',g))).reduce(add)];
    }
    default:throw Error('Missing graph '+slot);
  }
}
function packet(){
  return compactGraph(()=>{
    const cells=terminals(lab628Tasks.get(110)!),edges:Link[]=[];
    type Port={source:Cell,side:number};const f:Port={source:cells[0],side:0};
    const link=(p:Port,dest:Cell,inlet=2)=>edges.push({...p,dest,top:inlet===3,inlet});
    const add=(id:string,args:Port[],res?:string)=>{const source:Cell={id,x:0,y:0,dir:0,...(res?{res}:{})};cells.push(source);args.forEach((v,j)=>link(v,source,args.length===1?2:j===0?3:2));return {source,side:0};};
    const fork=(id:string,v:Port)=>{const p=add(id,[v]);return [p,{...p,side:2}];};
    const [ac,bt]=fork('distributor',f),[a,c]=fork('distributor',ac),[b,t]=fork('distributor',bt),[t1,t2]=fork('split',t);
    const v=add('add',[add('mul',[add('add',[add('mul',[a,t1]),b]),t2]),c]);
    const d=add('add',[add('src',[],'2'),add('src',[],'3')]);link(add('mod',[v,d]),cells[1]);
    return {cells,edges};
  });
}
export function revisedLabWitness(slot:number){
  if(slot===110)return packet();
  const t=lab628Tasks.get(slot)!,out=graph(slot);
  const candidates:Cell[][]=[];
  for(const g of [out,merge(out,false),merge(out)]){
    for(const three of [false,true])try{const cells=wire(g,terminals(t),three);if(cells.length<=7000)candidates.push(cells);}catch{}
    try{const cells=compact(g,terminals(t));if(cells&&cells.length<=7000)candidates.push(cells);}catch{}
  }
  return candidates.sort((a,b)=>costOf(a)-costOf(b)||a.length-b.length)[0];
}
function certify(cells:Cell[],slot:number,cadence:number){
  const m=lab628Orders.get(labSlotIndex(slot))!;
  const cert=new Certification(cells,m,cadence,628);
  for(let n=0;n<2000000&&!cert.complete&&!cert.issue;n++)cert.step();
  assert(cert.complete,slot+' '+cadence+' '+(JSON.stringify(cert.issue)||'timeout'));
  return cert.suite.total;
}
export function runLab628Tests(generate=false){
  const pars:Record<number,number>={};let validated=0;
  for(const [slot,t] of lab628Tasks){
    const i=labSlotIndex(slot),m=lab628Orders.get(i)!;
    assert.equal(preLab6321Mission(i,levels[i]),m);assert.equal(activeOrderKey(i),lab628Key(i));assert(labIds.includes(slot));
    const cells=revisedLabWitness(slot);
    assert(cells,'No physical reference '+slot);
    pars[slot]=costOf(cells);
    console.log('6.2.8 Input Lab',slot,t.name,pars[slot],'machines',cells.length,'tiles');
    if(!generate)assert.equal(pars[slot],m.par,'Target must match witness');
    const f=new Factory(cells,m,()=>{},3,1228);
    for(let n=0;n<200000&&!f.batch!.complete&&!f.batch!.failure;n++)f.step();
    assert(f.batch!.complete,slot+' practice '+(JSON.stringify(f.batch!.failure)||'timeout'));
    for(const cadence of [1,3])validated+=certify(cells,slot,cadence);
    if(t.box){
      assert.equal(t.box.length,t.history?2:6);
      for(const row of t.box)assert(query(t,row).length>0);
      assert(probeError(t,[],t.box[0]));
      const seen=t.domain!.filter(p=>!t.box!.some(r=>r.join(',')===(t.pair?p:[p[0]]).join(',')));
      assert(!probeError(t,[],t.pair?seen[0]:[seen[0][0]]));
    }
    const key='mf:test:',old=orderKey(i),store=new Map([[key+old,JSON.stringify({done:true,best:levels[i].par})]]);
    const get={getItem:(k:string)=>store.get(k)??null};
    assert.notEqual(campaignScores(get,key).records[i],undefined,'Old progression preserved');
    assert.equal(currentScores(get,key).records[i],undefined,'No old score for new objective');
    store.set(key+lab628Key(i),JSON.stringify({done:true,best:pars[slot]}));
    assert.equal(currentScores(get,key).records[i],pars[slot]);
    const bought=buy(5,{},lab628Key(i),1);assert.equal(bought?.[lab628Key(i)],1);
    const backup=makeBackup({name:'628',last:1,completed:0,active:i,legacy:0,stars:0},[[lab628Key(i),JSON.stringify({cells,count:0,done:false})],['hints',JSON.stringify(bought)]]);
    assert.deepEqual(parseBackup(JSON.stringify(backup)).entries,backup.entries);
  }
  assert(!labIds.includes(107));
  // Backup import accepts the prior key and awards even though the old
  // objective no longer appears in the list of playable contracts.
  const old=labSlotIndex(57),oldKey=orderKey(old),oldCells=terminals(levels[old].task!);
  const oldBackup=makeBackup({name:'Historical Lab',last:1,completed:1,active:old,legacy:0,stars:3},[[oldKey,JSON.stringify({cells:oldCells,count:10,done:true,best:levels[old].par})],['hints',JSON.stringify({[oldKey]:3})],['achievements',JSON.stringify({[oldKey]:1})]]);
  assert.deepEqual(parseBackup(JSON.stringify(oldBackup)).entries,oldBackup.entries);
  const date=(i:number)=>new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10);
  let calendarUpdates=0;
  for(let i=dayOffset(lab628DayStart)-24;i<dayOffset(structuralDayStart);i++){
    const d=date(i),legacy=legacyDaily(d);if(!legacy.task||!legacy.labSlot)continue;
    const revised=lab628Tasks.get(legacy.labSlot);
    if(d<lab628DayStart)assert.equal(daily(d).task,legacy.task);
    else if(revised){assert.equal(daily(d).task,revised);calendarUpdates++;}
  }
  assert(calendarUpdates>0,'Future calendar uses revised Lab');
  const history=lab628Tasks.get(69)!,suite=validationSuite(history,17);
  assert(suite.scenarios.some(s=>s.slice(0,-1).every(p=>p[0]===0)&&s.at(-1)![0]===2));
  if(generate)console.log('PARS',JSON.stringify(pars));
  console.log('6.2.8: '+lab628Tasks.size+' new objectives; '+validated+' certified input rows at two cadences.');
}
if(process.argv.includes('--lab628'))runLab628Tests(process.argv.includes('--generate'));
