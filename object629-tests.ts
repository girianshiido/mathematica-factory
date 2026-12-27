import assert from 'node:assert/strict';
import {type V,eq,op,num,zero,source,I,make,q} from './src/math';
import {compare} from './src/control';
import {type Formula} from './src/object-lab';
import {object629Tasks,object629References,object629Alternatives} from './src/object629';
import {Factory,lab629Orders,lab629Key,labSlotIndex,levels,type Cell} from './src/game';
import {terminals,Batch,asValue} from './src/inputs';
import {activeMission,activeOrderKey} from './src/campaign5';
import {compact} from './compact';
import {wire,merge,type Wire} from './wiring';
import {costOf} from './src/plans';
import {Certification} from './src/certification';
import {technologyAllowed} from './src/research';
import {campaignScores,currentScores} from './src/scoring';
import {orderKey} from './src/contracts';
import {buy} from './src/hints';
import {makeBackup,parseBackup} from './src/backups';
import {labIds} from './src/laboratory';
const add=(a:V,b:V)=>op('add',a,b),sub=(a:V,b:V)=>op('sub',a,b),mul=(a:V,b:V)=>op('mul',a,b);
function evaluate(f:Formula,a:V,b:V):V{
 if(f.id==='X')return a;if(f.id==='Y')return b;if(f.id==='src')return source(f.res!);
 const [u,v]=f.args.map(k=>evaluate(k,a,b));
 if(f.id==='compare')return compare(u,v,f.mode);if(f.id==='test')return num(+eq(u,v));
 if(f.id==='selector')return eq(evaluate(f.args[2],a,b),num(1))?u:v;
 return op(f.id,u,v);
}
function invariant(slot:number,a:V,b:V,outputs:V[]){
 const [r,s]=outputs;
 switch(slot){
 case 74:assert(compare(mul(r,r),b,3).v[0][0]===1n);assert(compare(mul(s,s),b,5).v[0][0]===1n);assert(eq(mul(r,s),b));break;
 case 79:assert(eq(add(r,op('inv',add(s,outputs[2]))),a));break;
 case 85:assert(eq(add(r,mul(a,op('conj',r))),b));break;
 case 86:assert(eq(mul(r,op('conj',r)),s));for(const p of [a,b]){const n=sub(r,p);assert(eq(mul(n,op('conj',n)),s));}break;
 case 87:assert(eq(add(mul(b,r),s),a));assert(compare(mul(s,op('conj',s)),mul(b,op('conj',b)),2).v[0][0]===1n);break;
 case 90:{const pr=mul(a,r);assert(eq(make('p',...pr.v.slice(0,4)),num(1)));break;}
 case 92:assert(eq(sub(op('comp',r,add(source('X'),num(1))),r),a));assert(zero(op('comp',r,num(0))));break;
 case 100:assert(eq(mul(r,r),r));assert(eq(mul(a,r),mul(b,r)));assert(eq(add(r,s),I));assert(zero(mul(r,s)));break;
 case 101:assert(eq(mul(mul(a,r),a),a));assert(eq(mul(mul(r,a),r),r));for(const p of [mul(a,r),mul(r,a)])assert(eq(op('trans',p),p));break;
 case 103:assert(s.v.length<=2);assert(eq(add(mul(a,make('n',s.v[1]??q(0))),make('n',s.v[0])),r));break;
 case 104:assert(eq(mul(sub(a,I),r),sub(s,I)));break;
 }
}
const cached=new Map<number,Cell[]>();
export function object629Witness(slot:number){
 const old=cached.get(slot);if(old)return old;
 const m=lab629Orders.get(labSlotIndex(slot))!,t=m.task!;
 const graph=object629References.get(slot)! as Wire[];
 const candidates:Cell[][]=[];
 for(const expr of [graph,...(object629Alternatives.get(slot)??[])] as Wire[][])for(const g of [expr,merge(expr,false),merge(expr)]){
   for(const three of [false,true])try{const cells=wire(g,terminals(t),three);if(cells.length<=7000)candidates.push(cells);}catch{}
   try{const cells=compact(g,terminals(t));if(cells&&cells.length<=7000)candidates.push(cells);}catch{}
 }
 for(const cells of candidates.sort((a,b)=>costOf(a)-costOf(b)||a.length-b.length)){
  const cert=new Certification(cells,m,3,629);
  for(let n=0;n<2000000&&!cert.complete&&!cert.issue;n++)cert.step();
  if(cert.complete){cached.set(slot,cells);return cells;}
  console.log('Candidate rejected',slot,costOf(cells),JSON.stringify(cert.issue));
 }
 throw Error('No certified physical layout '+slot+' '+m.name);
}
export function runObject629Tests(generate=false){
 const pars:Record<number,number>={};let validated=0;
 for(const [slot,t] of object629Tasks){
  const index=labSlotIndex(slot),m=lab629Orders.get(index)!,f=object629References.get(slot)!;
  const practice=new Batch(t,54);assert.equal(new Set(practice.rows.map(r=>r.input.join(','))).size,10);
  assert((t.cases?.length??0)>=3);for(const [j,p] of t.cases!.entries())assert.deepEqual(practice.rows[j].input,t.pair?p:[p[0]]);
  assert(labIds.includes(slot));assert.equal(activeMission(index,levels[index]),m);assert.equal(activeOrderKey(index),lab629Key(index));
  for(const [u,v] of t.domain!){const a=t.object!.banks[0][u],b=t.object!.banks[1]?.[v]??num(0),expected=t.object!.expected(a,b);
   for(const expression of [f,...(object629Alternatives.get(slot)??[])])for(const [j,g] of expression.entries())assert(eq(evaluate(g,a,b),expected[j]),'Mathematical mismatch '+slot+' '+u+','+v+' output '+j);
   invariant(slot,a,b,expected);
  }
  const cells=object629Witness(slot);pars[slot]=costOf(cells);
  console.log('6.2.9 Object Lab',slot,t.name,pars[slot],'machines',cells.length,'tiles',t.domain!.length,'cases');
  if(!generate)assert.equal(pars[slot],m.par);
  assert(cells.every(c=>technologyAllowed(c.id,[],'standard')),'Research must not be required');
  for(const cadence of [1,3]){
    const factory=new Factory(cells,m,()=>{},cadence,624);
    for(let n=0;n<200000&&!factory.batch!.complete&&!factory.batch!.failure;n++)factory.step();
    assert(factory.batch!.complete,slot+' practice '+JSON.stringify(factory.batch!.failure));
    const cert=new Certification(cells,m,cadence,726);
    for(let n=0;n<2000000&&!cert.complete&&!cert.issue;n++)cert.step();
    assert(cert.complete,slot+' '+cadence+' '+JSON.stringify(cert.issue));validated+=cert.suite.total;
  }
  const original=orderKey(index),edition=lab629Key(index),key='mf:test:';
  const data=new Map([[key+original,JSON.stringify({done:true,best:levels[index].par})]]);
  const store={getItem:(k:string)=>data.get(k)??null};
  assert.notEqual(campaignScores(store,key).records[index],undefined);assert.equal(currentScores(store,key).records[index],undefined);
  data.set(key+edition,JSON.stringify({done:true,best:pars[slot]}));assert.equal(currentScores(store,key).records[index],pars[slot]);
  const hints=buy(5,{},edition,2);assert.equal(hints?.[edition],2);
  const oldCells=terminals(levels[index].task!);
  const backup=makeBackup({name:'Object Lab migration',last:1,completed:0,active:index,legacy:0,stars:0},[[original,JSON.stringify({cells:oldCells,done:true,count:10,best:levels[index].par})],[edition,JSON.stringify({cells,count:0,done:false})],['hints',JSON.stringify({[original]:1,[edition]:2})],['achievements',JSON.stringify({[original]:1})]]);
  assert.deepEqual(parseBackup(JSON.stringify(backup)).entries,backup.entries);
 }
 if(generate)console.log('PARS',JSON.stringify(pars));
 console.log('6.2.9: '+object629Tasks.size+' new Object Lab contracts, '+validated+' independently certified object rows at two cadences.');
}
if(process.argv.includes('--object629'))runObject629Tests(process.argv.includes('--generate'));
