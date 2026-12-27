import assert from 'node:assert/strict';
import {campaign5} from './src/campaign5';
import {verifyMath} from './build-campaign5';
import {witnesses as w0} from './campaign5-witnesses-0';
import {witnesses as w1} from './campaign5-witnesses-1';
import {witnesses as w2} from './campaign5-witnesses-2';
import {witnesses as w3} from './campaign5-witnesses-3';
import {witnesses as w4} from './campaign5-witnesses-4';
import {Factory,levels,labSlotIndex,layout,dx,dy,exact,type Cell,type Mission} from './src/game';
import {Certification} from './src/certification';
import {costOf,pack,unpack} from './src/plans';
import {processorProblem,calculateConstant} from './src/processors';
import {makeBackup,parseBackup} from './src/backups';
import {blueprintRestriction,createBlueprint,blueprintCells,rotateBlock} from './src/blueprints';
import {num,str} from './src/math';
import {circuit,wired} from './lab-tests';
import {wire,merge,type Wire} from './wiring';
import {processorTargets} from './src/processor-targets';
import {currentScores,visibleOrder,campaignScores} from './src/scoring';
import {activeOrderKey} from './src/campaign5';
import {logisticsStart,logisticsRevisionStart} from './src/game';
import {orderKey} from './src/contracts';
const cell=(id:string,x:number,y:number,dir=0,other:Partial<Cell>={}):Cell=>({id,x,y,dir,...other});
const feed=(x:number,y:number,dir:number,lane=0)=>cell('feed',x,y,dir,{lane,res:lane?'Y':'X'});
const hub=(x:number,y:number,lane=0)=>cell('hub',x,y,0,{lane});
const src=(x:number,y:number,dir:number,res:string)=>cell('src',x,y,dir,{res});
const constant=(x:number,y:number,dir:number,mode:number,res='2',flip=false)=>cell('constant',x,y,dir,{mode,res,flip});
const dual=(x:number,y:number,dir:number,mode:number,flip=false)=>cell('dual',x,y,dir,{mode,flip});
const belt=(x:number,y:number,dir=0)=>cell('belt',x,y,dir);
const projective=(raw?:string,flip=false):Cell[]=>[
  feed(0,-1,1),...(raw?[src(-1,0,0,raw)]:[feed(-1,0,0,1)]),dual(0,0,0,1),belt(1,0),belt(2,0),belt(3,0,1),belt(3,1,1),
  belt(0,1,0),belt(1,1,1),belt(1,2),belt(2,2),cell('div',3,2,0,{flip}),hub(4,2)
];
const activeExamples:Record<string,Cell[]>={
  'Euclidean works':[feed(0,-1,1),feed(-1,0,0,1),dual(0,0,0,0),hub(1,0),hub(0,1,1)],
  'Timekeeper':[feed(0,-1,1),src(-5,0,0,'3'),constant(-4,0,0,2,'3'),constant(-3,0,0,0,'1'),constant(-2,0,0,2,'2'),constant(-1,0,0,2,'3'),dual(0,0,0,0),hub(1,0),hub(0,1,1)],
  'Overflow':[feed(-2,-1,1),feed(-3,0,0,1),cell('add',-2,0),belt(-1,0),src(0,-4,1,'2'),constant(0,-3,1,2),constant(0,-2,1,2),constant(0,-1,1,2),dual(0,0,0,0,true),hub(1,0,1),hub(0,1,0)],
  'Projective ratio':projective(),
  'Cayley gate':projective('i',true),
  'Symmetry separator':[feed(-3,0,0),cell('split',-2,0),belt(-1,0),belt(-2,-1),cell('trans',-1,-1),belt(0,-1,1),dual(0,0,0,1,true),constant(1,0,0,5),constant(0,1,1,5),hub(2,0),hub(0,2,1)],
  'Newton workshop':[feed(-3,0,0),cell('split',-2,0),belt(-1,0),belt(-2,-1),constant(-1,-1,0,5,'2',true),belt(0,-1,1),cell('add',0,0),constant(1,0,0,5),hub(2,0)],
  'Last shipment':[feed(-2,0,0),constant(-1,0,0,1,'1'),feed(0,-1,1,1),cell('quo',0,0,0,{flip:true}),constant(1,0,0,0,'1'),hub(2,0)],
};
// Seven successive Euclidean pairs expose all eight bits, without
// duplicates or independent quotient/remainder operations.
{
  const c:Cell[]=[feed(-1,0,0)];
  for(let i=0;i<7;i++){
    const x=2*i;c.push(dual(x,0,0,0,true),src(x,-1,1,'2'),belt(x+1,0),belt(x,1,1));
    c.push(i?cell('add',x,2):belt(x,2),belt(x+1,2));
  }
  c.push(belt(14,0,1),belt(14,1,1),cell('add',14,2),hub(15,2));
  activeExamples['Bit census']=c;
}
function certify(cells:Cell[],m:Mission){
  for(const cadence of [1,3]){
    const cert=new Certification(cells,m,cadence,31337);
    while(!cert.complete&&!cert.issue)cert.step();
    assert(cert.complete,m.name+': '+JSON.stringify(cert.issue));
  }
}
// Offline DAG replacement: only literal existing source resources are folded.
// No changes to the task, hidden cases or source domain.
function constants(outputs:Wire[]){
  const done=new Map<Wire,Wire>();
  const ops=['add','sub','mul','quo','mod','div'];
  function visit(w:Wire):Wire{
    const old=done.get(w);if(old)return old;
    const args=w.args.map(visit),mode=ops.indexOf(w.id);
    let next={...w,args};
    const right=w.args[1],left=w.args[0];
    const raw=(r:Wire|undefined)=>r?.id==='src'&&['1','2','3'].includes(r.res??'');
    if(mode>=0&&raw(right))next={id:'constant',mode,res:right.res,args:[args[0]]};
    else if((w.id==='add'||w.id==='mul')&&raw(left))next={id:'constant',mode,res:left.res,args:[args[1]]};
    done.set(w,next);return next;
  }
  return outputs.map(visit);
}
export function runProcessorTests(){
  const examples:{name:string;target:number;par:number;index:number;tech:string[];campaign?:boolean}[]=[];
  for(const [name,cells] of Object.entries(activeExamples)){
    const index=levels.findIndex(m=>m.task&&m.name===name),m=levels[index];assert(m,name);
    certify(cells,m);assert(costOf(cells)<=m.par,name+' not an improvement');
    examples.push({name,index,target:costOf(cells),par:m.par,tech:[...new Set(cells.filter(c=>c.id==='constant'||c.id==='dual').map(c=>c.id))]});
  }
  for(const slot of [24,43,45,46,47,48,50,51,53]){
    const index=labSlotIndex(slot),m=levels[index],out=constants(circuit(slot));
    const a=layout(index),candidates=[wire(out,a,false),wire(out,a),wire(merge(out,false),a),wire(merge(out),a)];
    const cells=candidates.filter(c=>c.length<=5000).sort((a,b)=>costOf(a)-costOf(b)||a.length-b.length)[0];
    if(!cells||costOf(cells)>=m.par){console.log('no confirmed gain',m.name,cells&&costOf(cells),m.par);continue;}
    certify(cells,m);
    examples.push({name:m.name,index,target:costOf(cells),par:m.par,tech:['constant']});
  }
  // Reconstruct the verified acyclic mathematical campaign witnesses and
  // replace available literal operands. Transportation is rewired, then
  // the actual revised mission is simulated at all three cadences.
  const witnesses={...w0,...w1,...w2,...w3,...w4};
  for(const [index,m] of campaign5){
    if(m.industrial||!witnesses[index])continue;
    try{
      const f=new Factory(unpack(witnesses[index]),m,()=>{}),cache=new Map<string,Wire>();
      const visit=(n:NonNullable<ReturnType<Factory['at']>>,dir:number):Wire=>{
        const k=n.x+','+n.y+(n.id==='cross'?':'+dir:'');
        const old=cache.get(k);if(old)return old;
        let w:Wire;
        const upstream=(port:number)=>{const a=f.inletSource(n,port);assert(a);return visit(a,(port+2)%4);};
        if(n.id==='src')w={id:'src',args:[],res:n.res};
        else if(n.id==='cross')w=upstream((dir+2)%4);
        else if(['belt','split','tunnelIn','tunnelOut'].includes(n.id))w=upstream(n.inlets[0]);
        else w={id:n.id,args:n.inlets.map(upstream),mode:n.mode,program:n.program};
        cache.set(k,w);return w;
      };
      const roots=[...f.nodes.values()].filter(n=>n.id==='hub').sort((a,b)=>(a.lane??0)-(b.lane??0)).flatMap(n=>n.inlets.map(p=>visit(f.inletSource(n,p)!,(p+2)%4)));
      const out=constants(roots),hubs=unpack(witnesses[index]).filter(c=>c.id==='hub');
      const candidates=[wire(out,hubs,false),wire(out,hubs),wire(merge(out,false),hubs),wire(merge(out),hubs)].filter(c=>c.length<=5000).sort((a,b)=>costOf(a)-costOf(b));
      const cells=candidates[0];if(!cells||costOf(cells)>=m.par)continue;
      verifyMath(m,cells);
      examples.push({name:m.name,index,target:costOf(cells),par:m.par,tech:['constant'],campaign:true});
    }catch{ /* Unchanged references or unrouteable rewrites are not advertised. */ }
  }
  assert(examples.some(e=>e.campaign),'No campaign improvement certified');
  assert.deepEqual(examples,processorTargets,'Internal reference targets must match validated factories');
  // All orientations, both output values, swapped input order, blocked outlet,
  // exact constant provenance and atomic failure on division by zero.
  for(let d=0;d<4;d++){
    const [top,left,down]=[(d+3)%4,(d+2)%4,(d+1)%4];
    const ref=exact('Any',0,num(0),'',0);
    const any={...ref,test:()=>true};
    const source=(side:number,v:string)=>src(dx[side],dy[side],(side+2)%4,v);
    const depot=(side:number,i:number)=>hub(dx[side],dy[side],i);
    for(const flip of [false,true]){
      const received:string[][]=[[],[]];
      const f=new Factory([dual(0,0,d,1,flip),source(top,'3'),source(left,'2'),depot(d,0),depot(down,1)],{...any,lanes:[any,any]},(_,v,l)=>received[l].push(str(v[0])),1);
      for(let j=0;j<20;j++)f.step();
      assert(received[0].length>10&&received[0].every(v=>v==='5'));assert(received[1].every(v=>v===(flip?'−1':'1')||v===(flip?'-1':'1')));
    }
    const blocked=new Factory([dual(0,0,d,0),source(top,'3'),source(left,'2'),depot(d,0)],any,()=>assert.fail('Unconnected dual outlet leaked output'),1);
    for(let j=0;j<20;j++)blocked.step();assert.equal(blocked.at(0,0)!.err,'Connect both result outlets');
  }
  const any={...exact('Any',1,num(0),'',0),test:()=>true};
  const failed=new Factory([dual(0,0,0,2),src(0,-1,1,'3'),constant(-1,0,0,1,'1'),src(-2,0,0,'1'),hub(1,0,0),hub(0,1,1)],{...any,lanes:[any,any]},()=>assert.fail('Division by zero leaked half of a dual output'),1);
  for(let j=0;j<20;j++)failed.step();
  assert(failed.at(0,0)!.err,'Division by zero must be reported');
  assert.equal(failed.at(0,0)!.out.size,0);
  let shipped=0;
  const stalled=new Factory([dual(0,0,0,0),src(0,-1,1,'3'),src(-1,0,0,'2'),hub(1,0),belt(0,1,1)],any,()=>shipped++,1);
  for(let j=0;j<30;j++)stalled.step();
  assert(shipped>0&&shipped<5,'A blocked second outlet must stall production');
  const old=labSlotIndex(2),current=logisticsRevisionStart;
  assert(!visibleOrder(old));assert(!visibleOrder(logisticsStart));assert(visibleOrder(current));
  const map=new Map([[orderKey(old),JSON.stringify({done:true,best:1})],[orderKey(logisticsStart),JSON.stringify({done:true,best:1})],[orderKey(4),JSON.stringify({done:true,best:1})],[activeOrderKey(4),JSON.stringify({done:true,best:8})],[orderKey(current),JSON.stringify({done:true,best:1})]]);
  const storage={getItem:(k:string)=>map.get(k)??null},newScores=currentScores(storage,'');
  assert.equal(newScores.records[old],undefined);assert.equal(newScores.records[logisticsStart],undefined);
  assert.equal(newScores.records[4],8);assert.equal(newScores.records[current],undefined);assert.equal(campaignScores(storage,'').records[current],1);
  assert.equal(campaignScores(storage,'').records[logisticsStart],1);
  const m=levels[examples[0].index],cells=activeExamples['Euclidean works'];
  assert.deepEqual(unpack(pack(cells)),cells);
  const bp=createBlueprint('p','Processors',[dual(0,0,0,1,true),constant(1,0,0,5,'2')]);
  const p={domain:0,wins:50,allControl:true,history:true,technologyMode:'open' as const};
  assert(blueprintRestriction(blueprintCells(bp),p));assert(!blueprintRestriction(rotateBlock(blueprintCells(bp)),{...p,domain:1}));
  assert(blueprintRestriction(blueprintCells(bp),{...p,domain:1,technologyMode:'standard'}));
  assert(processorProblem({...constant(0,0,0,0),res:'999'},6));
  assert(processorProblem({...constant(0,0,0,3),res:'i'},6));
  assert.equal(str(calculateConstant(constant(0,0,0,5,'2',true),num(4))),'1/2');
  const profile={name:'Processor save',last:1,completed:0,active:examples[0].index,legacy:0,stars:0};
  const b=makeBackup(profile,[[orderKey(profile.active),JSON.stringify({cells,count:0,done:false})],['research',JSON.stringify(['dualProcessing','constantProcessing'])]]);
  assert(parseBackup(JSON.stringify(b)));
  console.log('Certified all processor examples at two cadences; rotations, configuration, save and blueprint restrictions verified.');
}
if(process.argv.includes('--processors'))runProcessorTests();
