import assert from 'node:assert/strict';
import { Factory, dx, dy, exact, type Cell, type Mission } from './src/game';
import { num, str, vec } from './src/math';
import { compare, flag, controlUnlocked } from './src/control';
import { ProductionTest, speedTier, speedRate, isBetterProduction, minCount } from './src/production';
import { makeBackup, parseBackup } from './src/backups';

export function runControlTests(){
  const cell=(id:string,x:number,y:number,dir=0,other:Partial<Cell>={}):Cell=>({id,x,y,dir,...other});
  const m=exact('Trial',0,num(1),'',4,8);
  const any:Mission={...m,test:()=>true};
  const tick=(f:Factory,n=20)=>{for(let i=0;i<n;i++)f.step();};
  const srcAt=(side:number,res:string)=>cell('src',dx[side],dy[side],(side+2)%4,{res});
  const hubAt=(side:number,lane=0)=>cell('hub',dx[side],dy[side],0,{lane});
  assert.equal(str(compare(num(-2,3),num(-1,2),2)),'1');
  assert.equal(str(compare(num(-1,2),num(-2,3),4)),'1');
  assert.equal(str(compare(num(1,3),num(2,6),3)),'1');
  assert.equal(str(compare(num(1,3),num(2,6),5)),'1');
  assert.equal(str(compare(vec('m',1,2,3,4),vec('m',1,2,3,4),0)),'1');
  assert.equal(str(compare(num(1),num(2),1)),'1');
  assert.throws(()=>compare(vec('m',1,2,3,4),num(0),2));
  assert.throws(()=>flag(num(2)));
  for(let d=0;d<4;d++){
    const rear=(d+2)%4,top=(d+3)%4,bottom=(d+1)%4;
    for(const c of ['0','1']){
      const got:string[]=[];
      const f=new Factory([cell('selector',0,0,d),srcAt(top,'2'),srcAt(rear,'3'),srcAt(bottom,c),hubAt(d)],any,
        (_ok,v)=>got.push(str(v[0])),1);
      tick(f);assert(got.length>10);assert(got.every(n=>n===(c==='1'?'2':'3')));
      const routes:number[]=[];
      const sw=new Factory([cell('switch',0,0,d),srcAt(rear,'2'),srcAt(top,c),hubAt(d,0),hubAt(bottom,1)],
        {...any,lanes:[any,any]},(_ok,v,lane)=>{assert.equal(str(v[0]),'2');routes.push(lane);},1);
      tick(sw);assert(routes.length>10);assert(routes.every(n=>n===(c==='1'?0:1)));
    }
    const got:string[]=[];
    const merger=new Factory([cell('merger',0,0,d),srcAt(top,'1'),srcAt(rear,'2'),srcAt(bottom,'3'),hubAt(d)],any,
      (_ok,v)=>got.push(str(v[0])),1);
    tick(merger,16);
    assert.deepEqual(got.slice(0,12),Array.from({length:12},(_,i)=>String(i%3+1)));
    const single=new Factory([cell('merger',0,0,d),srcAt(rear,'1'),hubAt(d)],any,()=>{},1);
    tick(single);assert((single.at(dx[d],dy[d])?.sent??0)>10);
  }
  const routeBlocked=new Factory([cell('switch',0,0),srcAt(2,'2'),srcAt(3,'0'),hubAt(0)],any,()=>assert.fail('wrong route'),1);
  tick(routeBlocked);assert(routeBlocked.at(0,0)?.out.has(1));
  const arrivals=(id:string,mode=0)=>{
    const at:number[]=[]; const f=new Factory([cell('src',-1,0,0,{res:'1'}),cell(id,0,0,0,{mode}),hubAt(0)],m,
      (ok)=>{assert(ok);at.push(f.time);},1);tick(f,25);return at;
  };
  assert.equal(arrivals('buffer')[0],arrivals('belt')[0]);
  for(let i=0;i<4;i++){const a=arrivals('delay',i);assert.equal(a[0],arrivals('belt')[0]+2**i);assert(a.every((n,j)=>j===0||n-a[j-1]===1));}
  const blocked=new Factory([srcAt(2,'1'),cell('buffer',0,0)],m,()=>{},1);
  tick(blocked,50);assert.equal(blocked.at(0,0)?.queue?.length,4);assert(blocked.at(0,0)?.out.has(0));
  const sequence:string[]=[];
  tick(new Factory([srcAt(2,'1'),cell('counter',0,0),hubAt(0)],any,(_ok,v)=>sequence.push(str(v[0])),1));
  assert.deepEqual(sequence.slice(0,5),['1','2','3','4','5']);
  // Dynamic selector retains both independent blue input tags (and the condition).
  const pair:Mission={...any,task:{name:'Compare',goal:'X<Y',hint:'',par:1,pair:true,outputs:['Result'],evaluate:(a,b)=>[+(a<b)]}};
  const pairCells=[cell('compare',0,0,0,{mode:2}),cell('feed',0,-1,1,{lane:0,res:'X'}),cell('feed',-1,0,0,{lane:1,res:'Y'}),hubAt(0)];
  const pairSim=new Factory(pairCells,pair,()=>{},1,1,[[1,2],[4,2],[3,3],[0,9]]);
  tick(pairSim,50);assert(pairSim.batch?.complete);assert(!pairSim.batch?.failure);
  const selectorMission:Mission={...any,task:{name:'Selector',goal:'If X=1 then 2 else 3',hint:'',par:3,outputs:['Result'],evaluate:x=>[x===1?2:3]}};
  const selectorCells=[cell('selector',0,0),srcAt(3,'2'),srcAt(2,'3'),cell('feed',0,1,3,{lane:0,res:'X'}),hubAt(0)];
  const ss=new Factory(selectorCells,selectorMission,()=>{},1,1,[[0,0],[1,0],[0,0],[1,0]]);
  tick(ss,50);assert(ss.batch?.complete);assert(!ss.batch?.failure);
  const test=(cells:Cell[],mission=m)=>{
    const b=new ProductionTest(cells,mission);while(!b.done)b.step();return b;
  };
  const bronze=test([srcAt(2,'1'),cell('belt',0,0),hubAt(0)]);
  assert(bronze.qualified);assert.deepEqual(bronze.counts,[60]);assert.equal(speedTier(bronze.counts),1);
  const silver=test([srcAt(2,'1'),srcAt(3,'1'),cell('merger',0,0),hubAt(0)]);
  assert.equal(speedTier(silver.counts),2);assert.deepEqual(silver.counts,[120]);
  const full=test([srcAt(2,'1'),srcAt(3,'1'),srcAt(1,'1'),cell('merger',0,0),hubAt(0)]);
  assert(full.qualified);assert.deepEqual(full.counts,[180]);assert.equal(speedTier(full.counts),3);assert.equal(speedRate(180),171);
  assert(isBetterProduction(full.record()!,bronze.record()!));
  const rejected=test([srcAt(2,'2'),cell('belt',0,0),hubAt(0)]);
  assert(!rejected.qualified);assert(rejected.rejected>0);assert(!rejected.record());
  const two=test([cell('src',0,0,0,{res:'1'}),cell('hub',1,0,0,{lane:0}),cell('hub',1,4,0,{lane:1})],{...m,lanes:[m,m]});
  assert.deepEqual(two.counts,[60,0]);assert(!two.qualified);
  assert.equal(minCount([180,120]),120);assert.equal(speedTier([180,120]),2);
  assert(isBetterProduction(full.record()!));assert(!isBetterProduction(full.record()!,full.record()!));
  assert(!controlUnlocked('switch',7,false));assert(controlUnlocked('switch',8,false));assert(controlUnlocked('counter',0,true));
  const profile={name:'Engineering',last:1,completed:0,active:0,legacy:0,stars:0};
  const backup=makeBackup(profile,[['map0',JSON.stringify({cells:selectorCells.filter(c=>c.id!=='feed'),count:0,done:false,production:full.record(),compactBest:3})]]);
  assert.equal(parseBackup(JSON.stringify(backup)).entries.length,1);
  const invalid=JSON.parse(JSON.stringify(backup));
  const record=JSON.parse(invalid.entries[0][1]);record.production.counts=[181];invalid.entries[0][1]=JSON.stringify(record);
  assert.throws(()=>parseBackup(JSON.stringify(invalid)));
  console.log('Control devices in all orientations, routing, FIFO, exact timing, Lab provenance, production benchmark, saved speed record passed.');
}
