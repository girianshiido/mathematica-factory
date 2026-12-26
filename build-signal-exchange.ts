import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {type Wire,raw,node,merge} from './wiring';
import {compact} from './compact';
import {signalExchange as m} from './src/signal-exchange';
import {type Cell} from './src/game';
import {costOf,pack} from './src/plans';
import {ProductionTest} from './src/production';
const add=(a:Wire,b:Wire)=>node('add',a,b),mul=(a:Wire,b:Wire)=>node('mul',a,b),sq=(a:Wire)=>node('sq',a);
const rawN=(s:string,k=1)=>k===1?raw(s):node('merger',...Array.from({length:k},()=>raw(s)));
const value=(n:number,k=1):Wire=>n===0?node('sub',rawN('1',k),rawN('1',k)):n<=3?rawN(String(n),k):n===5?add(value(2,k),value(3,k)):n===7?add(value(3,k),value(4,k)):n===4?sq(value(2,k)):n===50?mul(value(2,k),sq(value(5,k))):(()=>{throw Error('n '+n)})();
const clock=(k=1)=>node('sum',value(1,k));
const A=(n:Wire,k=1)=>add(sq(node('mod',n,value(7,k))),value(1,k));
const B=(n:Wire,k=1)=>add(sq(node('mod',n,value(5,k))),value(50,k));
const compare=(a:Wire,b:Wire):Wire=>({id:'compare',mode:1,args:[a,b]});
const condition=(n:Wire,k=2)=>compare(node('mod',n,value(3,k)),value(0,k));
type SetUp={roots:Wire[];lanes:number[]};
function ordinary(variant=0):SetUp[]{
  const a=A(clock()),b=B(clock());
  const n=clock(2),fresh=()=>clock(2),k=node('quo',variant===1||variant===2?n:fresh(),value(3,2));
  const buf=(x:Wire):Wire=>({id:'buffer',mode:3,args:[x]});
  const aIndex=variant===3?node('quo',add(node('sum',value(2,2)),value(2,2)),value(3,2)):node('sub',variant===1?n:variant===2?buf(n):fresh(),variant===2?buf(k):k);
  const bIndex=variant===1?k:variant===2?buf(k):node('quo',fresh(),value(3,2));
  const u=node('selector',A(aIndex,2),B(bIndex,2),condition(variant===1?n:variant===2?buf(n):fresh(),2));
  return [{roots:[a,sq(a)],lanes:[0,1]},{roots:[b,mul(b,value(2))],lanes:[2,3]},{roots:[u,node('mod',u,value(3,2))],lanes:[4,5]}];
}
function multiplex():SetUp[]{
  const a=A(clock()),b=B(clock()),n=clock(2);
  const u=node('multiplexer',a,b,condition(n));
  return [{roots:[a,sq(a),b,mul(b,value(2)),u,node('mod',u,value(3,2))],lanes:[0,1,2,3,4,5]}];
}
function build(groups:SetUp[],share:boolean,mergeAll:boolean){
  let x=0,all:Cell[]=[];
  for(const g of groups){
    const hubs=g.lanes.map((lane,j):Cell=>({id:'hub',x:5,y:j*8,dir:0,lane}));
    const cells=compact(mergeAll?merge(g.roots,share):g.roots,hubs);
    if(!cells)throw Error('Cannot route');
    const min=Math.min(...cells.map(c=>c.x)),max=Math.max(...cells.map(c=>c.x));
    all.push(...cells.map(c=>({...c,x:c.x-min+x})));x+=max-min+7;
  }
  return all;
}
function test(cells:Cell[],q:number[],offset=0){
  const t=new ProductionTest(cells,{...m,industrial:{...m.industrial!,quotas:q}},false,offset);
  while(!t.done)t.step();return t;
}
const results:Record<string,{cost:number,tiles:ReturnType<typeof pack>}>={};
for(const [name,fn] of [['ordinary',ordinary],['multiplexer',multiplex]] as const){
 let best:Cell[]|undefined;
 for(const variant of name==='ordinary'?[0,1,2,3]:[0])for(const [share,mergeAll] of [[false,false],[false,true],[true,true]] as const)try{
   const c=build(fn(variant),share,mergeAll),t=test(c,m.industrial!.quotas);
   console.log(name,variant,share,mergeAll,costOf(c),c.length,t.qualified,t.rejected,JSON.stringify(t.allWindows[0]));
   if(t.qualified&&test(c,m.industrial!.reserve!).qualified&&(!best||costOf(c)<costOf(best)))best=c;
 }catch(e){console.log(name,String(e));}
 assert(best,'No valid '+name+' solution including reserve');
 results[name]={cost:costOf(best),tiles:pack(best)};
 if(name==='ordinary')writeFileSync('src/signal-exchange-pars.ts','// Physically commissioned, unresearched reference.\nexport const signalExchangePars='+JSON.stringify({machines:costOf(best),compact:best.length,sources:best.filter(c=>c.id==='src').length})+';\n');
 writeFileSync('signal-exchange-witnesses.ts',"import type {Tile} from './src/plans';\nexport const signalExchangeWitnesses:Record<string,{cost:number,tiles:Tile[]}>="+JSON.stringify(results)+';\n');
}
assert(results.multiplexer.cost<results.ordinary.cost,'Multiplexer must reduce the real machine count');
