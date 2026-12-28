import assert from 'node:assert/strict';
import {technologies,logisticsLicences,researchRefund,validResearch,researchEarned,researchBalance,researchProblem,researchWallet,buyResearch,technologyAllowed,arrayAllowed,type Research} from './src/research';
import {blueprintArray,createBlueprint,blueprintCells,blueprintRestriction,pasteBlock,dimensions,rotateBlock} from './src/blueprints';
import {Factory,dx,dy,exact,type Cell,type Mission} from './src/game';
import {num,str} from './src/math';
import {ProductionTest} from './src/production';
import {makeBackup,parseBackup} from './src/backups';
import {pack,unpack,costOf} from './src/plans';
export function runResearchTests(){
  const p={campaign:16,lab:8,industrial:2,frontier:2,daily:10};
  assert.equal(researchEarned(p),10);
  const empty:Research=[];
  const fresh=researchWallet(empty);
  assert.equal(buyResearch('overflow',p,fresh),undefined);
  const legacy:Research=['distribution','priority','overflow','underground','arrays'];
  assert(validResearch(legacy));assert.equal(researchRefund(legacy),10);
  let w=researchWallet(legacy);
  assert.equal(researchBalance(p,w),10,'refund all old points exactly once');
  assert(!buyResearch('dualProcessing',{...p,campaign:15},w));
  w=buyResearch('dualProcessing',p,w)!;
  assert.equal(researchBalance(p,w),6);
  const mid={...p,campaign:28,industrial:6};
  w=buyResearch('multiplexing',mid,w)!;
  assert.equal(researchBalance(mid,w),7);
  assert(researchProblem('pipelinedMachining',mid,w));
  const late={campaign:64,lab:8,industrial:14,frontier:2,daily:10};
  assert(researchProblem('pipelinedMachining',late,fresh));
  w=buyResearch('constantProcessing',late,w)!;
  w=buyResearch('pipelinedMachining',late,w)!;
  const research=w.owned;
  assert(validResearch(research));assert.equal(research.length,technologies.length+logisticsLicences.length);
  assert.equal(researchBalance(late,w),0);assert.equal(researchRefund(research),10);
  assert.equal(buyResearch('distribution',p,w),undefined);
  assert(researchProblem('multiplexing',{...p,campaign:27},fresh));
  assert(researchProblem('multiplexing',{campaign:28,lab:0,daily:0,industrial:0,frontier:0},researchWallet(['dualProcessing'])));
  assert(!validResearch(['overflow','distribution']));assert(!validResearch(['distribution','distribution']));
  assert(!validResearch(['unknown']));assert(!technologyAllowed('tunnelIn',empty,'research',7));
  assert(technologyAllowed('tunnelIn',empty,'research',8));
  assert(technologyAllowed('tunnelIn',empty,'open'));assert(!technologyAllowed('tunnelIn',research,'standard',32));
  assert(technologyAllowed('tunnelIn',legacy,'research'));assert(arrayAllowed(legacy,'research'));
  assert(!arrayAllowed(research,'standard'));assert(arrayAllowed(empty,'open'));
  for(const t of technologies)for(const k of t.machines){
    assert(!technologyAllowed(k,research,'standard'));
    assert(technologyAllowed(k,research,'research'));
    assert(technologyAllowed(k,research,'lab'));
    assert(!technologyAllowed(k,empty,'lab'));
    assert(technologyAllowed(k,empty,'open'));
    assert(!technologyAllowed(k,empty,'research',100));
  }
  for(const t of logisticsLicences)for(const k of t.machines){
    assert(!technologyAllowed(k,legacy,'standard',100));
    assert(!technologyAllowed(k,empty,'research',t.wins-1));
    assert(technologyAllowed(k,empty,'research',t.wins));
    assert(technologyAllowed(k,legacy,'research',0));
    assert(technologyAllowed(k,empty,'lab'));
    assert(technologyAllowed(k,empty,'open'));
  }
  assert(arrayAllowed(empty,'lab'));assert(!arrayAllowed(empty,'research',7));assert(arrayAllowed(empty,'research',8));
  const cell=(id:string,x:number,y:number,dir=0,other:Partial<Cell>={}):Cell=>({id,x,y,dir,...other});
  const m=exact('Ones',0,num(1),'',4,8);
  const any:Mission={...m,test:()=>true};
  const tick=(f:Factory,n=50)=>{for(let i=0;i<n;i++)f.step();};
  const srcAt=(side:number,res:string)=>cell('src',dx[side],dy[side],(side+2)%4,{res});
  const hubAt=(side:number,lane=0)=>cell('hub',dx[side],dy[side],0,{lane});
  for(let d=0;d<4;d++){
    const rear=(d+2)%4,top=(d+3)%4,bottom=(d+1)%4;
    const routes:number[]=[];
    const dist=new Factory([cell('distributor',0,0,d),srcAt(rear,'1'),hubAt(d,0),hubAt(bottom,1),hubAt(top,2)],{...m,lanes:[m,m,m]},
      (ok,v,lane)=>{assert(ok);assert.equal(str(v[0]),'1');routes.push(lane);},1);
    tick(dist);assert.deepEqual(routes.slice(0,30),Array.from({length:30},(_,i)=>i%3));
    assert(routes.length<=50,'Distributor must not duplicate cargo');
    const blocked=new Factory([cell('distributor',0,0,d),srcAt(rear,'1'),hubAt(d,0),
      cell('belt',dx[bottom],dy[bottom],bottom)],m,()=>{},1);
    tick(blocked,50);assert(blocked.at(0,0)!.out.has(bottom));
    const got:string[]=[];
    const preferred=new Factory([cell('priorityMerger',0,0,d),srcAt(rear,'1'),srcAt(top,'2'),srcAt(bottom,'3'),hubAt(d)],any,
      (_ok,v)=>got.push(str(v[0])),1);
    tick(preferred);assert(got.length>30&&got.every(x=>x==='1'));
    const fallback:string[]=[];
    tick(new Factory([cell('priorityMerger',0,0,d),srcAt(top,'2'),srcAt(bottom,'3'),hubAt(d)],any,(_ok,v)=>fallback.push(str(v[0])),1));
    assert(fallback.length>30&&fallback.every(x=>x==='2'));
    const front:number[]=[];
    tick(new Factory([cell('overflow',0,0,d),srcAt(rear,'1'),hubAt(d,0),hubAt(bottom,1)],{...m,lanes:[m,m]},(ok,_v,lane)=>{assert(ok);front.push(lane);},1));
    assert(front.length>30&&front.every(n=>n===0));
    const diverted:string[]=[];
    const overflow=new Factory([cell('overflow',0,0,d),srcAt(rear,'1'),cell('belt',dx[d],dy[d],d),hubAt(bottom)],m,(ok,v)=>{assert(ok);diverted.push(str(v[0]));},1);
    tick(overflow);assert(diverted.length>30&&diverted.length<50);
    const allBlocked=new Factory([cell('overflow',0,0,d),srcAt(rear,'1')],m,()=>assert.fail('impossible delivery'),1);
    tick(allBlocked);assert.equal(allBlocked.at(0,0)?.err,'Connect an outlet');
    const line=[cell('tunnelIn',0,0,d),srcAt(rear,'1'),cell('tunnelOut',12*dx[d],12*dy[d],d),cell('hub',13*dx[d],13*dy[d]),cell('src',dx[d],dy[d],d,{res:'2'})];
    const t=new ProductionTest(line,{...m,lanes:[m],industrial:{index:0,quotas:[20]}},true);
    while(!t.done)t.step();assert(t.qualified);assert.deepEqual(t.counts,[60]);assert.equal(t.rejected,0);
    assert.equal(t.factory.tunnelPartner(t.factory.at(0,0)!)?.x,12*dx[d]);
    assert.deepEqual([...t.diagnostics!.upstream(0)].sort(),[...line.slice(0,4)].map(c=>c.x+','+c.y).sort());
    // Wrong direction, too far, or intervening portal: never leak to a ground belt next to the entrance.
    for(const bad of [
      [cell('tunnelOut',12*dx[d],12*dy[d],(d+1)%4)],
      [cell('tunnelOut',13*dx[d],13*dy[d],d)],
      [cell('tunnelOut',3*dx[d],3*dy[d],(d+1)%4),cell('tunnelOut',12*dx[d],12*dy[d],d)]
    ]){
      const fail=new Factory([cell('tunnelIn',0,0,d),srcAt(rear,'1'),...bad,hubAt(d)],m,()=>assert.fail('Unpaired entrance leaked cargo'),1);
      tick(fail);assert(fail.at(0,0)?.err?.includes('No aligned'));
    }
  }
  const module=[cell('src',0,0,0,{res:'1'}),cell('tunnelIn',1,0),cell('tunnelOut',4,0)];
  const bp=createBlueprint('tech-test','Transit',module),array=blueprintArray(blueprintCells(bp),3,2,2)!;
  assert.equal(array.length,18);assert.deepEqual(dimensions(array),{width:19,height:4});assert.equal(costOf(array),6);
  assert.deepEqual(unpack(pack(array)),array);assert.equal(rotateBlock(array).length,18);
  assert(!blueprintArray(module,9,1,1));assert(!blueprintArray(module,1,0,1));assert(!blueprintArray(module,1,1,13));
  const floor=[cell('hub',0,0)];assert.equal(pasteBlock(floor,array,{x:0,y:0}),undefined);
  assert.equal(pasteBlock(floor,array,{x:1,y:0})!.length,19);assert.equal(floor.length,1);
  const perm={domain:0,wins:32,allControl:true,history:false};
  assert(blueprintRestriction(module,{...perm,research,technologyMode:'standard'}));
  assert(blueprintRestriction(module,{...perm,wins:7,research:empty,technologyMode:'research'}));
  assert.equal(blueprintRestriction(module,{...perm,research:empty,technologyMode:'research'}),undefined);
  assert.equal(blueprintRestriction(module,{...perm,research,technologyMode:'research'}),undefined);
  assert.equal(blueprintRestriction(module,{...perm,research:empty,technologyMode:'lab'}),undefined);
  assert.equal(blueprintRestriction(module,{...perm,research,technologyMode:'lab'}),undefined);
  assert.equal(blueprintRestriction(module,{...perm,technologyMode:'open'}),undefined);
  const profile={name:'Research',last:1,completed:0,active:0,legacy:0,stars:0};
  const backup=makeBackup(profile,[['research',JSON.stringify(research)],['minimap','"hidden"'],['blueprints',JSON.stringify([bp])],['map0',JSON.stringify({cells:[...module,cell('hub',5,0)],count:0,done:false})]]);
  assert.deepEqual(parseBackup(JSON.stringify(backup)).entries,backup.entries);
  backup.entries[0][1]='["overflow"]';assert.throws(()=>parseBackup(JSON.stringify(backup)));
  console.log('Research progression, conditional unlocks, all orientations, balanced/priority/overflow routing, tunnels, diagnostic paths, modular arrays, collision safety and backup validation passed.');
}
if(process.argv.includes('--research'))runResearchTests();
