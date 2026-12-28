import assert from 'node:assert/strict';
import {type Cell,type Mission,Factory,dx,dy,exact,levels,signalStart} from './src/game';
import {num,str,op,source,eq} from './src/math';
import {pipelineModes,dualModes,processorProblem,pipelineArity} from './src/processors';
import {ProductionTest,windowCount,stabilityWindowCount,extendedWindowCount} from './src/production';
import {activeMission,activeOrderKey,retiredCampaignMission} from './src/campaign5';
import {costOf,unpack,pack} from './src/plans';
import {industrialTechWitnesses} from './industrial-tech-witnesses';
import {signalExchangeWitnesses} from './signal-exchange-witnesses';
import {signalExchange} from './src/signal-exchange';
import {signalExchangePars} from './src/signal-exchange-pars';
import {hasReserve} from './src/engineering';
import {blueprintRestriction,createBlueprint,blueprintCells,rotateBlock} from './src/blueprints';
import {makeBackup,parseBackup} from './src/backups';
import {technologyAllowed} from './src/research';
const c=(id:string,x:number,y:number,dir=0,other:Partial<Cell>={}):Cell=>({id,x,y,dir,...other});
const src=(x:number,y:number,dir:number,res:string)=>c('src',x,y,dir,{res});
const any={...exact('Any',6,num(0),'',0),test:()=>true};
function qualify(cells:Cell[],m:Mission,offset=0){
  const t=new ProductionTest(cells,m,false,offset);while(!t.done)t.step();return t;
}
const tick=(f:Factory,n=200)=>{for(let i=0;i<n;i++)f.step();};
export function runIndustrialTechTests(){
  // Configuration, all orientations, operand order, both physical outlets.
  for(let d=0;d<4;d++){
    const rear=(d+2)%4,top=(d+3)%4,down=(d+1)%4;
    const sourceAt=(port:number,r:string)=>src(dx[port],dy[port],(port+2)%4,r);
    const hub=(port:number,lane=0)=>c('hub',dx[port],dy[port],0,{lane});
    for(const [mode,config] of dualModes.entries()){
      if(config.arity!==1)continue;
      const resource=mode===5||mode===6?'i':mode===7||mode===8?'I':mode===9?'X':'2';
      const expected=config.ops.map(id=>op(id,source(resource)));
      const seen=[0,0];
      const f=new Factory([c('dual',0,0,d,{mode}),sourceAt(rear,resource),hub(d),hub(down,1)],{...any,lanes:[any,any]},(_,v,l)=>{assert(eq(v[0],expected[l]));seen[l]++;},1);
      tick(f,30);assert(seen.every(n=>n>20),config.name);
      const blocked=new Factory([c('dual',0,0,d,{mode}),sourceAt(rear,resource),hub(d)],any,()=>assert.fail('Unconnected dual output'),1);
      tick(blocked,20);assert.equal(blocked.at(0,0)!.err,'Connect both result outlets');
    }
    for(const [mode,config] of pipelineModes.entries()){
      const resource=config.op==='exp'?'X':config.op==='diff'||config.op==='integrate'||config.op==='comp'?'X':config.op==='det'?'I':config.op==='arg'||config.op==='abs'?'i':'3';
      const inputs=config.arity===2?[sourceAt(top,resource),sourceAt(rear,'2')]:[sourceAt(rear,resource)];
      let expected;
      try{expected=op(config.op,source(resource),source('2'));}catch{continue;}
      let count=0;
      const f=new Factory([c('pipeline',0,0,d,{mode}),...inputs,hub(d)],{...any,processing:2},(_,v)=>{assert(eq(v[0],expected!));count++;},1);
      tick(f,90);assert(count>30,config.name+' '+count);
      assert((f.at(0,0)!.queue?.length??0)+f.at(0,0)!.out.size<=2);
    }
    const seen:string[]=[];
    const divMode=pipelineModes.findIndex(p=>p.op==='div');
    const f=new Factory([c('pipeline',0,0,d,{mode:divMode,flip:true}),sourceAt(top,'3'),sourceAt(rear,'2'),hub(d)],{...any,processing:2},(_,v)=>seen.push(str(v[0])),1);
    tick(f,60);assert(seen.length>=30&&seen.every(v=>v==='2/3'));
  }
  // An ordered stream verifies both pipelining and the absence of overtaking.
  const square=pipelineModes.findIndex(p=>p.op==='sq'),cells=[src(-2,0,0,'1'),c('counter',-1,0),c('pipeline',0,0,0,{mode:square}),c('hub',1,0)];
  let next=1;
  const ordered=new Factory(cells,{...any,processing:1},(_,v)=>assert(eq(v[0],num(next++**2))),1);
  tick(ordered,100);assert(next>=94);
  const congested=new Factory(cells.slice(0,-1),{...any,processing:1},()=>assert.fail('Missing outlet'),1);
  tick(congested,100);const machine=congested.at(0,0)!;
  assert.equal((machine.queue?.length??0)+machine.out.size,2,'Backpressure must stop both slots');
  // Matrix inversion keeps four-tick latency at precision tier, but overlapping
  // two jobs supports sustained >15 per 60 ticks. Deny invalid operation modes.
  const inv=pipelineModes.findIndex(p=>p.op==='inv');
  const matrix=[src(-3,0,0,'I'),src(-2,-1,1,'I'),c('merger',-2,0),c('pipeline',-1,0,0,{mode:inv}),c('hub',0,0)];
  const matrixMission={...exact('Matrix inversion',4,source('I'),'',0),processing:2 as const,lanes:[exact('Matrix inverse',4,source('I'),'',0)],industrial:{index:-1,quotas:[25]}};
  assert(qualify(matrix,matrixMission).qualified);
  assert(!qualify(matrix.map(t=>t.id==='pipeline'?{...t,id:'inv',mode:undefined}:t),matrixMission).qualified);
  assert(processorProblem({id:'pipeline',mode:inv},0));
  assert(processorProblem({id:'pipeline',mode:999},6));
  assert(processorProblem({id:'dual',mode:9},5));
  assert(!technologyAllowed('pipeline',['dualProcessing'],'research',100));
  assert(technologyAllowed('pipeline',['dualProcessing','pipelinedMachining'],'research'));
  assert(!technologyAllowed('pipeline',['dualProcessing','pipelinedMachining'],'standard',100));
  const fail=[src(-2,0,0,'1'),src(-1,-1,1,'1'),c('sub',-1,0),c('pipeline',0,0,0,{mode:inv}),c('hub',1,0)];
  const failed=new Factory(fail,{...any,processing:2},()=>assert.fail('Inverse of zero leaked a job'),1);
  tick(failed,50);assert(failed.at(0,0)!.err);
  const bp=createBlueprint('pipe','Pipeline example',[c('pipeline',0,0,0,{mode:inv}),c('dual',1,0,0,{mode:7})]);
  const permission={domain:4,wins:40,allControl:true,history:true,technologyMode:'research' as const,research:['dualProcessing','pipelinedMachining'] as const};
  assert(!blueprintRestriction(rotateBlock(blueprintCells(bp)),{...permission,research:[...permission.research]}));
  assert(blueprintRestriction(blueprintCells(bp),{...permission,research:['dualProcessing']}));
  assert.deepEqual(unpack(pack(matrix)),matrix);
  // No changes to the current missions, quotas or three-star targets.
  let causalPipeline=0,currentSavings=0;const covered=new Set<string>(),indices=new Set<number>();
  for(const w of industrialTechWitnesses){
    const m=activeMission(w.index,levels[w.index]),cells=unpack(w.tiles);
    assert.equal(w.par,retiredCampaignMission(w.index,levels[w.index]).par);assert.equal(costOf(cells),w.cost);assert(w.cost<w.par);
    if(w.cost<m.par)currentSavings++;
    const techs=new Set(cells.filter(c=>['constant','dual','pipeline'].includes(c.id)).map(c=>c.id));
    if(w.tech!=='combined')assert(techs.has(w.tech)&&techs.size===1);
    const t=qualify(cells,m,180);assert(t.qualified,m.name+' '+w.tech+' '+JSON.stringify(t.allWindows));
    if(techs.has('pipeline')){
      // Same exact physical routes, same supplies and targets, but a normal
      // processor in place of each overlapping machine must fail at least once.
      const ordinary=cells.map(c=>c.id==='pipeline'?{...c,id:pipelineModes[c.mode??0].op,mode:undefined}:c);
      if(!qualify(ordinary,m).qualified)causalPipeline++;
    }
    for(const id of techs)covered.add(id);indices.add(w.index);
    console.log('Industrial technology witness',w.index,m.name,w.tech,w.par,'→',w.cost,'current target',m.par);
  }
  assert(currentSavings>=6,'Research must still beat multiple current reference factories');
  assert(causalPipeline>=3,'Pipelining must causally increase throughput on several real plants');
  assert(covered.has('constant')&&covered.has('dual')&&covered.has('pipeline')&&indices.size>=6);
  // Genuine asymmetric interleaving is independently solvable with an ordinary
  // selector, or with a smaller factory sharing the two asynchronous clocks.
  assert.equal(levels[signalStart],signalExchange);
  assert.equal(signalExchange.par,signalExchangeWitnesses.ordinary.cost);
  assert(signalExchangeWitnesses.multiplexer.cost<signalExchange.par);
  for(const [id,w] of Object.entries(signalExchangeWitnesses)){
    const cells=unpack(w.tiles);assert.equal(costOf(cells),w.cost);
    if(id==='ordinary')assert(!cells.some(c=>['dual','constant','pipeline','multiplexer'].includes(c.id)));
    const t=qualify(cells,signalExchange,180);
    assert(t.qualified&&hasReserve(t.record(),signalExchange));
    assert([windowCount+stabilityWindowCount,windowCount+stabilityWindowCount+extendedWindowCount].includes(t.allWindows.length));
    if(id==='ordinary'){assert.equal(cells.length,signalExchangePars.compact);assert.equal(cells.filter(c=>c.id==='src').length,signalExchangePars.sources);}
    else assert(cells.some(c=>c.id==='multiplexer')&&!qualify(cells.map(c=>c.id==='multiplexer'?{...c,id:'selector'}:c),signalExchange).qualified);
    console.log('Signal exchange',id,w.cost,cells.length,'tiles');
  }
  const b=unpack(signalExchangeWitnesses.multiplexer.tiles),r=qualify(b,signalExchange).record()!;
  const profile={name:'Signal exchange',last:1,completed:1,active:signalStart,legacy:6,stars:3};
  const save={cells:b,count:20,done:true,best:r.plan.cost,production:r,plan:r.plan};
  assert(parseBackup(JSON.stringify(makeBackup(profile,[[activeOrderKey(signalStart),JSON.stringify(save)],['research',JSON.stringify(['dualProcessing','pipelinedMachining','multiplexing'])]]))));
  console.log(industrialTechWitnesses.length+' proven industrial reductions across '+indices.size+' plants; '+causalPipeline+' causal pipeline improvements; unresearched and multiplexed signal exchange; rotations, ordering, backpressure, failure, licences and backup passed.');
}
if(process.argv.includes('--industrial-tech'))runIndustrialTechTests();
